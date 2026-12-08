# Kelk 3.11.0's tables as report tools draw them (iText). Text and numbers of our own, DejaVu Sans.
#   · itext-grid--rowbox-order-fa: each row a stroked box with curved corners, the column rules stroked row by row inside it, no horizontal rule of its
#     own; cells of two lines, one with a wide gap in it; three columns with a header and nothing under it
#   · itext-grid--frame-invoice-fa: a stroked frame, a white fill under the header, the row rules stroked cell by cell, no column
#     rules; no header over the number column; under it a totals box, its lines ruled in groups
# IMITATED: we cannot run iText here.
#   python3 scripts/make-grids311-rtl.py   → pdf/producers/itext-grid--*.pdf, corpus/*.md
import os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rtl_pdf
rtl_pdf.CODES |= set(range(0x20, 0x7F))
from rtl_pdf import Font, LAB, REG, BOLD
from rtl_pdf2 import Doc2
IT = b'iText 2.1.7 by 1T3XT'
def out(n): return os.path.join(LAB, 'pdf', 'producers', n)
def corpus(n, t): open(os.path.join(LAB, 'corpus', n), 'w', encoding='utf8').write(t); print('corpus/' + n)
def row(c): return '| ' + ' | '.join(c) + ' |'
def grid(rs): return '\n'.join([row(rs[0]), '|' + ' --- |' * len(rs[0])] + [row(r) for r in rs[1:]])
def doc(): return Doc2({'F': Font(REG, 'ABCDEF+DemoSans'), 'B': Font(BOLD, 'ABCDEG+DemoSans-Bold')})
def box(C, x0, y0, x1, y1): C.op(1, '0.5 w %.1f %.1f %.1f %.1f re S' % (x0, y0, x1 - x0, y1 - y0))
def rbox(C, x0, y0, x1, y1, r=0.6):
    """a box with its corners drawn as curves, as JasperReports draws a frame's"""
    p = lambda *v: ' '.join('%.2f' % x for x in v)
    C.op(1, '0.5 w %s m %s l %s c %s l %s c %s l %s c %s l %s c h S' % (p(x0 + r, y0), p(x1 - r, y0), p(x1, y0, x1, y0, x1, y0 + r), p(x1, y1 - r), p(x1, y1, x1, y1, x1 - r, y1), p(x0 + r, y1), p(x0, y1, x0, y1, x0, y1 - r), p(x0, y0 + r), p(x0, y0, x0, y0, x0 + r, y0)))
def seg(C, x0, y0, x1, y1): C.op(1, '0.5 w %.1f %.1f m %.1f %.1f l S' % (x0, y0, x1, y1))

XS = [60, 140, 220, 300, 340, 500, 530]
H = ['ردیف', 'نام گیاه', 'شمار', 'کود', 'زمان آب', 'جای گلدان']
R = [['گلدان سرخس برگ پهن', 'برای سالن ورودی'], ['نهال لیموی پیوندی', 'دو ساله و آماده کاشت'], ['پیاز نرگس سفید', 'بسته ده تایی'], ['شمعدانی صورتی', 'برای لبه پنجره'], ['بذر شاهی و', 'ریحان بنفش'],
     ['کاکتوس کوچک', 'در گلدان سفالی'], ['نهال انجیر سیاه', 'یک ساله'], ['گل ناز آفتابی', 'برای باغچه جلو']]
C = doc(); C.line(1, 'سفارش گلخانه', 780, 17, 530, 'B'); C.line(1, 'این سفارش هفته آینده آماده تحویل است.', 750, 11, 530, 'F')
y = 720; rows = [H]
def cells(y, h):
    rbox(C, XS[0], y - h, XS[-1], y)
    for x in XS[1:-1]: seg(C, x, y - h, x, y)
