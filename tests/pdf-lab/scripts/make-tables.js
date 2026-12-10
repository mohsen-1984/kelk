// The table sets (3.11.0): tables in many shapes, drawn by seeded random and printed by Chromium — payslips, invoices, receipts,
// lab orders and results, policy cards, bank statements, school marks, reports, and pages that hold no table at all.
//   node scripts/make-tables.js [dev|heldout] [count]   → fuzz/tables-<split>/<name>.pdf, <name>.md (its key), manifest.json
// The fuzz sets (make-fuzz.js) dress nine documents in many styles; their tables are always the same few. Here the table
// itself varies: how many rows and columns, which rules are drawn, the fills, the cells, what stands beside it.
// Same seed, same PDF (with the same Chromium and fonts). 150 files a split, every family equally often.
// dev is for work; heldout is for judgement: only its means are read (run-tables.js; HELDOUT.md holds here too).
// All text and numbers are ours, made here. The keys follow Kelk's standing rules (docs/BACKLOG.md): a value merged across columns
// written once, the two halves of one ruled frame one table, a one-column striped table a heading and a list (3.11.0),
// «label: value» pairs list items, label and value with no colon a table of two columns.
// What Word, iText or a report tool draw otherwise is in hand-made lab files (pdf/producers), not here.
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('./env.js').req('playwright');
const { FUZZ, KELK, fileUrl } = require('./env.js');

const GENERATOR = 1;                                       // raise it when a seed draws another PDF
const SPLITS = { dev: { base: 1, count: 150 }, heldout: { base: 500001, count: 150 } };
const FAMILIES = ['payslip', 'invoice', 'receipt', 'laborder', 'labresult', 'policy', 'bank', 'marks', 'report', 'notable'];

