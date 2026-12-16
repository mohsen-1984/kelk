// Kelk 3.15.0's forms printed by Chromium, text and numbers of our own, Vazirmatn (the repository's font zip):
//   · slip-*-fa: payslips as a web page prints them — a header table of «label: value» fields, earnings beside deductions
//     (the cells in the middle of their row, as HTML sets them), the totals in a grid under them, the amount in words in
//     its last row. Four of them, drawn from four axes — which half has a label that wraps
//     onto two lines, whether a wrapped row's other cells sit in its middle or at its top, whether the PDF is tagged (a
//     desktop browser's print) and whether a header value wraps. Earnings and deductions are one table of six columns,
//     ruled between its columns only, each row an earning beside a deduction:
//       slip-tagged-mid-fa    a deduction wraps, middle, tagged, a header value wraps (one row of all the lines, the
//                             header fields twice);
//       slip-tagged-top-fa    an earning wraps, top, tagged;
//       slip-plain-mid-fa     a deduction wraps, middle, untagged, a header value wraps;
//       slip-tagged-even-fa   nothing wraps, tagged: the control (read right);
//   · invoice-boxes-fa: an invoice — a table of items, then a box of totals at the left beside a box «payment» with a title
//     bar at the right, two signatures and a thank-you line under both, an address «… طبقه 3- پلاک 13» (the totals came
//     after the signatures, the payment box as a quote, «3-» as «-3»);
//   · insurance-cards-fa: a policy's four cards in two rows, «label value» lines, values that wrap, a card's number alone
//     under its table: the last card comes as a quote, its labels and values run together;
//   · picture-page-fa: two pages, the second a title in text over a picture of printed text (no text layer under it):
//     it should be offered to OCR as a page that is one picture is.
//   node scripts/make-forms315.js   → pdf/pages/chrome-form--<doc>.pdf, corpus/<doc>.md
const fs = require('fs'), os = require('os'), path = require('path');
const { pdfPath, fileUrl, req, LAB, KELK } = require('./env.js');
const { chromium } = req('playwright');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const num = (c) => /^[\d,./:-]+$/.test(c) ? `<bdi dir="ltr">${c}</bdi>` : esc(c);
const row = (r) => '| ' + r.join(' | ') + ' |', grid = (rows) => [row(rows[0]), '|' + ' --- |'.repeat(rows[0].length)].concat(rows.slice(1).map(row)).join('\n');

// ---- payslips ------------------------------------------------------------------------------------------------------
const HEAD = [['نام و نام خانوادگی:', 'سارا نیک‌پور'], ['شماره کارمندی:', '4127'], ['شماره ملی:', '0012345678'],
  ['مرکز هزینه:', 'اداره کتابخانه‌های عمومی شهر و شعبه‌های تازه گشایش یافته در شهرک غرب'], ['شماره حساب:', '6037201148'], ['شماره بیمه:', '52190344']];
const EARN = [['حقوق پایه', '', '64,200,000'], ['کمک هزینه مسکن', '', '9,000,000'], ['کمک هزینه خواربار', '', '11,000,000'],
  ['فوق العاده شغل', '', '8,350,000'], ['اضافه کاری', '', '6,120,000'], ['کمک هزینه اولاد', '', '4,500,000'], ['تفاوت تطبیق', '', '485,000']];
const DED = [['بیمه تامین اجتماعی سهم کارمند', '', '7,490,000'], ['مالیات', '', '5,310,000'], ['بیمه عمر سهم کارمند', '', '1,230,000'],
  ['صندوق قرض الحسنه کارکنان', '5,000,000', '5,000,000'], ['وام صندوق کارکنان', '36,000,000', '3,000,000']];
