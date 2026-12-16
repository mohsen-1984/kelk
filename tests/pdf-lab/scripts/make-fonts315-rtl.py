# Kelk 3.15.0's font cases, each page built glyph by glyph in the B fonts ((c) Borna Rayaneh, see
# lib/pdf/fonts/borna-rayaneh/NOTICE.txt) and DejaVu Sans. Text and numbers of our own.
#   · pdffactory--symbol-few-fa: pdfFactory's Symbol subset (code 0xB7 through a (1,0) cmap, its glyph named «bullet», no
#     /Encoding, no ToUnicode) for a second-level list's bullets, beside a first level drawn «o» in a font of its own and a body
#     whose fonts the file names right. Only two bullets in the file: too few glyphs for the font arbiter, which reads a
#     glyph's name only once it has enough of a font — they come «∑» (Mac Roman's 0xB7), the list's second level is lost
#     and its items run together. pdffactory--symbol-bullets-fa (3.12.0) reads right: it draws seven;
#   · jaws-names--wingdings-bullets-fa: a Wingdings subset as Jaws PDF Creator embeds it — codes 1 to 4 of its own, a (1,0)
#     cmap, the glyphs named «budleafsw», «square4», «head2right», «xrhombus», no ToUnicode — for a list's bullets in a
#     table of contents: the bullets come U+FFFD and the list a table of two columns;
#   · distiller-type3--type3-payslip-fa: a payslip printed from a web page through a PostScript driver and Distiller — the
#     whole page in one Type 3 font whose glyphs are outlines, named by numbers («/2», «/3»), every width «1», each glyph
#     set by its own matrix, with no ToUnicode: the text comes as ASCII signs, and the import report says nothing (no
#     garbledText); read by its outlines (3.15.0), its one width made every word gap a ZWNJ. The outlines are FreeSerif's, a face
#     Kelk's readers must not know (never in shapes.js, fontprints or the feature model's calibration: it is the lab's
#     unknown face), so its reading measures a font Kelk does not know;
#   · jaws-spaces--space-font-fa: Jaws PDF Creator's lines, the letters in one font subset and the word spaces in another,
#     no space drawn before a lone «و»: with no space of its own, the letters' font made every such gap a ZWNJ
#     («عبارات‌و»; 3.15.0); «عائله» guards the lam-alef rule (a narrow «ئ» between its lam and its alef);
#   · foxit-print--outline-text-fa: a payslip a print driver drew as outlines — no font at all, every glyph a filled path:
#     nothing is read and the report says only noText; it should be read with OCR as a page that is one picture is
#     (FreeSerif's outlines too).
# IMITATED: we cannot run pdfFactory, Jaws, Distiller or Foxit here. The fonts, codes and names are written by this
# script after the kinds of file those programs make, not by them.
#   python3 scripts/make-fonts315-rtl.py   → pdf/producers/<the four files>.pdf and their corpus files
# The text of these files stays out of letterstats.js (MEASURED in tools/build/build-letterstats.js). Lab files carry no
# personal metadata: Producer, Creator and Title only.
import io, os, sys, zlib
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rtl_pdf
rtl_pdf.CODES |= {ord(c) for c in ',«»/o'} | {0x200C, 0x2022, 0x25A0, 0x27A2, 0x2756, 0x2766} | set(range(0x6F0, 0x6FA))
from rtl_pdf import Font, LAB, REG, visual
from rtl_pdf2 import Doc2, Renum, brackets
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen

KELK = os.path.join(LAB, '..', '..')
B = os.path.join(KELK, 'lib', 'pdf', 'fonts', 'borna-rayaneh')
NAZ, NAZB, TITR = (os.path.join(B, n) for n in ('BNAZANIN.TTF', 'BNAZNNBD.TTF', 'BTITRBD.TTF'))
def out(name): return os.path.join(LAB, 'pdf', 'producers', name)
def corpus(name, text): open(os.path.join(LAB, 'corpus', name), 'w', encoding='utf8').write(text); print('corpus/' + name)
R, M = 530, 465

