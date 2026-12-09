// Kelk 3.11.0's borderless tables, lab results and title rows, printed by Chromium. Text and numbers of our own, the
// repository's fonts.
//   numbers-signs-fa   signs before numbers in right-to-left cells, drawn left to right and typed plainly
//   titles-groups-fa   an item list as Excel prints it: two title rows over all columns, the header under them, groups merged down
//   lab-result-en      a lab result with a rule under its header only: section bands, ranges over several lines, marked rows
//   lab-result-fa      the same in a right-to-left page, its signs before the numbers
//   lab-result-two-en  two result tables side by side under one line of text
//   lab-result-none-fa no rule at all
//   policy-cards-fa    two cards side by side: a title of two lines between two pictures, pairs, an address centred beside a value of three lines
//                      (its postal code on the last), a long label close to its value
//   amounts-cell-fa    a ruled table one of whose cells holds four amounts on one line: the report must call it doubtful
//   band-title-fa      (left for 3.12) a box of sections, one of them a tinted band holding its bold title and its text: a section,
//                      no quote
//   colon-card-fa      (left for 3.12) a card of «label :» fields, an address of two lines centred on its label, its postal code under
//                      it on the baseline of the next heading, and amounts whose last label is long
//   tail-row-fa        a striped table, right to left, its last row (untinted) alone at the top of the next page
//   request-form-fa    a test request: a box of field rows, a title in its first (a value of two lines centred on its row), a box of three
//                      fields on one line (a quote, right to left), a
//                      ruled table whose long names wrap and hold a word split at its mark («کم یّ»), then a line of two fields far apart, and a
//                      page number far from its label
//   decree-form-fa     a form of numbered fields in a box, three to a row between rules, not in columns (a form: each field an item), over a ruled table of amounts and numbered clauses
//   node scripts/make-borderless311.js   → pdf/pages/chrome-form--<doc>.pdf, corpus/<doc>.md
const fs = require('fs'), os = require('os'), path = require('path');
const { pdfPath, fileUrl, req, LAB, KELK } = require('./env.js');
const { chromium } = req('playwright');
const row = (r) => '| ' + r.join(' | ') + ' |', grid = (rows) => [row(rows[0]), '|' + ' --- |'.repeat(rows[0].length)].concat(rows.slice(1).map(row)).join('\n');
const esc = (c) => c.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>'), cell = (c) => c.replace(/</g, '\\<').replace(/~/g, '\\~').replace(/\n/g, '<br>');
const ltr = (c) => /\d/.test(c) && !/[\u0600-\u06FF]/.test(c) ? `<span dir="ltr" class="num">${esc(c)}</span>` : esc(c);
const p = (t) => ({ html: `<p>${t}</p>`, md: t }), h1 = (t) => ({ html: `<h1>${t}</h1>`, md: '# ' + t });
// a section band is a row of one string; a row whose first cell starts with «!» is marked
const table = (cls, rows) => ({
  html: `<table class="${cls}"><thead><tr>${rows[0].map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>${rows.slice(1).map((r) => typeof r === 'string' ? `<tr class="band"><td colspan="${rows[0].length}">${r}</td></tr>` : `<tr${r[0][0] === '!' ? ' class="mark"' : ''}>${r.map((c, k) => `<td>${ltr(k ? c : c.replace('!', ''))}</td>`).join('')}</tr>`).join('')}</table>`,
  md: grid([rows[0]].concat(rows.slice(1).map((r) => typeof r === 'string' ? ['**' + r + '**'].concat(rows[0].slice(1).map(() => '')) : r.map((c, k) => cell(k ? c : c.replace('!', '')))))) });
