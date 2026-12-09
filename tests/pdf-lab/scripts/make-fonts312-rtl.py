# Kelk 3.12.0's font cases in the B fonts (B Nazanin, B Nazanin Bold, B Mitra, B Titr Bold; (c) Borna Rayaneh, see
# lib/pdf-base64-ttf-fonts/borna-rayaneh/NOTICE.txt) and DejaVu Sans, each page built glyph by glyph. Text of our own.
#   · word-bfonts--lead-brackets-fa: Word's regular B Nazanin map names the «(» glyph a space and the «)» glyph «م» (and a few
#     more glyphs wrong), its bold face names brackets by the logical character (a sound map); a bold lead label «الف)»
#     before regular text with brackets, a bold heading «ب) …» alone — one bracket of a pair
#     lost to the space must not turn the other brackets round;
#   · word-cidmap--cidmap-zwnj-fa: Word 2016's composite fonts with renumbered CIDs (from 1 in order of first use) and a
#     CIDToGIDMap stream; the ZWNJ drawn as two space glyphs of no advance between them, one letter off its place
#     («م‌ی‌گردد» as drawn), the font's own cmap naming the joining forms;
#   · indesign-tracked--tracked-spaces-fa: InDesign's tracked Persian — one TJ a line, kerned tighter between letters, each word
#     space drawn after a kern that sets it over the letter before it, a real ZWNJ a space glyph with no advance;
#   · oo-names--oo-clusters-fa: OpenOffice 3.3's ToUnicode, which names a glyph by the text it was first drawn in — the
#     ZWNJ glyph (no outline, no advance) «‌ب», a kashida «ش», a beh form «با», the lam-alef ligature «ل» —; the font's
#     program a renumbered subset with a (1,0) cmap only;
#   · pdffactory--symbol-bullets-fa: a Symbol subset with no /Encoding and no ToUnicode, its (1,0) cmap mapping code 0xB7
#     to a glyph named «bullet» (read as Mac Roman, 0xB7 is «∑»), as the bullets of a second-level list;
#   · jaws-names--glyph-names-fa: simple fonts with codes of their own and no ToUnicode, whose glyphs carry descriptive
#     names («wawfinal», «lamwithaleffinal», «arabicindicdigitone», Wingdings' «checkbld»): a face Kelk does not know
#     (FreeSerif) for the body, B Titr Bold for the title;
#   · distiller-cidcff--cid-layout-fa: CID-keyed CFF fonts with no ToUnicode (FontFile3 /CIDFontType0C, CIDs the source's
#     glyph ids) that share one glyph layout — B Mitra (three of its digits and its final waw redrawn, so no print knows them), and a
#     face of the same layout no print knows (B Nazanin's outlines widened) for the titles;
#   · distiller-cidcff--unread-glyphs-fa: the same fonts, with a tanwin and «ؤ» redrawn too and named by no other font: no
#     reading names them (their CIDs past 0xFF, as a large font's subset numbers them), and they were dropped with no
#     word in the report (3.12.0: counted and reported, unreadGlyphs);
#   · word-lamalef--lam-alef-split-fa: Word 2016's B Nazanin, the lam-alef drawn as two glyphs — a lam form, then a final
#     alef right beside it, left to right as Word writes the line — so in the page's order the alef comes before the lam
#     («پالک» for «پلاک»); failing on purpose until fixed (TODO.md «Left from 3.12.0»).
# IMITATED: we cannot run Word, InDesign, OpenOffice, pdfFactory, Jaws or Distiller here. The wrong ToUnicode tables,
# the codes and the names are written by this script after the kinds of error such files show, not by those programs.
#   python3 scripts/make-fonts312-rtl.py   → pdf/producers/<the nine files>.pdf and their corpus files
# The text of these files stays out of letterstats.js (MEASURED in tools/build-letterstats.js). Lab files carry no
# personal metadata: Producer, Creator and Title only.
import io, os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rtl_pdf
rtl_pdf.CODES |= {ord(c) for c in ',«»'} | {0x640, 0x200C, 0x2022, 0x2714} | set(range(0x6F0, 0x6FA))
from rtl_pdf import Font, LAB, REG, FORMS, visual
from rtl_pdf2 import Doc2, Renum, brackets

KELK = os.path.join(LAB, '..', '..')
B = os.path.join(KELK, 'lib', 'pdf-base64-ttf-fonts', 'borna-rayaneh')
NAZ, NAZB, MIT, TITR = (os.path.join(B, n) for n in ('BNAZANIN.TTF', 'BNAZNNBD.TTF', 'BMITRA.TTF', 'BTITRBD.TTF'))
WORD = b'Microsoft\xae Word 2016'
def out(name): return os.path.join(LAB, 'pdf', 'producers', name)
def corpus(name, text): open(os.path.join(LAB, 'corpus', name), 'w', encoding='utf8').write(text); print('corpus/' + name)
R, M = 530, 465

