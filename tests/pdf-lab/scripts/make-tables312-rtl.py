# Kelk 3.12.0's two table cases left for the next release (docs/BACKLOG.md «Left from 3.12.0»), failing on purpose until fixed.
# Text and numbers of our own; the geometry measured on the files that showed the faults (their sizes, rules and fills).
#   · word-table--grouped-head-fa: a Word 2016 table whose last header cell is a group of two columns (its title over a
#     second header row of two cells), the cells filled blue, the outer frame drawn as 2.2-pt pieces at each corner and
#     row line, the inner rules as 0.5-1-pt pieces cell by cell, 17 rows. Kelk 3.12.0 cuts the group's title to its first
#     letter, loses its last column (the leftmost) and its last row;
#   · distiller-table--row-labels-fa: a Distiller table with no column rules: a rule over the header, a double rule under
#     it in pieces column by column, white-filled header cells; its right column holds two-line labels (a bold name, its
#     unit in brackets under it, a footnote number raised) beside six columns of Persian numbers; numbered group headings
#     across; a double rule at the foot. Kelk 3.12.0 loses the labels and runs the numbers into one row.
# IMITATED: we cannot run Word or Distiller here.
#   python3 scripts/make-tables312-rtl.py   → pdf/producers/<the two files>.pdf, corpus/*.md
# The fonts are B Nazanin (the repository's B fonts, borna-rayaneh/); the text stays out of letterstats.js (MEASURED).
import os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rtl_pdf
rtl_pdf.CODES |= set(range(0x20, 0x7F)) | set(range(0x6F0, 0x6FA))
from rtl_pdf import Font, LAB
from rtl_pdf2 import Doc2
B = os.path.join(LAB, '..', '..', 'lib', 'pdf', 'fonts', 'borna-rayaneh')
NAZ, NAZB = (os.path.join(B, n) for n in ('BNAZANIN.TTF', 'BNAZNNBD.TTF'))
H = 841.89
def out(n): return os.path.join(LAB, 'pdf', 'producers', n)
def corpus(n, t): open(os.path.join(LAB, 'corpus', n), 'w', encoding='utf8').write(t); print('corpus/' + n)
def row(c): return '| ' + ' | '.join(c) + ' |'
FA = str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹')
def fa(t): return t.translate(FA)
def num(C, t, top, size, cx, f):
    """a number, Persian digits left to right, centred on cx, its baseline from a top (pdfplumber's y)"""
    C.line(1, '', H - top, size, 0, f, center=cx, ltr=True, gl=[(ord(c), c) for c in fa(t)])
def fill(C, rgb, x0, t0, x1, t1): C.op(1, '%s rg %.1f %.1f %.1f %.1f re f 0 g' % (rgb, x0, H - t1, x1 - x0, t1 - t0))
def rule(C, x0, t0, x1, t1): fill(C, '0 0 0', x0, t0, x1, t1)

# ---- 1. word-table--grouped-head-fa ------------------------------------------------------------------------------------
XS = [49.0, 125.3, 181.9, 274.1, 415.9, 515.3, 552.0]          # left to right: field, degree | years | post | name | no.
BLUE = '0.553 0.702 0.886'
TITLE = 'کارکنان بخش فنی'
HEAD = ['ردیف', 'نام و نام خانوادگی', 'سمت', 'سابقه کار (سال)']
GROUP, SUB = 'تحصیلات', ['مدرک', 'رشته']
ROWS = [('رضا کاظمی', 'سرپرست کارگاه ریخته‌گری', '19', 'لیسانس', 'مهندسی مواد'),
        ('مریم احمدی', 'کارشناس طراحی قالب', '8', 'فوق لیسانس', 'مهندسی مکانیک'),
        ('حمید نوری', 'سرپرست خط مونتاژ', '22', 'دیپلم', 'برق صنعتی'),
        ('سارا رحیمی', 'کارشناس کنترل کیفیت', '6', 'لیسانس', 'مهندسی صنایع'),
        ('علی رضایی', 'مسئول انبار قطعات', '14', 'لیسانس', 'مدیریت'),
        ('نرگس امینی', 'کارشناس ایمنی', '5', 'فوق لیسانس', 'بهداشت حرفه‌ای'),
        ('مهدی صادقی', 'سرپرست تعمیرات', '17', 'فوق دیپلم', 'مکانیک'),
        ('زهرا کریمی', 'کارشناس برنامه‌ریزی تولید', '9', 'لیسانس', 'مهندسی صنایع'),
        ('بهرام یزدانی', 'سرپرست جوشکاری', '25', 'دیپلم', 'جوشکاری'),
        ('لیلا حسینی', 'کارشناس آزمایشگاه', '7', 'فوق لیسانس', 'شیمی'),
        ('کامران فرهادی', 'مسئول خرید فنی', '12', 'لیسانس', 'بازرگانی'),
        ('شیرین مرادی', 'کارشناس مستندسازی', '-', 'لیسانس', 'کتابداری'),
        ('یوسف عباسی', 'سرپرست برق کارخانه', '20', 'فوق دیپلم', 'برق قدرت'),
        ('فرزانه شریفی', 'کارشناس محیط زیست', '4', 'فوق لیسانس', 'محیط زیست'),
        ('مجید قاسمی', 'سرپرست نقلیه', '-', 'دیپلم', 'مکانیک خودرو'),
        ('آرش نیک‌نام', 'کارشناس نرم‌افزار', '3', 'لیسانس', 'مهندسی کامپیوتر'),
        ('پریسا جعفری', 'کارشناس آموزش', '10', 'فوق لیسانس', 'علوم تربیتی')]