mid = lambda k: (XS[-2 - k] + XS[-1 - k]) / 2
cells(y, 30)
for k, t in enumerate(H): C.line(1, t, y - 19, 9.5 if k else 8.5, 0, 'F', center=mid(k))
for i, (a, b) in enumerate(R):
    y -= 30; cells(y, 30); n = str(i + 1)
    C.line(1, n, y - 19, 9.5, 0, 'F', center=mid(0)); C.line(1, '2', y - 19, 9.5, 0, 'F', center=mid(2))
    if i == 4:      # (a wide gap inside the cell's first line)
        C.line(1, 'بذر', y - 12, 9.5, 480, 'F'); C.line(1, 'شاهی و', y - 12, 9.5, 420, 'F')
    else: C.line(1, a, y - 12, 9.5, 0, 'F', center=mid(1))
    C.line(1, b, y - 24, 9.5, 0, 'F', center=mid(1)); rows.append([n, a + ' ' + b, '2', '', '', ''])
C.line(1, 'هزینه سفارش هنگام تحویل پرداخت می‌شود.', y - 60, 11, 530, 'F')
C.write(out('itext-grid--rowbox-order-fa.pdf'), IT, 'rowbox-order-fa')
corpus('rowbox-order-fa.md', '# سفارش گلخانه\n\nاین سفارش هفته آینده آماده تحویل است.\n\n%s\n\nهزینه سفارش هنگام تحویل پرداخت می‌شود.\n' % grid(rows))

XS = [20, 115, 205, 295, 360, 545, 575]
H = ['', 'شرح', 'شمار', 'قیمت', 'تخفیف', 'جمع']
R = [['1', 'خاک برگ آماده', '4 کیسه', '1,250,000', '0', '5,000,000'], ['2', 'بیلچه دسته چوبی', '2 عدد', '480,000', '0', '960,000'], ['3', 'شلنگ', '15 متر', '62,000', '0', '930,000'], ['4', 'آب‌پاش فلزی', '1 عدد', '1,370,000', '0', '1,370,000']]
S = [['جمع کالا', '8,260,000'], ['جمع تخفیف', '0'], ['هزینه ارسال', '300,000'], ['جمع', '8,560,000'], ['تخفیف ویژه', '0'], ['گرد کردن', '0']]
C = doc(); C.line(1, 'فاکتور گلخانه', 780, 17, 0, 'B', center=297); C.line(1, 'فروشگاه ابزار باغبانی', 752, 11, 0, 'F', center=297)
y = 700; C.op(1, '1 g %d %d %d 18 re f 0 g' % (XS[0], y - 18, XS[-1] - XS[0])); box(C, XS[0], y - 18 * (len(R) + 1), XS[-1], y)
mid = lambda k: (XS[-2 - k] + XS[-1 - k]) / 2
for i, r in enumerate([H] + R):
    for k, t in enumerate(r):
        if not t: continue
        if k == 1: C.line(1, t, y - 12, 9, XS[-2] - 4, 'F' if i else 'B')
        else: C.line(1, t, y - 12, 9, 0, 'F' if i else 'B', center=mid(k))
    y -= 18
    if i < len(R):
        for a, b in zip(XS, XS[1:]): seg(C, a, y, b, y)
y -= 8; box(C, 20, y - 66, 250, y)
for i, (a, b) in enumerate(S):
    C.line(1, a, y - 14, 9, 240, 'F'); C.line(1, b, y - 14, 9, 0, 'F', ltr=True, center=70); y -= 22
seg(C, 20, y, 250, y); C.line(1, 'پرداختنی', y - 15, 9, 240, 'B'); C.line(1, '8,560,000', y - 15, 9, 0, 'B', ltr=True, center=70)
C.line(1, 'از خرید شما سپاسگزاریم.', y - 70, 11, 575, 'F')
C.write(out('itext-grid--frame-invoice-fa.pdf'), IT, 'frame-invoice-fa')
corpus('frame-invoice-fa.md', '# فاکتور گلخانه\n\nفروشگاه ابزار باغبانی\n\n%s\n\n%s\n\nاز خرید شما سپاسگزاریم.\n' % (grid([H] + R), grid(S + [['پرداختنی', '8,560,000']])))
