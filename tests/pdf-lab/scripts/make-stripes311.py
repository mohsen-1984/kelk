# Kelk 3.11.0's striped tables, and what looks like one: tinted rows with plain rows between, drawn as Word draws them.
# Text of our own, DejaVu Sans.
#   · word-stripes--zebra-one-column-fa: one column under a bold title and a thick rule, rules down both sides; each tint drawn
#     twice (the cell's, the paragraph's); a row of three lines; a second table on the page with the same tint; a third of one row
#   · word-stripes--zebra-no-rules-fa: one column, tints only, the first row plain, rows of one and two lines, prose around it
#   · word-stripes--zebra-wrapped-fa: three columns, every row wrapping, rows of unequal height, each cell's tint in tiles
#   · word-stripes--zebra-number-column-fa: the same with a number column outside the tints and the frame, under one head rule
#   · word-stripes--zebra-en: four columns left to right, a wrapped column, the first row plain under a bold header
#   · word-stripes--callouts-fa: three tinted quotes of one colour and width with prose between them — they stay quotes
#   · word-stripes--sections-fa: bold section bands over plain rows of fields — no stripes
#   · word-float--float-text-fa: a paragraph set in from the right running down beside a picture on its left — no quote
# IMITATED: we cannot run Word here.
#   python3 scripts/make-stripes311.py   → pdf/producers/*.pdf, corpus/*.md
import os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rtl_pdf
rtl_pdf.CODES |= set(range(0x20, 0x7F))
from rtl_pdf import Font, LAB, REG, BOLD
from rtl_pdf2 import Doc2

WORD, S, LEAD = b'Microsoft\xae Word 2010', 10.5, 15
TINT, INK = '0.9 0.93 0.84', '0.55 0.7 0.35'
def out(name): return os.path.join(LAB, 'pdf', 'producers', name)
def corpus(name, text): open(os.path.join(LAB, 'corpus', name), 'w', encoding='utf8').write(text); print('corpus/' + name)
class D(Doc2):
    def __init__(self, ltr=False):
        super().__init__({'F': Font(REG, 'ABCDEE+DemoSans'), 'B': Font(BOLD, 'ABCDEE+DemoSans,Bold')}, lang='en-US' if ltr else 'fa-IR'); self.ltr = ltr
    def rect(self, x0, y0, x1, y1, c): self.op(1, '%s rg %.2f %.2f %.2f %.2f re f 0 g' % (c, x0, y0, x1 - x0, y1 - y0))
    def text(self, t, y, x0, x1, f='F', size=S):
        if self.ltr: self.put(1, [(ord(c), c) for c in t], x0, y, size, f)
        else: self.line(1, t, y, size, x1, f)
    def fit(self, t, m, f='F', size=S):
        if not self.ltr: return self.wrap(t, size, f, m)
        o, cur = [], ''
        for w in t.split(' '):
            n = (cur + ' ' + w).strip()
            if cur and self.width([(ord(c), c) for c in n], size, f) > m: o.append(cur); cur = w
            else: cur = n
        return o + [cur]
    def table(self, rows, y, cols, tint0=0, tiles=True, sides=None, tinted=None, head=None):
        """cols [(x0, x1)] in reading order; rows of cells; tints on every other row from tint0 over the columns `tinted`"""
        tinted = tinted or cols; a, b = min(c[0] for c in tinted), max(c[1] for c in tinted)
        if head:
            for (x0, x1), t in zip(cols, head): self.text(t, y, x0 + 5.4, x1 - 5.4, 'B')
            y -= 6
        for k, r in enumerate(rows):
            ls = [self.fit(t, x1 - x0 - 10.8) for (x0, x1), t in zip(cols, r)]; h = max(len(l) for l in ls) * LEAD + 6
            if (k - tint0) % 2 == 0:
                for x0, x1 in tinted:
                    if tiles: self.rect(x0, y - h, x1, y, TINT); self.rect(x0 + 5.4, y - h, x1 - 5.4, y, TINT)
                    else: self.rect(x0, y - h, x0 + 5.4, y, TINT); self.rect(x0 + 5.4, y - h, x1 - 5.4, y, TINT); self.rect(x1 - 5.4, y - h, x1, y, TINT)
            if sides:
                for x in (a, b): self.rect(x - 0.5, y - h, x + 0.5, y, INK)
            for (x0, x1), l in zip(cols, ls):
                for i, t in enumerate(l): self.text(t, y - 14 - i * LEAD, x0 + 5.4, x1 - 5.4)
            y -= h
        if sides: self.rect(a - 0.5, y - 1, b + 0.5, y, INK)
        return y
