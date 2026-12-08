# Kelk 3.11.0's number cases: a ToUnicode that gives one digit to glyphs of different digits, so a copied number is
# another number («1381» comes out «3133») and nothing looks wrong. Text and numbers of our own, DejaVu Sans.
#   · word-digits--digits-swapped-fa: Persian digits in prose and headings, some named by another digit (the body's ۱ ۲ ۳ ۸
#     by 3 2 1 3, the bold's ۰ ۳ ۸ by 3 0 0); the font's own cmap right — the cmap settles it;
#   · pdflib-digits--digits-form-fa: a form's dates, codes and amounts in ASCII digits, most digits, the slash and the
#     capitals named by other digits, one capital by a space; the cmap right;
#   · pdflib-digits--digits-nocmap-fa: the first file's body map, the font's program with no cmap — nothing in the file sets
#     the numbers right: the import report must say so (garbledText, expect.json). Its key holds the numbers as drawn.
# IMITATED: the wrong tables are ours, after the kinds of error Word's and a report tool's files show.
#   python3 scripts/make-digits311-rtl.py   → pdf/producers/…--digits-*.pdf, corpus/digits-*.md
import io, os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rtl_pdf
from fontTools.ttLib import TTFont
rtl_pdf.CODES |= set(range(0x6F0, 0x6FA)) | {ord(c) for c in ',ABCDEFGHIJKLMNOPQRSTUVWXYZ'}
from rtl_pdf import Font, LAB, REG, BOLD, visual
from rtl_pdf2 import Doc2, brackets

def out(name): return os.path.join(LAB, 'pdf', 'producers', name)
def corpus(name, text): open(os.path.join(LAB, 'corpus', name), 'w', encoding='utf8').write(text); print('corpus/' + name)
def wrong(font, names):
    """the ToUnicode names of some characters' glyphs, set wrong (only glyphs the page draws)"""
    for ch, n in names.items():
        g = font.gid(ord(ch))
        if g in font.tounicode: font.tounicode[g] = n

class Fa(Doc2):
    """ASCII digits typed, Persian ones drawn (so a number keeps its left-to-right order in visual())"""
    def put(self, page, gl, *a, **k): return super().put(page, [(c - 0x30 + 0x6F0 if 0x30 <= c <= 0x39 else c, n) for c, n in gl], *a, **k)

R, M = 530, 465
TITLE = 'کتابخانه محله'
PARAS = ['کتابخانه محله در سال 1381 با 1180 جلد کتاب آغاز به کار کرد و در سال 1388 شمار کتاب‌های آن به 3811 جلد رسید. سالن '
         'مطالعه 118 صندلی دارد و هر روز تا ساعت 18 باز است.',
         'در سال 1391 بخش کودک با 813 عنوان کتاب و 81 بازی فکری گشوده شد. از آن زمان هر سال نزدیک به 2180 کودک از این بخش '
         'استفاده کرده‌اند.',
         'برای عضویت یک قطعه عکس و کارت شناسایی لازم است. هر عضو می‌تواند 3 کتاب را تا 18 روز نزد خود نگه دارد.']
HEAD = 'برنامه سال 1380'
LAST = 'در این سال 38 نشست کتاب‌خوانی برگزار می‌شود و شرکت در همه آن‌ها برای اعضا رایگان است.'
KEY = '# %s\n\n%s\n\n## %s\n\n%s\n' % (TITLE, '\n\n'.join(PARAS), HEAD, LAST)
BODY = {'۱': '3', '۲': '2', '۳': '1', '۸': '3'}

def prose(path, producer, title, nocmap=False):
    F, B = Font(REG, 'ABCDEE+DemoSans'), Font(BOLD, 'ABCDEE+DemoSans,Bold')
    C = Fa({'F': F, 'B': B})
    C.line(1, TITLE, 770, 20, R, 'B'); y = 730
    for p in PARAS: y = C.para(1, p, y, 12, R, M, 'F') - 10
    C.line(1, HEAD, y - 10, 16, R, 'B'); C.para(1, LAST, y - 40, 12, R, M, 'F')
    wrong(F, BODY)
    if not nocmap: wrong(B, {'۰': '3', '۳': '0', '۸': '0'})
    for f in (F, B) if nocmap else ():
        t = rtl_pdf.fixed(TTFont(io.BytesIO(f.bytes))); t['post'].formatType = 3.0; t['post'].extraNames = []; t['post'].mapping = {}
        del t['cmap']; buf = io.BytesIO(); t.save(buf); f.bytes = buf.getvalue()
    C.write(path, producer, title)

prose(out('word-digits--digits-swapped-fa.pdf'), b'Microsoft\xae Word 2010', 'digits-swapped-fa')
corpus('digits-swapped-fa.md', KEY)
prose(out('pdflib-digits--digits-nocmap-fa.pdf'), b'Lab report tool', 'digits-nocmap-fa', nocmap=True)
corpus('digits-nocmap-fa.md', KEY)

FORM = 'برگه امانت دستگاه'
ROWS = [('شماره برگه', '40217/09/3856'), ('تاریخ تحویل', '1404/02/19'), ('تاریخ بازگشت', '1404/06/27'), ('کد دستگاه', 'KUMA4967'),
        ('ارزش دستگاه', '365,948,200'), ('مبلغ سپرده', '12,470,900'), ('هزینه روزانه', '85,360'), ('شماره تماس', '02100491763')]
F, B = Font(REG, 'DemoSans'), Font(BOLD, 'DemoSans,Bold')
C = Doc2({'F': F, 'B': B})
C.line(1, FORM, 770, 20, R, 'B'); y = 725
INTRO = 'این برگه هنگام امانت دستگاه پر می‌شود و یک نسخه از آن نزد امانت‌گیرنده می‌ماند. مبلغ سپرده پس از بازگشت دستگاه پرداخت می‌شود.'
y = C.para(1, INTRO, y, 12, R, M, 'F') - 14
for k, v in ROWS: C.line(1, k + ': ' + v, y, 12, R, 'F'); y -= 30
wrong(F, {'/': '0', '1': '5', '2': '3', '3': '2', '4': '0', '5': '1', '6': '7', '7': '3', '9': '0', 'A': '7', 'M': '5', 'U': ' '})
C.write(out('pdflib-digits--digits-form-fa.pdf'), b'Lab report tool', 'digits-form-fa')
corpus('digits-form-fa.md', '# %s\n\n%s\n\n%s\n' % (FORM, INTRO, '\n\n'.join(k + ': ' + v for k, v in ROWS)))
