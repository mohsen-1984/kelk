/**
 * PPTX validation (the builders check, after the slides suite): every case of tests/slides-suite.html and the three
 * slides samples built in Chromium, and every XML part of each .pptx checked against the ECMA-376 Transitional schemas with xmllint
 * (tests/ooxml-xsd/pptx.xsd). Kelk writes part of a deck's XML itself after PptxGenJS (one pPr per paragraph, a:rtl,
 * equations, the footer and slide number placeholders, the layouts' names): a malformed part would make PowerPoint
 * offer a repair. Markup Compatibility is applied first, as PowerPoint does (namespaces in mc:Ignorable out,
 * mc:AlternateContent → its mc:Fallback). docProps/core.xml is left out (its schema needs Dublin Core's), as in
 * tests/docx-validate.js; the slides suite checks the package itself (relationships, content types).
 *
 *   sh tools/vendor/fetch-pml-xsd.sh && node tests/pptx-validate.js [--cases a,b] [--keep DIR]
 *   Env: CHROME (another Chromium), XMLLINT (default `xmllint`).
 * The schema (transitional/pml.xsd) is fetched in CI only, its archives' SHA-256 checked; it never ships.
 */
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')); }

const ROOT = path.join(__dirname, '..');
const XSD = path.join(ROOT, 'tests', 'ooxml-xsd', 'pptx.xsd');

/** Schema errors known and accepted: { re (matched against "part: message"), reason }; a stale entry is reported. */
const ALLOW = [
  { re: /^ppt\/(slides|slideLayouts|slideMasters)\/\w+\.xml: .*buSzPct', attribute 'val': \[facet 'pattern'\] The value '\d+' /,
    reason: 'PptxGenJS writes a:buSzPct val="100000" (thousandths of a percent), as PowerPoint itself does; the 2016 ' +
      'Transitional schema has the "100%" form' },
  { re: /^ppt\/charts\/chart\d+\.xml: .*\}(axId|varyColors|invertIfNegative)': This element is not expected/,
    reason: 'PptxGenJS\'s chart XML puts c:axId, c:varyColors and c:invertIfNegative out of the schema\'s order; PowerPoint, ' +
      'LibreOffice and python-pptx open the charts (docs/BACKLOG.md: write them in order)' },
  { re: /^ppt\/presentation\.xml: .*\}notesMasterIdLst': This element is not expected/,
    reason: 'presentation.xml keeps PptxGenJS\'s order (sldIdLst before notesMasterIdLst) on purpose: with the schema\'s ' +
      'order PowerPoint Professional Plus 2024 offered a repair or could not read the deck (3.9.0; lib/docs/SLIDES.md §9)' }
];

function args() {
  const a = process.argv.slice(2), o = { cases: null, keep: null };
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--cases') o.cases = a[++i].split(',');
    else if (a[i] === '--keep') o.keep = a[++i];
  }
  return o;
}

/** In the page: build a case, apply Markup Compatibility to each XML part, return the parts' text. */
async function buildParts(page, name) {
  return page.evaluate(async (name) => {
    const MC = 'http://schemas.openxmlformats.org/markup-compatibility/2006';
    const l = /^sample-(\w+)$/.exec(name), W = window;
    const c = l ? { name: name, md: W.KelkSlideSamples[l[1]].markdown, expect: {} } : W.SLIDES_CORPUS.find((x) => x.name === name);
    const r = await W.runCase(c);
    const zip = await W.JSZip.loadAsync(await r.blob.arrayBuffer());
    const out = [], errors = [];
    for (const n of Object.keys(zip.files).filter((f) => !zip.files[f].dir && /\.(xml|rels)$/.test(f))) {
      if (n === 'docProps/core.xml') continue;
      const doc = new W.DOMParser().parseFromString(await zip.file(n).async('string'), 'application/xml');
      if (doc.getElementsByTagName('parsererror').length) { errors.push(n + ': not well-formed'); continue; }
      const ignorable = new Set();
      const all = [doc.documentElement].concat(Array.from(doc.getElementsByTagName('*')));
      all.forEach((el) => {
        const v = el.getAttributeNS(MC, 'Ignorable');
        if (v) v.split(/\s+/).filter(Boolean).forEach((p) => {
          const ns = el.lookupNamespaceURI(p);
          if (ns) ignorable.add(ns); else errors.push(n + ': mc:Ignorable names the undeclared prefix ' + p);
        });
      });
      Array.from(doc.getElementsByTagNameNS(MC, 'AlternateContent')).forEach((ac) => {
        const fb = Array.from(ac.children).find((x) => x.namespaceURI === MC && x.localName === 'Fallback');
        if (fb) while (fb.firstChild) ac.parentNode.insertBefore(fb.firstChild, ac);
        ac.remove();
      });
      const strip = (el) => {
        if (ignorable.has(el.namespaceURI)) { el.remove(); return; }
        Array.from(el.attributes).forEach((a) => {
          if (a.namespaceURI === MC || (a.namespaceURI && ignorable.has(a.namespaceURI))) el.removeAttributeNode(a);
        });
        Array.from(el.children).forEach(strip);
      };
      strip(doc.documentElement);
      out.push({ name: n, xml: new W.XMLSerializer().serializeToString(doc) });
    }
    return { parts: out, errors: errors, problems: r.problems || [] };
  }, name);
}