def row(cs): return '| ' + ' | '.join(cs) + ' |'
def grid(head, rows): return '\n'.join([row(head), '|' + ' --- |' * len(head)] + [row(r) for r in rows])
def items(xs): return '\n'.join('- ' + x for x in xs)
X0, X1 = 65, 530

P1 = 'باغ گیاه‌شناسی شهر هر بهار برای بازدیدکنندگان باز می‌شود و راهنماها درباره گیاهان هر بخش توضیح می‌دهند. ورود به باغ برای کودکان رایگان است.'
P2 = 'گلخانه باغ در زمستان هم باز است. در این فصل بازدید تنها در روزهای تعطیل و با هماهنگی قبلی انجام می‌شود و شمار بازدیدکنندگان محدود است.'
P3 = 'کارگاه‌های باغبانی در پایان هر ماه برگزار می‌شوند. نام‌نویسی در دفتر باغ انجام می‌شود و ابزار کار را خود باغ در اختیار شرکت‌کنندگان می‌گذارد.'
A = ['گلخانه گیاهان گرمسیری', 'باغچه گیاهان دارویی', 'مسیر پیاده‌روی کنار برکه',
     'نمایشگاه دائمی بذر و دانه که در آن نمونه‌هایی از بذرهای بومی هر استان نگهداری می‌شود و بازدیدکنندگان می‌توانند با روش نگهداری و کاشت هر کدام آشنا شوند و از راهنما درباره آن‌ها بپرسند و برگه راهنمای کاشت را همراه ببرند',
     'کتابخانه کوچک باغبانی', 'فروشگاه نهال و گلدان', 'چای‌خانه کنار آبشار']
A2 = ['آبیاری درختان هر هفته', 'هرس بوته‌ها در پایان پاییز', 'کاشت گل‌های فصلی', 'بازسازی مسیرهای سنگی']
A3 = ['تلفن گویای باغ در همه روزها پاسخگوست']
C = D(); C.text('باغ گیاه‌شناسی', 785, X0, X1, 'B', 18); y = 750; md = '# باغ گیاه‌شناسی\n'
for t, rows in (('بخش‌های باغ', A), ('کارهای سالانه', A2), ('راه‌های تماس', A3)):
    C.text(t, y, X0, X1 - 5.4, 'B', 12); C.rect(X0, y - 9, X1 + 15, y - 6, INK)
    y = C.table([[r] for r in rows], y - 9, [(X0, X1)], sides=True) - 34
    md += '\n## %s\n\n%s\n' % (t, items(rows))
C.write(out('word-stripes--zebra-one-column-fa.pdf'), WORD, 'zebra-one-column-fa'); corpus('zebra-one-column-fa.md', md)

B = ['کفش مناسب پیاده‌روی', 'کلاه و بطری آب', 'دفترچه یادداشت برای نوشتن نام گیاهان و نکته‌هایی که راهنما در هر بخش از باغ می‌گوید و در برگه راهنما نیست', 'دوربین بدون فلاش', 'کارت ورود', 'لباس گرم در زمستان']
C = D(); C.text('پیش از بازدید', 785, X0, X1, 'B', 18); y = C.para(1, P1, 750, S, X1, X1 - X0, 'F', 1.5) - 14
y = C.table([[b] for b in B], y, [(X0, X1)], tint0=1) - 24; C.para(1, P2, y, S, X1, X1 - X0, 'F', 1.5)
C.write(out('word-stripes--zebra-no-rules-fa.pdf'), WORD, 'zebra-no-rules-fa'); corpus('zebra-no-rules-fa.md', '# پیش از بازدید\n\n%s\n\n%s\n\n%s\n' % (P1, items(B), P2))