C = Doc2({'N': Font(NAZ, 'BCDFEE+BNazanin'), 'B': Font(NAZB, 'BCDEEE+BNazaninBold')})
C.line(1, TITLE, H - 150, 14, 546, 'B')
T0, T1, TS, R0, RH = 179.4, 213.4, 195.3, 213.4, 25.5             # the header, its group's split, the rows
for k in range(6): fill(C, BLUE, XS[k] + 0.5, T0, XS[k + 1] - 0.5, T1 if k > 1 else TS)
for k in (0, 1): fill(C, BLUE, XS[k] + 0.5, TS + 2.2, XS[k + 1] - 0.5, T1)
mid = lambda k: (XS[k] + XS[k + 1]) / 2
for k, t in enumerate(HEAD):
    c = 5 - k
    if k == 3: C.line(1, 'سابقه کار', H - 194, 10, 0, 'B', center=mid(c)); C.line(1, '(سال)', H - 208, 10, 0, 'B', center=mid(c))
    else: C.line(1, t, H - 200, 10, 0, 'B', center=mid(c))
C.line(1, GROUP, H - 191, 10, 0, 'B', center=(XS[0] + XS[2]) / 2)
for k, t in enumerate(SUB): C.line(1, t, H - 208, 10, 0, 'B', center=mid(1 - k))
B1 = R0 + RH * len(ROWS)
for i, (name, post, yrs, deg, fld) in enumerate(ROWS):
    t = R0 + RH * i; base = t + RH / 2 + 3.5
    num(C, str(i + 1), base, 11, mid(5), 'N')
    C.line(1, name, H - base, 11, XS[5] - 6, 'N')
    C.line(1, post, H - base, 11, XS[4] - 6, 'N')
    if yrs == '-': C.line(1, '-', H - base, 11, 0, 'N', center=mid(2), ltr=True)
    else: num(C, yrs, base, 11, mid(2), 'N')
    C.line(1, deg, H - base, 11, 0, 'N', center=mid(1)); C.line(1, fld, H - base, 11, 0, 'N', center=mid(0))
    if i:                                                                        # the row line, a piece per cell as Word draws it
        th = 1.0 if i < 10 else 0.5
        for k in range(6): rule(C, XS[k] + (0.5 if k else 0), t, XS[k + 1], t + th); rule(C, XS[k + 1], t, XS[k + 1] + 0.5, t + th)
    for x in XS[1:-1]: rule(C, x, t + (1.0 if i else 0), x + 0.5, t + RH)      # the column rules, row by row
for x0, x1 in ((46.8, 49.0), (552.0, 554.1)): rule(C, x0, 177.1, x1, B1 + 2.2)  # the frame: sides
for x in XS[1:-1]: rule(C, x, T0 if x > 182 else TS, x + 0.5, T1)               # the header's own column rules
rule(C, XS[0], TS, XS[2], TS + 0.4)
rule(C, 46.8, 177.1, 554.1, 179.3); rule(C, 46.8, T1, 554.1, T1 + 1.4)
for k in range(6): rule(C, XS[k] + (2.2 if k else 0), B1, XS[k + 1], B1 + 2.2); rule(C, XS[k + 1], B1, XS[k + 1] + 2.2, B1 + 2.2)   # the foot in pieces
C.write(out('word-table--grouped-head-fa.pdf'), b'Microsoft\xae Word 2016', 'grouped-head-fa')
md = ['### ' + TITLE, '', row(HEAD + [GROUP, '']), '| :-: | --- | --- | :-: | --- | --- |', row(['', '', '', '', '**' + SUB[0] + '**', '**' + SUB[1] + '**'])]
md += [row([str(i + 1), n, p, y, d, f]) for i, (n, p, y, d, f) in enumerate(ROWS)]
corpus('grouped-head-fa.md', '\n'.join(md) + '\n')