class Fa(Doc2):
    """ASCII digits typed, Persian ones drawn"""
    def put(self, page, gl, *a, **k): return super().put(page, [(c - 0x30 + 0x6F0 if 0x30 <= c <= 0x39 else c, n) for c, n in gl], *a, **k)

# ---- 1. pdffactory--symbol-few-fa ------------------------------------------------------------------------------------
class SymbolSub(Renum):
    """a Symbol subset as pdfFactory embeds it (make-fonts312-rtl.py): the bullet at code 0xB7 through a (1,0) cmap, its glyph
    named «bullet» (post format 2), no OS/2 and no name table, no /Encoding and no ToUnicode, flagged serif and symbolic"""
    flags, plain = 6, True
    def byte(self, c): g = self.f.gid(c); self.code[g] = 0xB7; return 0xB7
    def program(self):
        from fontTools.ttLib import newTable
        from fontTools.ttLib.tables._c_m_a_p import CmapSubtable
        from fontTools import subset
        t = TTFont(io.BytesIO(self.f.bytes)); order = t.getGlyphOrder(); names = {code: order[g] for g, code in self.code.items()}
        o = subset.Options(); o.glyph_names = True; o.notdef_outline = True; o.layout_features = []; o.name_IDs = ['*']
        sb = subset.Subsetter(o); sb.populate(glyphs=sorted(set(names.values()))); sb.subset(t)
        for k in ('OS/2', 'name', 'GDEF', 'GPOS', 'GSUB', 'MATH'):
            if k in t: del t[k]
        rtl_pdf.fixed(t)
        sub = CmapSubtable.newSubtable(0); sub.platformID, sub.platEncID, sub.language = 1, 0, 0
        sub.cmap = names
        cm = newTable('cmap'); cm.tableVersion = 0; cm.tables = [sub]; t['cmap'] = cm
        # (the post table as pdfFactory's subset has it: format 2, every name but .notdef written out as a string —
        # «bullet» too, a standard Macintosh name a writer could give by its number — so a reader that knows the standard
        # names only by number reads no name)
        import struct
        from fontTools.ttLib.tables.DefaultTable import DefaultTable
        order = t.getGlyphOrder(); extra = [n for n in order[1:]]
        post = DefaultTable('post')
        post.data = (struct.pack('>IihhIIIII', 0x20000, 0, -100, 50, 0, 0, 0, 0, 0) + struct.pack('>H', len(order)) +
                     b''.join(struct.pack('>H', 0 if i == 0 else 257 + i) for i in range(len(order))) +
                     b''.join(bytes([len(n)]) + n.encode() for n in extra))
        t['post'] = post
        buf = io.BytesIO(); t.save(buf); return buf.getvalue()
T1 = 'بررسی سامانه نوبت‌دهی درمانگاه'
I1 = 'کارکنان درمانگاه در نشست ماه گذشته این کمبودهای سامانه کنونی نوبت‌دهی را برشمردند:'
L1 = [('نبود ویژگی‌های لازم برای یک سامانه یکپارچه', ['نبود امکان نوبت‌دهی جداگانه برای هر بخش', 'نبود امکان پیامک خودکار یادآوری']),
      ('نبود دسترسی کاربران به سابقه نوبت‌های خود', []),
      ('نبود گزارش روزانه برای سرپرست پذیرش', [])]
END1 = 'این کمبودها در طراحی نسخه تازه سامانه در نظر گرفته می‌شود و نسخه آزمایشی آن تا پایان فصل آماده خواهد شد.'
C = Fa({'T': Font(TITR, 'AIUXDY+BTitr,Bold'), 'N': Font(NAZ, 'AIUXEH+BNazanin'), 'O': Font(REG, 'AIUXEK+CourierNew'),
        'S': SymbolSub(Font(REG, 'AIUXEM+Symbol'))})
C.line(1, T1, 770, 16, 0, 'T', center=C.w / 2)
y = C.para(1, I1, 730, 13, R, M, 'N') - 8
for item, subs in L1:
    C.put(1, [(ord('o'), 'o')], R - 7, y, 11, 'O'); C.line(1, item, y, 13, R - 18, 'N'); y -= 22
    for t in subs: C.put(1, [(0x2022, '•')], R - 30, y, 11, 'S'); C.line(1, t, y, 13, R - 42, 'N'); y -= 22