H = ['شماره', 'بخش', 'شرح']
T = [['1', 'گلخانه بزرگ و سالن گیاهان آبزی', 'این گلخانه سه تالار دارد و دمای هر تالار جداگانه تنظیم می‌شود. بازدید از تالار سوم تنها با راهنما انجام می‌شود.'],
     ['2', 'باغچه بذر', 'نگهداری بذرهای بومی در جعبه‌های چوبی و ثبت تاریخ کاشت هر بذر. برداشت بذرها در پایان تابستان و با کمک داوطلبان انجام می‌شود و نتیجه آن در دفتر باغ ثبت می‌شود. بازدید از این بخش برای گروه‌های دانش‌آموزی در نظر گرفته شده است.'],
     ['3', 'برکه و مسیر چوبی کنار آن', 'تماشای پرندگان از روی مسیر چوبی. ورود دوچرخه به این مسیر ممنوع است.'],
     ['4', 'کارگاه', 'آموزش قلمه زدن و ساختن خاک گلدان. هر دوره سه نشست دارد و در پایان گواهی داده می‌شود.'],
     ['5', 'چای‌خانه', 'نوشیدنی‌های گیاهی که از گیاهان همین باغ آماده می‌شوند و فهرست آن‌ها هر فصل تازه می‌شود.']]
C = D(); C.text('راهنمای بخش‌ها', 785, X0, X1, 'B', 18); y = C.para(1, P3, 750, S, X1, X1 - X0, 'F', 1.5) - 18
y = C.table([r[1:] for r in T], y, [(390, X1), (X0, 390)], tiles=False, head=H[1:]); C.para(1, P1, y - 30, S, X1, X1 - X0, 'F', 1.5)
C.write(out('word-stripes--zebra-wrapped-fa.pdf'), WORD, 'zebra-wrapped-fa'); corpus('zebra-wrapped-fa.md', '# راهنمای بخش‌ها\n\n%s\n\n%s\n\n%s\n' % (P3, grid(H[1:], [r[1:] for r in T]), P1))
C = D(); C.text('راهنمای بخش‌ها', 785, X0, X1, 'B', 18); y = C.para(1, P2, 750, S, X1, X1 - X0, 'F', 1.5) - 18
cs = [(485, X1), (350, 485), (X0, 350)]
C.rect(X0, y - 6, X1, y - 3, INK); y = C.table(T, y, cs, tiles=False, sides=True, tinted=cs[1:], head=H); C.para(1, P1, y - 30, S, X1, X1 - X0, 'F', 1.5)
C.write(out('word-stripes--zebra-number-column-fa.pdf'), WORD, 'zebra-number-column-fa'); corpus('zebra-number-column-fa.md', '# راهنمای بخش‌ها\n\n%s\n\n%s\n\n%s\n' % (P2, grid(H, T), P1))

HE = ['Plant', 'Place', 'Care', 'Height']
E = [['Lemon balm', 'Herb bed', 'Water twice a week and cut it back after the first flowers', '60 cm'], ['Water lily', 'Pond', 'Leave it alone', '10 cm'],
     ['Cork oak', 'South slope', 'No water after the third year; keep the ground around the trunk free of grass and leaves', '9 m'], ['Tea plant', 'Glasshouse two', 'Shade at noon', '1 m'],
     ['Snowdrop', 'Under the old trees', 'Do not mow before the leaves have turned yellow', '15 cm']]
C = D(True); C.text('The plant list', 785, X0, X1, 'B', 18); C.text('The garden keeps a short list of its best known plants.', 750, X0, X1)
y = C.table(E, 715, [(65, 160), (160, 265), (265, 470), (470, 530)], tint0=1, head=HE); C.text('The full list is at the office.', y - 30, X0, X1)
C.write(out('word-stripes--zebra-en.pdf'), WORD, 'zebra-en'); corpus('zebra-en.md', '# The plant list\n\nThe garden keeps a short list of its best known plants.\n\n%s\n\nThe full list is at the office.\n' % grid(HE, E))

