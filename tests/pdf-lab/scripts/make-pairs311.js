// Kelk 3.11.0's cards of label and value, and what stands near them, printed by Chromium. Text and numbers of our own, the
// repository's fonts.
//   cards-four-fa     four cards, two by two, label and value with no colon, one value that wraps
//   cards-colon-fa    two cards side by side, «label: value»
//   cards-one-en      one card, its value column ragged, left to right
//   contents-dots-fa  a contents page whose leaders are dotted rules — no table
//   numbers-fa        a right-to-left table with negative numbers, percents, and a column numbered «1-», «2-», «3-»
//   node scripts/make-pairs311.js   → pdf/pages/chrome-form--<doc>.pdf, corpus/<doc>.md
const fs = require('fs'), os = require('os'), path = require('path');
const { pdfPath, fileUrl, req, LAB, KELK } = require('./env.js');
const { chromium } = req('playwright');
const row = (r) => '| ' + r.join(' | ') + ' |', grid = (rows) => [row(rows[0]), '|' + ' --- |'.repeat(rows[0].length)].concat(rows.slice(1).map(row)).join('\n');
const val = (c) => /^[-+]?[\d.,/]+%?$/.test(c) ? `<bdi dir="ltr">${c}</bdi>` : c;
const p = (t) => ({ html: `<p>${t}</p>`, md: t }), h1 = (t) => ({ html: `<h1>${t}</h1>`, md: '# ' + t });
const cards = (cs, colon) => ({
  html: `<div class="cards n${cs.length}">${cs.map(([t, ps]) => `<div class="card"><h2>${t}</h2>` + (colon ? ps.map(([a, b]) => `<p class="pair">${a}: ${val(b)}</p>`).join('') : `<table>${ps.map(([a, b]) => `<tr><td>${a}</td><td>${val(b)}</td></tr>`).join('')}</table>`) + '</div>').join('')}</div>`,
  md: cs.map(([t, ps]) => '## ' + t + '\n\n' + (colon ? ps.map(([a, b]) => '- ' + a + ': ' + b).join('\n') : grid(ps))).join('\n\n') });
const C1 = ['مشخصات قایق', [['نام قایق', 'مرغ دریایی'], ['سال ساخت', '1398'], ['جنس بدنه', 'چوب گردو'], ['گنجایش', 'شش نفر']]], C2 = ['مشخصات کرایه', [['آغاز کرایه', '1405/04/11'], ['پایان کرایه', '1405/04/14'], ['اسکله', 'اسکله شمالی کنار فانوس دریایی و بازار ماهی‌فروش‌ها'], ['ناخدا', 'دارد']]],
  C3 = ['هزینه‌ها', [['کرایه سه روز', '9,600,000'], ['سوخت', '1,150,000'], ['جلیقه نجات', '0'], ['جمع', '10,750,000']]], C4 = ['سابقه', [['کرایه پیشین', '1404/06/02'], ['تخفیف', '10%'], ['آسیب', 'ندارد']]];
const DOCS = {
  'cards-four-fa': [h1('برگه کرایه قایق'), p('این برگه را هنگام تحویل قایق همراه داشته باشید.'), cards([C1, C2, C3, C4]), p('بهای سوخت بر پایه مصرف پایان سفر حساب می‌شود.')],
  'cards-colon-fa': [h1('برگه کرایه قایق'), cards([C1, C4], true), p('بهای سوخت بر پایه مصرف پایان سفر حساب می‌شود.')],
  'cards-one-en': [h1('Boat rental'), p('Please bring this slip to the pier.'), cards([['Your booking', [['Boat', 'Sea Gull'], ['From', '2026-07-02'], ['Pier', 'North pier, next to the lighthouse'], ['Paid', '215.00']]]]), p('Fuel is charged after the trip.')],
  'contents-dots-fa': [h1('دفترچه راهنمای قایق'), { html: [['آماده کردن قایق', '3'], ['راندن در آب آرام', '11'], ['گره‌های ساده', '18'], ['هوای بد', '27'], ['نگهداری در زمستان', '34']].map(([a, b]) => `<p class="toc"><span>${a}</span><i></i><span>${b}</span></p>`).join(''), md: 'آماده کردن قایق 3\n\nراندن در آب آرام 11\n\nگره‌های ساده 18\n\nهوای بد 27\n\nنگهداری در زمستان 34' }, p('این دفترچه هر سال پیش از آغاز فصل بازبینی می‌شود.')],
  'numbers-fa': (() => {
    const R = [['ردیف', 'اسکله', 'درآمد', 'تغییر', 'سهم'], ['1-', 'شمالی', '48,200', '-3.5', '41%'], ['2-', 'جنوبی', '31,750', '12.8', '27%'], ['3-', 'بندر کهنه', '-1,400', '-20', '-2%'], ['4-', 'ساحل شرقی', '40,050', '0.6', '34%']];
    return [h1('درآمد اسکله‌ها'), { html: `<table class="full">${R.map((r, i) => '<tr>' + r.map((c, k) => i ? `<td>${k ? val(c) : c}</td>` : `<th>${c}</th>`).join('') + '</tr>').join('')}</table>`, md: grid(R) }, p('رقم‌ها به هزار تومان است.')];
  })()
};
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kelk-pairs-')), zip = await require(path.join(KELK, 'vendor', 'jszip.min_3.10.2.js')).loadAsync(fs.readFileSync(path.join(LAB, '..', '..', 'assets', 'fonts', 'download', 'persian-fonts-ttf.zip')));
  let faces = '';
  for (const w of ['Regular', 'Bold']) { const f = path.join(tmp, w + '.ttf'); fs.writeFileSync(f, await zip.file('vazirmatn/Vazirmatn-' + w + '.ttf').async('nodebuffer')); faces += `@font-face{font-family:V;src:url("${fileUrl(f)}");font-weight:${w === 'Bold' ? 700 : 400}}`; }
  const b = await chromium.launch(), page = await b.newPage();
  for (const [name, parts] of Object.entries(DOCS)) {
    const en = /-en$/.test(name), f = path.join(tmp, name + '.html');
    fs.writeFileSync(f, `<!doctype html><html lang="${en ? 'en' : 'fa'}" dir="${en ? 'ltr' : 'rtl'}"><head><meta charset="utf-8"><title>${name}</title><style>${faces}@page{size:A4;margin:16mm}body{font:10.5pt/1.5 V;margin:0}h1{font-size:19pt}h2{font-size:13.5pt;margin:0 0 6px;border-bottom:2px solid #222}table{border-collapse:collapse;width:100%}td,th{padding:3px 0;text-align:start;vertical-align:top}
.full td,.full th{border:1px solid #333;padding:4px 8px}.cards{display:grid;gap:10px}.n2,.n4{grid-template-columns:1fr 1fr}.card{border:1px solid #444;border-radius:14px;padding:8px 14px}.card td:first-child{width:38%}.pair{margin:4px 0}.toc{display:flex;margin:4px 0}.toc i{flex:1;border-bottom:1px dotted #444;margin:0 6px 5px}</style></head><body>${parts.map((x) => x.html).join('\n')}</body></html>`);
    await page.goto(fileUrl(f)); await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: pdfPath('chrome-form--' + name + '.pdf'), preferCSSPageSize: true, printBackground: true });
    fs.writeFileSync(path.join(LAB, 'corpus', name + '.md'), parts.map((x) => x.md).join('\n\n') + '\n');
  }
  await b.close(); fs.rmSync(tmp, { recursive: true, force: true });
  console.log(Object.keys(DOCS).length + ' PDFs');
})();