C.para(1, END1, y - 8, 13, R, M, 'N')
C.write(out('pdffactory--symbol-few-fa.pdf'), b'pdfFactory Pro 4.0', 'symbol-few-fa')
corpus('symbol-few-fa.md', '# %s\n\n%s\n\n%s\n\n%s\n' % (
    T1, I1, '\n'.join('- ' + it + ''.join('\n  - ' + t for t in subs) for it, subs in L1), END1))

# ---- 2. jaws-names--wingdings-bullets-fa -----------------------------------------------------------------------------
class Wing(Renum):
    """Jaws' Wingdings subset: codes from 1 in order of first use, a (1,0) cmap, every glyph named as Wingdings names it,
    no ToUnicode (the glyphs are DejaVu's of the same signs)"""
    NAMES = {0x2766: 'budleafsw', 0x25A0: 'square4', 0x27A2: 'head2right', 0x2756: 'xrhombus'}
    def byte(self, c):
        g = self.f.gid(c)
        if g not in self.code: self.code[g] = 1 + len(self.code)
        return self.code[g]
    def program(self):
        from fontTools.ttLib import newTable
        from fontTools.ttLib.tables._c_m_a_p import CmapSubtable
        from fontTools import subset
        t = TTFont(io.BytesIO(self.f.bytes)); order = t.getGlyphOrder()
        keep = {order[g] for g in self.code}
        o = subset.Options(); o.glyph_names = True; o.notdef_outline = True; o.layout_features = []; o.name_IDs = ['*']
        sb = subset.Subsetter(o); sb.populate(glyphs=sorted(keep)); sb.subset(t)
        by = {self.f.font.getGlyphName(g): code for g, code in self.code.items()}
        uni = {self.f.font.getGlyphName(self.f.gid(u)): n for u, n in self.NAMES.items()}
        ren = {g: uni.get(g, g) for g in t.getGlyphOrder()}
        new = [ren[g] for g in t.getGlyphOrder()]
        glyf, hmtx = t['glyf'], t['hmtx']
        glyf.glyphs = {ren[k]: v for k, v in glyf.glyphs.items()}; glyf.glyphOrder = new
        hmtx.metrics = {ren[k]: v for k, v in hmtx.metrics.items()}
        t.setGlyphOrder(new); t['post'].formatType = 2.0; t['post'].extraNames = []; t['post'].mapping = {}
        for k in ('GDEF', 'GPOS', 'GSUB', 'MATH'):
            if k in t: del t[k]
        sub = CmapSubtable.newSubtable(0); sub.platformID, sub.platEncID, sub.language = 1, 0, 0
        sub.cmap = {code: ren[g] for g, code in by.items()}
        cm = newTable('cmap'); cm.tableVersion = 0; cm.tables = [sub]; t['cmap'] = cm
        rtl_pdf.fixed(t); buf = io.BytesIO(); t.save(buf); return buf.getvalue()
T2 = 'شرح خدمات طرح بازسازی کتابخانه'
I2 = 'گزارش نهایی طرح باید دست کم این بخش‌ها را داشته باشد و هر بخش در یک فصل جداگانه نوشته شود:'
L2 = [(0x2766, 'مقدمه و هدف طرح'), (0x25A0, 'مرور کارهای انجام شده'), (0x27A2, 'نیازهای کارکردی ساختمان'), (0x2756, 'نیازهای ایمنی و دسترسی'),
      (0x2766, 'برآورد هزینه و زمان'), (0x25A0, 'پیوست‌ها و نقشه‌ها')]
END2 = 'پیمانکار پیش از نوشتن گزارش، فهرست فصل‌ها را برای تایید به کارفرما می‌دهد.'
C = Fa({'T': Font(TITR, 'TEZUMO+B-Titr,Bold'), 'N': Font(NAZ, 'HHKJUP+B-Nazanin'), 'W': Wing(Font(REG, 'DCXAXX++Wingdings'))})
C.line(1, T2, 770, 16, 0, 'T', center=C.w / 2)
y = C.para(1, I2, 730, 13, R, M, 'N') - 8
for u, t in L2:
    C.put(1, [(u, chr(u))], R - 10, y, 11, 'W'); C.line(1, t, y, 13, R - 26, 'N'); y -= 22