def lead(C, page, label, text, y, size, fl, fr, lead_=1.6):
    """a paragraph opened by a bold label: the label at the right of the first line in fl, the text after it in fr
    (justified, its last line ragged); returns the y under it"""
    gl = brackets(visual(label)); wl = C.width(gl, size, fl); sp = C.fonts[fr].adv(0x20, size)
    C.put(page, gl, R - wl, y, size, fl)
    words, first, rest = text.split(' '), [], []
    for i, wd in enumerate(words):
        if C.width(brackets(visual(' '.join(first + [wd]))), size, fr) > M - wl - sp: rest = words[i:]; break
        first.append(wd)
    C.line(page, ' '.join(first), y, size, R - wl - sp, fr, justify=(M - wl - sp) if rest else None)
    y -= size * lead_
    return C.para(page, ' '.join(rest), y, size, R, M, fr, lead=lead_) if rest else y

# ---- 1. word-bfonts--lead-brackets-fa ----------------------------------------------------------------------------------------
T1 = 'گزارش هیئت مدیره (سال 1404)'
L1, P1 = 'الف) زمینه کار:', ('تعاونی نان و شیرینی محله (سهامی خاص) در سال 1380 با سرمایه اعضا آغاز به کار کرد و امروز سه نانوایی و یک '
                            'کارگاه شیرینی‌پزی دارد. فروش تعاونی در این سال به 18,400 میلیون ریال رسید.')
H1 = 'ب) فروش داخلی'
P2 = ('بیشتر فروش تعاونی در خود محله است و سفارش‌های مدرسه‌ها و اداره‌ها بخش بزرگی از آن را می‌سازد. قرارداد تازه با '
      'یک پیمانکار (طرح و ساخت) برای بازسازی کارگاه بسته شد و کار آن تا پایان سال (یعنی در سه ماه) به پایان می‌رسد.')
L2, P3 = 'پ) نیروی انسانی:', ('شمار کارکنان تعاونی به 42 نفر رسید (همه از ساکنان محله) و دو دوره آموزش بهداشت برای آنان برگزار شد.')
C = Doc2({'T': Font(TITR, 'ABCDEE+BTitrBold'), 'N': Font(NAZ, 'ABCDEE+BNazanin'), 'NB': Font(NAZB, 'ABCDEE+BNazaninBold')})
C.line(1, T1, 770, 18, 0, 'T', center=C.w / 2)
y = lead(C, 1, L1, P1, 725, 13, 'NB', 'N') - 14
C.line(1, H1, y, 16, R, 'NB'); y -= 32
y = C.para(1, P2, y, 13, R, M, 'N') - 10
lead(C, 1, L2, P3, y, 13, 'NB', 'N')
F = C.fonts['N']
for ch, n in {')': 'م', '(': ' ', ',': '.', 'ـ': 'ر', 'ﭽ': 'ی', 'ﺌ': 'ل', 'ﭗ': '،', 'ﮓ': ' '}.items():
    g = F.gid(ord(ch)) if ord(ch) in F.cmap else None
    if g in F.tounicode: F.tounicode[g] = n
C.write(out('word-bfonts--lead-brackets-fa.pdf'), WORD, 'lead-brackets-fa')
corpus('lead-brackets-fa.md', '# %s\n\n**%s** %s\n\n## %s\n\n%s\n\n**%s** %s\n' % (T1, L1, P1, H1, P2, L2, P3))

# ---- 2. word-cidmap--cidmap-zwnj-fa -----------------------------------------------------------------------------------
ZW = 0xE000                     # (a ZWNJ's place while the line is shaped: no join across it, drawn below)
class WordCid(Doc2):
    """Word 2016's ZWNJ: two space glyphs of no advance, drawn one letter right of its place (over the letter before it
    in reading order)"""
    def put(self, page, gl, x, y, size, f, extra=0.0, **kw):
        gl, i = list(gl), 0
        while i < len(gl) - 1:
            if gl[i][0] == ZW and gl[i + 1][0] != 0x20: gl[i], gl[i + 1] = gl[i + 1], gl[i]; i += 1
            i += 1
        for c, n in gl:
            if c == ZW:
                for _ in range(2): super().put(page, [(0x20, ' ')], x, y, size, f)
                continue
            x = super().put(page, [(c, n)], x, y, size, f, extra, **kw)
        return x
    def width(self, gl, size, f): return sum(self.fonts[f].adv(c, size) for c, _ in gl if c != ZW)