const WRAP_E = 'کمک هزینه رفت و آمد برای ماموریت‌های بیرون از شهر در ماه گذشته', WRAP_D = 'بیمه تکمیلی سهم کارمند و خانواده بیمه تکمیلی شرکت سال 1405';
const FOOT = [['ایام کارکرد', 'اضافه کار عادی', 'جمع کل حقوق و مزایا', 'جمع کل کسورات', 'قابل پرداخت'], ['30', '42:00:00', '103,655,000', '22,030,000', '81,625,000']];
const WORDS = 'هشتاد و یک میلیون و ششصد و بیست و پنج هزار ریال';
function slip(o) {
  const earn = EARN.slice(), ded = DED.slice();
  if (o.wrap === 'earn') earn.splice(2, 0, [WRAP_E, '', '2,400,000']);
  if (o.wrap === 'ded') ded.splice(3, 0, [WRAP_D, '', '3,000,000']);
  const head = HEAD.map(([k, v], i) => i === 3 && !o.headWrap ? [k, 'اداره کتابخانه‌های عمومی'] : [k, v]);
  const rows = [['شرح مزایا', 'معوقه', 'جاری', 'شرح کسورات', 'معوقه / مانده', 'جاری']];
  for (let i = 0; i < Math.max(earn.length, ded.length); i++) rows.push((earn[i] || ['', '', '']).concat(ded[i] || ['', '', '']));
  const html = `<div class="top"><h1>کتابخانه عمومی شهر</h1><p>صورت حساب حقوق و مزایا - مهر 1405</p></div>
<table class="head">${[0, 3].map((i) => '<tr>' + head.slice(i, i + 3).map(([k, v]) => `<td>${k} ${num(v)}</td>`).join('') + '</tr>').join('')}</table>
<table class="main"><thead><tr>${rows[0].map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map((r) => '<tr>' + r.map((c, i) => `<td class="${i % 3 ? 'n' : 'l'}">${num(c)}</td>`).join('') + '</tr>').join('')}</tbody></table>
<table class="foot">${FOOT.map((r, k) => '<tr>' + r.map((c) => `<td${k ? '' : ' class="lab"'}>${num(c)}</td>`).join('') + '</tr>').join('')}<tr><td colspan="5" class="words">${WORDS}</td></tr></table>`;
  const md = ['# کتابخانه عمومی شهر', 'صورت حساب حقوق و مزایا - مهر 1405', head.map(([k, v]) => `- ${k} ${v}`).join('\n'), grid(rows), grid(FOOT.concat([[WORDS, '', '', '', '']]))].join('\n\n');
  const css = `.top{text-align:center}h1{font-size:15pt;margin:0}.top p{margin:2px 0 8px}
table{border-collapse:collapse;width:100%}.head td{padding:2px 6px;width:33%}.main{border:1px solid #000}.main th{border:1px solid #000;padding:2px 6px}
.main td{padding:1px 6px;vertical-align:${o.valign};border-inline:1px solid #000}.main td.n{width:11%}.main td.l{width:28%}.main{font-size:9pt}
.foot{margin-top:10px}.foot td{border:1px solid #000;text-align:center;padding:2px}.foot .lab,.words{font-weight:bold}`;
  return { html, md, css, tagged: o.tagged };
}
const DOCS = {
  'slip-tagged-mid-fa': slip({ wrap: 'ded', valign: 'middle', tagged: true, headWrap: true }),
  'slip-tagged-top-fa': slip({ wrap: 'earn', valign: 'top', tagged: true, headWrap: false }),
  'slip-plain-mid-fa': slip({ wrap: 'ded', valign: 'middle', tagged: false, headWrap: true }),
  'slip-tagged-even-fa': slip({ wrap: null, valign: 'middle', tagged: true, headWrap: false })
};

