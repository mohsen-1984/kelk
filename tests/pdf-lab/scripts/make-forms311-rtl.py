# Kelk 3.11.0's forms as a print driver and Excel draw them. Text and numbers of our own.
#   · driver-form--font-sound-map-fa: one font name written twice, embedded for the letters (Vazirmatn, its codes renumbered
#     from 33, its ToUnicode right) and not embedded for the digits and signs (WinAnsi): the digits' codes are other glyphs'
#     codes in the embedded program, and a reading by the font's name made letters of every number
# IMITATED: we cannot run a print driver here.
#   python3 scripts/make-forms311-rtl.py   → pdf/producers/*.pdf, corpus/*.md
import io, os, sys, zipfile
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rtl_pdf
rtl_pdf.CODES |= set(range(0x20, 0x7F))
from rtl_pdf import Font, LAB, REG, BOLD, visual
from rtl_pdf2 import Doc2, Renum, brackets
ZIP = os.path.join(LAB, '..', '..', 'assets', 'fonts', 'download', 'persian-fonts-ttf.zip')
def out(n): return os.path.join(LAB, 'pdf', 'producers', n)
def corpus(n, t): open(os.path.join(LAB, 'corpus', n), 'w', encoding='utf8').write(t); print('corpus/' + n)
def row(c): return '| ' + ' | '.join(c) + ' |'
def grid(rs): return '\n'.join([row(rs[0]), '|' + ' --- |' * len(rs[0])] + [row(r) for r in rs[1:]])
def hw(t, size): return sum({' ': 278, '(': 333, ')': 333, ',': 278, '/': 278, ':': 278, '-': 333, '.': 278}.get(c, 556) for c in t) * size / 1000

# ---- one name, two fonts
V = Font(io.BytesIO(zipfile.ZipFile(ZIP).read('vazirmatn/Vazirmatn-Bold.ttf')), 'AFQFAG+Vazirmatn,Bold')
named = {}
for v in rtl_pdf.FORMS:
    for c in rtl_pdf.FORMS[v] + [ord(v)]:
        if c in V.cmap: named[V.gid(c)] = v
for c in (0xFEFB, 0xFEFC): named[V.gid(c)] = 'لا'
for c in ' .:/-،()': named[V.gid(ord(c))] = c
C = Doc2({'V': Renum(V, lambda g: named[g])}); C.notembedded = 'Vazirmatn,Bold'
def mixed(text, y, size, right):
    """right-to-left words in the embedded font, numbers in the one that is not"""
    x = right
    for t in text.split(' '):
        if t[0].isdigit(): x -= hw(t, size); C.base14(1, t, x, y, size)
        else: gl = brackets(visual(t)); x -= C.width(gl, size, 'V'); C.put(1, gl, x, y, size, 'V')
        x -= 0.3 * size
C.line(1, 'برگه خرید چوب', 780, 20, 535, 'V')
P = ['این برگه در تاریخ 1405/07/21 با شماره 30864 برای کارگاه نجاری شهر نوشته شد.', 'بار در ساعت 9:45 به انبار رسید و 27 بسته از آن شمرده شد.']
for k, t in enumerate(P): mixed(t, 745 - 24 * k, 11, 535)
T = [['شرح', 'شمار', 'بها'], ['تخته گردو', '14', '8,650,000'], ['چهارتراش کاج', '32', '4,170,000'], ['روکش بلوط', '9', '2,390,000'], ['جمع', '55', '15,210,000']]
X = [60, 220, 330, 535]; y = 690
for r in T:
    for i, c in enumerate(r):
        a, b = X[2 - i], X[3 - i]
        C.op(1, '0.6 w %d %d %d 24 re S' % (a, y - 24, b - a))
        if c[0].isdigit(): C.base14(1, c, (a + b - hw(c, 10)) / 2, y - 16, 10)
        else: C.line(1, c, y - 16, 10, b - 8, 'V')
    y -= 24
C.write(out('driver-form--font-sound-map-fa.pdf'), b'Lab print driver', 'font-sound-map-fa')
corpus('font-sound-map-fa.md', '# برگه خرید چوب\n\n%s\n\n%s\n' % ('\n\n'.join(P), grid(T)))
