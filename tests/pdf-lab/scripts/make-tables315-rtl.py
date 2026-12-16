# Kelk 3.15.0's layout and table cases, each page built glyph by glyph in the B fonts ((c) Borna Rayaneh, see
# lib/pdf/fonts/borna-rayaneh/NOTICE.txt) and DejaVu Sans. Text and numbers of our own.
#   · quartz-word--rotated-heads-fa: a landscape report table whose header cells are turned a quarter (text read bottom to
#     top), in a bold font of its own, under a numbered title. The turned heads come letter by letter and most cells of
#     the second column are lost;
#   · oo-writer--footnote-heading-fa: OpenOffice Writer's numbered headings («4.2.1. …:») with their text indented under
#     them, a heading cut by a raised footnote number inside a word, a bullet list followed by a paragraph that runs into
#     its last item, a paragraph whose last line ends in Latin words, a period and a footnote number (read the wrong way
#     round), and the footnotes at the page's foot (run together). The numbers come «.4.2»; a footnote's number stays at
#     its word's end («مجوزها⁶»: a word is never cut);
#   · pdffactory-decree--decree-fields-fa: a Word decree printed by pdfFactory: two numbered fields on one line far apart,
#     check boxes drawn as empty squares before their labels (lost), a justified sentence whose last word wraps alone onto
#     the next line with its period (its second last line comes cut into cells), a table whose total's label and amount
#     stand in cells of their own, and two signers side by side under it (read as a table of two columns: kept so);
#   · word-shapes--shape-diagram-fa: Word's drawn diagram between two paragraphs — filled boxes holding short labels,
#     arrows between them, a frame round some of them —: one picture, its labels in no paragraph or quote;
#   · distiller-word--wrapped-cells-fa: Word's ruled table of three columns printed through Distiller, cells of five and six
#     wrapped lines beside cells of one, a Latin word in some: read right today, kept as a guard for the table work.
# IMITATED: we cannot run Word, Quartz, OpenOffice, pdfFactory or Distiller here. The glyphs, fonts and their order
# are written by this script after the kinds of file those programs make, not by them.
#   python3 scripts/make-tables315-rtl.py   → pdf/producers/<the five files>.pdf and their corpus files
# The text of these files stays out of letterstats.js (MEASURED in tools/build/build-letterstats.js). Lab files carry no
# personal metadata: Producer, Creator and Title only.
import os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rtl_pdf
rtl_pdf.CODES |= {ord(c) for c in ',«»/;'} | {0x200C, 0x2022, 0x2070, 0x00B9, 0x00B2, 0x00B3, 0x2074, 0x2075, 0x2076} | set(range(0x6F0, 0x6FA)) | set(range(0x41, 0x7B))
from rtl_pdf import Font, LAB, REG, visual
from rtl_pdf2 import Doc2, brackets

KELK = os.path.join(LAB, '..', '..')
B = os.path.join(KELK, 'lib', 'pdf', 'fonts', 'borna-rayaneh')
NAZ, NAZB, MIT, TITR = (os.path.join(B, n) for n in ('BNAZANIN.TTF', 'BNAZNNBD.TTF', 'BMITRA.TTF', 'BTITRBD.TTF'))
def out(name): return os.path.join(LAB, 'pdf', 'producers', name)
def corpus(name, text): open(os.path.join(LAB, 'corpus', name), 'w', encoding='utf8').write(text); print('corpus/' + name)
def md_table(rows): return '\n'.join(['| ' + ' | '.join(rows[0]) + ' |', '|' + ' --- |' * len(rows[0])] + ['| ' + ' | '.join(r) + ' |' for r in rows[1:]])