C.para(1, END2, y - 8, 13, R, M, 'N')
C.write(out('jaws-names--wingdings-bullets-fa.pdf'), b'Jaws PDF Creator v2.11', 'wingdings-bullets-fa')
corpus('wingdings-bullets-fa.md', '# %s\n\n%s\n\n%s\n\n%s\n' % (T2, I2, '\n'.join('- ' + t for _, t in L2), END2))

# ---- 5. jaws-spaces--space-font-fa -------------------------------------------------------------------------------------
class JawsSp(Fa):
    """Jaws PDF Creator's line: its letters in one font subset, its word spaces drawn in another — but no space drawn
    before a «و» standing alone: the gap is left empty (the line's other spaces say how wide a space is)"""
    def put(self, page, gl, x, y, size, f, extra=0.0, **kw):
        if f != 'N': return super().put(page, gl, x, y, size, f, extra, **kw)
        gl = list(gl); i = 0
        while i < len(gl):
            c, n = gl[i]
            if c == 0x20:
                left = ''.join(nm for _, nm in gl[:i]).rstrip().split(' ')[-1]
                adv = self.fonts['S'].adv(0x20, size) + extra
                if left != 'و': super().put(page, [(0x20, ' ')], x, y, size, 'S')
                x += adv; i += 1; continue
            j = i
            while j < len(gl) and gl[j][0] != 0x20: j += 1
            x = super().put(page, gl[i:j], x, y, size, f, 0.0, **kw); i = j
        return x
T5 = 'ماده 4: تعهدات طرفین'
P5 = ['پیمانکار متعهد است که خدمات موضوع قرارداد را با کیفیت و در زمان تعیین شده و مطابق برنامه زمانی پیوست انجام دهد و '
      'گزارش پیشرفت کار را هر ماه و در پایان هر مرحله به کارفرما و ناظر طرح تحویل دهد.',
      'کارفرما متعهد است که اطلاعات و مدارک لازم و دسترسی به محل اجرای کار را در اختیار پیمانکار قرار دهد و پرداخت‌ها '
      'را طبق جدول پیوست و پس از تایید ناظر انجام دهد و کمک هزینه عائله مندی کارکنان پیمانکار به عهده کارفرما نیست.']
C = JawsSp({'T': Font(TITR, 'EXZDVW++B-Titr,Bold'), 'N': Font(NAZ, 'JMVSEX++B-Nazanin'), 'S': Font(NAZ, 'JMVSEY+B-Nazanin')})
C.line(1, T5, 770, 16, R, 'T')
y = 735
for p_ in P5: y = C.para(1, p_, y, 13, R, M, 'N') - 10
C.write(out('jaws-spaces--space-font-fa.pdf'), b'Jaws PDF Creator v2.11', 'space-font-fa')
corpus('space-font-fa.md', '# %s\n\n%s\n' % (T5, '\n\n'.join(P5)))

# ---- the payslip both outline files draw -------------------------------------------------------------------------------
class PathPen(BasePen):
    """a glyph's outline → PDF path operators, scaled by s and moved to (x, y) (quadratic curves as cubic ones)"""
    def __init__(self, gs, s, x, y): super().__init__(gs); self.s, self.x, self.y, self.ops = s, x, y, []
    def p(self, pt): return '%.3f %.3f' % (self.x + pt[0] * self.s, self.y + pt[1] * self.s)
    def _moveTo(self, pt): self.ops.append(self.p(pt) + ' m')
    def _lineTo(self, pt): self.ops.append(self.p(pt) + ' l')
    def _curveToOne(self, a, b, c): self.ops.append('%s %s %s c' % (self.p(a), self.p(b), self.p(c)))
    def _closePath(self): self.ops.append('h')