// ---- the invoice ---------------------------------------------------------------------------------------------------
{
  const items = [['1', 'میز کنفرانس گرد با رویه چوب گردو', '1 عدد', '182,000,000', '0', '182,000,000'], ['2', 'کابل برق 3 متری', '4 عدد', '1,200,000', '0', '4,800,000'],
    ['3', 'صندلی گردان', '6 عدد', '14,500,000', '0', '87,000,000'], ['4', 'نصب و راه اندازی', '1 عدد', '9,000,000', '0', '9,000,000']];
  const tot = [['جمع', '282,800,000 ریال'], ['جمع تخفیف ها', '0 ریال'], ['مالیات', '0 ریال'], ['قابل پرداخت', '282,800,000 ریال']];
  const H = ['', 'شرح', 'تعداد', 'مبلغ (ریال)', 'تخفیف', 'جمع'];
  DOCS['invoice-boxes-fa'] = {
    css: `h1{text-align:center;font-size:16pt;margin:0}.sub{text-align:center;margin:0}.addr{text-align:center;font-size:9pt}
.parties{display:flex;justify-content:space-between;border-top:1px solid #999;padding-top:6px}.parties p{margin:2px 0}
table{border-collapse:collapse;width:100%}.items th{border-bottom:1px solid #999;text-align:start}.items td{border-bottom:1px solid #ddd;padding:3px}
.boxes{display:flex;justify-content:space-between;margin-top:18px}.tot{width:40%;border:1px solid #999}.tot td{padding:4px 8px}.tot td+td{text-align:end}
.pay{width:45%;border:1px solid #999;height:110px}.pay .bar{border-bottom:1px solid #999;padding:4px 8px;font-weight:bold}.pay p{padding:10px 8px;margin:0}
.signs{display:flex;justify-content:space-around;margin-top:40px;font-weight:bold}.signs span:last-child{font-weight:normal}`,
    html: `<h1>فاکتور فروش</h1><p class="sub">فروشگاه لوازم اداری نگین</p><p class="addr">نشانی: مجتمع آفتاب طبقه <bdi>3-</bdi> پلاک 13</p>
<div class="parties"><div><p>شماره فاکتور: <b>${num('48213')}</b></p><p>تاریخ فاکتور: <b>${num('1405/08/18')}</b></p></div><div><p><b>خریدار: اداره کتابخانه‌های عمومی</b></p><p>شماره تماس: ${num('0213318400')}</p></div></div>
<table class="items"><tr>${H.map((h) => `<th>${h}</th>`).join('')}</tr>${items.map((r) => '<tr>' + r.map((c) => `<td>${num(c)}</td>`).join('') + '</tr>').join('')}</table>
<div class="boxes"><div class="pay"><div class="bar">اطلاعات پرداخت</div><p>شماره شبا IR120170000000110022334455</p></div>
<table class="tot">${tot.map((r) => '<tr>' + r.map((c) => `<td>${num(c)}</td>`).join('') + '</tr>').join('')}</table></div>
<div class="signs"><span>امضای خریدار</span><span>امضای فروشنده</span><span>از خرید شما سپاسگزاریم</span></div>`,
    md: ['# فاکتور فروش', '## فروشگاه لوازم اداری نگین', 'نشانی: مجتمع آفتاب طبقه 3- پلاک 13',
      '- شماره فاکتور: **48213**\n- **خریدار: اداره کتابخانه‌های عمومی**\n- تاریخ فاکتور: **1405/08/18**\n- شماره تماس: 0213318400',
      grid([H].concat(items)), '**اطلاعات پرداخت**', 'شماره شبا IR120170000000110022334455', grid(tot), '**امضای خریدار** **امضای فروشنده** از خرید شما سپاسگزاریم'].join('\n\n')
  };
}