T2 = 'برنامه کلاس‌های تابستانی'
P4 = ['کلاس‌های تابستانی کتابخانه از نیمه تیر آغاز می‌شود و تا پایان مرداد ادامه می‌یابد. در هر کلاس بیش از بیست کودک '
      'شرکت می‌کنند و برنامه هر هفته از پیش به خانواده‌ها اعلام می‌گردد.',
      'پیش‌بینی می‌شود شمار شرکت‌کنندگان امسال بالاتر از سال گذشته باشد. برای همین دو کلاس تازه برای نوجوانان در نظر گرفته '
      'شده است که در آن‌ها اطلاعات پایه درباره نگهداری کتاب‌ها و مرمت آن‌ها آموزش داده می‌شود.',
      'هزینه کلاس‌ها را کتابخانه می‌پردازد و خانواده‌ها تنها لوازم ساده نقاشی را فراهم می‌کنند. نام‌نویسی از هفته آینده در '
      'میز امانت آغاز می‌گردد.']
C = WordCid({'T': Font(NAZB, 'BCDEEE+BNazaninBold'), 'N': Font(NAZ, 'BCDFEE+BNazanin')})
for k in ('T', 'N'): C.fonts[k].cids = {}
z = lambda t: t.replace('‌', chr(ZW))
C.line(1, z(T2), 770, 18, 0, 'T', center=C.w / 2)
y = 730
for p in P4: y = C.para(1, z(p), y, 13, R, M, 'N') - 10
C.write(out('word-cidmap--cidmap-zwnj-fa.pdf'), WORD, 'cidmap-zwnj-fa')
corpus('cidmap-zwnj-fa.md', '# %s\n\n%s\n' % (T2, '\n\n'.join(P4)))

# ---- 3. indesign-tracked--tracked-spaces-fa ---------------------------------------------------------------------------
class Tracked(Doc2):
    """InDesign's tracked line: one TJ, kerned tighter between letters (KL), each word space drawn after a kern that sets
    it over the letter before it (KS) and followed by a small one (KA, less what justifies the line); a ZWNJ is the space
    glyph and a kern of its whole advance (no room)"""
    KL, KS, KA = 20, 162, 41
    def _units(self, gl, f, size, extra=0.0):
        F, toks, adv = self.fonts[f], [], 0.0
        for i, (c, n) in enumerate(gl):
            if c == ZW:
                a = round(F.adv(0x20, 1000)); toks.append((0x20, ' ', a)); continue
            k = self.KS if (i + 1 < len(gl) and gl[i + 1][0] == 0x20) else 0
            if c == 0x20: k = self.KA - extra * 1000 / size
            elif not k and i + 1 < len(gl) and gl[i + 1][0] not in (ZW,): k = self.KL
            toks.append((c, n, k))
        return toks
    def width(self, gl, size, f):
        return sum(self.fonts[f].adv(c, size) - k * size / 1000 for c, _, k in self._units(gl, f, size))
    def put(self, page, gl, x, y, size, f, extra=0.0, **kw):
        F = self.fonts[f]; body = []
        for c, nm, k in self._units(gl, f, size, extra):
            g = F.gid(c); F.tounicode.setdefault(g, nm); body.append('<%04X>' % g + ('%.0f' % k if k else ''))
            x += F.adv(c, size) - k * size / 1000
        self.op(page, 'BT /%s %.2f Tf 1 0 0 1 %.3f %.3f Tm [%s] TJ ET' % (f, size, self._x0, y, ' '.join(body)))
        return x
    def line(self, page, text, y, size, right, f='F1', justify=None, center=None, **kw):
        gl = brackets(visual(text)); w = self.width(gl, size, f); n = sum(1 for c, _ in gl if c == 0x20)
        extra = (justify - w) / n if justify and n else 0
        self._x0 = center - w / 2 if center is not None else right - w - extra * n
        return self._x0, self.put(page, gl, self._x0, y, size, f, extra)
T3 = 'سامانه نوبت‌دهی درمانگاه'
P5 = ['سامانه نوبت‌دهی درمانگاه از آغاز پاییز به کار افتاد و بیماران می‌توانند بدون آمدن به درمانگاه برای خود نوبت '
      'بگیرند. در هفته نخست بیش از هزار نوبت از راه این سامانه گرفته شد و صف‌های صبح کوتاه‌تر شد.',
      'پزشکان هر روز فهرست بیماران خود را از سامانه می‌بینند و پرونده هر بیمار پیش از آمدن او آماده می‌شود. کارکنان پذیرش '
      'نیز وقت بیشتری برای پاسخ به پرسش‌های بیماران سالمند دارند که با رایانه آشنا نیستند.',
      'در ماه‌های آینده امکان لغو نوبت و یادآوری با پیامک هم به سامانه افزوده خواهد شد تا نوبت‌های خالی به بیماران دیگر برسد.']
