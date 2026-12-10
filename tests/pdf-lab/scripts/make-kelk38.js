// Kelk's own PDF of Persian lines that end in English (3.8.0): corpus/fa-end-punct.md through PdfBuilder as the app
// does it. A Persian line ending in an English word keeps its period outside the English run (endPunctuation), at the
// line's left end, as the HTML, DOCX and DOC outputs draw it too; so does a Persian sentence followed by a whole
// English sentence. The importer must read each line back in its order — Persian first — with the period at the end.
// Lines 1 and 2 read right; lines 3 and 4 (the second a designed cover's line) come back English first, the period in
// front, until fixed (docs/BACKLOG.md). The corpus file is its own expected Markdown.
//   node scripts/make-kelk38.js      → pdf/rtl/kelk--fa-end-punct.pdf
const { pdfPath, KELK, fileUrl } = require('./env.js');
const fs = require('fs'), path = require('path');
const { chromium } = require('./env.js').req('playwright');
const LAB = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch(); const page = await b.newPage();
  page.on('pageerror', (e) => console.log('pageerror', String(e).slice(0, 300)));
  await page.goto(fileUrl(KELK + '/tests/builder-suite.html'));
  for (const name of ['fa-end-punct']) {
    const md = fs.readFileSync(path.join(LAB, 'corpus', name + '.md'), 'utf8');
    const pdf = await page.evaluate(async (md) => {
      const h = DOMPurify.sanitize(marked.parse(md, { gfm: true }), { ADD_ATTR: ['target', 'dir', 'align'] });
      const bld = PdfBuilder.create();
      bld.registerFonts(window.PdfFonts || {});
      bld.setMeta({ title: '', author: '' });
      const blob = await bld.addFromHtml(h).toBlob();
      const u8 = new Uint8Array(await blob.arrayBuffer()); let s = '';
      for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
      return btoa(s);
    }, md);
    fs.writeFileSync(pdfPath('kelk--' + name + '.pdf'), Buffer.from(pdf, 'base64'));
    console.log('kelk--' + name + '.pdf');
  }
  await b.close();
})();
