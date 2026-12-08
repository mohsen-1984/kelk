// Kelk 3.11.0's tables that are ruled in part, printed by Chromium: payslips (earnings beside deductions in one frame, each
// half's column rules stopping at its last item), invoices and a receipt. Text and numbers of our own, the repository's fonts.
//   payslip-few-fa      17 earnings, 6 deductions; the amount in words over the whole foot
//   payslip-more-fa     4 earnings, 11 deductions
//   payslip-two-fa      2 earnings, 1 deduction
//   payslip-wrap-fa     a label that wraps onto two lines, so the halves' rows no longer stand side by side (not read yet)
//   payslip-stacked-fa  earnings over deductions, a table each
//   payslip-text-en     a payslip between paragraphs, a list under it, left to right
//   invoice-rows-fa     rules between the rows only, an empty column, wrapped items
//   invoice-total-fa    a full grid, the total's label centred over five columns
//   invoice-cols-en     rules between the columns only, a total's label over four of them
//   receipt-shop-fa     label and value between row rules
//   node scripts/make-grids311.js   → pdf/pages/chrome-form--<doc>.pdf, corpus/<doc>.md
const fs = require('fs'), os = require('os'), path = require('path');
const { pdfPath, fileUrl, req, LAB, KELK } = require('./env.js');
const { chromium } = req('playwright');

const row = (r) => '| ' + r.join(' | ') + ' |', grid = (rows) => [row(rows[0]), '|' + ' --- |'.repeat(rows[0].length)].concat(rows.slice(1).map(row)).join('\n');
const td = (c, t, x) => `<${t || 'td'}${x || ''}>${/^[\d,./-]+$/.test(c) ? `<bdi dir="ltr">${c}</bdi>` : c || '&nbsp;'}</${t || 'td'}>`;
const tr = (r, t) => '<tr>' + r.map((c) => td(c, t)).join('') + '</tr>';
const table = (rows, cls) => `<table class="${cls}"><thead>${tr(rows[0], 'th')}</thead><tbody>${rows.slice(1).map((r) => tr(r)).join('')}</tbody></table>`;
const E = [['حقوق پایه', '84,300,000'], ['کمک مسکن', '9,000,000'], ['کمک خواربار', '14,000,000'], ['پاداش سالن', '3,250,000'], ['حق سرپرستی', '7,400,000'], ['کمک رفت و آمد', '2,800,000'], ['حق مهارت', '5,150,000'], ['پاداش فروش بلیت', '1,975,000'],
  ['کمک کتاب', '600,000'], ['کمک ورزش', '450,000'], ['شب‌کاری', '3,860,000'], ['جمعه‌کاری', '4,120,000'], ['تعمیر صحنه', '1,300,000'], ['کمک مهد کودک', '2,000,000'], ['حق راهنمایی', '990,000'], ['پاداش جشنواره', '6,500,000'], ['ساعت اضافه', '11,240,000']];
const D = [['بیمه پایه', '', '7,010,000'], ['مالیات ماه', '', '3,420,000'], ['صندوق تئاتر', '12,000,000', '1,000,000'], ['وام خرید ساز', '48,500,000', '2,500,000'], ['بیمه درمان', '', '890,000'], ['کمک به خیریه', '', '100,000'], ['وام ضروری', '9,000,000', '1,500,000'],
  ['قسط فروشگاه', '3,600,000', '600,000'], ['مساعده', '', '5,000,000'], ['حق عضویت', '', '50,000'], ['کسر کار', '', '320,000']];