class Fa(Doc2):
    """ASCII digits typed, Persian ones drawn; a glyph the font lacks (a Latin letter in a B font) from the font `L` (a
    Latin run in a Persian line, as Word draws it in its own font)"""
    def _fa(self, gl): return [(c - 0x30 + 0x6F0 if 0x30 <= c <= 0x39 else c, n) for c, n in gl]
    def _f(self, c, f): return f if c in self.fonts[f].cmap or 'L' not in self.fonts else 'L'
    def width(self, gl, size, f): return sum(self.fonts[self._f(c, f)].adv(c, size) for c, _ in self._fa(gl))
    def put(self, page, gl, x, y, size, f, extra=0.0, **k):
        gl = self._fa(gl); i = 0
        while i < len(gl):
            ff = self._f(gl[i][0], f); j = i
            while j < len(gl) and (self._f(gl[j][0], f) == ff or gl[j][0] == 0x20): j += 1
            x = Doc2.put(self, page, gl[i:j], x, y, size, ff, extra, **k); i = j
        return x
    def rect(self, page, x, y, w, h, fill=None, stroke=True, lw=0.6):
        self.op(page, '%s%.2f w %.2f %.2f %.2f %.2f re %s 0 g 0 G' % ((fill + ' ') if fill else '', lw, x, y, w, h, 'B' if fill and stroke else 'f' if fill else 'S'))
    def rule(self, page, x0, y0, x1, y1, lw=0.6): self.op(page, '%.2f w %.2f %.2f m %.2f %.2f l S' % (lw, x0, y0, x1, y1))
    def turned(self, page, text, x, y, size, f):
        """a right-to-left run turned a quarter, read bottom to top, its first letter at (x, y): each glyph's own Tm"""
        gl = [(c - 0x30 + 0x6F0 if 0x30 <= c <= 0x39 else c, n) for c, n in brackets(visual(text))]
        F = self.fonts[f]
        for c, n in gl:
            g = F.gid(c); F.tounicode.setdefault(g, n)
            self.op(page, 'BT /%s %.2f Tf 0 1 -1 0 %.3f %.3f Tm <%04X> Tj ET' % (f, size, x, y, g))
            y += F.adv(c, size)
    def cline(self, page, text, y, size, x0, x1, f):
        """a run centred between x0 and x1"""
        return self.line(page, text, y, size, 0, f, center=(x0 + x1) / 2)

# ---- 1. quartz-word--rotated-heads-fa ----------------------------------------------------------------------------------
T1 = '3. شمار کتاب‌های امانت داده شده در هر شعبه'
P1 = ('جدول زیر شمار کتاب‌های امانت داده شده را در هر شعبه کتابخانه به تفکیک موضوع نشان می‌دهد. شعبه‌ها به ترتیب '
      'سال گشایش آمده‌اند و ستون آخر جمع هر ردیف است.')
P1B = ('جدول زیر شمار عضوهای تازه هر شعبه را در یک سال به همان تفکیک موضوعی نشان می‌دهد که هر عضو در فرم عضویت '
       'برگزیده است.')    # (a paragraph of its own: one the same on both pages, high on the page, is a letterhead's)
H1 = ['ردیف', 'نام شعبه', 'سال گشایش', 'داستان و رمان کودکان', 'تاریخ و جغرافیای ایران', 'دانش و فناوری روز', 'هنرهای تجسمی و نمایشی',
      'زبان‌های خارجی و فرهنگ‌نامه', 'دین و فلسفه و اخلاق', 'شعر و ادبیات کهن', 'جمع امانت‌های سال']
R1 = [['1', 'شعبه مرکزی', '1352', '4210', '1830', '2240', '960', '1410', '880', '1325', '12855'],
      ['2', 'شعبه شمال شهر', '1368', '3120', '1105', '1980', '740', '1215', '610', '1040', '9810'],
      ['3', 'شعبه بازار', '1374', '2050', '1490', '860', '420', '530', '1120', '1385', '7855'],
      ['4', 'شعبه دانشگاه', '1381', '980', '1650', '3420', '1210', '2290', '940', '1105', '11595'],
      ['5', 'شعبه شهرک غرب', '1390', '2760', '720', '1560', '880', '1040', '390', '615', '7965'],
      ['6', 'شعبه فرودگاه', '1398', '1340', '510', '920', '300', '1680', '210', '330', '5290']]
