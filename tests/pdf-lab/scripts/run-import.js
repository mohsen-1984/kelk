// Import every pdf/*.pdf with Kelk's PdfImporter (tools/labs/pdf-lab.html in Chromium, from file://),
// write out/<name>.md, and score it against corpus/<doc>.md when the file name says which (…--<doc>.pdf).
//   node scripts/run-import.js [filter] [--mode auto|safe|full]
//   node scripts/run-import.js --real-heldout   the held-out real-producer documents (heldout.js, tests/pdf-lab/HELDOUT.md):
//                                               their mean only, to out/real-heldout/_scores.json — no file name, no
//                                               per-file score and no Markdown is printed or written
// The held-out real-producer PDFs are left out of the normal run (and so of the corpus gate, file by file).
// --mode: the importer's options.mode (lib/pdf-import/ladder.js; default auto). Run safe mode into a LAB_OUT of its own —
// its scores are not the gate's (safe mode on the corpus keeps words and order ≥ 70); the means are printed.
const { pdfPath, fileUrl } = require('./env.js');
const fs = require('fs'), path = require('path');
const { chromium } = require('./env.js').req('playwright');
const { score } = require('./score.js');
const { markupLoss } = require('./markup.js');
const LAB = path.join(__dirname, '..');
const KELK = require('./env.js').KELK, OUT = require('./env.js').OUT;