const EN = [['Base pay', '3,180.00'], ['Housing', '240.00'], ['Evening shows', '415.50'], ['Guided tours', '96.00'], ['Overtime', '122.75']], DN = [['Income tax', '', '508.20'], ['Health plan', '', '88.00'], ['Bicycle loan', '640.00', '80.00']];
const slip = (h, e, d, foot) => {
  const half = (hd, rs) => `<div><table class="in">${tr(hd, 'th')}${rs.map((r) => tr(r)).join('')}</table></div>`;
  return { html: `<div class="slip">${half(h.slice(0, 2), e)}${half(h.slice(2), d)}</div>` + (foot ? `<p class="foot">${foot}</p>` : ''),
    md: grid([h].concat(Array.from({ length: Math.max(e.length, d.length) }, (_, i) => (e[i] || ['', '']).concat(d[i] || ['', '', ''])))) + (foot ? '\n\n' + foot : '') };
};
const HF = ['دریافتی‌ها', 'این ماه', 'کسرها', 'مانده', 'این ماه'], HE = ['Earnings', 'This month', 'Deductions', 'Balance', 'This month'];
const p = (t) => ({ html: `<p>${t}</p>`, md: t }), h1 = (t) => ({ html: `<h1>${t}</h1>`, md: '# ' + t }), h2 = (t) => ({ html: `<h2>${t}</h2>`, md: '## ' + t });
const T = (rows, cls) => ({ html: table(rows, cls), md: grid(rows) });
// a table whose last row's label stands over its first n columns
const total = (rows, cls, n) => { const l = rows[rows.length - 1]; return { html: table(rows.slice(0, -1), cls).replace('</tbody>', `<tr>${td(l[0], 'td', ` colspan="${n}" class="mid"`)}${l.slice(n).map((c) => td(c)).join('')}</tr></tbody>`), md: grid(rows) }; };
const IF = [['ردیف', 'کالا', 'شمار', 'قیمت', 'تخفیف', 'جمع'], ['1', 'پرده مخمل سرمه‌ای با آستر ضخیم برای سالن کوچک', '2', '18,400,000', '', '36,800,000'], ['2', 'پروژکتور LED', '4', '7,250,000', '', '29,000,000'], ['3', 'سیم رابط 20 متری با روکش لاستیکی برای پشت صحنه', '6', '940,000', '', '5,640,000'], ['4', 'چسب صحنه', '12', '85,000', '', '1,020,000']];
const IE = [['No', 'Item', 'Qty', 'Price', 'Amount'], ['1', 'Stage paint, matte black', '3', '24.50', '73.50'], ['2', 'Gaffer tape', '10', '6.20', '62.00'], ['3', 'Folding chair', '24', '18.00', '432.00'], ['Total', '', '', '', '567.50']];
const RC = [['فروشگاه', 'خانه نمایش'], ['شماره رسید', '70431'], ['تاریخ', '1405/03/22'], ['شمار بلیت', '3'], ['مبلغ پرداختی', '4,350,000']];
const P1 = 'این برگه هر ماه به کارکنان سالن داده می‌شود. اگر موردی در آن نادرست است تا پایان هفته به دفتر خبر دهید.';
const DOCS = {
  'payslip-few-fa': [h1('برگه حقوق خرداد'), p(P1), slip(HF, E, D.slice(0, 6), 'یکصد و چهل و چهار میلیون و سیزده هزار تومان به حساب شما واریز شد')],
  'payslip-more-fa': [h1('برگه حقوق تیر'), slip(HF, E.slice(0, 4), D), p(P1)],
  'payslip-two-fa': [h1('برگه حقوق مرداد'), p(P1), slip(HF, E.slice(0, 2), D.slice(2, 3))],
  'payslip-wrap-fa': [h1('برگه حقوق شهریور'), p(P1), slip(HF, [E[0], ['کمک هزینه رفت و آمد برای اجراهای بیرون از شهر در ماه گذشته', '5,700,000']].concat(E.slice(1, 6)), D.slice(0, 5))],
  'payslip-stacked-fa': [h1('برگه حقوق مهر'), h2('دریافتی‌ها'), T([['شرح', 'مبلغ']].concat(E.slice(0, 7)), 'full'), h2('کسرها'), T([['شرح', 'مانده', 'مبلغ']].concat(D.slice(0, 4)), 'full'), p(P1)],
  'payslip-text-en': [h1('Pay slip, October'), p('This slip is sent to the theatre staff every month. Please tell the office before the end of the week if something in it is wrong.'), slip(HE, EN, DN), p('Two things change next month:'),
    { html: '<ul><li>Evening shows start at eight</li><li>Tours run on Sundays only</li></ul>', md: '- Evening shows start at eight\n- Tours run on Sundays only' }],
  'invoice-rows-fa': [h1('فاکتور تجهیز سالن'), p('کالاها تا پایان هفته به در پشتی سالن تحویل داده می‌شوند.'), T(IF, 'rows'), p('پرداخت پس از تحویل انجام می‌شود.')],
  'invoice-total-fa': [h1('فاکتور تجهیز سالن'), total(IF.map((r) => r.slice(0, 4).concat(r.slice(5))).concat([['جمع کل', '', '', '', '72,460,000']]), 'full', 4), p('پرداخت پس از تحویل انجام می‌شود.')],
  'invoice-cols-en': [h1('Invoice for the stage'), p('The goods come to the back door on Friday.'), total(IE, 'cols', 4), p('Please pay within thirty days.')],
  'receipt-shop-fa': [h1('رسید خرید بلیت'), T(RC, 'rows half'), p('این رسید را تا پایان نمایش نگه دارید.')],
};
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kelk-grids-')), zip = await require(path.join(KELK, 'vendor', 'jszip.min_3.10.2.js')).loadAsync(fs.readFileSync(path.join(LAB, '..', '..', 'assets', 'fonts', 'download', 'persian-fonts-ttf.zip')));
  let faces = '';
  for (const w of ['Regular', 'Bold']) { const f = path.join(tmp, w + '.ttf'); fs.writeFileSync(f, await zip.file('vazirmatn/Vazirmatn-' + w + '.ttf').async('nodebuffer')); faces += `@font-face{font-family:V;src:url("${fileUrl(f)}");font-weight:${w === 'Bold' ? 700 : 400}}`; }
  const b = await chromium.launch(), page = await b.newPage();
  for (const [name, parts] of Object.entries(DOCS)) {
    const en = /-en$/.test(name), f = path.join(tmp, name + '.html');
    fs.writeFileSync(f, `<!doctype html><html lang="${en ? 'en' : 'fa'}" dir="${en ? 'ltr' : 'rtl'}"><head><meta charset="utf-8"><title>${name}</title><style>${faces}@page{size:A4;margin:16mm}body{font:10.5pt/1.5 V;margin:0}h1{font-size:18pt}h2{font-size:14pt}
table{border-collapse:collapse;width:100%}td,th{padding:4px 7px;text-align:start;vertical-align:top}.full td,.full th{border:1px solid #222}.rows tr>*{border-bottom:1px solid #777}.rows{border-top:1px solid #777}.half{width:60%}.cols td,.cols th{border-inline:1px solid #777}.mid{text-align:center!important}
.slip{display:flex;border:1px solid #000}.slip>div{width:46%}.slip>div+div{width:54%;border-inline-start:1px solid #000}.in th{border-bottom:1px solid #000}.in td,.in th{padding:2px 6px}.in tr>*+*{border-inline-start:1px solid #000}.foot{text-align:center}</style></head><body>${parts.map((x) => x.html).join('\n')}</body></html>`.replace('<table class="rows half"><thead>', '<table class="rows half"><tbody>').replace(/(<table class="rows half"><tbody>)(.*?)<\/thead><tbody>/, (m, a, r) => a + r.replace(/th>/g, 'td>').replace(/<th/g, '<td')));
    await page.goto(fileUrl(f)); await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: pdfPath('chrome-form--' + name + '.pdf'), preferCSSPageSize: true, printBackground: true });
    fs.writeFileSync(path.join(LAB, 'corpus', name + '.md'), parts.map((x) => x.md).join('\n\n') + '\n');
  }
  await b.close(); fs.rmSync(tmp, { recursive: true, force: true });
  console.log(Object.keys(DOCS).length + ' PDFs');
})();