HEAD = ('نام و نام خانوادگی:', 'سارا نیک‌پور'), ('شماره کارمندی:', '4127'), ('واحد:', 'کتابخانه مرکزی شهر'), ('شماره حساب:', '6037201148')
EARN = [('حقوق پایه', '', '64,200,000'), ('کمک هزینه مسکن', '', '9,000,000'), ('کمک هزینه خواربار', '', '11,000,000'),
        ('فوق العاده شغل', '', '8,350,000'), ('اضافه کاری', '', '6,120,000'), ('کمک هزینه اولاد', '', '4,500,000')]
DED = [('بیمه تامین اجتماعی سهم کارمند', '', '7,490,000'), ('مالیات', '', '5,310,000'),
       ('بیمه تکمیلی سهم کارمند و خانواده سال 1405', '', '2,800,000'), ('وام صندوق کارکنان', '36,000,000', '3,000,000')]
FOOT = [('جمع دریافتی', '103,170,000'), ('جمع کسور', '18,600,000'), ('قابل پرداخت', '84,570,000')]
EH, DH = ('شرح مزایا', 'معوقه', 'جاری'), ('شرح کسورات', 'مانده', 'جاری')
def slip_md(title):
    rows = [EH + DH] + [(EARN[i] if i < len(EARN) else ('', '', '')) + (DED[i] if i < len(DED) else ('', '', '')) for i in range(max(len(EARN), len(DED)))]
    t = '\n'.join(['| ' + ' | '.join(rows[0]) + ' |', '|' + ' --- |' * 6] + ['| ' + ' | '.join(r) + ' |' for r in rows[1:]])
    f = '| ' + ' | '.join(a for a, _ in FOOT) + ' |\n|' + ' --- |' * len(FOOT) + '\n| ' + ' | '.join(b for _, b in FOOT) + ' |'
    return '# %s\n\n%s\n\n%s\n\n%s\n' % (title, '\n'.join('- %s %s' % kv for kv in HEAD), t, f)
def slip(C, page, title, cell, rule):
    """the payslip: title, head fields in two columns, earnings beside deductions in one ruled frame (a wrapped deduction
    label, its amount centred on its two lines), the totals under it; cell(text, x_right, y, size, bold) draws a
    right-to-left run ending at x_right; rule(x0, y0, x1, y1) draws a line"""
    cell(title, 360, 780, 16, True)
    y = 745
    for i, (k, v) in enumerate(HEAD):
        x = 550 if i % 2 == 0 else 300
        cell(k + ' ' + v, x, y, 11, False)
        if i % 2: y -= 18
    top = y - 6; x0, x1 = 40, 555; mid = (x0 + x1) / 2
    cols = [x1, x1 - 150, x1 - 200, mid, mid - 140, mid - 200, x0]
    rule(x0, top, x1, top); hy = top - 16
    for k, h in enumerate(EH + DH): cell(h, cols[k] - 4, hy + 4, 10, True)
    rule(x0, hy, x1, hy)
    ye, yd = hy - 14, hy - 14
    for lab, a, b in EARN:
        cell(lab, cols[0] - 4, ye, 10, False); a and cell(a, cols[1] - 4, ye, 10, False); cell(b, cols[2] - 4, ye, 10, False); ye -= 15
    for lab, a, b in DED:
        w = C.width(brackets(visual(lab)), 10, 'N')
        if w > cols[3] - cols[4] - 8:                       # wraps onto two lines, its amounts centred between them
            ws = lab.split(' '); h = len(ws) // 2 + 1
            cell(' '.join(ws[:h]), cols[3] - 4, yd, 10, False); cell(' '.join(ws[h:]), cols[3] - 4, yd - 13, 10, False)
            a and cell(a, cols[4] - 4, yd - 6.5, 10, False); cell(b, cols[5] - 4, yd - 6.5, 10, False); yd -= 28
        else:
            cell(lab, cols[3] - 4, yd, 10, False); a and cell(a, cols[4] - 4, yd, 10, False); cell(b, cols[5] - 4, yd, 10, False); yd -= 15
    bot = min(ye, yd) + 4
    rule(x0, bot, x1, bot)
    for x in cols: rule(x, top, x, bot)
    fy = bot - 30; fw = (x1 - x0) / len(FOOT)
    rule(x0, fy + 14, x1, fy + 14); rule(x0, fy - 22, x1, fy - 22)
    for k, (a, b) in enumerate(FOOT):
        r = x1 - k * fw; cell(a, r - 6, fy, 10, True); cell(b, r - 6, fy - 16, 10, False); rule(r, fy + 14, r, fy - 22)
    rule(x0, fy + 14, x0, fy - 22)