Q = ['برای دیدن گلخانه بزرگ صبح زود بیایید، چون در این ساعت نور بهتر است و سالن‌ها خلوت‌ترند و می‌توان با آرامش از هر سه تالار بازدید کرد.',
     'چیدن گل و برگ در همه بخش‌های باغ ممنوع است و نگهبانان در این باره به بازدیدکنندگان تذکر می‌دهند.',
     'در روزهای بارانی مسیر کنار برکه بسته می‌شود و بازدید از دو در دیگر ادامه پیدا می‌کند.']
C = D(); C.text('نکته‌های بازدید', 785, X0, X1, 'B', 18); y = 750; md = '# نکته‌های بازدید\n'
for p, q in zip((P1, P2, P3), Q):
    y = C.para(1, p, y, S, X1, X1 - X0, 'F', 1.5) - 4; ls = C.fit(q, X1 - X0 - 28); h = len(ls) * LEAD + 14; C.rect(X0, y - h, X1, y, TINT)
    for i, t in enumerate(ls): C.text(t, y - 18 - i * LEAD, X0, X1 - 14)
    y -= h + 22; md += '\n%s\n\n> %s\n' % (p, q)
C.write(out('word-stripes--callouts-fa.pdf'), WORD, 'callouts-fa'); corpus('callouts-fa.md', md)

SEC = [('درخواست‌کننده', ['نام: گروه کوهنوردی بهار', 'شمار نفرات: 24', 'روز بازدید: جمعه']), ('برنامه', ['آغاز: ساعت 9', 'پایان: ساعت 12', 'راهنما: لازم است'])]
C = D(); C.text('برگه بازدید گروهی', 785, X0, X1, 'B', 18); y = C.para(1, P2, 750, S, X1, X1 - X0, 'F', 1.5) - 6; md = '# برگه بازدید گروهی\n\n%s\n' % P2
for t, fs in SEC:
    C.rect(X0, y - 20, X1, y, TINT); C.line(1, t, y - 14, S, 0, 'B', center=(X0 + X1) / 2); y -= 20
    for f in fs: C.text(f, y - 15, X0, X1 - 5.4); y -= 21
    md += '\n## %s\n\n%s\n' % (t, '\n\n'.join(fs))
C.write(out('word-stripes--sections-fa.pdf'), WORD, 'sections-fa'); corpus('sections-fa.md', md)

C = D(); C.text('تاریخچه باغ', 785, X0, X1, 'B', 18); R, full, W = X1 - 46, X1 - 46 - X0, 190
FT = [P1, P3 + ' ' + P2 + ' ' + P1]
y = C.para(1, FT[0], 750, S, X1, X1 - X0, 'F', 1.5) - 8; top = y + 8; words, cur, ls = FT[1].split(' '), '', []
for w in words + [None]:
    m = full if len(ls) >= 9 else full - W - 12
    t = (cur + ' ' + w).strip() if w else None
    if t is None or len(C.wrap(t, S, 'F', m)) > 1: ls.append((cur, m)); cur = w or ''
    else: cur = t
for k, (t, m) in enumerate(ls): C.line(1, t, y - k * 15.75, S, R, 'F', justify=m if k < len(ls) - 1 else None)
C.op(1, 'q %.1f 0 0 %.1f %.1f %.1f cm BI /W 2 /H 2 /BPC 8 /CS /RGB /F /AHx ID 558844 88AA66 AACC88 336633 > EI Q' % (W, 8 * 15.75, X0, top - 8.6 * 15.75))
C.para(1, P3, y - (len(ls) + 1) * 15.75, S, X1, X1 - X0, 'F', 1.5)
C.write(out('word-float--float-text-fa.pdf'), WORD, 'float-text-fa'); corpus('float-text-fa.md', '# تاریخچه باغ\n\n%s\n\n%s\n\n%s\n' % tuple(FT + [P3]))