# ---- 2. distiller-table--row-labels-fa ---------------------------------------------------------------------------------
YEARS = ['1395', '1396', '1397', '1398', '1399', '1400']
CX = [86.0, 141.0, 196.0, 251.0, 306.0, 361.0]                     # the years' centres, left to right (newest left)
G = [('1- شاخص‌های عمومی:', [('جمعیت شهر', '(هزار نفر)', ['2,962/4', '2,998/1', '3,034/7', '3,071/2', '3,105/9', '3,140/3']),
                              ('شمار مشترکان آب', '(هزار مشترک)', ['612/5', '628/9', '641/2', '659/8', '674/1', '690/6']),
                              ('طول شبکه توزیع', '(کیلومتر)', ['4,105', '4,188', '4,251', '4,330', '4,402', '4,476'])]),
     ('2- شاخص‌های مصرف:', [('مصرف خانگی', '(میلیون متر مکعب)', ['198/2', '203/7', '207/1', '211/9', '215/4', '219/8']),
                             ('مصرف صنعتی', '(میلیون متر مکعب)', ['41/6', '43/2', '42/8', '44/9', '46/1', '47/5']),
                             ('مصرف سرانه', '(لیتر در روز)', ['183/3', '186/1', '186/9', '189/0', '190/0', '191/8'])]),
     ('3- شاخص‌های هدررفت:', [('آب بدون درآمد', '(درصد)', ['24/1', '23/6', '22/9', '22/4', '21/8', '21/2']),
                               ('شکستگی لوله', '(مورد در سال)', ['3,120', '2,984', '2,871', '2,760', '2,655', '2,540'])])]
NOTE = '(1) جمعیت هر سال بر پایه برآورد میانه سال آورده شده است.'
D = Doc2({'N': Font(NAZ, 'GMLCEH+NazaninNormalPS'), 'B': Font(NAZB, 'GKJABC+BNazaninBold')})
D.line(1, 'جدول 4- شاخص‌های عمده آب شهر', H - 89, 12, 531.6, 'B')
rule(D, 58.0, 71.0, 536.6, 71.9)
for k, x0 in enumerate([58.0, 116.1, 171.1, 226.1, 281.0, 336.0, 390.9]):
    x1 = [113.1, 168.1, 223.1, 278.0, 333.0, 387.9, 536.6][k]
    rule(D, x0, 105.5, x1, 107.0); rule(D, x0, 107.6, x1, 108.4); fill(D, '1 1 1', x0 + 5.8, 108.4, x1 - 5, 128.8)
for k, y in enumerate(YEARS): num(D, y, 121.5, 12, CX[5 - k], 'B')
D.line(1, 'شرح', H - 121.5, 12, 531.6, 'B')
rule(D, 58.0, 128.8, 536.6, 129.6)
top = 135.0
for title, items in G:
    D.line(1, title, H - (top + 12), 10.5, 531.6, 'B'); top += 18
    for label, unit, vals in items:
        D.line(1, label, H - (top + 12), 10.5, 531.6, 'B')
        if label == 'جمعیت شهر': D.line(1, '(1)', H - (top + 8), 7, 531.6 - D.width(rtl_pdf.visual(label), 10.5, 'B') - 2, 'N', ltr=True)
        D.line(1, unit, H - (top + 25), 10, 531.6, 'N')
        for k, v in enumerate(vals): num(D, v, top + 12, 12, CX[5 - k], 'N')
        rule(D, 388.0, top, 388.6, top + 36)
        top += 36
    top += 12
rule(D, 58.0, top + 4, 536.6, top + 5.5); rule(D, 58.0, top + 6.6, 536.6, top + 7.4)
D.line(1, NOTE, H - (top + 22), 10, 531.6, 'N')
D.write(out('distiller-table--row-labels-fa.pdf'), b'Acrobat Distiller 6.0 (Windows)', 'row-labels-fa')
md = ['**جدول 4- شاخص‌های عمده آب شهر**', '', row(['شرح'] + YEARS), '| --- |' + ' ---: |' * 6]
for title, items in G:
    md.append(row(['**' + title + '**'] + [''] * 6))
    for label, unit, vals in items:
        md.append(row(['**' + label + '**' + ('<sup>(1)</sup>' if label == 'جمعیت شهر' else '') + '<br>' + unit] + vals))
md += ['', NOTE]
corpus('row-labels-fa.md', '\n'.join(md) + '\n')