# ---- 3. distiller-type3--type3-payslip-fa -------------------------------------------------------------------------------
class Type3:
    """one Type 3 font for a page, as a PostScript driver downloads a TrueType font and Distiller keeps it: each glyph an
    outline in a CharProc, named by a number, «1 0 -10 -10 10 10 d1» as its metrics, every width in /Widths «1» (the
    pen moved by each glyph's own matrix), no ToUnicode"""
    def __init__(self, faces):
        self.faces = {k: TTFont(p) for k, p in faces.items()}; self.codes = {}
    def code(self, face, u):
        t = self.faces[face]; g = t.getBestCmap().get(u)
        assert g, ('no glyph', face, hex(u))
        k = (face, g)
        if k not in self.codes: self.codes[k] = 2 + len(self.codes)
        assert self.codes[k] < 256
        return self.codes[k]
    def adv(self, face, u, size):
        t = self.faces[face]; return t['hmtx'][t.getBestCmap()[u]][0] * size / t['head'].unitsPerEm
class Doc3:
    def __init__(self, w=612, h=792): self.w, self.h, self.ops = w, h, []
    def write(self, path, producer, title, font=None):
        objs = []
        def obj(b): objs.append(b if isinstance(b, bytes) else b.encode()); return len(objs)
        def stream(data): z = zlib.compress(data); return b'<< /Length %d /Filter /FlateDecode >>\nstream\n' % len(z) + z + b'\nendstream'
        res = ''
        if font:
            procs, widths = {}, {}
            for (face, g), code in sorted(font.codes.items(), key=lambda kv: kv[1]):
                t = font.faces[face]; up = t['head'].unitsPerEm; gs = t.getGlyphSet()
                pen = PathPen(gs, 1 / up, 0, 0); gs[g].draw(pen)
                procs[code] = obj(stream(('1 0 -10 -10 10 10 d1\n' + '\n'.join(pen.ops) + ('\nf' if pen.ops else '')).encode()))
                widths[code] = t['hmtx'][g][0] / up
            last = max(procs)
            cp = obj('<< %s >>' % ' '.join('/%d %d 0 R' % (c, r) for c, r in sorted(procs.items())))
            enc = obj('<< /Type /Encoding /Differences [0 /i255 %s] >>' % ' '.join('%d /%d' % (c, c) for c in sorted(procs)))
            f = obj('<< /Type /Font /Subtype /Type3 /Name /T1 /FontBBox [-1 -1 2 2] /FontMatrix [1 0 0 1 0 0] /CharProcs %d 0 R /Encoding %d 0 R '
                    '/FirstChar 0 /LastChar %d /Widths [%s] /Resources << >> >>' % (cp, enc, last, ' '.join('1' for c in range(last + 1))))
            res = '/Font << /T1 %d 0 R >>' % f
        c = obj(stream('\n'.join(self.ops).encode()))
        pages = len(objs) + 2
        pg = obj('<< /Type /Page /Parent %d 0 R /MediaBox [0 0 %g %g] /Resources << %s >> /Contents %d 0 R >>' % (pages, self.w, self.h, res, c))
        assert obj('<< /Type /Pages /Kids [%d 0 R] /Count 1 >>' % pg) == pages
        cat = obj('<< /Type /Catalog /Pages %d 0 R >>' % pages)
        info = obj(b'<< /Producer (' + producer + b') /Creator (' + producer + b') /Title (' + title.encode() + b') >>')
        o = io.BytesIO(); o.write(b'%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'); offs = []
        for i, b in enumerate(objs): offs.append(o.tell()); o.write(b'%d 0 obj\n' % (i + 1) + b + b'\nendobj\n')
        x = o.tell()
        o.write(b'xref\n0 %d\n0000000000 65535 f \n' % (len(objs) + 1) + b''.join(b'%010d 00000 n \n' % v for v in offs))
        o.write(b'trailer\n<< /Size %d /Root %d 0 R /Info %d 0 R >>\nstartxref\n%d\n%%%%EOF\n' % (len(objs) + 1, cat, info, x))
        open(path, 'wb').write(o.getvalue()); print(os.path.relpath(path, LAB), len(o.getvalue()), 'bytes')