C = Tracked({'T': Font(NAZB, 'GBBDHW+BNazaninBold'), 'N': Font(NAZB, 'GBBDHW+BNazaninBold')})
C.line(1, z(T3), 770, 16, R, 'T')
y = 735
for p in P5: y = C.para(1, z(p), y, 11, R, 420, 'N', lead=1.5) - 9
C.write(out('indesign-tracked--tracked-spaces-fa.pdf'), b'Adobe PDF Library 8.0', 'tracked-spaces-fa')
corpus('tracked-spaces-fa.md', '# %s\n\n%s\n' % (T3, '\n\n'.join(P5)))

# ---- 4. oo-names--oo-clusters-fa ---------------------------------------------------------------------------------------
class OO(Doc2):
    """a renumbered font (rtl_pdf2.Renum) whose ToUnicode names a glyph by the text it was first drawn in (CLUSTER) or
    by its letter; the ZWNJ drawn as the font's own glyph"""
    def put(self, page, gl, x, y, size, f, extra=0.0, **kw):
        F = self.fonts[f]
        for c, n in gl:
            c, n = (0x200C, '‌') if c == ZW else (c, n)
            F.first.setdefault(F.gid(c), n)
            x = super().put(page, [(c, n)], x, y, size, f, extra, **kw)
        return x
    def width(self, gl, size, f): return sum(self.fonts[f].adv(0x200C if c == ZW else c, size) for c, _ in gl)
CLUSTER = {0x200C: '‌ب', 0x640: 'ش', 0xFE91: 'با', 0xFEFC: 'ل', 0xFEFB: 'ل'}
def oo_font(path, ps):
    f = Font(path, ps); r = Renum(f); r.first = {}
    wrong = {f.gid(c): t for c, t in CLUSTER.items() if c in f.cmap}
    r.names = lambda g: wrong.get(g, r.first.get(g, ' '))
    return r
T4 = 'طرح مدیریت پروژه سامانه اطلاعات کتابخانه'
P6 = ['این سند روش کار و تقسیم مسئولیت‌ها را در طرح سامانه اطلاعات کتابخانه‌های شهر بیان می‌کند. هدف از آن هماهنگی میان '
      'کارفرما و پیمانکار و پیش‌بینی کارهای هر مرحله است.',
      'برنامه زمانی طرح بر پایه هفته‌های کاری نوشته شده و هر مرحله با تحویل گزارش به پایان می‌رسد. اصطلاحات به کار رفته '
      'در این سند در پیوست آن آمده است.',
      'نسخه نهایی سامانه پس از آزمایش در دو کتابخانه به همه کتابخانه‌ها داده می‌شود و پشتیبانی آن تا یک سال ادامه می‌یابد.']
