/**
 * The real files of a few cases, built as the golden harness builds them (tests/golden/build.js: the builder suite in
 * headless Chromium), for a look by eye — CI's builders job uploads them as the artifact `designed-files` (3.8.0: the
 * designed cover, to open the DOC in Word):
 *
 *   node tests/golden/files.js --cases designed-cover[,…] --out DIR
 *     → DIR/<case>.docx, <case>.doc (MHTML, Word opens it), <case>.pdf, <case>.html
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { openSuite } = require('./build.js');

function args() {
  const a = process.argv.slice(2), o = { cases: ['designed-cover'], out: 'designed-files' };
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--cases') o.cases = a[++i].split(',').filter(Boolean);
    else if (a[i] === '--out') o.out = path.resolve(a[++i]);
  }
  return o;
}

(async () => {
  const o = args();
  fs.mkdirSync(o.out, { recursive: true });
  const s = await openSuite();
  let fail = 0;
  for (const name of o.cases) {
    const r = await s.page.evaluate(async (name) => {
      const FONTS = { bidi: 'Vazirmatn', latin: 'Vazirmatn', code: 'Vazir Code Hack' };
      const c = CORPUS.find((x) => x.name === name);
      if (!c) return { error: 'no case ' + name };
      const html = DOMPurify.sanitize(c.html || marked.parse(c.md, { gfm: true }), { ADD_ATTR: ['target', 'dir', 'align'] });
      const make = (B, kind) => {
        const b = B.create();
        if (kind === 'pdf') b.registerFonts(window.PdfFonts || {});
        if (kind === 'html') b.registerWebFonts(window.KelkWebFonts || {});
        b.configure({ fonts: FONTS, toc: null });
        if (c.setup) c.setup(b);
        return b.addFromHtml(html);
      };
      const b64 = async (blob) => {
        const u8 = new Uint8Array(await blob.arrayBuffer());
        let t = '';
        for (let i = 0; i < u8.length; i += 0x8000) t += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
        return btoa(t);
      };
      return {
        docx: await b64(await make(DocxBuilder, 'docx').toBlob()),
        pdf: await b64(await make(PdfBuilder, 'pdf').toBlob()),
        doc: await make(WordHtmlBuilder, 'doc').toMhtml(),
        html: await make(HtmlBuilder, 'html').toHtml()
      };
    }, name);
    if (r.error) { console.log('FAIL  ' + r.error); fail++; continue; }
    fs.writeFileSync(path.join(o.out, name + '.docx'), Buffer.from(r.docx, 'base64'));
    fs.writeFileSync(path.join(o.out, name + '.pdf'), Buffer.from(r.pdf, 'base64'));
    fs.writeFileSync(path.join(o.out, name + '.doc'), r.doc);
    fs.writeFileSync(path.join(o.out, name + '.html'), r.html);
    console.log(name + ': .docx .doc .pdf .html → ' + o.out);
  }
  if (s.errors.length) { s.errors.forEach((e) => console.log('FAIL  page error: ' + e)); fail += s.errors.length; }
  await s.close();
  process.exit(fail ? 1 : 0);
})();