SERIF, SERIFB = (os.path.join(os.path.dirname(rtl_pdf.dejavu('DejaVuSans.ttf')), '..', 'freefont', n) for n in ('FreeSerif.ttf', 'FreeSerifBold.ttf'))
for d in [os.environ.get('FREEFONT'), '/usr/share/fonts/truetype/freefont', '/usr/share/fonts/gnu-free', '/usr/share/fonts/TTF']:
    if d and os.path.isfile(os.path.join(d, 'FreeSerif.ttf')): SERIF, SERIFB = os.path.join(d, 'FreeSerif.ttf'), os.path.join(d, 'FreeSerifBold.ttf'); break
MEAS = Doc2({'N': Font(SERIF, 'M+FreeSerif'), 'NB': Font(SERIFB, 'M+FreeSerifBold')})   # (widths for wrapping only)
def drawn(face_of, text):
    """a right-to-left run as (face, code point) pairs, left to right, digits Persian"""
    return [(c - 0x30 + 0x6F0 if 0x30 <= c <= 0x39 else c) for c, _ in brackets(visual(text))]
T3 = 'صورت حساب حقوق و مزایا - مهر 1405'
D = Doc3(); F3 = Type3({'N': SERIF, 'NB': SERIFB})
def cell3(text, xr, y, size, bold):
    # (each glyph set by a matrix of its own, «/T1 1 Tf», as the driver writes them: the font's widths, all «1», never move
    # the pen)
    face = 'NB' if bold else 'N'; us = drawn(face, text); w = sum(F3.adv(face, u, size) for u in us); x = xr - w
    for u in us:
        D.ops.append('BT /T1 1 Tf %.2f 0 0 %.2f %.3f %.3f Tm <%02X> Tj ET' % (size, size, x, y, F3.code(face, u))); x += F3.adv(face, u, size)
def rule3(x0, y0, x1, y1): D.ops.append('0.6 w %.2f %.2f m %.2f %.2f l S' % (x0, y0, x1, y1))
slip(MEAS, 1, T3, cell3, rule3)
D.write(out('distiller-type3--type3-payslip-fa.pdf'), b'Acrobat Distiller 24.0 (Windows)', 'type3-payslip-fa', F3)
corpus('type3-payslip-fa.md', slip_md(T3))

# ---- 4. foxit-print--outline-text-fa -----------------------------------------------------------------------------------
T4 = 'صورت حساب حقوق و مزایا - آبان 1405'
D = Doc3(); FACES = {'N': TTFont(SERIF), 'NB': TTFont(SERIFB)}
def cell4(text, xr, y, size, bold):
    t = FACES['NB' if bold else 'N']; cm, up, gs = t.getBestCmap(), t['head'].unitsPerEm, t.getGlyphSet()
    us = drawn(None, text); x = xr - sum(t['hmtx'][cm[u]][0] * size / up for u in us); ops = []
    for u in us:
        pen = PathPen(gs, size / up, x, y); gs[cm[u]].draw(pen); x += t['hmtx'][cm[u]][0] * size / up
        if pen.ops: ops.append('\n'.join(pen.ops) + '\nf')      # (each glyph a path filled on its own, as the driver draws it)
    if ops: D.ops.append('\n'.join(ops))
slip(MEAS, 1, T4, cell4, rule3)
D.write(out('foxit-print--outline-text-fa.pdf'), b'Foxit PDF Editor Printer Version 2026.2', 'outline-text-fa')
corpus('outline-text-fa.md', slip_md(T4))
