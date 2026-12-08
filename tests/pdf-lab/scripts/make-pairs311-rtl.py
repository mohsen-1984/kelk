# Kelk 3.11.0's pairs as a report tool and Word draw them. Text and numbers of our own, DejaVu Sans.
#   · pdflib-cards--cards-pictures-fa: two cards whose frames are pictures behind the text, one with a code turned on its side in a
#     narrow box, its glyphs drawn one by one
#   · word-contact--contact-nocolon-fa: a letter's foot, centred: a label and a phone number (Persian digits), an e-mail, a site, with
#     no colon between them — the label first, the number whole
# IMITATED: we cannot run the report tool or Word here.
#   python3 scripts/make-pairs311-rtl.py   → pdf/producers/*.pdf, corpus/*.md
import os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rtl_pdf
rtl_pdf.CODES |= set(range(0x20, 0x7F)) | set(range(0x6F0, 0x6FA))
from rtl_pdf import Font, LAB, REG, BOLD, visual
from rtl_pdf2 import Doc2, brackets
def out(n): return os.path.join(LAB, 'pdf', 'producers', n)
def corpus(n, t): open(os.path.join(LAB, 'corpus', n), 'w', encoding='utf8').write(t); print('corpus/' + n)
def row(c): return '| ' + ' | '.join(c) + ' |'
def grid(rs): return '\n'.join([row(rs[0]), '|' + ' --- |' * len(rs[0])] + [row(r) for r in rs[1:]])
def doc(): return Doc2({'F': Font(REG, 'ABCDEF+DemoSans'), 'B': Font(BOLD, 'ABCDEG+DemoSans,Bold')})

A = ('قایق', [('نام قایق', 'مرغ دریایی'), ('سال ساخت', '1398'), ('جنس بدنه', 'چوب گردو'), ('گنجایش', 'شش نفر')])
B = ('کرایه', [('آغاز کرایه', '1405/04/11'), ('پایان کرایه', '1405/04/14'), ('بهای سه روز', '9,600,000'), ('سوخت', '1,150,000')])
C = doc(); C.line(1, 'برگه کرایه قایق', 780, 19, 535, 'B')
PIC = 'q 230 0 0 170 %d 585 cm BI /W 3 /H 3 /BPC 8 /CS /G /F /AHx ID EEEEEE EEFFEE EEEEEE > EI Q'
for x in (305, 60): C.op(1, PIC % x)
md = '# برگه کرایه قایق\n'
for (t, ps), r in ((A, 525), (B, 280)):
    C.line(1, t, 728, 14, r, 'B'); y = 700; md += '\n## %s\n\n%s\n' % (t, grid(ps))
    for k, v in ps: C.line(1, k, y, 10, r, 'F'); C.line(1, v, y, 10, r - 95, 'F'); y -= 24
    if r == 525:       # (a quarter turn to the left: the left end of the text at the foot)
        C.op(1, '0.5 w 312 600 18 110 re S'); F = C.fonts['F']; yy = 606
        for c, n in brackets(visual('شناسه: 40718')):
            g = F.gid(c); F.tounicode.setdefault(g, n); C.op(1, 'BT /F 9 Tf 0 1 -1 0 324 %.2f Tm <%04X> Tj ET' % (yy, g)); yy += F.adv(c, 9)
        md += '\nشناسه: 40718\n'
C.line(1, 'بهای سوخت بر پایه مصرف پایان سفر حساب می‌شود.', 550, 10, 535, 'F')
C.write(out('pdflib-cards--cards-pictures-fa.pdf'), b'Lab report tool', 'cards-pictures-fa'); corpus('cards-pictures-fa.md', md + '\nبهای سوخت بر پایه مصرف پایان سفر حساب می‌شود.\n')

C = doc(); C.line(1, 'باشگاه قایق‌رانی', 780, 19, 535, 'B')
P = 'برنامه تابستان باشگاه از هفته آینده آغاز می‌شود و همه اعضا می‌توانند در کلاس‌های آن شرکت کنند. نام‌نویسی در دفتر باشگاه یا از راه تلفن انجام می‌شود و کلاس‌ها در اسکله شمالی برگزار می‌شوند.'
y = C.para(1, P, 745, 11, 535, 475, 'F') - 30
fa = lambda gl: [(c - 0x30 + 0x6F0 if 0x30 <= c <= 0x39 else c, n) for c, n in gl]
T = [('تلفن', '013-44270915'), ('رایانامه', 'info@example.org'), ('وب‌سایت', 'www.example.org')]
for k, v in T:
    gl = (fa if v[0] == '0' else list)([(ord(c), c) for c in v]) + [(0x20, ' ')] + brackets(visual(k))
    C.line(1, '', y, 11, 0, 'F', center=297, gl=gl); y -= 18
C.write(out('word-contact--contact-nocolon-fa.pdf'), b'Microsoft\xae Word 2016', 'contact-nocolon-fa')
corpus('contact-nocolon-fa.md', '# باشگاه قایق‌رانی\n\n%s\n\n%s\n' % (P, '\\\n'.join(k + ' ' + v for k, v in T)))