const EN = [['Test', 'Result', 'Unit', 'Normal range'], 'Pond water', ['Clarity', '84', 'cm', '60 - 120'], ['!Iron', '0.72', 'mg/l', '<0.30'], ['Oxygen', '8.1', 'mg/l', 'Summer: >5.0\nWinter: >7.5\nFrozen: >4.0'], ['Acidity', '7.4', 'pH', '6.5 - 8.5'], 'Well water', ['Hardness', '11.6', 'dH', '4.0 - 14.0'], ['!Nitrate', '63', 'mg/l', 'Adults: <50\nInfants: <10'], ['Salt', '38', 'mg/l', '<200'], ['Colour', 'Clear', '', 'Clear']];
const FA = [['آزمایش', 'نتیجه', 'یکا', 'محدوده مجاز'], 'آب برکه', ['شفافیت', '84', 'cm', '60 - 120'], ['!آهن', '0.72', 'mg/l', '<0.30'], ['اکسیژن', '8.1', 'mg/l', '≥5.0'], ['اسیدی بودن', '7.4', 'pH', '6.5 - 8.5'], 'آب چاه', ['سختی', '11.6', 'dH', '4.0 - 14.0'], ['!نیترات', '63', 'mg/l', '≤50'], ['نمک', '38', 'mg/l', '<200'], ['رنگ', 'بی‌رنگ', '', 'بی‌رنگ']];
const two = (a, b) => ({ html: `<div class="two">${a.html}${b.html}</div>`, md: a.md + '\n\n' + b.md });
const DOCS = {
  'numbers-signs-fa': (() => {
    const V = ['±3', '<15', '>240', '≤5', '≥10', '≈12', '=8', '√2', '10^9', '<15 mg/l'], R = [['اندازه', 'رسم چپ به راست', 'تایپ ساده']].concat(V.map((v, i) => ['نمونه ' + 'آبتثجچحخدر'[i], v, v === '10^9' ? '7' : v]));
    return [h1('علامت‌های پیش از عدد'), { html: `<table class="full">${R.map((r, i) => '<tr>' + r.map((c, k) => i ? `<td>${k === 1 ? `<bdi dir="ltr">${esc(c)}</bdi>` : esc(c)}</td>` : `<th>${c}</th>`).join('') + '</tr>').join('')}</table>`, md: grid(R.map((r) => r.map(cell))) }, p('هر علامت باید پیش از عدد خود بماند.')];
  })(),
  'titles-groups-fa': (() => {
    const G = [['گیاهان', [['بذر ریحان', 'بسته'], ['نشای گوجه', 'گلدان'], ['پیاز نرگس', 'عدد'], ['نهال انجیر', 'اصله']]], ['ابزار باغ و آبیاری', [['بیلچه دسته چوبی', 'عدد'], ['شلنگ 20 متری', 'حلقه'], ['آب‌پاش فلزی', 'عدد'], ['دستکش چرمی', 'جفت'], ['داس کوچک', 'عدد']]], ['خاک', [['خاک برگ الک شده', 'کیسه']]]];
    const T = ['اقلام پرمصرف باغ - سال 1405', 'خرید بهاره'];
    return [{ html: `<table class="full mid">${T.map((t) => `<tr><th colspan="3">${t}</th></tr>`).join('')}<tr><th>گروه</th><th>شرح</th><th>واحد</th></tr>${G.map(([g, rs]) => rs.map((r, i) => `<tr>${i ? '' : `<td rowspan="${rs.length}" class="grp">${g}</td>`}<td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')).join('')}</table>`,
      md: '**' + T[0] + '**\n\n**' + T[1] + '**\n\n' + grid([['گروه', 'شرح', 'واحد']].concat(...G.map(([g, rs]) => rs.map((r, i) => [i ? '' : g].concat(r))))) }];
  })(),
  'decree-form-fa': (() => {
    // one frame: a row of numbered items, rows of numbered fields (each number in another face, close to its label), then a ruled
    // table of amounts with a note beside all its rows, then numbered clauses in rows of one cell across
    const F = [[['نام خانوادگی', 'کوهستانی'], ['نام', 'آرمان'], ['شماره کارمندی', '40917']], [['نام پدر', 'بهرام'], ['محل تولد', 'بندر انزلی'], ['تاریخ تولد', '1370/02/14']],
      [['رشته', 'نقشه‌کشی ساختمان'], ['وضعیت تأهل', 'مجرد'], ['شمار فرزندان', '0']]];
    const A = [['حقوق پایه', '9000', '47,700,000'], ['فوق‌العاده شغل', '2100', '11,130,000'], ['کمک هزینه مسکن', '1500', '7,950,000'], ['کمک هزینه خوراک', '800', '4,240,000'], ['جمع', '', '71,020,000']];
    const C = ['مبلغ این برگه از آغاز ماه آینده و پس از کسر بیمه و مالیات پرداخت می‌شود.', 'هر دو طرف می‌توانند با یک ماه آگاهی پیشین این برگه را پایان دهند.'];
    const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
    let n = 3;
    const field = ([a, b]) => `<span class="fd"><span class="no">${fa(++n)}-</span><span>${a}: <b>${ltr(b)}</b></span></span>`;
    const note = 'با توجه به آیین‌نامه کارگاه، حقوق و مزایای شما به شرح زیر است.';
    const html = `<table class="frame"><tr><td colspan="4"><div class="row3"><span>۱- کارگاه نجاری شهر</span><span>۲- بخش ساخت و نصب</span><span>۳-</span></div></td></tr>` +
      F.map((r) => `<tr><td colspan="4"><div class="row3">${r.map(field).join('')}</div></td></tr>`).join('') +
      `<tr><td rowspan="${A.length + 1}" class="note">${fa(n + 1)}- شرح: ${note}</td><th>${fa(n + 2)}- حقوق و مزایا</th><th>ضریب</th><th>مبلغ (ریال)</th></tr>` +
      A.map((r) => `<tr>${r.map((c) => `<td>${ltr(c)}</td>`).join('')}</tr>`).join('') +
      C.map((c, k) => `<tr><td colspan="4">${fa(n + 3 + k)}- ${c}</td></tr>`).join('') + '</table>';
    n = 3;
    const md = '1- کارگاه نجاری شهر 2- بخش ساخت و نصب 3-\n\n' + F.map((r) => r.map(([a, b]) => `- ${++n}- ${a}: **${b}**`).join('\n')).join('\n') +
      `\n\n${n + 1}- شرح: ${note}\n\n` + grid([[`${n + 2}- حقوق و مزایا`, 'ضریب', 'مبلغ (ریال)']].concat(A)) + '\n\n' + C.map((c, k) => `${n + 3 + k}- ${c}`).join('\n\n');
    return [h1('برگه کارگزینی کارکنان کارگاه'), { html, md }];
  })(),
  'policy-cards-fa': (() => {
    const pair = (a, b, cls) => `<div class="pr${cls ? ' ' + cls : ''}"><b>${a}</b><span>${b}</span></div>`;
    const A = [['نوع قایق', 'بادبانی'], ['سال ساخت', '1398'], ['رنگ', 'سفید و آبی']], B = [['پوشش بدنه', '4,000,000,000 ریال'], ['پوشش موتور', '900,000,000 ریال'], ['پوشش سرنشینان قایق', '2,500,000,000 ریال']];
    const addr = 'بندر انزلی، خیابان ساحلی، کوچه مرجان<br>اسکله شمالی، پلاک 12، کد پستی:<br><span class="num">4314718230</span>';
    const html = `<div class="cards2"><div class="card"><img class="logo r" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGNgYPj/n4GBgYGBgYGBAQAyfgP/x1FvBwAAAABJRU5ErkJggg=="><img class="logo" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGNgYPj/n4GBgYGBgYGBAQAyfgP/x1FvBwAAAABJRU5ErkJggg=="><h2>برگه بیمه قایق<br>و سرنشینان آن</h2>${A.map(([a, b]) => pair(a, ltr(b))).join('')}${pair('نشانی', addr, 'mid')}<h3>پوشش‌ها</h3>${B.map(([a, b]) => pair(a, b, a.length > 14 ? 'long' : '')).join('')}</div>` +
      `<div class="card"><h2>نگهداری</h2>${[['جای نگهداری', 'اسکله شمالی'], ['شمار بازدید', '4 بار در سال'], ['بازدید پسین', '1405/06/01']].map(([a, b]) => pair(a, ltr(b))).join('')}</div></div>`;
    // (the labels are bold: a table's first row is its header, written plain)
    const tb = (rs) => grid([rs[0]].concat(rs.slice(1).map(([a, b]) => ['**' + a + '**', b])));
    const md = '## برگه بیمه قایق و سرنشینان آن\n\n' + tb(A.concat([['نشانی', 'بندر انزلی، خیابان ساحلی، کوچه مرجان اسکله شمالی، پلاک 12، کد پستی: 4314718230']])) + '\n\n### پوشش‌ها\n\n' + tb(B) +
      '\n\n## نگهداری\n\n' + tb([['جای نگهداری', 'اسکله شمالی'], ['شمار بازدید', '4 بار در سال'], ['بازدید پسین', '1405/06/01']]);
    return [h1('بیمه‌نامه'), { html, md }];
  })(),
  'amounts-cell-fa': (() => {
    const R = [['شرح', 'مبلغ'], ['کرایه قایق', '9,600,000'], ['سوخت، جلیقه، طناب و لنگر', '1,150,000 240,000 85,000 410,000'], ['جمع', '11,485,000']];
    return [h1('هزینه سفر'), { html: `<table class="full">${R.map((r, i) => '<tr>' + r.map((c) => i ? `<td>${c}</td>` : `<th>${c}</th>`).join('') + '</tr>').join('')}</table>`, md: grid(R) }];
  })(),
  'band-title-fa': (() => {
    const html = `<p>باشگاه باغبانی برای اعضای خود دو ابزار ساده فراهم کرده است.</p><div class="bandbox"><h4>دفترچه یادداشت</h4><p>هر عضو یادداشت‌های باغ را در دفترچه خود می‌نویسد.</p><div class="tint"><h4>تابلوی پیام</h4><p>در این بخش هر عضو می‌تواند پیامی بگذارد تا دیگران آن را ببینند.</p></div></div>`;
    const md = 'باشگاه باغبانی برای اعضای خود دو ابزار ساده فراهم کرده است.\n\n**دفترچه یادداشت**\n\nهر عضو یادداشت‌های باغ را در دفترچه خود می‌نویسد.\n\n**تابلوی پیام**\n\nدر این بخش هر عضو می‌تواند پیامی بگذارد تا دیگران آن را ببینند.';
    return [{ html, md }];
  })(),
  'colon-card-fa': (() => {
    const pr = (a, b) => `<div class="cp"><b>${a} :</b><span>${b}</span></div>`;
    const html = `<div class="cards2"><div class="card"><h2>بیمه‌نامه قایق</h2>${pr('نام دارنده', 'باشگاه قایق‌رانی')}${pr('شماره تماس', '<span class="num">013-44270915</span>')}<div class="cp mid"><b>نشانی</b><span>بندر انزلی، خیابان ساحلی، کوچه مرجان<br>اسکله شمالی، پلاک 12، کد پستی:</span></div><div class="post"><span class="num">4314718230</span><h3>پوشش‌ها</h3></div>
${[['پوشش بدنه', '4,000,000,000 ریال'], ['پوشش موتور', '900,000,000 ریال'], ['پوشش سرنشینان و ناخدا', '2,500,000,000 ریال']].map(([a, b]) => `<div class="pr"><span>${a}</span><span>${b}</span></div>`).join('')}</div><div class="card"><h2>نگهداری</h2>${pr('جای نگهداری', 'اسکله شمالی')}${pr('بازدید پسین', '1405/06/01')}</div></div>`;
    const md = '# بیمه‌نامه قایق\n\n- **نام دارنده :** باشگاه قایق‌رانی\n- **شماره تماس :** 013-44270915\n- **نشانی** بندر انزلی، خیابان ساحلی، کوچه مرجان اسکله شمالی، پلاک 12، کد پستی: 4314718230\n\n## پوشش‌ها\n\n' +
      grid([['پوشش بدنه', '4,000,000,000 ریال'], ['پوشش موتور', '900,000,000 ریال'], ['پوشش سرنشینان و ناخدا', '2,500,000,000 ریال']]) + '\n\n# نگهداری\n\n- **جای نگهداری :** اسکله شمالی\n- **بازدید پسین :** 1405/06/01';
    return [{ html, md }];
  })(),
  'tail-row-fa': (() => {
    const R = [['ردیف', 'نیاز', 'راه'], ['1', 'نگهداری بذرها در جای خشک', 'قفسه‌های چوبی با کیسه‌های پارچه‌ای و برچسب سال برداشت برای هر کیسه، دور از نور و رطوبت انبار'],
      ['2', 'آبیاری منظم در تابستان', 'لوله‌کشی قطره‌ای با زمان‌سنج ساده که هر روز پیش از برآمدن آفتاب و پس از غروب آب می‌دهد و آب کمتری هدر می‌رود'],
      ['3', 'کود طبیعی برای باغچه‌ها', 'گودال کمپوست در گوشه باغ برای برگ‌های خشک و پوست میوه‌ها که پس از شش ماه خاکی نرم و سیاه می‌دهد'],
      ['4', 'آموزش اعضای تازه', 'نشست‌های ماهانه در گلخانه با نمایش کار و یک دفترچه کوچک از کارهای هر فصل که به هر عضو داده می‌شود'],
      ['5', 'نگهداری ابزارها', 'جای آویز ابزار در انبار با نام هر ابزار و دفتر امانت که هر کس ابزاری می‌برد نام خود را در آن بنویسد'],
      ['6', 'جمع‌آوری آب باران', 'دو بشکه بزرگ زیر ناودان گلخانه با شیر پایین برای پر کردن آب‌پاش‌ها']];
    const P = 'باشگاه باغبانی محله هر سال نیازهای باغ را بررسی می‌کند و برای هر کدام راهی ساده و کم‌هزینه پیشنهاد می‌دهد. این گزارش نیازهای امسال را با راه پیشنهادی هر یک نشان می‌دهد و پس از بررسی در نشست سالانه اعضا به کار گرفته می‌شود.';
    return [h1('نیازهای باغ'), { html: Array(11).fill(`<p>${P}</p>`).join(''), md: Array(11).fill(P).join('\n\n') },
      { html: `<table class="zeb">${R.map((r, i) => '<tr>' + r.map((c) => i ? `<td>${ltr(c)}</td>` : `<th>${c}</th>`).join('') + '</tr>').join('')}</table>`, md: grid(R) }, p('همه راه‌ها پیش از پایان بهار آماده می‌شوند.')];
  })(),
  'request-form-fa': (() => {
    const T = ['سنجش کم یّ آهن - Fe - 2201-4 در آب چاه', 'سنجش کم یّ نیترات - NO3 - 3307-2 در آب آشامیدنی', 'سنجش کم یّ سختی کل - TH - 1180-9 در آب لوله‌کشی', 'شمارش باکتری - CFU - 4415-6 در نمونه برکه', 'سنجش کم یّ کلر آزاد - CL - 2290-1 در آب استخر', 'سنجش کم یّ سولفات - SO4 - 3012-8 در آب چاه', 'سنجش کم یّ فلوراید - F - 1703-5 در آب آشامیدنی', 'سنجش کم یّ کدورت - NTU - 2655-0 در آب برکه', 'سنجش کم یّ منگنز - Mn - 3390-7 در آب چاه', 'سنجش کم یّ مس - Cu - 1847-2 در لوله‌های کهنه'];
    const F = [['نام درخواست‌کننده', 'باشگاه باغبانی'], ['نوع نمونه', 'آب'], ['کد رهگیری', '51804']];
    const H = ['ردیف', 'عنوان آزمایش', 'تعداد', 'روش'];
    const cellbox = (a, b) => `<span class="pair"><span>${a} :</span><span>${ltr(b)}</span></span>`;
    const B = [[['', 'سامانه درخواست آزمایش آب'], ['تاریخ صدور', '1405/03/02']], [['نام آزمایشگاه', 'آب‌سنج شمال'], ['شماره پروانه', '7724']], [['نوع نمونه', 'آب'], ['روش نگهداری', 'یخچال در دمای<br>چهار درجه']]];
    return [{ html: `<div class="box">${B.map((r) => '<div class="row">' + r.map(([a, b]) => a ? `<span class="lb">${a} :</span><span class="vl">${/<br>/.test(b) ? b : ltr(b)}</span>` : `<span class="mid">${b}</span>`).join('') + '</div>').join('')}</div>
<div class="fbox">${F.map(([a, b]) => `<span>${a} : ${ltr(b)}</span>`).join('')}</div>
<table class="full req"><tr>${H.map((h) => `<th>${h}</th>`).join('')}</tr>${T.map((t, i) => `<tr><td>${i + 1}</td><td>${t}</td><td>1</td><td></td></tr>`).join('')}</table>
<div class="sbox"><span>توضیحات :<span class="gap">ندارد</span></span><span>امضای آزمایشگاه :</span></div><div class="foot">شماره صفحه :<span class="gap">۱</span></div>`,
      md: '- سامانه درخواست آزمایش آب\n- تاریخ صدور : 1405/03/02\n- نام آزمایشگاه : آب‌سنج شمال\n- شماره پروانه : 7724\n- نوع نمونه : آب\n- روش نگهداری : یخچال در دمای چهار درجه\n\n' + F.map(([a, b]) => `> ${a} : ${b}`).join('\n>\n') + '\n\n' + grid([H].concat(T.map((t, i) => [String(i + 1), t, '1', '']))) +
        '\n\nتوضیحات : ندارد\n\nامضای آزمایشگاه :\n\nشماره صفحه : 1' }];
  })(),
  'lab-result-en': [h1('Water report'), p('Samples taken on 2026-05-14 by the garden club.'), table('head', EN), p('Marked rows are outside their range.')],
  'lab-result-fa': [h1('گزارش آزمایش آب'), p('نمونه‌ها را باشگاه باغبانی در 1405/02/24 برداشته است.'), table('head', FA), p('ردیف‌های رنگی بیرون از محدوده‌اند.')],
  'lab-result-two-en': [h1('Water report'), p('The pond at the left, the well at the right, both taken on the same morning.'), two(table('head', [EN[0]].concat(EN.slice(2, 6).map((r) => r.map((c) => c.replace(/\n[^]*/, ''))))), table('head', [EN[0]].concat(EN.slice(7).map((r) => r.map((c) => c.replace(/\n[^]*/, '')))))), p('Marked rows are outside their range.')],
  'lab-result-none-fa': [h1('گزارش آزمایش آب'), p('نمونه‌ها را باشگاه باغبانی در 1405/02/24 برداشته است.'), table('none', FA.filter((r) => typeof r !== 'string').map((r) => r.map((c) => c.replace('!', '')))), p('گزارش بعدی در پایان تابستان نوشته می‌شود.')]
};
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kelk-borderless-')), zip = await require(path.join(KELK, 'vendor', 'jszip.min_3.10.2.js')).loadAsync(fs.readFileSync(path.join(LAB, '..', '..', 'assets', 'fonts', 'download', 'persian-fonts-ttf.zip')));
  let faces = '';
  for (const w of ['Regular', 'Bold']) { const f = path.join(tmp, w + '.ttf'); fs.writeFileSync(f, await zip.file('vazirmatn/Vazirmatn-' + w + '.ttf').async('nodebuffer')); faces += `@font-face{font-family:V;src:url("${fileUrl(f)}");font-weight:${w === 'Bold' ? 700 : 400}}`; }
  const b = await chromium.launch(), page = await b.newPage();
  for (const [name, parts] of Object.entries(DOCS)) {
    if (process.argv[2] && process.argv[2] !== name) continue;
    const en = /-en$/.test(name), f = path.join(tmp, name + '.html');
    fs.writeFileSync(f, `<!doctype html><html lang="${en ? 'en' : 'fa'}" dir="${en ? 'ltr' : 'rtl'}"><head><meta charset="utf-8"><title>${name}</title><style>${faces}@page{size:A4;margin:16mm}body{font:10pt/1.5 V;margin:0}h1{font-size:19pt}table{border-collapse:collapse;width:100%}td,th{padding:3px 8px;text-align:start;vertical-align:top}
.full td,.full th{border:1px solid #333;padding:4px 8px}.mid td,.mid th{text-align:center}.mid .grp{vertical-align:middle;width:16%}.head thead th{border-bottom:1.5px solid #222}.band td{font-weight:700;background:#e4e8ee}.mark td{background:#fbe3c8}.num{display:inline-block}.two{display:grid;grid-template-columns:1fr 1fr;gap:26px;font-size:8.5pt}.two td,.two th{padding:3px 4px}.tb{display:flex;gap:40px;margin:14px 0}.tb .box{flex:1;border:1px solid #444;padding:8px}.tot .pr{justify-content:space-between}.sig{display:flex;justify-content:space-between;margin-top:30px}.bandbox{border-bottom:1px solid #999;margin:8px 0}.bandbox h4,.out{margin:6px 8px;font-size:10pt}.bandbox p{margin:6px 8px}.tint{background:#e8f0dc;padding:2px 0}.cp{display:flex;margin:3px 0}.cp b{flex:0 0 30%}.cp.mid{align-items:center}.post{display:flex;justify-content:space-between;align-items:baseline;flex-direction:row-reverse}.post h3{margin:0;font-size:12pt}.pr{justify-content:space-between}.cards2{display:grid;grid-template-columns:1fr 1fr;gap:14px}.card{border:1px solid #444;border-radius:14px;padding:8px 14px}.card h2{font-size:13pt;margin:4px 0 8px}.card .logo{float:left;width:44px;height:44px;margin:12px 4px 4px}.card .logo.r{float:right}.card h3{font-size:12pt;margin:10px 0 4px;border-bottom:2px solid #222}.pr{display:flex;margin:3px 0}.pr b{flex:0 0 34%}.pr.long b{white-space:nowrap}.pr.mid{align-items:center}.zeb td,.zeb th{padding:10px 8px;vertical-align:top}.zeb tr:nth-child(even) td{background:#e6dcdc}.zeb tr{break-inside:avoid}.zeb td:first-child{width:8%}.zeb td:nth-child(2){width:28%;border-inline-end:1px solid #999}.box{border:1px solid #333;margin-bottom:10px}.box .row{display:flex;align-items:center;border-bottom:1px solid #333;padding:10px 8px}.box .row:last-child{border:0}.box span{flex:1}.box .lb{flex:0 0 18%}.box .mid{flex:2;text-align:center}.hbox{display:flex;border:1px solid #333;margin-bottom:10px}.hbox>div{flex:1;padding:8px;border-inline-start:1px solid #333}.hbox>div:first-child{border:0}.hbox .mid{text-align:center}.pair{display:flex;justify-content:space-between}.fbox{border:1px solid #333;padding:8px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 20px;margin-bottom:10px}.req td:nth-child(2){width:46%}.sbox{display:flex;justify-content:space-between;padding:10px 8px 40px;margin-top:10px}.gap{margin-inline-start:5em}.foot{text-align:center;margin-top:30px}.foot .gap{margin-inline-start:2.5em}.frame{border:1px solid #333}.frame td,.frame th{border:1px solid #333;padding:4px 8px}.frame{width:100%}.frame .row3{display:flex;justify-content:space-between;padding-inline-end:20%}.fd .no{font-family:'DejaVu Sans';font-size:9pt;margin-inline-end:3px}.note{width:28%;vertical-align:top}</style></head><body>${parts.map((x) => x.html).join('\n')}</body></html>`);
    await page.goto(fileUrl(f)); await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: pdfPath('chrome-form--' + name + '.pdf'), preferCSSPageSize: true, printBackground: true });
    fs.writeFileSync(path.join(LAB, 'corpus', name + '.md'), parts.map((x) => x.md).join('\n\n') + '\n');
  }
  await b.close(); fs.rmSync(tmp, { recursive: true, force: true });
  console.log(Object.keys(DOCS).length + ' PDFs');
})();