C = OO({'T': oo_font(NAZB, 'GAAAAA+BNazaninBold'), 'N': oo_font(NAZ, 'FAAAAA+BNazanin')})
C.line(1, z(T4), 770, 17, 0, 'T', center=C.w / 2)
y = 730
for k, p in enumerate(P6):
    if k != 1: y = C.para(1, z(p), y, 13, R, M, 'N') - 10; continue
    # (its first line justified by kashidas, as OpenOffice stretches a line: one before each joining-on form)
    ls = C.wrap(z(p), 13, 'N', M); gl = brackets(visual(ls[0])); F = C.fonts['N']
    JOIN = {v[k2] for v in FORMS.values() if len(v) == 4 for k2 in (2, 3)}
    nk = max(3, int((M - C.width(gl, 13, 'N')) / F.adv(0x640, 13))); slots = [i for i, (c, _) in enumerate(gl) if c in JOIN]
    for i in sorted(slots[::max(1, len(slots) // max(1, nk))][:nk], reverse=True): gl.insert(i, (0x640, 'ـ'))
    C.line(1, ls[0], y, 13, R, 'N', gl=gl); y -= 13 * 1.6
    y = C.para(1, ' '.join(ls[1:]), y, 13, R, M, 'N') - 10
C.write(out('oo-names--oo-clusters-fa.pdf'), b'OpenOffice.org 3.3', 'oo-clusters-fa')
corpus('oo-clusters-fa.md', '# %s\n\n%s\n' % (T4, '\n\n'.join(P6)))

# ---- 5. pdffactory--symbol-bullets-fa ---------------------------------------------------------------------------------
class SymbolSub(Renum):
    """a Symbol subset as pdfFactory embeds it: the bullet at code 0xB7 through a (1,0) cmap, its glyph named «bullet»
    (post format 2), no /Encoding and no ToUnicode in the file, its descriptor flagged serif and symbolic (6)"""
    flags = 6
    def byte(self, c): g = self.f.gid(c); self.code[g] = 0xB7; return 0xB7
    def program(self):
        from fontTools.ttLib import TTFont as TT, newTable
        from fontTools.ttLib.tables._c_m_a_p import CmapSubtable
        from fontTools import subset
        t = TT(io.BytesIO(self.f.bytes)); order = t.getGlyphOrder(); names = {code: order[g] for g, code in self.code.items()}
        # (only the glyphs drawn, no OS/2, name or layout tables: what such a subset holds — with a name table, pdf.js
        # reads the code as WinAnsi «·»; without, as Mac Roman «∑», as the real files read)
        o = subset.Options(); o.glyph_names = True; o.notdef_outline = True; o.layout_features = []; o.name_IDs = ['*']
        sb = subset.Subsetter(o); sb.populate(glyphs=sorted(set(names.values()))); sb.subset(t)
        for k in ('OS/2', 'name', 'GDEF', 'GPOS', 'GSUB', 'MATH'):
            if k in t: del t[k]
        rtl_pdf.fixed(t)
        sub = CmapSubtable.newSubtable(0); sub.platformID, sub.platEncID, sub.language = 1, 0, 0
        sub.cmap = names
        cm = newTable('cmap'); cm.tableVersion = 0; cm.tables = [sub]; t['cmap'] = cm
        buf = io.BytesIO(); t.save(buf); return buf.getvalue()
T5 = 'گزارش وضع وب‌سایت کتابخانه'
I5 = 'بررسی وب‌سایت کنونی کتابخانه نشان داد که این کمبودها باید در نسخه تازه برطرف شود:'
LIST5 = [('نبود ویژگی‌های لازم برای یک درگاه', ['نبود امکان ساختن صفحه برای هر شعبه کتابخانه', 'نبود امکان انتخاب خودکار خبرها از شعبه‌ها']),
         ('نبود دسترسی کامل طراح به بخش‌های وب‌سایت', []),
         ('نبود امکان مشارکت کاربران به منظور:', ['پیشنهاد کتاب برای خرید', 'نوشتن نظر درباره کتاب‌ها'])]
C = Doc2({'T': Font(TITR, 'AIUXDY+BTitr,Bold'), 'N': Font(NAZ, 'AIUXEH+BNazanin'), 'S': SymbolSub(Font(REG, 'AIUXEM+Symbol'))})
C.line(1, T5, 770, 16, 0, 'T', center=C.w / 2)
y = C.para(1, I5, 730, 13, R, M, 'N') - 8
for item, subs in LIST5:
    C.put(1, [(0x2022, '•')], R - 6, y, 11, 'S'); C.line(1, item, y, 13, R - 18, 'N'); y -= 22
    for t in subs: C.put(1, [(0x2022, '•')], R - 30, y, 11, 'S'); C.line(1, t, y, 13, R - 42, 'N'); y -= 22
C.para(1, 'این کمبودها در طرح نسخه تازه وب‌سایت در نظر گرفته شده است.', y - 8, 13, R, M, 'N')
C.write(out('pdffactory--symbol-bullets-fa.pdf'), b'pdfFactory Pro 4.0', 'symbol-bullets-fa')
corpus('symbol-bullets-fa.md', '# %s\n\n%s\n\n%s\n\nاین کمبودها در طرح نسخه تازه وب‌سایت در نظر گرفته شده است.\n' % (
    T5, I5, '\n'.join('- ' + it + ''.join('\n  - ' + t for t in subs) for it, subs in LIST5)))

# ---- 6. jaws-names--glyph-names-fa ------------------------------------------------------------------------------------
import unicodedata
LETTER = {'ا': 'alef', 'آ': 'alefwithmaddaabove', 'ب': 'beh', 'پ': 'peh', 'ت': 'teh', 'ث': 'theh', 'ج': 'jeem', 'چ': 'tcheh',
          'ح': 'hah', 'خ': 'khah', 'د': 'dal', 'ذ': 'thal', 'ر': 'reh', 'ز': 'zain', 'ژ': 'jeh', 'س': 'seen', 'ش': 'sheen',
          'ص': 'sad', 'ض': 'dad', 'ط': 'tah', 'ظ': 'zah', 'ع': 'ain', 'غ': 'ghain', 'ف': 'feh', 'ق': 'qaf', 'ک': 'keheh',
          'گ': 'gaf', 'ل': 'lam', 'م': 'meem', 'ن': 'noon', 'و': 'waw', 'ه': 'heh', 'ی': 'yeh', 'ئ': 'yehwithhamzaabove', 'أ': 'alefwithhamzaabove'}
DIGIT = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
SIGN = {0x20: 'space', ord('.'): 'period', ord(':'): 'colon', ord('('): 'parenleft', ord(')'): 'parenright', ord('،'): 'arabiccomma',
        ord('/'): 'slash', 0x640: 'tatweel', 0xFEFB: 'lamwithalefisolated', 0xFEFC: 'lamwithaleffinal', 0x2714: 'checkbld'}
FORM = ['isolated', 'final', 'initial', 'medial']
def descriptive(c):
    """the name such a font gives the glyph of code c: «wawfinal», «extendedarabicindicdigitone», «checkbld»"""
    if c in SIGN: return SIGN[c]
    if 0x6F0 <= c <= 0x6F9: return 'extendedarabicindicdigit' + DIGIT[c - 0x6F0]
    for l, fs in FORMS.items():
        if c in fs: return LETTER[l] + FORM[fs.index(c)]
    if chr(c) in LETTER: return LETTER[chr(c)] + 'isolated'
    return 'g%04X' % c
class Named(Renum):
    """a print driver's simple font with codes of its own (from 33 in order of first use), no ToUnicode and no /Encoding,
    whose program names every glyph (post format 2) by its letter and form"""
    def program(self):
        from fontTools.ttLib import TTFont as TT
        t = TT(io.BytesIO(super().program())); order = t.getGlyphOrder()
        by = {g: c for c, g in self.f.cmap.items()}            # glyph name → a code drawn with it (base letters last)
        for c, g in sorted(self.f.cmap.items(), key=lambda kv: kv[0] < 0x700): by[g] = c
        src = self.f.font.getGlyphOrder()                       # (the same glyphs in the same order, by their source names)
        new = ['.notdef'] + [descriptive(by[src[i]]) if src[i] in by else 'glyph%d' % i for i, g in enumerate(order) if i]
        seen = {}
        for i, n in enumerate(new):
            if n in seen: new[i] = n + '.alt%d' % i
            seen[n] = 1
        ren = dict(zip(order, new))
        glyf, hmtx = t['glyf'], t['hmtx']
        glyf.glyphs = {ren[k]: v for k, v in glyf.glyphs.items()}; glyf.glyphOrder = new
        hmtx.metrics = {ren[k]: v for k, v in hmtx.metrics.items()}
        cm = t['cmap'].tables[0]; cm.cmap = {k: ren[v] for k, v in cm.cmap.items()}
        t.setGlyphOrder(new); t['post'].formatType = 2.0; t['post'].extraNames = []; t['post'].mapping = {}
        rtl_pdf.fixed(t); buf = io.BytesIO(); t.save(buf); return buf.getvalue()
class Fa(Doc2):
    """ASCII digits typed, Persian ones drawn"""
    def put(self, page, gl, *a, **k): return super().put(page, [(c - 0x30 + 0x6F0 if 0x30 <= c <= 0x39 else c, n) for c, n in gl], *a, **k)
SERIF = '/usr/share/fonts/truetype/freefont/FreeSerif.ttf'
for d in [os.environ.get('FREEFONT'), '/usr/share/fonts/truetype/freefont', '/usr/share/fonts/gnu-free', '/usr/share/fonts/TTF']:
    if d and os.path.isfile(os.path.join(d, 'FreeSerif.ttf')): SERIF = os.path.join(d, 'FreeSerif.ttf'); break
T6 = 'قرارداد نگهداری فضای سبز'
P7 = ['این قرارداد میان شهرداری ناحیه و شرکت باغبانی بسته می‌شود و موضوع آن نگهداری درختان و چمن پارک‌های محله است. مدت '
      'قرارداد 12 ماه از تاریخ 1404/07/01 است و هر سه ماه یک بار گزارش کار به کارفرما داده می‌شود.',
      'پیمانکار باید آبیاری را در ساعت‌های خنک روز انجام دهد و برگ‌های ریخته را هر هفته جمع کند. هزینه کود و بذر با کارفرما '
      'و هزینه ابزار و نیروی کار با پیمانکار است.',
      'در پایان هر فصل نماینده کارفرما از پارک‌ها بازدید می‌کند و نتیجه آن را در برگه ارزیابی می‌نویسد.']
CHECKS = ['برنامه آبیاری تحویل شد', 'فهرست ابزار تحویل شد']
C = Fa({'T': Named(Font(TITR, 'WIXRVP++B-Titr,Bold')), 'N': Named(Font(SERIF, 'DBRIOW++Lotus,Bold')),
        'W': Named(Font(REG, 'DCXAXX++Wingdings'))})
C.line(1, T6, 770, 18, 0, 'T', center=C.w / 2)
y = 730
for p in P7: y = C.para(1, p, y, 13, R, M, 'N') - 10
for t in CHECKS:
    x0, _ = C.line(1, t, y, 13, R, 'N'); C.put(1, [(0x2714, '✔')], x0 - 18, y, 12, 'W'); y -= 24
C.write(out('jaws-names--glyph-names-fa.pdf'), b'Jaws PDF Creator v2.11', 'glyph-names-fa')
corpus('glyph-names-fa.md', '# %s\n\n%s\n\n%s\n' % (T6, '\n\n'.join(P7), '\n\n'.join(t + ' ✔' for t in CHECKS)))

# ---- 7. distiller-cidcff--cid-layout-fa -------------------------------------------------------------------------------
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.transformPen import TransformPen
from rtl_cff import CffFace, Doc3, cff_program
class Drawn(CffFace):
    """a CID-keyed CFF face whose glyphs can be drawn otherwise: wide (every glyph and advance widened, a face no print
    knows) or redrawn (the glyphs of some characters taller and wider, as another version of the font draws them)"""
    def __init__(self, *a, wide=1.0, redraw=(), high=(), **k):
        super().__init__(*a, **k); self.wide = wide
        self.redraw = {self.cmap[c] for c in redraw if c in self.cmap}
        self.high = [self.cmap[c] for c in high if c in self.cmap]
    def _use(self, g):
        # (a glyph of `high` takes a CID past 0xFF, as a large font's subset numbers its marks and rarer forms)
        super()._use(g)
        if g in self.high: self.code[g] = 0x130 + self.high.index(g)
    def adv(self, c, size): return super().adv(c, size) * self.wide
    def w1000(self, g): return round(super().w1000(g) * self.wide)
    def program(self):
        s = self.units / self.upem; glyphs = []
        for i, g in enumerate(['.notdef'] + self.used):
            m = (s * self.wide, 0, 0, s, 0, 0) if g not in self.redraw else (s * 1.3, 0, 0, s * 1.25, 0, 0)
            pen = T2CharStringPen(None, self.gs); self.gs[g].draw(TransformPen(pen, m))
            path = [t for t in pen.getCharString().program if t != 'endchar']
            glyphs.append(('.notdef' if i == 0 else 'x%d' % (100 + i), path, round(self.t['hmtx'][g][0] * s * self.wide)))
        return cff_program(self.ps.split('+')[-1], glyphs, cids=[0] + [self.code[g] for g in self.used], units=self.units)
class FaCid(Doc3):
    """ASCII digits typed, Persian ones drawn"""
    def put(self, page, gl, *a, **k): return super().put(page, [(c - 0x30 + 0x6F0 if 0x30 <= c <= 0x39 else c, n) for c, n in gl], *a, **k)
T7 = 'آمار مصرف آب شهر'
P8 = ['در سال 1403 مصرف آب خانگی شهر به 48 میلیون متر مکعب رسید که 6 درصد بیشتر از سال پیش بود. بیشترین مصرف در تیر و '
      'مرداد و کمترین آن در بهمن بود.',
      'سهم مصرف خانگی از کل مصرف آب شهر 73 درصد است و بقیه به صنعت و فضای سبز می‌رسد. شمار مشترکان تازه در این سال 2,950 '
      'خانوار بود و طول لوله‌های نو به 18 کیلومتر رسید.',
      'برای کاهش مصرف، طرح نصب کاهنده روی شیرها در 3,700 خانه اجرا شد و آموزش صرفه‌جویی در 26 مدرسه برگزار گردید.']
H7 = 'جدول مصرف در ماه‌های گرم'
P9 = 'مصرف خرداد 4.1 میلیون متر مکعب، تیر 5.3 میلیون و مرداد 5.6 میلیون متر مکعب بود.'
redraw = [ord(c) for c in '۳۷۸'] + [0xFEEE]             # (the digits 3, 7 and 8 and the final waw: no print knows them)
F = {'T': Drawn(NAZB, 'GMKFEN+NazaninBoldPS', kind='cid', wide=1.25), 'H': Drawn(NAZB, 'GMKFEO+NazaninBoldPS', kind='cid', wide=1.25),
     'F': Drawn(MIT, 'GMKHBK+MitraNormalPS', kind='cid', redraw=redraw), 'A': CffFace(REG, 'GMKHCK+MitraNormalPS', coding='ascii', names='std')}
D = FaCid(F)
asc = lambda c: c < 0x80 and not (0x30 <= c <= 0x39)
D.line(1, T7, 770, 18, 0, lambda c: 'A' if asc(c) else 'T', center=D.w / 2)
y = 730
for p in P8: y = D.para(1, p, y, 13, R, M, lambda c: 'A' if asc(c) else 'F') - 10
D.line(1, H7, y - 6, 15, R, lambda c: 'A' if asc(c) else 'H'); y -= 40
D.para(1, P9, y, 13, R, M, lambda c: 'A' if asc(c) else 'F')
D.write(out('distiller-cidcff--cid-layout-fa.pdf'), b'Acrobat Distiller 6.0 (Windows)', 'cid-layout-fa')
corpus('cid-layout-fa.md', '# %s\n\n%s\n\n## %s\n\n%s\n' % (T7, '\n\n'.join(P8), H7, P9))

# ---- 8. distiller-cidcff--unread-glyphs-fa ----------------------------------------------------------------------------
T8 = 'گزارش آب شهر'
P10 = ['مؤسسه آب شهر در این سال حتماً باید طرح تازه‌ای برای کاهش مصرف بنویسد. این طرح فعلاً در دست بررسی است و '
       'مؤسسه آن را تا پایان سال به شورای شهر می‌دهد.',
       'گزارش کامل مصرف در ماه‌های گرم، که معمولاً بیشتر از ماه‌های سرد است، در پیوست آمده است.']
redraw8 = redraw + [0x064B, 0x0624, 0xFE86]     # (and the tanwin and «ؤ»: no print knows them, no other font names them)
F8 = {'T': Drawn(NAZB, 'GMKFEN+NazaninBoldPS', kind='cid', wide=1.25),
      'F': Drawn(MIT, 'GMKHBK+MitraNormalPS', kind='cid', redraw=redraw8, high=[0x064B, 0x0624, 0xFE86]), 'A': CffFace(REG, 'GMKHCK+MitraNormalPS', coding='ascii', names='std')}
D8 = FaCid(F8)
D8.line(1, T8, 770, 18, 0, lambda c: 'A' if asc(c) else 'T', center=D8.w / 2)
y = 730
for p in P10: y = D8.para(1, p, y, 13, R, M, lambda c: 'A' if asc(c) else 'F') - 10
D8.write(out('distiller-cidcff--unread-glyphs-fa.pdf'), b'Acrobat Distiller 6.0 (Windows)', 'unread-glyphs-fa')
corpus('unread-glyphs-fa.md', '# %s\n\n%s\n' % (T8, '\n\n'.join(P10)))

# ---- 9. word-lamalef--lam-alef-split-fa -------------------------------------------------------------------------------
class WordLa(Doc2):
    """Word 2016's lam-alef in B Nazanin: no ligature glyph, but a lam form and a final alef, the lam left of the alef"""
    def put(self, page, gl, x, y, size, f, extra=0.0, **kw):
        out = []
        for c, n in gl:
            if c in (0xFEFB, 0xFEFC): out += [(0xFEDF if c == 0xFEFB else 0xFEE0, 'ل'), (0xFE8E, 'ا')]
            else: out.append((c, n))
        return super().put(page, out, x, y, size, f, extra, **kw)
T9 = 'کلاس‌های تابستانی'
P11 = ['کلاس نقاشی بلافاصله پس از تعطیلات آغاز می‌شود و تا پایان ماه ادامه دارد. خانواده‌ها برای اطلاعات بیشتر می‌توانند '
       'با دفتر مدرسه تماس بگیرند.',
       'برای ملاقات با مربی هر کلاس، شماره پلاک ساختمان و ساعت جلسه در برگه ثبت‌نام آمده است. تلاش ما این است که هیچ '
       'کلاسی بی‌برنامه نماند.']
L9 = WordLa({'T': Font(NAZB, 'BCDEEE+BNazaninBold'), 'N': Font(NAZ, 'BCDFEE+BNazanin')})
L9.line(1, T9, 770, 18, 0, 'T', center=L9.w / 2)
y = 730
for p in P11: y = L9.para(1, p, y, 13, R, M, 'N') - 10
L9.write(out('word-lamalef--lam-alef-split-fa.pdf'), b'Microsoft\xae Word 2016', 'lam-alef-split-fa')
corpus('lam-alef-split-fa.md', '# %s\n\n%s\n' % (T9, '\n\n'.join(P11)))