function rng(seed) {                                       // mulberry32, as make-fuzz.js
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ── words (ours) ───────────────────────────────────────────────────────
const W = {
  fa: {
    earn: 'حقوق پایه,کمک مسکن,پاداش ماه,کمک غذا,حق سرپرستی,بن خرید,حق نوبت کاری,کمک سفر,حق تخصص,پاداش سالانه,کمک کتاب,حق مهارت,کمک ورزش,اضافه کار,حق تلفن,کمک مهد,تفاوت ماه پیش',
    cut: 'بیمه پایه,مالیات ماه,وام مسکن,وام خودرو,صندوق کارکنان,بیمه درمان,قسط فروشگاه,مساعده,کسر کار,حق عضویت,وام ضروری,کمک خیریه,بیمه عمر,سایر موارد',
    goods: 'دفتر صد برگ,کابل USB,میز چوبی,چراغ مطالعه,کیف مدرسه,لیوان سفالی,باتری قلمی,ماوس Nova,کاغذ A4,صندلی تاشو,خودکار آبی,چسب نواری,قاب عکس,ساعت دیواری',
    tests: 'قند ناشتا,چربی خون,آهن,کلسیم,ویتامین D,اوره,کراتینین,پتاسیم,سدیم,روی,منیزیم,فسفر', long: 'نمونه باید صبح و پیش از صبحانه گرفته شود,تحویل در محل با هماهنگی تلفنی انجام می‌شود,این مورد پس از بازبینی دوباره ثبت شده است',
    pairs: 'رنگ خودرو,سال ساخت,ظرفیت,نوع کاربری,مدت قرارداد,محل صدور,شماره پرونده,سهم مشتری,تخفیف سالانه,مبلغ نهایی,شماره قبلی,نام شعبه', vals: 'سفید,شخصی,پنج نفر,یک سال,شعبه مرکزی,بدون تغییر',
    bank: 'واریز نقدی,خرید کارتی,انتقال به حساب,قبض برق,قبض آب,سود ماهانه,برداشت نقدی,خرید اینترنتی', subj: 'ریاضی,علوم,فارسی,تاریخ,هنر,ورزش,زبان انگلیسی,جغرافیا,کار و فناوری', people: 'سارا,نیما,مریم,آرش,لیلا,کاوه,نرگس,پویا,هستی,سامان',
    city: 'تبریز,شیراز,رشت,یزد,کرمان,ساری,اهواز,همدان,قزوین,بوشهر,زنجان,سمنان',
    h: { n: 'ردیف', item: 'شرح', qty: 'تعداد', price: 'قیمت واحد', off: 'تخفیف', sum: 'جمع', total: 'جمع کل', earn: 'دریافتی‌ها', cut: 'کسرها', due: 'ماه پیش', now: 'این ماه', rest: 'مانده', test: 'نام آزمایش', res: 'نتیجه', unit: 'واحد', range: 'محدوده', note: 'توضیح', use: 'هنگام', way: 'شیوه', date: 'تاریخ', in: 'واریز', out: 'برداشت', name: 'نام', city: 'شهر', share: 'سهم', change: 'تغییر', avg: 'میانگین' },
    titles: 'گزارش ماه,خلاصه موارد,فهرست اصلی,بخش نخست,موارد ثبت‌شده,جزئیات سند,اطلاعات پایه,نمای کلی',
    para: 'این سند برای آگاهی خوانندگان آماده شده است و هر ماه یک بار بازبینی می‌شود. اگر موردی نیاز به اصلاح دارد آن را به دفتر خبر دهید.|اعداد این بخش از گزارش‌های روزانه گرفته شده‌اند و پس از پایان ماه نهایی می‌شوند. نسخه کامل آن در بایگانی نگهداری می‌شود.|کارکنان دفتر هر روز تا ساعت چهار عصر پاسخگوی پرسش‌های شما هستند و برای مراجعه نیازی به وقت قبلی نیست.',
    items: 'نسخه چاپی را نگه دارید|پیش از امضا همه موارد را بخوانید|برای پرسش با دفتر تماس بگیرید', contact: 'تلفن,رایانامه,وب‌سایت', toc: 'پیشگفتار,روش کار,یافته‌ها,پیشنهادها,پیوست'
  },
  ar: {
    earn: 'الراتب الأساسي,بدل السكن,مكافأة الشهر,بدل الطعام,بدل الإشراف,بدل النقل,بدل المهارة,مكافأة سنوية,بدل الكتب,عمل إضافي,بدل الهاتف,فرق الشهر السابق',
    cut: 'حصة التأمين,ضريبة الشهر,قرض السكن,قرض السيارة,صندوق الموظفين,تأمين العلاج,سلفة,رسم العضوية,قرض عاجل,تبرع',
    goods: 'دفتر مئة ورقة,كابل USB,طاولة خشب,مصباح مكتب,حقيبة مدرسة,كوب فخار,بطارية صغيرة,ورق A4,كرسي قابل للطي,قلم أزرق,إطار صورة,ساعة حائط',
    tests: 'سكر الصيام,الدهون,الحديد,الكالسيوم,فيتامين D,اليوريا,الصوديوم,الزنك,المغنيسيوم,الفوسفور', long: 'تؤخذ العينة صباحا قبل تناول الفطور,يتم التسليم في المكان بعد الاتصال بالهاتف,سجل هذا البند من جديد بعد المراجعة',
    pairs: 'لون السيارة,سنة الصنع,السعة,نوع الاستخدام,مدة العقد,مكان الإصدار,رقم الملف,حصة العميل,خصم سنوي,المبلغ النهائي,الرقم السابق,اسم الفرع', vals: 'أبيض,شخصي,خمسة ركاب,سنة واحدة,الفرع الرئيسي,بلا تغيير',
    bank: 'إيداع نقدي,شراء بالبطاقة,تحويل إلى حساب,فاتورة الكهرباء,فاتورة الماء,ربح شهري,سحب نقدي', subj: 'الرياضيات,العلوم,التاريخ,الفن,الرياضة,الجغرافيا,الحاسوب', people: 'سلمى,كريم,ليلى,عمر,هدى,سامي,نور,رامي',
    city: 'عمان,تونس,الرباط,حلب,البصرة,صور,أسوان,وهران,صفاقس,المنامة',
    h: { n: 'رقم', item: 'البيان', qty: 'العدد', price: 'سعر الوحدة', off: 'الخصم', sum: 'المجموع', total: 'المجموع الكلي', earn: 'المستحقات', cut: 'الخصومات', due: 'متأخر', now: 'حالي', rest: 'الباقي', test: 'اسم الفحص', res: 'النتيجة', unit: 'الوحدة', range: 'المدى', note: 'ملاحظة', use: 'وقت الاستعمال', way: 'طريقة الاستعمال', date: 'التاريخ', in: 'إيداع', out: 'سحب', name: 'الاسم', city: 'المدينة', share: 'الحصة', change: 'التغير', avg: 'المعدل' },
    titles: 'تقرير الشهر,ملخص البنود,القائمة الرئيسية,القسم الأول,تفاصيل المستند,معلومات أساسية,نظرة عامة',
    para: 'أعد هذا المستند لعلم القراء ويراجع مرة كل شهر. إذا احتاج بند إلى تصحيح فأخبروا المكتب بذلك.|أخذت أرقام هذا القسم من التقارير اليومية وتصبح نهائية بعد نهاية الشهر. وتحفظ النسخة الكاملة في الأرشيف.|يجيب موظفو المكتب عن أسئلتكم كل يوم حتى الساعة الرابعة عصرا ولا تحتاج الزيارة إلى موعد سابق.',
    items: 'احتفظوا بالنسخة المطبوعة|اقرؤوا جميع البنود قبل التوقيع|اتصلوا بالمكتب عند السؤال', contact: 'هاتف,بريد,موقع', toc: 'مقدمة,طريقة العمل,النتائج,المقترحات,ملحق'
  },
  en: {
    earn: 'Base pay,Housing,Monthly bonus,Meals,Lead allowance,Travel,Shift pay,Skill pay,Yearly bonus,Books,Overtime,Phone,Childcare,Last month',
    cut: 'Insurance,Income tax,Home loan,Car loan,Staff fund,Health plan,Store credit,Advance,Union fee,Short loan,Charity,Life cover',
    goods: 'Notebook,USB cable,Oak table,Desk lamp,School bag,Clay mug,AA battery,Nova mouse,A4 paper,Folding chair,Blue pen,Sticky tape,Photo frame,Wall clock',
    tests: 'Glucose,Total lipids,Iron,Calcium,Vitamin D,Urea,Creatinine,Potassium,Sodium,Zinc,Magnesium,Phosphorus', long: 'Take the sample in the morning before breakfast,Delivery on site after a phone call,Entered again after the second review',
    pairs: 'Car color,Year built,Seats,Use,Term,Issued at,File number,Customer share,Yearly discount,Final amount,Previous number,Branch', vals: 'White,Private,Five people,One year,Main branch,No change',
    bank: 'Cash deposit,Card purchase,Transfer out,Power bill,Water bill,Monthly interest,Cash withdrawal,Web purchase', subj: 'Math,Science,History,Art,Sports,Geography,Music,Computing', people: 'Sara,Tom,Mary,Alan,Lily,Karl,Nora,Paul,Hope,Sam',
    city: 'Leeds,Porto,Ghent,Turin,Graz,Cork,Basel,Malmo,Lyon,Bergen,Bath,Split',
    h: { n: 'No', item: 'Item', qty: 'Qty', price: 'Unit price', off: 'Discount', sum: 'Amount', total: 'Total', earn: 'Earnings', cut: 'Deductions', due: 'Overdue', now: 'Current', rest: 'Balance', test: 'Test', res: 'Result', unit: 'Unit', range: 'Range', note: 'Note', use: 'When', way: 'How', date: 'Date', in: 'Paid in', out: 'Paid out', name: 'Name', city: 'City', share: 'Share', change: 'Change', avg: 'Average' },
    titles: 'Monthly report,Summary of items,Main list,First part,Document details,Basic information,Overview',
    para: 'This document was prepared for its readers and is reviewed once a month. If something needs to be corrected, please tell the office about it.|The numbers in this part come from the daily reports and become final after the end of the month. The full version is kept in the archive.|The office answers your questions every day until four in the afternoon, and no appointment is needed for a visit.',
    items: 'Keep the printed copy|Read every item before you sign|Call the office with your questions', contact: 'Phone,Mail,Site', toc: 'Preface,Method,Findings,Proposals,Appendix'
  }
};
const list = (L, k) => W[L][k].split(',');

// ── one sample ─────────────────────────────────────────────────────────
// the drawn style; then a list of parts [{ html, md }] that make the page and its key
function drawStyle(seed, i) {
  const r = rng(seed), pick = (a) => a[Math.floor(r() * a.length)];
  const s = { seed, family: FAMILIES[i % FAMILIES.length], lang: pick(['fa', 'fa', 'fa', 'en', 'en', 'ar']) };
  s.rules = pick(['full', 'full', 'rows', 'cols', 'rowbox', 'double', 'headrule', 'none']);
  s.fill = pick(['none', 'none', 'zebra', 'head', 'headwhite', 'mark']);
  s.rows = pick(['1', '2-4', '5-12', '5-12', '13-25', '26-40']);
  s.wrap = pick(['no', 'no', 'some']); s.empty = pick(['no', 'no', 'cells', 'column']); s.total = pick(['no', 'span']);
  s.pad = pick(['tight', 'normal', 'normal', 'roomy']); s.size = pick([9, 10, 11, 12]);
  s.context = pick(['plain', 'tight', 'heading', 'list', 'quote', 'picture', 'footnote', 'twocol']);
  s.layout = pick(['single', 'single', 'single', 'stacked', 'beside']);
  s.align = pick(['start', 'center', 'numend']); s.digits = pick(['ascii', 'native']);
  // (B Nazanin is a Persian face: it draws an Arabic ي and ة with its Persian glyphs — a font's matter, not a table's)
  s.font = pick(s.lang === 'en' ? ['Liberation Sans', 'Liberation Serif', 'DejaVu Sans', 'Carlito'] : s.lang === 'ar' ? ['T Vazirmatn', 'T Sahel'] : ['T Vazirmatn', 'T Sahel', 'T Nazanin']);
  s.variant = pick(['a', 'b', 'c']);
  // a table without rules or fills has only its gaps: no tight cells there
  if (s.rules === 'none' && s.pad === 'tight') s.pad = 'normal';
  s.tagged = pick(['yes', 'no']);
  return { s, r };
}

function build(s, r) {
  const L = s.lang, H = W[L].h, pick = (a) => a[Math.floor(r() * a.length)], int = (a, b) => a + Math.floor(r() * (b - a + 1));
  const native = (t) => s.digits === 'native' && L !== 'en' ? t.replace(/\d/g, (d) => String.fromCharCode((L === 'fa' ? 0x6F0 : 0x660) + +d)) : t;
  const num = (t) => ({ t, num: true });                   // a number, drawn left to right, whole
  const amount = () => num((int(1, 99) * pick([10, 1000, 1000, 100000]) + int(0, 999)).toLocaleString('en-US'));
  const date = () => num(L === 'en' ? `2026-${String(int(1, 12)).padStart(2, '0')}-${String(int(10, 28))}` : `140${int(1, 5)}/${String(int(1, 12)).padStart(2, '0')}/${int(10, 28)}`);
  const cellText = (c) => c === null || c === undefined ? '' : typeof c === 'object' ? c.t : String(c);
  const cellHtml = (c) => { const t = cellText(c); return !t ? '&nbsp;' : c.num ? `<bdi dir="ltr">${native(t)}</bdi>` : native(t); };
  const row = (cs) => '| ' + cs.map(cellText).join(' | ') + ' |';
  const mdTable = (rows) => [row(rows[0]), '|' + rows[0].map(() => ' --- |').join('')].concat(rows.slice(1).map(row)).join('\n');
  const nRows = () => { const m = s.rows.split('-').map(Number); return m.length > 1 ? int(m[0], m[1]) : m[0]; };
  const take = (k, n) => { const a = list(L, k), o = int(0, a.length - 1); return Array.from({ length: n }, (_, i) => a[(o + i) % a.length]); };
  const maybeLong = (t) => s.wrap === 'some' && r() < 0.3 ? t + ' - ' + pick(list(L, 'long')) : t;
  const title = () => pick(list(L, 'titles'));

  // a table from its rows (the first its header); span: the last row's label over its first `span` columns
  const table = (rows, o) => {
    o = o || {};
    const th = rows[0], body = rows.slice(1), mark = s.fill === 'mark' && body.length > 2 ? int(0, body.length - 1) : -1;
    const td = (c, tag) => `<${tag} class="${c && c.num ? 'num' : ''}">${cellHtml(c)}</${tag}>`;
    const html = `<table class="t ${s.rules} f-${s.fill}${o.cls ? ' ' + o.cls : ''}"><thead><tr>${th.map((c) => td(c, 'th')).join('')}</tr></thead><tbody>${body.map((cs, i) => {
      const last = o.span && i === body.length - 1;
      return `<tr${i === mark ? ' class="mark"' : ''}>${last ? `<td colspan="${o.span}">${cellHtml(cs[0])}</td>` + cs.slice(o.span).map((c) => td(c, 'td')).join('') : cs.map((c) => td(c, 'td')).join('')}</tr>`;
    }).join('')}</tbody></table>`;
    return { html, md: mdTable(rows) };
  };
  const heading = (t, lv) => ({ html: `<h${lv || 2}>${t}</h${lv || 2}>`, md: '#'.repeat(lv || 2) + ' ' + t });
  const para = (t, cls) => ({ html: `<p${cls ? ` class="${cls}"` : ''}>${t}</p>`, md: t });
  const paras = W[L].para.split('|');

  // the family's table: rows, and a total's span
  const grid = () => {
    const n = Math.max(1, nRows()), blank = s.empty === 'cells' ? () => r() < 0.25 : () => false, emptyCol = s.empty === 'column';
    const f = s.family;
    if (f === 'invoice') {
      const full = s.variant !== 'c', rows = [[H.n, H.item, H.qty, H.price].concat(full ? [H.off] : [], [H.sum])];
      take('goods', n).forEach((g, i) => rows.push([num(String(i + 1)), maybeLong(g), num(String(int(1, 20))), amount()].concat(full ? [emptyCol || blank() ? null : num('0')] : [], [amount()])));
      if (s.total === 'span') { const w = rows[0].length; rows.push([H.total].concat(Array(w - 2).fill(null), [amount()])); return { rows, span: w - 1 }; }
      return { rows };
    }
    if (f === 'laborder') {
      const rows = [[H.n, H.test, H.qty, H.use, H.way]];
      take('tests', n).forEach((t, i) => rows.push([num(String(i + 1)), maybeLong(t), num(String(int(1, 3))), emptyCol || blank() ? null : pick(list(L, 'vals')), emptyCol ? null : pick(list(L, 'vals'))]));
      return { rows };
    }
    if (f === 'labresult') {
      const rows = [[H.test, H.res, H.unit, H.range]];
      take('tests', n).forEach((t) => { const a = int(1, 90); rows.push([t, num((a + r()).toFixed(1)), num(pick(['mg/dL', 'g/dL', 'U/L', '%', 'fL'])), blank() ? null : num(a + '-' + (a + int(5, 60)))]); });
      return { rows };
    }
    if (f === 'bank') {
      const rows = [[H.date, H.item, H.out, H.in, H.rest]];
      take('bank', n).forEach((t) => { const o = r() < 0.5; rows.push([date(), maybeLong(t), o ? amount() : null, o ? null : amount(), amount()]); });
      return { rows };
    }
    if (f === 'marks') {
      const sub = take('subj', int(2, Math.min(7, list(L, 'subj').length))), rows = [[H.name].concat(sub, [H.avg])];
      take('people', n).forEach((p) => rows.push([p].concat(sub.map(() => blank() ? null : num(String(int(8, 20)))), [num((int(80, 199) / 10).toFixed(1))])));
      return { rows };
    }
    const rows = [[H.city, H.sum, H.share, H.change].concat(s.variant === 'a' ? [H.note] : [])];
    take('city', n).forEach((c) => rows.push([c, amount(), num(int(1, 99) + '%'), num((r() < 0.4 ? '-' : '') + int(1, 30) + '.' + int(1, 9))].concat(s.variant === 'a' ? [emptyCol || blank() ? null : maybeLong(pick(list(L, 'vals')))] : [])));
    return { rows };
  };

  const parts = [];
  if (s.family === 'payslip') {
    // earnings beside deductions in one frame, the counts their own: one table of both halves
    const e = int(1, 17), d = int(1, 14), dueE = s.variant !== 'c', half = (k, n, due) => take(k, n).map((t) => [t].concat(due ? [r() < 0.4 ? amount() : null] : [], [amount()]));
    const A = half('earn', Math.min(e, list(L, 'earn').length), dueE), B = half('cut', Math.min(d, list(L, 'cut').length), true);
    s.rows = A.length + '+' + B.length;
    const ha = [H.earn].concat(dueE ? [H.due] : [], [H.now]), hb = [H.cut, H.rest, H.now], k = Math.max(A.length, B.length);
    const rows = [ha.concat(hb)]; for (let i = 0; i < k; i++) rows.push((A[i] || ha.map(() => null)).concat(B[i] || hb.map(() => null)));
    const inner = (h, rs, head) => `<table class="in">${head ? '<tr>' + h.map((c) => `<th>${c}</th>`).join('') + '</tr>' : ''}${rs.map((cs) => '<tr>' + cs.map((c) => `<td class="${c && c.num ? 'num' : ''}">${cellHtml(c)}</td>`).join('') + '</tr>').join('')}</table>`;
    // a: the halves' column rules stop at their last item; b: run to the frame's foot (one grid); c: a, with no «overdue» on the left half
    parts.push(heading(title()));
    if (s.variant === 'b') { s.rules = 'full'; parts.push(table(rows)); }
    else { s.rules = 'short'; parts.push({ html: `<div class="slip"><div>${inner(ha, A, true)}</div><div>${inner(hb, B, true)}</div></div>`, md: mdTable(rows) }); }
  } else if (s.family === 'receipt' || s.family === 'policy') {
    // label and value: rows in a card (receipt: one; policy: two or four side by side)
    s.rules = s.variant === 'c' ? 'pairs' : 'card'; s.fill = s.layout = s.rows = '-';
    const cards = s.family === 'receipt' ? 1 : pick([2, 4]), colon = s.variant === 'c', used = take('pairs', 12);
    const one = (k) => {
      const n = int(3, cards === 4 ? 3 : 6), ps = used.slice(k * (12 / cards), k * (12 / cards) + n).map((p) => [p, r() < 0.4 ? pick(list(L, 'vals')) : r() < 0.6 ? amount() : date()]);
      const t = list(L, 'titles')[k];
      return { html: `<div class="card c-${s.variant}"><h3>${t}</h3>` + (colon ? ps.map(([a, b]) => `<p class="pair">${a}: ${cellHtml(b)}</p>`).join('')
        : `<table class="kv">${ps.map(([a, b]) => `<tr><td>${a}</td><td>${cellHtml(b)}</td></tr>`).join('')}</table>`) + '</div>',
      md: '### ' + t + '\n\n' + (colon ? ps.map(([a, b]) => a + ': ' + cellText(b)).join('\n\n') : mdTable(ps)) };
    };
    const cs = Array.from({ length: cards }, (_, k) => one(k));
    parts.push({ html: `<div class="cards n${cards}">${cs.map((c) => c.html).join('')}</div>`, md: cs.map((c) => c.md).join('\n\n') });
  } else if (s.family === 'notable') {
    const kind = pick(['contact', 'toc', 'columns', 'quotes', 'code', 'callouts', 'numbered']); s.kind = kind; s.rules = s.fill = s.rows = s.layout = '-'; s.context = 'plain';
    parts.push(heading(title()), para(paras[0]));
    if (kind === 'contact') {
      const v = ['021-00' + int(100000, 999999), 'info@example.org', 'www.example.org'], c = list(L, 'contact');
      parts.push({ html: `<p class="mid">${c.map((x, i) => x + ' <bdi dir="ltr">' + v[i] + '</bdi>').join('<br>')}</p>`, md: c.map((x, i) => x + ' ' + v[i]).join('\\\n') });
    } else if (kind === 'toc') {
      const t = list(L, 'toc').map((x, i) => [x, String(3 + i * 7)]);
      parts.push({ html: t.map(([a, b]) => `<p class="toc"><span>${a}</span><i></i><span>${b}</span></p>`).join(''), md: t.map(([a, b]) => a + ' ' + b).join('\n\n') });
    } else if (kind === 'columns') parts.push({ html: `<div class="cols">${paras.concat(paras).map((p) => `<p>${p}</p>`).join('')}</div>`, md: paras.concat(paras).join('\n\n') });
    else if (kind === 'quotes' || kind === 'callouts') paras.forEach((p, i) => { parts.push({ html: `<blockquote class="${kind}">${p}</blockquote>`, md: '> ' + p }, para(paras[(i + 1) % 3])); });
    else if (kind === 'code') { const c = 'name    size   kind\nalpha   120    text\nbeta    48     data'; parts.push({ html: `<pre dir="ltr">${c}</pre>`, md: '```\n' + c + '\n```' }); }
    else parts.push({ html: `<ol>${W[L].items.split('|').map((x) => `<li>${x}</li>`).join('')}</ol>`, md: W[L].items.split('|').map((x) => '1. ' + x).join('\n') });
    parts.push(para(paras[2]));
  } else if (s.family === 'report' && s.variant === 'c' && s.layout !== 'beside') {
    // one striped column under its title: a heading and a list
    s.rules = 'onecol'; s.fill = 'zebra'; s.layout = 'single';
    [0, 1].forEach((k) => {
      const t = list(L, 'titles')[k + 1], rows = take('goods', int(2, 9)).map(maybeLong);
      parts.push(heading(t, 3), { html: `<table class="t onecol f-zebra"><tbody>${rows.map((x) => `<tr><td>${x}</td></tr>`).join('')}</tbody></table>`, md: rows.map((x) => '- ' + x).join('\n') });
    });
  } else {
    const g = grid(), a = table(g.rows, { span: g.span });
    if (s.layout === 'beside' && g.rows[0].length <= 5 && s.wrap === 'no') {
      const b = table(grid().rows.map((x) => x.slice(0, 3)).slice(0, 12)), a2 = table(g.rows.slice(0, 12).map((x) => x.slice(0, 3)));
      parts.push({ html: `<div class="beside"><div>${a2.html}</div><div>${b.html}</div></div>`, md: a2.md + '\n\n' + b.md });
    } else {
      if (s.layout === 'beside') s.layout = 'single';
      parts.push(a);
      if (s.layout === 'stacked') { const g2 = grid(); parts.push(heading(title(), 3), table(g2.rows, { span: g2.span })); }
    }
  }

  // what stands around it
  const c = s.context, pre = [heading(list(L, 'titles')[0], 1)], post = [];
  if (c === 'tight') { pre.push(para(paras[0], 'near')); post.push(para(paras[1], 'near')); }
  else if (c === 'heading') { pre.push(para(paras[0]), heading(list(L, 'titles')[3])); post.push(heading(list(L, 'titles')[4]), para(paras[1])); }
  else if (c === 'list') { const it = W[L].items.split('|'); pre.push({ html: `<ul>${it.map((x) => `<li>${x}</li>`).join('')}</ul>`, md: it.map((x) => '- ' + x).join('\n') }); post.push(para(paras[2])); }
  else if (c === 'quote') { pre.push(para(paras[2])); post.push({ html: `<blockquote class="quotes">${paras[0]}</blockquote>`, md: '> ' + paras[0] }); }
  else if (c === 'picture') { pre.push({ html: '<p><svg width="120" height="60"><circle cx="30" cy="30" r="24" fill="#48a"/><circle cx="80" cy="30" r="24" fill="#a64"/></svg></p>', md: '' }, para(paras[1])); }
  else if (c === 'footnote') { pre.push(para(paras[0])); post.push(para(list(L, 'long')[0], 'small')); }
  else if (c === 'twocol' && s.family !== 'payslip' && s.layout === 'single') { pre.push({ html: `<div class="cols">${paras.map((p) => `<p>${p}</p>`).join('')}</div>`, md: paras.join('\n\n') }); post.push(para(paras[0])); }
  else post.push(para(paras[2]));
  const all = pre.concat(parts, post);
  return { html: all.map((p) => p.html).join('\n'), md: all.map((p) => p.md).filter(Boolean).join('\n\n') + '\n' };
}

const PAD = { tight: '1px 4px', normal: '4px 8px', roomy: '8px 12px' };
const css = (s, faces) => `${faces}
@page{size:A4;margin:16mm}body{font:${s.size}pt/1.5 "${s.font}","Liberation Sans";margin:0}h1{font-size:1.7em}h2{font-size:1.4em}h3{font-size:1.15em}
table{border-collapse:collapse}.t{width:100%;margin:12px 0}.t td,.t th{padding:${PAD[s.pad]};text-align:${s.align === 'center' ? 'center' : 'start'};vertical-align:top}
${s.align === 'numend' ? '.t .num{text-align:end}' : ''}tr{break-inside:avoid}
.full td,.full th{border:1px solid #333}.rows tr>*{border-bottom:1px solid #777}.rows{border-top:1px solid #777}.cols td,.cols th{border-inline:1px solid #777}.headrule th{border-bottom:2px solid #333}
.double td,.double th{border:1px solid #333}.double{border:3px double #333}.t.rowbox{border-collapse:separate;border-spacing:0 3px}.rowbox tr>*{border-block:1px solid #555}.rowbox tr>*:first-child{border-inline-start:1px solid #555}.rowbox tr>*:last-child{border-inline-end:1px solid #555}
.f-zebra tbody tr:nth-child(odd){background:#e4ecd6}.f-head th{background:#ccd6e4}.f-headwhite th{background:#fff}.mark{background:#ddd}
.onecol td{border-inline:1px solid #8a5}.onecol{border-top:2px solid #8a5;border-bottom:1px solid #8a5}
.slip{display:flex;border:1px solid #000;margin:12px 0;break-inside:avoid}.slip>div{width:50%}.slip>div+div{border-inline-start:1px solid #000}.in{width:100%;font-size:.85em}.in td,.in th{padding:2px 5px;text-align:start}.in th{border-bottom:1px solid #000}.in tr>*+*{border-inline-start:1px solid #000}
.cards{display:grid;gap:10px;margin:12px 0}.n2,.n4{grid-template-columns:1fr 1fr}.card{border:1px solid #444;padding:8px 12px}.c-a{border-radius:14px}.card h3{margin:0 0 6px;border-bottom:${s.variant === 'b' ? '0' : '2px solid #222'}}.kv{width:100%}.kv td{padding:3px 0}.pair{margin:3px 0}
.beside{display:flex;gap:28px}.beside>div{flex:1}.near{margin:2px 0}.small{font-size:.8em}.mid{text-align:center}.cols:not(table){columns:2;column-gap:28px;text-align:justify}
.toc{display:flex;margin:4px 0}.toc i{flex:1;border-bottom:1px dotted #555;margin:0 6px 5px}blockquote{margin:12px 0;padding:8px 14px}.quotes{border-inline-start:4px solid #999}.callouts{background:#eef3e2}pre{background:#f3f3f3;padding:10px;font:10pt "DejaVu Sans Mono"}`;

(async () => {
  const split = process.argv[2] || 'dev';
  if (!SPLITS[split]) { console.error('split: dev | heldout'); process.exit(1); }
  const count = +process.argv[3] || SPLITS[split].count, dir = path.join(FUZZ, 'tables-' + split);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kelk-tables-'));
  // the repository's own right-to-left fonts, for the Arabic script only (as make-fuzz.js)
  const zip = await require(path.join(KELK, 'vendor', 'jszip.min_3.10.2.js')).loadAsync(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'assets', 'fonts', 'download', 'persian-fonts-ttf.zip')));
  const faces = [];
  for (const [fam, re] of [['T Vazirmatn', /Vazirmatn-(Regular|Bold)\.ttf$/i], ['T Sahel', /Sahel(-Bold)?\.ttf$/i], ['T Nazanin', /(BNAZANIN|BNAZNNBD)\.TTF$/i]]) {
    const es = Object.keys(zip.files).filter((n) => re.test(n));
    if (es.length !== 2) throw new Error(fam + ': two faces expected in the font zip, found ' + es.length);
    for (const e of es) {
      const f = path.join(tmp, path.basename(e)); fs.writeFileSync(f, await zip.file(e).async('nodebuffer'));
      faces.push(`@font-face{font-family:"${fam}";src:url("${fileUrl(f)}");font-weight:${/bold|bd\./i.test(e) ? 700 : 400}}`);
    }
  }
  const browser = await chromium.launch(), page = await browser.newPage();
  const manifest = { split, base: SPLITS[split].base, env: { generator: GENERATOR, chromium: browser.version() }, samples: [] };
  for (let i = 0; i < count; i++) {
    const { s, r } = drawStyle(SPLITS[split].base + i, i), d = build(s, r), name = 'tb' + s.seed + '--' + s.family;
    const hp = path.join(tmp, name + '.html');
    fs.writeFileSync(hp, `<!doctype html><html lang="${s.lang}" dir="${s.lang === 'en' ? 'ltr' : 'rtl'}"><head><meta charset="utf-8"><title>${s.family}</title><style>${css(s, faces.join('\n'))}</style></head><body>${d.html}</body></html>`);
    await page.goto(fileUrl(hp)); await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: path.join(dir, name + '.pdf'), preferCSSPageSize: true, printBackground: true, tagged: s.tagged === 'yes' });
    fs.writeFileSync(path.join(dir, name + '.md'), d.md);
    manifest.samples.push(Object.assign({ name }, s));
  }
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 1));
  console.log(count + ' table PDFs → ' + dir);
})().catch((e) => { console.error(e); process.exit(1); });