C = Fa({'T': Font(TITR, 'KXRWUN+BNazaninBold'), 'N': Font(NAZ, 'OECLHX+BNazanin'), 'H': Font(NAZB, 'PPTQNK+BNazanin')}, w=841.89, h=595.28)
pages = []
for page, (t, para, sub) in enumerate([(T1, P1, R1), ('4. شمار عضوهای تازه در هر شعبه', P1B, [r[:3] + [str(int(v) // 7) for v in r[3:]] for r in R1])], 1):
    C.cline(page, t, 545, 15, 60, 780, 'T')
    y = C.para(page, para, 515, 12, 780, 720, 'N') - 6
    x1, x0 = 780, 60; widths = [40, 110, 60] + [62] * 7 + [70]; xs = [x1]
    for w in widths: xs.append(xs[-1] - w)
    top, hb = y, y - 120
    C.rect(page, xs[-1], hb, x1 - xs[-1], top - hb)
    for k, h in enumerate(H1):
        if k < 3: C.cline(page, h, hb + 50, 11, xs[k + 1], xs[k], 'H')
        else:                                                  # (turned: two lines when long)
            words = h.split(' '); half = (len(words) + 1) // 2; ls = [' '.join(words[:half]), ' '.join(words[half:])] if len(words) > 3 else [h]
            for j, l in enumerate(ls): C.turned(page, l, (xs[k] + xs[k + 1]) / 2 + 4 - 12 * (len(ls) - 1) / 2 + 12 * j, hb + 8, 10, 'H')
        C.rule(page, xs[k + 1], top, xs[k + 1], hb - 22 * len(sub))
    yy = hb
    for r in sub:
        C.rule(page, xs[-1], yy, x1, yy); yy -= 22
        for k, v in enumerate(r): C.cline(page, v, yy + 7, 11, xs[k + 1], xs[k], 'N')
    C.rule(page, xs[-1], yy, x1, yy); C.rule(page, x1, top, x1, yy)
    pages.append((t, para, [H1] + sub))
C.write(out('quartz-word--rotated-heads-fa.pdf'), b'Mac OS X 10.10.5 Quartz PDFContext', 'rotated-heads-fa')
corpus('rotated-heads-fa.md', '\n\n'.join('# %s\n\n%s\n\n%s' % (t, para, md_table(rows)) for t, para, rows in pages) + '\n')

# ---- 2. oo-writer--footnote-heading-fa ---------------------------------------------------------------------------------
R, M = 530, 465
C = Fa({'H': Font(NAZB, 'GAAAAA+BNazaninBold'), 'N': Font(NAZ, 'FAAAAA+BNazanin'), 'L': Font(REG, 'CAAAAA+TimesNewRomanPSMT'),
        'S': Font(REG, 'EAAAAA+OpenSymbol')})
def head(page, num, text, y, mark=None):
    """a numbered heading «num. text», the number at the right; mark: (word index, footnote number) raised inside that word"""
    x0, _ = C.line(page, num, y, 13, R, 'H', ltr=True)
    if not mark: C.line(page, text, y, 13, x0 - 6, 'H'); return
    k, n = mark; words = text.split(' '); w = words[k]; cut = len(w) - 2
    right = ' '.join(words[:k] + [w[:cut]]); left = ' '.join([w[cut:]] + words[k + 1:])
    a, _ = C.line(page, right, y, 13, x0 - 6, 'H'); C.put(page, [(ord(n), n)], a - 5, y + 6, 8, 'L')
    C.line(page, left, y, 13, a - 6, 'H')
P2 = ('در این بخش ابزارها و منابعی که برای ساخت سامانه نوبت‌دهی لازم است برشمرده می‌شود. همه ابزارها پیش از آغاز کار '
      'با کارفرما هماهنگ می‌شود و فهرست نهایی آن‌ها در پیوست قرارداد می‌آید.')
L2 = ['زبان برنامه‌نویسی PHP 8.2', 'بانک اطلاعاتی MariaDB 10.11', 'سرویس‌دهنده وب nginx 1.24']
P3 = ('در خصوص فناوری‌های زیرساخت سامانه، توجه به این نکته ضروری است که این فناوری‌ها زیرساخت سامانه‌های پرکاربرد مانند '
      'Mastodon و Nextcloud و Matrix را تشکیل می‌دهند.')    # (no «،» between the Latin names: visual() reverses word by word,
                                                            # where the bidi algorithm keeps «Mastodon، Nextcloud» one run)
P4 = 'همه کدهای تحویلی در یکی از چارچوب‌های زیر خواهند بود و پیمانکار مجوز هر کدام را جداگانه تحویل می‌دهد:'
P5 = ('در پایان این بند تصریح می‌شود که کارفرما برای به کار گرفتن هیچ بخشی از سامانه ناچار به خرید مجوز تازه نخواهد بود '
      'و این امر برای پشتیبانی سال‌های آینده بسیار مهم است.')
L3 = ['کدهای متن‌باز با مجوزهای Apache یا MIT', 'کدهای پیمانکار که حق نسخه‌برداری آن‌ها با کارفرماست']
y = 780
head(1, '4.2.', 'سایر منابع:', y); y -= 26
head(1, '4.2.1.', 'نرم‌افزار:', y); y -= 22
y = C.para(1, P2, y, 12, R - 20, M - 20, 'N', lead=1.5) - 4
for t in L2: C.put(1, [(0x2022, '•')], R - 36, y, 9, 'S'); C.line(1, t, y, 12, R - 50, 'N'); y -= 18
y -= 6
ls = C.wrap(P3, 12, 'N', M - 20)
for k, l in enumerate(ls):
    if k < len(ls) - 1: C.line(1, l, y, 12, R - 20, 'N', justify=M - 20)
    else:                                                     # (the last line: «… را تشکیل می‌دهند.» then the raised 5 at its left end)
        a, _ = C.line(1, l, y, 12, R - 20, 'N'); C.put(1, [(ord('5'), '5')], a - 5, y + 5, 7, 'L')
    y -= 18
y -= 10
head(1, '4.2.2.', 'مجوزها و مالکیت:', y, mark=(0, '6')); y -= 22
y = C.para(1, P4, y, 12, R - 20, M - 20, 'N', lead=1.5)
for t in L3: C.put(1, [(0x25AA, '▪')] if 0x25AA in C.fonts['S'].cmap else [(0x2022, '•')], R - 36, y, 9, 'S'); C.line(1, t, y, 12, R - 50, 'N'); y -= 18
y = C.para(1, P5, y - 2, 12, R - 50, M - 50, 'N', lead=1.5)
C.rule(1, R - 150, 90, R, 90)
F5, F6 = 'همه فناوری‌های نام برده متن‌باز هستند.', 'Licenses'
C.put(1, [(ord('5'), '5')], R - 6, 76, 8, 'L'); C.line(1, F5, 74, 10, R - 14, 'N')
C.put(1, [(ord('6'), '6')], 60, 60, 8, 'L'); C.line(1, F6, 60, 10, 0, 'L', ltr=True, center=90)
head(2, '4.2.3.', 'سخت‌افزار:', 780)
P6 = 'برای سامانه یک سرور با چهار هسته پردازنده و شانزده گیگابایت حافظه بس است.'
C.para(2, P6, 756, 12, R - 20, M - 20, 'N')
C.write(out('oo-writer--footnote-heading-fa.pdf'), b'OpenOffice.org 3.3', 'footnote-heading-fa')
corpus('footnote-heading-fa.md', '\n\n'.join([
    '# 4.2. سایر منابع:', '# 4.2.1. نرم‌افزار:', P2, '\n'.join('- ' + t for t in L2), P3.replace('می‌دهند.', 'می‌دهند.⁵'),
    '# 4.2.2. مجوزها⁶ و مالکیت:', P4, '\n'.join('- ' + t for t in L3), P5, '⁵ ' + F5 + '\n\n⁶ ' + F6, '# 4.2.3. سخت‌افزار:', P6]) + '\n')

# ---- 3. pdffactory-decree--decree-fields-fa ----------------------------------------------------------------------------
C = Fa({'N': Font(NAZ, 'BKQYKA+Nazanin'), 'B': Font(NAZB, 'BKQYKC+BNazanin,Bold')})
R, W = 545, 515
C.cline(1, 'حکم کارگزینی کارکنان قراردادی', 790, 14, 30, R, 'B')
C.rect(1, 30, 120, R - 30, 655)
y = 755
def mixed(page, text, y, size, right, word, justify=None):
    """a line in the regular face but its word `word`'s last glyph, drawn from the bold face (pdfFactory's)"""
    gl = brackets(visual(text)); wg = brackets(visual(word))
    at = next(i for i in range(len(gl)) if gl[i:i + len(wg)] == wg)
    n = sum(1 for c, _ in gl if c == 0x20); w = C.width(gl[:at], size, 'N') + C.width(gl[at + 1:], size, 'N') + C.width(gl[at:at + 1], size, 'B')
    extra = (justify - w) / n if justify and n else 0; x = right - w - extra * n
    x = C.put(page, gl[:at], x, y, size, 'N', extra); x = C.put(page, gl[at:at + 1], x, y, size, 'B'); C.put(page, gl[at + 1:], x, y, size, 'N', extra)
def field(num, label, value, x, y):
    """«num- label: value» ending at x, the value bold; returns its left end"""
    a, _ = C.line(1, num + '- ' + label, y, 11, x, 'N')
    b, _ = C.line(1, value, y, 11, a - 5, 'B') if value else (a, 0)
    return b
F = [('4', 'نام خانوادگی:', 'رستگار'), ('5', 'نام:', 'نیلوفر'), ('6', 'شماره کارمندی:', '20518'), ('7', 'نام پدر:', 'حمید'),
     ('8', 'محل تولد:', 'یزد'), ('9', 'تاریخ تولد:', '1366/04/21')]
for i in range(0, len(F), 3):
    for k, (n, l, v) in enumerate(F[i:i + 3]): field(n, l, v, R - 10 - k * 170, y)
    y -= 20
# check boxes both ways (the owner, 2026-12-16): each box after its label (left of the word, as the sample has it), then
# each box before its label (right of the word)
x = field('10', 'وضعیت ایثارگری:', '', R - 10, y)
for k, l in enumerate(['جانباز', 'رزمنده', 'آزاده']):
    a, _ = C.line(1, l, y, 11, x - 30 - k * 70, 'N'); C.rect(1, a - 12, y - 1, 8, 8)
y -= 20
x = field('11', 'نوع استخدام:', '', R - 10, y)
for k, l in enumerate(['رسمی', 'پیمانی', 'قراردادی']):
    a, b = C.line(1, l, y, 11, x - 30 - k * 80, 'N'); C.rect(1, b + 4, y - 1, 8, 8)
y -= 20
field('12', 'سنوات خدمت قابل قبول:', '12 سال و 3 ماه', R - 10, y); field('13', 'محل خدمت:', 'شهرستان یزد', R - 300, y); y -= 26
S1 = ('14- شرح حکم: بر پایه مصوبه هیئت مدیره و آیین‌نامه استخدامی شرکت، حقوق و مزایای شما به شرح جدول زیر تعیین '
      'و از تاریخ اجرای این حکم قابل محاسبه و پرداخت می باشد.')
ls = C.wrap(S1.rsplit(' ', 1)[0], 11, 'N', W - 40) + [S1.rsplit(' ', 1)[1]]       # (the last word alone on the last line)
for k, l in enumerate(ls):
    if k == 0: mixed(1, l, y, 11, R - 10, 'شرکت،', W - 40)   # (the «ت» of «شرکت» drawn in the bold face: one glyph bold inside a word)
    else: C.line(1, l, y, 11, R - 10, 'N', justify=W - 40 if k < len(ls) - 1 else None)
    y -= 17
TB = [('الف) حقوق ثابت', 'حق شغل', '9000', '47700000'), ('', 'حق شاغل', '4100', '21730000'), ('ب) فوق العاده شغل', '', '2000', '10600000'),
      ('ج) کمک هزینه مسکن', '', '', '7950000'), ('د) کمک هزینه اولاد', '', '1200', '6360000')]
TOT = ('جمع (ریال):', '94,340,000')
y -= 6; xs = [R - 10, R - 140, R - 290, R - 380, 60]
top = y
C.cline(1, '14- حقوق و فوق العاده‌ها', y - 13, 11, xs[1], xs[0], 'B'); C.cline(1, 'امتیاز', y - 13, 11, xs[3], xs[2], 'B'); C.cline(1, 'مبلغ (ریال)', y - 13, 11, xs[4], xs[3], 'B')
y -= 20
for a, b, c, d in TB:
    C.rule(1, xs[4], y, xs[0], y); y -= 18
    a and C.line(1, a, y + 5, 11, xs[0] - 4, 'N'); b and C.line(1, b, y + 5, 11, xs[1] - 4, 'N')
    c and C.cline(1, c, y + 5, 11, xs[3], xs[2], 'N'); C.cline(1, d, y + 5, 11, xs[4], xs[3], 'N')
C.rule(1, xs[4], y, xs[0], y); y -= 20
C.line(1, TOT[0], y + 6, 11, xs[0] - 4, 'B'); C.cline(1, TOT[1], y + 6, 12, xs[4], xs[3], 'B')
C.rule(1, xs[4], y, xs[0], y)
for x in xs: C.rule(1, x, top, x, y)
C.rule(1, xs[4], top, xs[0], top)
# (a digit of «1404» in the bold face, as pdfFactory draws some digits from the bold copy)
y -= 30
mixed(1, '15- تاریخ اجرای حکم: 1404/01/01', y, 11, R - 10, 'حکم:'); y -= 40
SIG = [('16- نام و نام خانوادگی مدیر واحد', 'مهدی سالاری', 'مدیر امور اداری', 'امضا'),
       ('17- نام و نام خانوادگی مقام مسئول', 'پروین آذری', 'معاون منابع انسانی', 'امضا')]
for k, s in enumerate(SIG):
    for j, l in enumerate(s): C.line(1, l, y - 18 * j, 11, R - 10 - k * 250, 'B' if j == 1 else 'N')
C.write(out('pdffactory-decree--decree-fields-fa.pdf'), b'pdfFactory Pro 5.01', 'decree-fields-fa')
md_tb = md_table([['14- حقوق و فوق العاده‌ها', '', 'امتیاز', 'مبلغ (ریال)']] + [[a, b, c, d] for a, b, c, d in TB] + [[TOT[0], '', '', TOT[1]]])
corpus('decree-fields-fa.md', '\n\n'.join([
    '# حکم کارگزینی کارکنان قراردادی',
    '\n'.join('- %s- %s **%s**' % f for f in F) + '\n- 10- وضعیت ایثارگری: جانباز ☐ رزمنده ☐ آزاده ☐\n- 11- نوع استخدام: ☐ رسمی ☐ پیمانی ☐ قراردادی\n- 12- سنوات خدمت قابل قبول: **12 سال و 3 ماه**\n- 13- محل خدمت: **شهرستان یزد**',
    S1, md_tb, '15- تاریخ اجرای حکم: 1404/01/01', md_table([[s[0] for s in SIG], ['**%s**' % s[1] for s in SIG], [s[2] for s in SIG], [s[3] for s in SIG]])]) + '\n')

# ---- 4. word-shapes--shape-diagram-fa ----------------------------------------------------------------------------------
R, M = 530, 465
C = Fa({'T': Font(TITR, 'ABCDEE+BTitr,Bold'), 'N': Font(NAZ, 'ABCDEE+BNazanin'), 'L': Font(REG, 'ABCDEE+Calibri')})
T4 = 'نمای چیدمان سامانه آرشیو صدا'
P7 = 'سامانه آرشیو صدا از بخش‌های زیر ساخته می‌شود و هر بخش با شبکه داخلی به بخش بعدی وصل است.'
P8 = 'نسخه پشتیبان هر شب روی نوار ذخیره می‌شود و هر ماه یک نسخه از آن به ساختمان دیگری برده می‌شود.'
C.line(1, T4, 780, 16, R, 'T')
y = C.para(1, P7, 750, 13, R, M, 'N')
# drawn as Word draws its shapes (as the sample has them): each box filled, then stroked in a darker tone; the pictures in
# the control room as filled paths; each connector a filled arrow, not a stroked line
OR = '0.85 0.33 0.10 rg'
def box(x, yy, w, h, fill=OR):
    C.rect(1, x, yy, w, h, fill=fill, stroke=False)
    C.op(1, 'q 0.61 0.2 0.05 RG 0.75 w %.2f %.2f %.2f %.2f re S Q' % (x, yy, w, h))
def poly(pts, fill='0 g'):
    C.op(1, 'q %s %s h f Q' % (fill, ' '.join('%.2f %.2f %s' % (x, yy, 'm' if k == 0 else 'l') for k, (x, yy) in enumerate(pts))))
def arrow(a, b, c, d):
    import math
    L = math.hypot(c - a, d - b); ux, uy = (c - a) / L, (d - b) / L; nx, ny = -uy * 1.5, ux * 1.5; hx, hy = c - ux * 8, d - uy * 8
    poly([(a + nx, b + ny), (hx + nx, hy + ny), (hx + 2.5 * nx, hy + 2.5 * ny), (c, d), (hx - 2.5 * nx, hy - 2.5 * ny), (hx - nx, hy - ny), (a - nx, b - ny)])
box(120, 420, 360, 150)
poly([(170, 530), (200, 545), (230, 530), (230, 500), (200, 485), (170, 500)], '0.3 0.3 0.3 rg')   # a server's picture
poly([(395, 530), (425, 545), (455, 530), (455, 500), (425, 485), (395, 500)], '0.3 0.3 0.3 rg')
for (x, yy, w, h, l1, l2) in [(150, 440, 110, 40, 'Mixer', 'میز صدا'), (330, 440, 120, 40, 'Ingest Server', 'ورود داده'),
                              (240, 320, 110, 60, 'NAS', 'ذخیره سازی')]:
    box(x, yy, w, h, '0.85 g'); C.line(1, l1, yy + h - 16, 10, 0, 'L', ltr=True, center=x + w / 2); C.line(1, l2, yy + 6, 11, 0, 'N', center=x + w / 2)
C.line(1, 'اتاق کنترل', 535, 11, 0, 'N', center=300)
for (x, yy, l) in [(70, 640, 'میکروفون ها'), (420, 640, 'میکروفون ها'), (60, 250, 'نسخه اینترنت'), (400, 250, 'نوار LTO')]:
    box(x, yy, 90, 26); C.line(1, l, yy + 9, 11, 0, 'N', center=x + 45)
for (a, b, c, d) in [(115, 640, 190, 572), (465, 640, 400, 572), (295, 440, 295, 382), (240, 320, 150, 278), (350, 320, 430, 278), (260, 460, 328, 460)]:
    arrow(a, b, c, d)
C.para(1, P8, 200, 13, R, M, 'N')
C.write(out('word-shapes--shape-diagram-fa.pdf'), b'Microsoft\xae Word 2010', 'shape-diagram-fa')
corpus('shape-diagram-fa.md', '# %s\n\n%s\n\n%s\n' % (T4, P7, P8))

# ---- 5. distiller-word--wrapped-cells-fa --------------------------------------------------------------------------------
C = Fa({'N': Font(NAZ, 'LFOKDG+BNazanin'), 'L': Font(REG, 'LFOKDI+Calibri')}, w=612, h=792)
CELLS = [['واژه‌نامه آزمایشی برای نشان دادن ساختار صفحه و خوانایی و اندازه قلم و فاصله سطرها در یک جدول سه ستونه است.',
          'متن نمونه برای بررسی شکستن سطر در خانه‌های جدول abcd و ادامه آن در سطر بعد.',
          'اندازه قلم و فاصله سطرها و طول بندها را بررسی کنید cdf'],
         ['اندازه قلم و فاصله سطرها', 'ظاهر کلی طرح است.', 'عناصر دیداری'],
         ['بندها و هماهنگی عناصر', 'طراحان از آن استفاده ASD می‌کنند', 'ساختار صفحه و خوانایی']]
x1, cw = 540, 156; y = 720
for row in CELLS:
    lines = [C.wrap(c, 11, 'N', cw - 16) for c in row]; h = max(len(l) for l in lines) * 16 + 12
    for k, ls in enumerate(lines):
        for j, l in enumerate(ls): C.line(1, l, y - 16 - 16 * j - (h - 12 - 16 * len(ls)) / 2, 11, 0, 'N', center=x1 - cw * k - cw / 2)
    C.rule(1, x1 - 3 * cw, y, x1, y); y -= h
C.rule(1, x1 - 3 * cw, y, x1, y)
for k in range(4): C.rule(1, x1 - cw * k, 720, x1 - cw * k, y)
C.write(out('distiller-word--wrapped-cells-fa.pdf'), b'Acrobat Distiller 24.0 (Windows)', 'wrapped-cells-fa')
corpus('wrapped-cells-fa.md', md_table(CELLS) + '\n')