/** xmllint over the files in chunks → errors by file; each file must get its own verdict line. */
function xmllint(files) {
  const bin = process.env.XMLLINT || 'xmllint', byFile = new Map();
  for (let i = 0; i < files.length; i += 200) {
    const chunk = files.slice(i, i + 200);
    const r = spawnSync(bin, ['--noout', '--schema', XSD].concat(chunk), { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    const out = (r.stdout || '') + (r.stderr || '');
    if (r.error || r.signal) throw new Error('xmllint: ' + (r.error ? r.error.message : r.signal));
    chunk.forEach((f) => byFile.set(f, { valid: false, failed: false, errs: [] }));
    out.split('\n').forEach((line) => {
      const f = chunk.find((x) => line.startsWith(x));
      if (!f) return;
      const v = byFile.get(f), rest = line.slice(f.length);
      if (rest === ' validates') v.valid = true;
      else if (rest === ' fails to validate') v.failed = true;
      else if (/Schemas validity error|parser error/.test(rest)) v.errs.push(rest.replace(/^:\d+: (element \S+: )?/, '').trim());
    });
  }
  byFile.forEach((v) => {
    if (!v.valid && !v.failed) v.errs.push('no verdict from xmllint');
    if (v.failed && !v.errs.length) v.errs.push('fails to validate (no message)');
  });
  return byFile;
}

async function main() {
  const o = args();
  if (!fs.existsSync(path.join(ROOT, 'tests', 'ooxml-xsd', 'transitional', 'pml.xsd'))) {
    console.log('FAIL  tests/ooxml-xsd/transitional/pml.xsd missing: sh tools/vendor/fetch-pml-xsd.sh');
    process.exitCode = 1;
    return;
  }
  const work = o.keep || fs.mkdtempSync(path.join(os.tmpdir(), 'kelk-pptx-validate-'));
  fs.rmSync(path.join(work, 'parts'), { recursive: true, force: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  await page.goto('file://' + path.join(__dirname, 'slides-suite.html'));
  await page.waitForFunction(() => typeof window.runCase === 'function' && window.SLIDES_CORPUS);
  const names = o.cases || await page.evaluate(() => window.SLIDES_CORPUS.map((c) => c.name).concat(Object.keys(window.KelkSlideSamples || {}).map((l) => 'sample-' + l)));
  let fail = 0;
  const files = [];
  for (const name of names) {
    const b = await buildParts(page, name);
    b.errors.forEach((e) => { console.log('FAIL  ' + name + ': ' + e); fail++; });
    b.parts.forEach((p) => {
      const f = path.join(work, 'parts', name, p.name.replace(/[[\]]/g, '_'));
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, p.xml);
      files.push({ case: name, part: p.name, file: f });
    });
  }
  await browser.close();
  pageErrors.forEach((e) => { console.log('FAIL  page error: ' + e); fail++; });
  console.log('built ' + names.length + ' .pptx files, ' + files.length + ' XML parts');

  const byFile = xmllint(files.map((f) => f.file));
  const allowed = new Map(ALLOW.map((a) => [a, 0])), kinds = new Map();
  let ok = 0, bad = 0;
  files.forEach((f) => {
    const errs = byFile.get(f.file).errs;
    if (!errs.length) ok++;
    errs.forEach((e) => {
      const line = f.part + ': ' + e, a = ALLOW.find((x) => x.re.test(line));
      if (a) { allowed.set(a, allowed.get(a) + 1); return; }
      bad++;
      const k = f.part.replace(/\d+(?=\.xml(\.rels)?$)/, 'N') + ': ' + e;
      if (!kinds.has(k)) kinds.set(k, { n: 0, cases: new Set() });
      kinds.get(k).n++;
      kinds.get(k).cases.add(f.case);
    });
  });
  kinds.forEach((v, k) => console.log('FAIL  schema ×' + v.n + ' (' + v.cases.size + ' cases, e.g. ' + [...v.cases].slice(0, 3).join(', ') + '): ' + k));
  allowed.forEach((n, a) => console.log(n ? 'allowed ×' + n + ': ' + a.re + ' — ' + a.reason : 'stale allow-list entry (matches nothing, remove it): ' + a.re));
  console.log('schema: ' + ok + ' / ' + files.length + ' parts valid, ' + bad + ' unexpected errors');
  fail += bad;
  if (!o.keep) fs.rmSync(work, { recursive: true, force: true });
  console.log(fail ? 'pptx-validate: FAILED (' + fail + ')' : 'pptx-validate: ok');
  if (fail) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