(async () => {
  const args = process.argv.slice(2), mi = args.indexOf('--mode');
  const mode = mi >= 0 ? args.splice(mi, 2)[1] : 'auto';
  if (!/^(auto|safe|full)$/.test(mode)) throw new Error('--mode: auto, safe or full');
  const realHeldout = args.includes('--real-heldout');
  const arg = args.find((a) => !a.startsWith('--'));
  if (realHeldout && arg) { console.error('--real-heldout takes no filter: its files are read as one mean'); process.exit(2); }
  const filter = arg ? new RegExp(arg) : null;
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(fileUrl(require('./env.js').labPage(KELK)));
  // (each file read where it is: a name the groups would place elsewhere is still found)
  // the PDFs of the held-out documents, wherever they lie (heldout.js, env.js heldSplit): only with --real-heldout,
  // and then only they
  const pdfs = require('./env.js').labPdfs();
  const split = require('./env.js').heldSplit();
  const held = new Set(split.heldout.map((x) => x.name));
  const where = {}; pdfs.forEach((x) => { if (held.has(x.name) === realHeldout) where[x.name] = x.file; });
  // a lab file read a second time with other options (3.15.0): an expect.json entry with `of` (the lab file) and `options`
  // (the importer's, over the lab's own) is a row of its own, named by its key — «driver-print~ask--decipher-titr-alone-fa»
  // reads that file with Settings → Scanned pages «Ask» (ocr: 'picture', the default), where the lab reads with OCR on
  const opts = {};
  if (!realHeldout) {
    const ex = JSON.parse(fs.readFileSync(path.join(LAB, 'expect.json'), 'utf8')).files || {};
    Object.keys(ex).filter((k) => ex[k].of && where[ex[k].of + '.pdf']).forEach((k) => { where[k + '.pdf'] = where[ex[k].of + '.pdf']; opts[k + '.pdf'] = ex[k].options || {}; });
  }
  const files = Object.keys(where).sort().filter((f) => !filter || filter.test(f));
  const rows = [], rules = {};      // r.rules per file (lib/pdf-import/thresholds.js) → _rules.json, read by rules.js and gate.js
  for (const f of files) {
    const b64 = fs.readFileSync(where[f]).toString('base64');
    const t0 = Date.now();
    const r = await page.evaluate(async ({ b64, mode, more }) => {
      const bin = atob(b64), u = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      try {
        // pictures kept, each as a short name (the crops themselves are not scored, where they land is); a page that is
        // one picture read with OCR (3.4: the lab runs with OCR on)
        const r = await PdfImporter.create(Object.assign({ images: 'markdown', onImage: (src, o) => 'img-' + o.page + '-' + o.index, ocr: 'read', mode }, more)).fromArrayBuffer(u.buffer);
        const q = (r.quality && r.quality.pages) || [];
        const cov = q.reduce((a, x) => [a[0] + x.covered, a[1] + x.glyphs], [0, 0]);
        return { markdown: r.markdown, html: r.html, messages: r.messages, pic: cov[1] ? cov[0] / cov[1] : 0, rules: r.rules, ladder: r.report && r.report.summary,
          // the report's finding codes (flags and notes): what expect.json is checked against (report-expect.js)
          // (and ocrRead: a page read with OCR — the report's own list, 3.4 —, and its pages' notes as ocr<Note>: ocrColumns)
          findings: r.report ? (r.report.flags || []).concat(r.report.notes || []).map((x) => x.code)
            .concat((r.report.ocr || []).some((x) => x.lines > 0) ? ['ocrRead'] : [])
            .concat([...new Set([].concat(...(r.report.ocr || []).map((x) => x.notes)))].filter((n) => n !== 'failed').map((n) => 'ocr' + n[0].toUpperCase() + n.slice(1))) : null };
      } catch (e) { return { error: e.stack || String(e) }; }
    }, { b64, mode, more: opts[f] || {} });
    const ms = Date.now() - t0;
    const name = f.replace(/\.pdf$/, '');
    if (r.error) { rows.push({ name, error: r.error.split('\n')[0] }); if (!realHeldout) console.log(name, 'ERROR', r.error.slice(0, 300)); continue; }
    // text wins over pictures: a Markdown line holding a picture and words is counted (mix, should be 0); the
    // pictures are taken out before scoring — the corpus Markdown has none
    if (r.rules) rules[name] = r.rules;
    const IMG = /!\[[^\]]*\]\(img-[\d-]+\)/g;
    const lines = r.markdown.split('\n');
    const figs = lines.reduce((n, l) => n + (l.match(IMG) || []).length, 0);
    const mix = lines.filter((l) => /!\[[^\]]*\]\(img-/.test(l) && l.replace(IMG, '').replace(/^[\s>|*+-]*(\d+[.)])?/, '').replace(/[\s|]/g, '') !== '').length;
    const md = r.markdown.replace(IMG, '').replace(/\n[ \t]*\n([ \t]*\n)+/g, '\n\n');
    if (!realHeldout) { fs.writeFileSync(path.join(OUT, name + '.md'), r.markdown); fs.writeFileSync(path.join(OUT, name + '.html'), r.html || ''); }
    const m = name.match(/--([\w-]+)$/);
    const src = m && path.join(LAB, 'corpus', m[1] + '.md');
    const row = { name, ms };
    // pages not given in full by the ladder (lib/pdf-import/ladder.js): none on the corpus in auto mode
    if (r.ladder && r.ladder.full < r.ladder.pages) row.demoted = r.ladder.pages - r.ladder.full;
    if (src && fs.existsSync(src)) {
      const want = fs.readFileSync(src, 'utf8');
      Object.assign(row, score(want, md));
      // links, outside the total: each [words](address) of the source found as such (F1) — the scorer reads words, and
      // a banner's lines that took the card's link under them read the same
      // (a bare address is a link to itself: Markdown renderers make it one, and the importer writes it out)
      const L = (t) => (t.match(/\[[^\]]+\]\([^)\s]+\)|https?:\/\/[^\s)\]]+/g) || []).map((x) => {
        if (x[0] !== '[') { x = x.replace(/[.,;:]+$/, ''); return '[' + x + '](' + x + ')'; }
        return x.replace(/\s+/g, ' ');
      }).map((x) => x.replace(/\/\)$/, ')').replace(/\]\((.+?)\/?\)$/, (m, u) => '](' + u.replace(/\/$/, '') + ')'));   // (a browser adds «/» to a bare host)
      const a = L(want), b = L(md);
      if (a.length || b.length) {
        const pool = b.slice(); let hit = 0;
        a.forEach((x) => { const i = pool.indexOf(x); if (i >= 0) { hit++; pool.splice(i, 1); } });
        row.links = a.length && b.length ? 2 * hit / (a.length + b.length) : 0;
      }
    }
    row.markup = markupLoss(r.html, r.markdown).lost;         // inline markup the Markdown lost (should be 0)
    row.pic = +r.pic.toFixed(4);                               // text under a cropped figure (r.quality): should be 0
    if (r.ladder && typeof r.ladder.conf === 'number') row.conf = r.ladder.conf;   // the report's confidence
    if (r.findings) row.findings = r.findings;                 // … and its finding codes (expect.json)
    row.mix = mix; row.figs = figs;                            // lines with a picture and words (should be 0); pictures
    rows.push(row);
  }
  if (realHeldout) {
    // the mean only (a crash counts 0, as in the fuzz): the gate compares it (TOL 1), nothing else of these files is
    // kept — a per-file score read once makes its document a dev document (tests/pdf-lab/HELDOUT.md)
    const errs = rows.filter((r) => r.error).length;
    const mean = (k) => {
      const v = rows.map((r) => (r.error ? (k === 'total' ? 0 : undefined) : r[k])).filter((x) => typeof x === 'number');
      return v.length ? +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(4) : null;
    };
    // files: the sorted names of the PDFs read (public, as the documents are: the gate compares like with like)
    const res = { at: new Date().toISOString(), n: rows.length, errors: errs, docs: split.docs.heldout, files: files.slice().sort(),
                  mean: { total: mean('total'), rtl: mean('rtl') } };
    const dir = path.join(OUT, 'real-heldout');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, '_scores.json'), JSON.stringify(res, null, 1));
    const p1 = (x) => (x === null ? '-' : (100 * x).toFixed(1));
    console.log('real-producer held-out — ' + res.n + ' PDFs of ' + res.docs.length + ' documents: mean total ' + p1(res.mean.total) +
      (res.mean.rtl === null ? '' : ' · rtl column ' + p1(res.mean.rtl)) + (errs ? ' · ' + errs + ' crash(es)' : '') + '\n(means only — tests/pdf-lab/HELDOUT.md)');
    if (errors.length) console.log('page errors:', errors.length);
    await browser.close();
    if (errs) process.exitCode = 1;
    return;
  }
  const pct = (x) => x === undefined ? '  -  ' : (100 * x).toFixed(1).padStart(5);
  console.log('name'.padEnd(46), 'words', 'order', ' head', ' list', ' tabl', ' code', 'quote', 'total', 'mkup', '  rtl', '  pic', 'mix', 'figs', ' lnk');
  rows.forEach((r) => {
    if (r.error) return console.log(r.name.padEnd(46), 'ERROR', r.error);
    console.log(r.name.padEnd(46), pct(r.recall), pct(r.order), pct(r.headings), pct(r.lists), pct(r.tables), pct(r.code), pct(r.quotes), pct(r.total), String(r.markup).padStart(4), pct(r.rtl), pct(r.pic), String(r.mix).padStart(3), String(r.figs).padStart(4), pct(r.links), r.ms + 'ms');
  });
  const ok = rows.filter((r) => !r.error && r.recall !== undefined), mean = (k) => ok.length ? (100 * ok.reduce((s, r) => s + (r[k] || 0), 0) / ok.length).toFixed(1) : '-';
  const dem = rows.filter((r) => r.demoted);
  console.log('\nmode ' + mode + ': ' + ok.length + ' scored, means words ' + mean('recall') + ' order ' + mean('order') + ' total ' + mean('total') +
    ' · files with pages not in full: ' + dem.length + (dem.length ? ' (' + dem.slice(0, 8).map((r) => r.name + ' ' + r.demoted).join(', ') + (dem.length > 8 ? ' …' : '') + ')' : ''));
  fs.writeFileSync(path.join(OUT, '_scores.json'), JSON.stringify(rows, null, 1));
  fs.writeFileSync(path.join(OUT, '_rules.json'), JSON.stringify(rules, null, 1));
  if (errors.length) console.log('page errors:', errors.slice(0, 5));
  await browser.close();
  if (rows.some((r) => r.error)) process.exitCode = 1;       // a crash fails the run (scores are the gate's: gate.js)
})();