// ---- the policy's cards ---------------------------------------------------------------------------------------------
{
  const C1 = [['شماره بیمه نامه', '31210701/05/078288'], ['از ساعت 24 روز', '1405/09/15'], ['تا ساعت 24 روز', '1406/09/15'],
    ['نشانی', 'یزد، بلوار جمهوری، کوچه لاله 10، نبش نرگس 3، پلاک 62 واحد 3، کد پستی 8915734621']];
  const C2 = [['نوع خودرو', 'سواری'], ['سیستم خودرو', 'سواری هاچ بک مدل نمونه'], ['سال ساخت', '1402'], ['رنگ', 'سفید روغنی']];
  const C3 = [['حق بیمه ثالث', '105,132,000'], ['حق بیمه مازاد مالی', '17,637,570'], ['جمع کل به عدد', '43,212,264'],
    ['جمع کل به حروف', 'چهل و سه میلیون و دویست و دوازده هزار و دویست و شصت و چهار ریال']];
  const C4 = [['شماره بیمه نامه سال قبل', '04/2342/2342/10/416'], ['تاریخ انقضاء', '1405/09/15'], ['بیمه گر سال قبل', 'بیمه نمونه']];
  const card = (t, rs, extra) => `<div class="card"><h2>${t}</h2><table>${rs.map(([k, v]) => `<tr><th>${k}</th><td>${num(v)}</td></tr>`).join('')}</table>${extra || ''}</div>`;
  const T = ['مشخصات بیمه نامه', 'مشخصات خودرو', 'محاسبه حق بیمه به ریال', 'سابقه بیمه نامه'];
  DOCS['insurance-cards-fa'] = {
    css: `.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.card{border:1px solid #666;border-radius:14px;padding:8px 12px;font-size:9.5pt}
h2{font-size:12pt;margin:0 0 4px}table{border-collapse:collapse}th{text-align:start;font-weight:normal;padding:1px 6px 1px 0;width:110px;vertical-align:top}td{padding:1px;width:150px}
.no{text-align:center;margin:6px 0 0}`,
    html: `<h1 style="font-size:14pt;text-align:center">بیمه نامه شخص ثالث</h1><div class="grid">${card(T[0], C1)}${card(T[1], C2)}${card(T[2], C3, '<p class="no">0</p>')}${card(T[3], C4)}</div>`,
    md: ['# بیمه نامه شخص ثالث'].concat([C1, C2, C3, C4].map((rs, i) => `## ${T[i]}\n\n` + grid(rs) + (i === 2 ? '\n\n0' : ''))).join('\n\n')
  };
}

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kelk-forms-')), zip = await require(path.join(KELK, 'vendor', 'jszip.min_3.10.2.js')).loadAsync(fs.readFileSync(path.join(LAB, '..', '..', 'assets', 'fonts', 'download', 'persian-fonts-ttf.zip')));
  let faces = '';
  for (const w of ['Regular', 'Bold']) { const f = path.join(tmp, w + '.ttf'); fs.writeFileSync(f, await zip.file('vazirmatn/Vazirmatn-' + w + '.ttf').async('nodebuffer')); faces += `@font-face{font-family:V;src:url("${fileUrl(f)}");font-weight:${w === 'Bold' ? 700 : 400}}`; }
  const b = await chromium.launch(), page = await b.newPage();
  const doc = (name, css, body) => { const f = path.join(tmp, name + '.html'); fs.writeFileSync(f, `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>${name}</title><style>${faces}@page{size:A4;margin:14mm}body{font:10pt/1.5 V;margin:0}${css}</style></head><body>${body}</body></html>`); return f; };
  for (const [name, d] of Object.entries(DOCS)) {
    await page.goto(fileUrl(doc(name, d.css, d.html))); await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: pdfPath('chrome-form--' + name + '.pdf'), preferCSSPageSize: true, printBackground: true, tagged: !!d.tagged });
    fs.writeFileSync(path.join(LAB, 'corpus', name + '.md'), d.md + '\n');
  }
  // the picture page: printed text made a picture (a screenshot of its own page), under a title in text
  const P1 = 'این دفترچه شرایط عمومی بیمه نامه را برای بیمه گذار شرح می‌دهد. شرایط خاص هر بیمه نامه در صفحه دوم آمده است.';
  const PIC = ['1- در صورت وقوع حادثه، راننده باید در کوتاه ترین زمان به نزدیک ترین شعبه بیمه خبر دهد.',
    '2- خسارت تنها با گزارش کارشناس بیمه و مدارک کامل پرداخت می‌شود.', '3- بیمه گذار باید هر تغییر در نشانی خود را به بیمه گر اطلاع دهد.',
    '4- مدت اعتبار این بیمه نامه یک سال است و پس از آن باید تمدید شود.'];
  // (two pictures, each half of the text, one under the other: together they cover most of the page, as a leaflet
  // scanned in parts)
  await page.setViewportSize({ width: 700, height: 470 });
  const shots = [];
  for (const [k, part] of [PIC.slice(0, 2), PIC.slice(2)].entries()) {
    await page.goto(fileUrl(doc('pic' + k, 'body{font-size:15pt;line-height:2.4;padding:30px 20px}', part.map((t) => `<p style="margin:0 0 14px">${t}</p>`).join(''))));
    await page.evaluate(() => document.fonts.ready);
    const png = path.join(tmp, 'pic' + k + '.png'); await page.screenshot({ path: png }); shots.push(png);
  }
  await page.goto(fileUrl(doc('picture-page-fa', 'h2{font-size:14pt;margin:0 0 6px}img{width:100%;display:block}.pb{break-before:page}', `<h1>شرایط بیمه نامه</h1><p>${P1}</p><h2 class="pb">اهم شرایط بیمه نامه</h2>${shots.map((f) => `<img src="${fileUrl(f)}">`).join('')}`)));
  await page.evaluate(() => Promise.all([document.fonts.ready].concat(Array.from(document.images).map((i) => i.decode()))));
  await page.pdf({ path: pdfPath('chrome-form--picture-page-fa.pdf'), preferCSSPageSize: true, printBackground: true });
  fs.writeFileSync(path.join(LAB, 'corpus', 'picture-page-fa.md'), ['# شرایط بیمه نامه', P1, '## اهم شرایط بیمه نامه'].concat(PIC).join('\n\n') + '\n');
  await b.close(); fs.rmSync(tmp, { recursive: true, force: true });
  console.log(Object.keys(DOCS).length + 1 + ' PDFs');
})();
