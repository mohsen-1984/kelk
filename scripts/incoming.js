/**
 * Text coming in (3.9.0; Kelk.config.libs.incoming: loaded when a paste, the Paste button or an opened .md / .txt file
 * brings text that the startup's quick look, Kelk.incoming.sniff in scripts/importer.js, finds worth reading). Never
 * on typing, never on a Shift paste.
 *
 *   KelkIncoming.repair(text)            → { text, fixes, counts }   fixes: 'fence' | 'escapes', in the order done; with
 *                                          no fix the text comes back as it was given (line ends included); counts: the
 *                                          escaped signs by kind (heading, list, row, comment, trail …) when escapes
 *   KelkIncoming.preferPlain(html, text) → true when the clipboard's plain text is the Markdown its HTML shows rendered
 *                                          (a model's copy button): the plain text is pasted, not Turndown's reading
 *   KelkIncoming.paste(text, html, rich, convert)   (in the page) a paste's text — the plain text, or the HTML read by
 *                                          convert (Kelk's rich paste) — repaired and put in at the cursor: the text as it
 *                                          came first, then the repair, one Undo apart → { md: the text put in, repaired:
 *                                          whether a repair step followed it, fixes, counts, at: the history step after }
 *   KelkIncoming.report(info)            (in the page) the report panel of a text that came in: what was repaired, why the
 *                                          view switched, and its actions (3.9.0; it replaced 3.9.0's first two messages)
 *   KelkIncoming.STRINGS                 its words (in_*), fa / en / ar: added to Kelk.i18n's tables when it loads
 *
 * Over-escaped Markdown: a program that turns its rendered view back into Markdown escapes every character that
 * would be Markdown — the whole text then reads as one paragraph of literal signs. Two styles are seen: remark's
 * (`\#`, `\-`, `\*\*`, `\|`, `\<!--`, `&#x20;` for a line's leading space, `https\:`, `]\(`, a `\` ending each line)
 * and Turndown's (Kelk's own rich paste of Markdown shown as plain text: `\#`, `\-`, `\*`, a `\` for each <br>).
 * It is repaired only when several kinds of sign agree on enough lines (ESCAPE), never inside a real fenced block or
 * a code span. A text wrapped whole in one fence (```markdown … ```) whose content is a deck or a document is taken out
 * of it: by its first and last lines only, since such a text often holds fences as long as the wrapper.
 */
(function (root) {
    'use strict';

    /** When escaped Markdown is repaired: every condition holds. */
    const ESCAPE = {
        kinds: 3,            // different kinds of sign (KINDS)
        share: 0.2,          // of the non-empty lines, at least this share carries a sign at its start or end
        lines: 3,            // and at least this many lines
        structure: 2         // escaped headings, list items, table rows, comments, fences or rules: at least this many
    };

    // a sign at a line's start may follow its indent (spaces, or remark's &#x20;) and escaped quote marks
    const LEAD = '^(?:[ \\t]|&#x20;|&#x9;)*(?:\\\\>[ \\t]*)*';
    const KINDS = {
        heading: new RegExp(LEAD + '\\\\#{1,6}(?:[ \\t]|$)'),
        list: new RegExp(LEAD + '(?:\\\\[-*+][ \\t]|\\d{1,9}\\\\[.)][ \\t])'),
        row: new RegExp(LEAD + '\\\\\\|'),
        comment: /\\<!--/,
        fence: new RegExp(LEAD + '(?:\\\\`){1,3}|' + LEAD + '\\\\~\\\\?~'),
        rule: new RegExp(LEAD + '\\\\(?:-{3,}|\\*{3,}|_{3,})|' + LEAD + '\\\\-\\\\?-\\\\?-'),
        quote: new RegExp(LEAD + '\\\\>'),
        indent: /^(?:&#x20;|&#x9;)/,
        trail: /(?:^|[^\\])(?:\\\\)*\\$/,
        strong: /\\\*\\\*|\\_\\_/,
        link: /]\\\(|https?\\:/
    };
    const STRUCTURE = ['heading', 'list', 'row', 'comment', 'fence', 'rule'];
    const LINE_SIGNS = ['heading', 'list', 'row', 'comment', 'fence', 'rule', 'quote', 'indent', 'trail'];

    const FENCE = /^ {0,3}(`{3,}|~{3,})/;
    /** A real (unescaped) fence's opening, or null. */
    function opening(line) { const m = FENCE.exec(line); return m && !(m[1][0] === '`' && /`/.test(line.slice(m[0].length))) ? m[1] : null; }
    function closes(line, f) { const m = FENCE.exec(line); return !!m && m[1][0] === f[0] && m[1].length >= f.length && !line.slice(m[0].length).trim(); }

    /** Each line with whether it is inside a real fenced block (its fence lines included). */
    function lineMap(lines) {
        let f = null;
        return lines.map(function (l) {
            if (f) { if (closes(l, f)) f = null; return true; }
            const o = opening(l);
            if (o) { f = o; return true; }
            return false;
        });
    }

    /** A line with its real code spans blanked (an escape inside one is the code's own). */
    const SPAN = /(^|[^\\`])(`+)(?!`)([\s\S]*?[^`])\2(?!`)/g;
    function noSpans(l) { return l.replace(SPAN, function (m, a, t, body) { return a + t + body.replace(/[^\s]/g, 'x') + t; }); }

    /** The signs of escaped Markdown: { kinds: { kind: lines }, marked, nonEmpty, real }. */
    function signs(lines, fenced) {
        const out = { kinds: {}, marked: 0, nonEmpty: 0, real: 0 };
        lines.forEach(function (raw, i) {
            if (fenced[i] || !raw.trim()) return;
            out.nonEmpty++;
            const l = noSpans(raw);
            if (/^ {0,3}#{1,6}[ \t]+\S/.test(l)) out.real++;          // a real heading
            let marked = false;
            Object.keys(KINDS).forEach(function (k) {
                if (!KINDS[k].test(l)) return;
                out.kinds[k] = (out.kinds[k] || 0) + 1;
                if (LINE_SIGNS.indexOf(k) >= 0) marked = true;
            });
            if (marked) out.marked++;
        });
        return out;
    }

    function escaped(s) {
        const kinds = Object.keys(s.kinds).length;
        const structure = STRUCTURE.reduce(function (n, k) { return n + (s.kinds[k] || 0); }, 0);
        return kinds >= ESCAPE.kinds && s.marked >= Math.max(ESCAPE.lines, ESCAPE.share * s.nonEmpty) &&
            structure >= ESCAPE.structure && s.real <= (s.kinds.heading || 0);
    }

    // CommonMark's backslash escapes: any ASCII punctuation
    const ESC = /\\([!-/:-@[-`{-~])/g;
    function unescapeLine(l) {
        // remark's leading spaces: &#x20; (and a tab: &#x9;) before the line's first other character
        l = l.replace(/^(?:[ \t]|&#x20;|&#x9;)+/, function (m) { return m.replace(/&#x20;/g, ' ').replace(/&#x9;/g, '\t'); });
        // a hard break written as a backslash at the line's end (an odd number of them: the last one is the break)
        const tail = /\\+$/.exec(l);
        if (tail && tail[0].length % 2 === 1) l = l.slice(0, -1);
        // the escapes, outside the real code spans
        let out = '', at = 0;
        l.replace(SPAN, function (m, a, t, body, pos) {
            const start = pos + a.length;
            out += l.slice(at, start).replace(ESC, '$1') + t + body + t;
            at = start + t.length * 2 + body.length;
            return m;
        });
        return (out + l.slice(at).replace(ESC, '$1')).replace(/[ \t]+$/, '');
    }

    function unescapeText(t) {
        const lines = t.split('\n'), fenced = lineMap(lines);
        if (!escaped(signs(lines, fenced))) return null;
        return lines.map(function (l, i) { return fenced[i] ? l : unescapeLine(l); }).join('\n');
    }

    /** A deck or a document: front matter, or headings with more structure. Fenced blocks inside are not read. */
    function documentLike(t) {
        const lines = t.split('\n'), fenced = lineMap(lines);
        if (/^---[ \t]*\n[\s\S]*?\n---[ \t]*(?:\n|$)/.test(t)) return true;
        let h = 0, list = 0, table = 0;
        lines.forEach(function (l, i) {
            if (fenced[i]) return;
            if (/^ {0,3}#{1,6}[ \t]+\S/.test(l)) h++;
            else if (/^\s*(?:[-*+]|\d{1,9}[.)])[ \t]+\S/.test(l)) list++;
            else if (/^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(l)) table++;
        });
        return h >= 2 || (h >= 1 && (list >= 2 || table >= 1));
    }

    const WRAP_LANGS = ['', 'markdown', 'md', 'gfm', 'mdx', 'text', 'txt', 'plaintext'];
    /** The whole text in one fence of Markdown → its content; else null. */
    function unwrap(t) {
        const lines = t.replace(/^(?:[ \t]*\n)+/, '').replace(/(?:\n[ \t]*)+$/, '').split('\n');
        if (lines.length < 3) return null;
        const o = /^ {0,3}(`{3,}|~{3,})[ \t]*([\w+-]*)[ \t]*$/.exec(lines[0]);
        const c = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(lines[lines.length - 1]);
        if (!o || !c || c[1][0] !== o[1][0] || c[1].length < o[1].length || WRAP_LANGS.indexOf(o[2].toLowerCase()) < 0) return null;
        const inner = lines.slice(1, -1).join('\n');
        return documentLike(inner) ? inner + '\n' : null;
    }

    /**
     * A model's words before a deck (3.14.0: «Here is your presentation:»): at most three lines of prose (no heading, list,
     * table, quote or comment; 300 characters), then the deck — its front matter, or a # title with ## slides and a
     * comment (a note or a layout) after it, or a fence that wraps it whole (unwrap). → { text: the deck on, dropped }.
     */
    function lead(t) {
        const lines = t.split('\n');
        let at = -1;
        for (let i = 0; i < lines.length && i < 8; i++) {
            const l = lines[i];
            if ((/^---[ \t]*$/.test(l) && /^[A-Za-z][\w-]*:/.test(lines[i + 1] || '')) || /^ {0,3}#[ \t]+\S/.test(l) || /^ {0,3}(?:`{3,}|~{3,})/.test(l)) { at = i; break; }
            if (/^ {0,3}(?:#{2,6}[ \t]|[-*+][ \t]|\d{1,9}[.)][ \t]|>|\||<!--|---)/.test(l)) return null;
        }
        if (at <= 0) return null;
        const before = lines.slice(0, at).map(function (l) { return l.trim(); }).filter(Boolean), dropped = before.join(' ');
        if (!before.length || before.length > 3 || dropped.length > 300) return null;
        const rest = lines.slice(at).join('\n');
        if (/^ {0,3}(?:`{3,}|~{3,})/.test(lines[at])) return unwrap(rest) != null ? { text: rest, dropped: dropped } : null;
        const front = /^---[ \t]*\n[\s\S]*?\n---[ \t]*(?:\n|$)/.test(rest);
        const deck = /^ {0,3}#[ \t]+\S/m.test(rest) && /^ {0,3}##[ \t]+\S/m.test(rest) && /<!--/.test(rest);
        return front || deck ? { text: rest, dropped: dropped } : null;
    }

    function repair(text) {
        const given = String(text == null ? '' : text);
        let t = given.replace(/\r\n?/g, '\n');
        const fixes = [];
        const l = lead(t);
        if (l) { t = l.text; fixes.push('lead'); }
        let u = unwrap(t);
        if (u != null) { t = u; fixes.push('fence'); }
        const counts = escaped(signs(t.split('\n'), lineMap(t.split('\n')))) ? signs(t.split('\n'), lineMap(t.split('\n'))).kinds : null;
        const e = unescapeText(t);
        if (e != null) {
            t = e; fixes.push('escapes');
            // an escaped wrapper (\`\`\`markdown … \`\`\`) is a fence only now
            if (fixes.indexOf('fence') < 0 && (u = unwrap(t)) != null) { t = u; fixes.push('fence'); }
        }
        const all = Object.assign({}, fixes.indexOf('escapes') >= 0 ? counts : null, l ? { lead: l.dropped } : null);
        return { text: fixes.length ? t : given, fixes: fixes, counts: Object.keys(all).length ? all : null };
    }

    /**
     * The clipboard's plain text is the Markdown its HTML shows rendered: at least two kinds of Markdown structure in the
     * plain text, and the HTML draws one of them as itself (a ## line and an <h2>, a table rule and a <table> …). Never
     * for Word's or Office's HTML.
     */
    function preferPlain(html, text) {
        if (!html || !text) return false;
        if (/urn:schemas-microsoft-com:office|class="?Mso|mso-/i.test(html)) return false;
        const t = String(text).replace(/\r\n?/g, '\n'), lines = t.split('\n'), fenced = lineMap(lines);
        let h = 0, list = 0, rule = 0, fence = 0;
        lines.forEach(function (l, i) {
            if (fenced[i]) { if (opening(l)) fence++; return; }
            if (/^ {0,3}#{1,6}[ \t]+\S/.test(l)) h++;
            else if (/^\s*(?:[-*+]|\d{1,9}[.)])[ \t]+\S/.test(l)) list++;
            else if (/^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(l)) rule++;
        });
        const strong = /\*\*[^*\n]+\*\*/.test(t);
        const kinds = (h ? 1 : 0) + (list >= 2 ? 1 : 0) + (rule ? 1 : 0) + (fence ? 1 : 0) + (strong ? 1 : 0);
        const shown = (h && /<h[1-6][\s>]/i.test(html)) || (rule && /<table[\s>]/i.test(html)) || (fence && /<pre[\s>]/i.test(html)) ||
            (list >= 2 && /<(?:ul|ol)[\s>]/i.test(html));
        return kinds >= 2 && !!shown;
    }

    const STRINGS = {
        fa: {
            in_tBoth: 'متن اصلاح شد و در نمای اسلایدها باز شد',
            in_tSlides: 'متن در نمای اسلایدها باز شد',
            in_tRepaired: 'متن هنگام ورود اصلاح شد',
            in_bBoth: 'اصلاح شد؛ یک ارائه (deck): نمای اسلایدها',
            in_bSlides: 'یک ارائه (deck): نمای اسلایدها',
            in_bRepaired: 'متن هنگام ورود اصلاح شد',
            in_sumRepaired: 'متنی که آمد مارک‌داونش گریزخورده (escaped) یا در یک بلوک کد پیچیده بود؛ کِلک آن را به مارک‌داون برگرداند.',
            in_sumSlides: 'متنی که آمد یک ارائه (deck) در قالب اسلاید است؛ کِلک به نمای اسلایدها رفت.',
            in_fEscapes: 'نشانه‌های گریزخورده برگشتند: {0}',
            in_cHeading: '{0} عنوان',
            in_cList: '{0} قلم فهرست',
            in_cRow: '{0} سطر جدول',
            in_cComment: '{0} توضیح (comment)',
            in_cTrail: '{0} خط با \\ در پایان',
            in_fFence: 'بلوک کدی که همهٔ متن در آن آمده بود برداشته شد',
            in_fLead: 'نوشتهٔ پیش از اسلایدها برداشته شد: «{0}»',
            in_fPlain: 'خودِ متن مارک‌داون چسبانده شد، نه نسخهٔ قالب‌بندی‌شده‌ای که کنارش در کلیپ‌بورد بود',
            in_fDeck: 'نشانه‌های ارائه (deck):',
            in_rKeys: 'کلیدهای front matter: {0}',
            in_rComments: '{0} توضیح چیدمان یا نمودار',
            in_rSlides: '{0} اسلاید کوتاه',
            in_back: 'بازگشت به نمای سند',
            in_backExcel: 'بازگشت به نمای اکسل',
            in_backHint: 'فقط نما عوض می‌شود؛ متن همان می‌ماند.',
            in_raw: 'متن همان‌طور که آمد',
            in_rawHint: 'فقط اصلاح را برمی‌گرداند، تا وقتی متن از آن پس تغییر نکرده باشد. «واگرد (Undo)» در ویرایشگر هم همین کار را می‌کند.',
            in_rawChanged: 'متن از آن پس تغییر کرده است؛ از «واگرد (Undo)» در ویرایشگر استفاده کنید.'
        },
        en: {
            in_tBoth: 'Repaired and opened in Slides',
            in_tSlides: 'Opened in Slides',
            in_tRepaired: 'Repaired on its way in',
            in_bBoth: 'repaired; a slide deck: the Slides view',
            in_bSlides: 'a slide deck: the Slides view',
            in_bRepaired: 'the text was repaired on its way in',
            in_sumRepaired: 'The text came in with its Markdown escaped or wrapped in a code block; Kelk turned it back into Markdown.',
            in_sumSlides: 'The text that came in is a slide deck; Kelk switched to the Slides view.',
            in_fEscapes: 'Escaped signs turned back: {0}',
            in_cHeading: '{0} headings',
            in_cList: '{0} list items',
            in_cRow: '{0} table rows',
            in_cComment: '{0} comments',
            in_cTrail: '{0} lines ending in \\',
            in_fFence: 'The code block the whole text came in was taken away',
            in_fLead: 'The words before the deck were taken away: «{0}»',
            in_fPlain: 'The Markdown itself was pasted, not the formatted copy beside it on the clipboard',
            in_fDeck: 'A slide deck\'s signs:',
            in_rKeys: 'front matter keys: {0}',
            in_rComments: '{0} layout or chart comments',
            in_rSlides: '{0} short slides',
            in_back: 'Back to the document view',
            in_backExcel: 'Back to the Excel view',
            in_backHint: 'Changes the view only; the text stays as it is.',
            in_raw: 'Text as it came',
            in_rawHint: 'Undoes the repair only, while the text is unchanged since. Undo in the editor does the same.',
            in_rawChanged: 'The text has changed since; use Undo in the editor.'
        },
        ar: {
            in_tBoth: 'أُصلح النص وفُتح في عرض الشرائح',
            in_tSlides: 'فُتح النص في عرض الشرائح',
            in_tRepaired: 'أُصلح النص عند وروده',
            in_bBoth: 'أُصلح؛ عرض تقديمي (deck): عرض الشرائح',
            in_bSlides: 'عرض تقديمي (deck): عرض الشرائح',
            in_bRepaired: 'أُصلح النص عند وروده',
            in_sumRepaired: 'جاء النص بماركداون مُهرَّب (escaped) أو داخل كتلة شيفرة؛ أعاده كِلك إلى ماركداون.',
            in_sumSlides: 'النص الوارد عرضٌ تقديمي بتنسيق الشرائح؛ انتقل كِلك إلى عرض الشرائح.',
            in_fEscapes: 'أُعيدت العلامات المُهرَّبة: {0}',
            in_cHeading: '{0} عنوان',
            in_cList: '{0} عنصر قائمة',
            in_cRow: '{0} صف جدول',
            in_cComment: '{0} تعليق (comment)',
            in_cTrail: '{0} سطر ينتهي بـ \\',
            in_fFence: 'أُزيلت كتلة الشيفرة التي جاء النص كله داخلها',
            in_fLead: 'أُزيل الكلام الذي سبق الشرائح: «{0}»',
            in_fPlain: 'لُصق نص الماركداون نفسه، لا النسخة المنسَّقة التي معه في الحافظة',
            in_fDeck: 'علامات العرض التقديمي (deck):',
            in_rKeys: 'مفاتيح front matter: {0}',
            in_rComments: '{0} تعليق تخطيط أو مخطط',
            in_rSlides: '{0} شريحة قصيرة',
            in_back: 'العودة إلى عرض المستند',
            in_backExcel: 'العودة إلى عرض إكسل',
            in_backHint: 'يتغيّر العرض فقط؛ يبقى النص كما هو.',
            in_raw: 'النص كما جاء',
            in_rawHint: 'يُلغي الإصلاح فقط، ما دام النص لم يتغيّر بعده. «تراجع» في المحرر يفعل الشيء نفسه.',
            in_rawChanged: 'تغيّر النص منذ ذلك الحين؛ استخدم «تراجع» في المحرر.'
        }
    };
    /** the keys, each written in full: the repairs, the counts of escaped signs */
    const FIX = { escapes: 'in_fEscapes', fence: 'in_fFence', plain: 'in_fPlain', lead: 'in_fLead' };
    const TITLE = { Both: 'in_tBoth', Slides: 'in_tSlides', Repaired: 'in_tRepaired' }, BRIEF = { Both: 'in_bBoth', Slides: 'in_bSlides', Repaired: 'in_bRepaired' };
    const COUNT = { heading: 'in_cHeading', list: 'in_cList', row: 'in_cRow', comment: 'in_cComment', trail: 'in_cTrail' };

    async function paste(text, html, rich, convert) {
        const K = root.Kelk;
        const fixes = [];
        let raw = String(text || '').replace(/\r\n?/g, '\n'), converted = false;
        if (rich && preferPlain(html, raw)) fixes.push('plain');
        else if (rich) { raw = convert(html); converted = true; }
        const r = repair(raw);
        let md = r.text;
        // the Excel view: a table without a heading (cells copied from Excel) gets one (scripts/sheets.js)
        if (converted && K.slides.view() === 'excel' && root.KelkSheets) { raw = root.KelkSheets.headTables(raw); md = root.KelkSheets.headTables(md); }
        K.editor.insert(raw);
        if (md !== raw) {
            const area = K.$('#editor'), end = area.selectionEnd;
            area.setSelectionRange(end - raw.length, end);
            K.editor.insert(md);
        }
        if (converted) K.editor.markConverted(true);
        if (converted && !r.fixes.length) K.ui.toast(K.i18n.t('imported'));
        return { md: md, repaired: md !== raw, fixes: fixes.concat(r.fixes), counts: r.counts, at: K.editor.step() };
    }

    /**
     * (in the page) The report of a text that came in (3.9.0), in the report panel as every import: what was repaired
     * (with the escaped signs counted), why the view switched to Slides, and the actions — back to the view it came
     * into (the view only), the text as it came (the repair only; while the text is unchanged since, else it says to use
     * Undo). info: { fixes, counts, repaired, at (the text's history step after the repair), switched: { from, signs } }.
     * Nothing to tell (no fix, no switch): no panel. Undo and redo never open it.
     */
    const tr = function () { const K = root.Kelk; return K.i18n.t.apply(K.i18n, arguments); };
    /** The findings of a text that came in, in the interface's language: one line a repair, one for the deck's signs. */
    function findings(info) {
        const K = root.Kelk, t = tr, fixes = (info && info.fixes) || [], sw = info && info.switched;
        const sep = function () { return K.i18n.lang === 'en' ? ', ' : '، '; };
        return (function () {
            const out = [];
            fixes.forEach(function (f) {
                const c = info.counts || {};
                if (f === 'lead') { const d = String(c.lead || ''); out.push(t(FIX.lead, d.length > 80 ? d.slice(0, 79) + '…' : d)); return; }
                if (f !== 'escapes') { out.push(t(FIX[f])); return; }
                const parts = Object.keys(COUNT).filter(function (k) { return c[k]; }).map(function (k) { return t(COUNT[k], c[k]); });
                out.push(t(FIX.escapes, parts.join(sep())));
            });
            if (sw) {
                const g = sw.signs || {}, parts = [];
                if (g.keys && g.keys.length) parts.push(t('in_rKeys', g.keys.join(sep())));
                if (g.comments) parts.push(t('in_rComments', g.comments));
                if (g.slides) parts.push(t('in_rSlides', g.slides));
                // a line each: an English key list beside a Persian count in one line reads out of order
                out.push(t('in_fDeck'));
                parts.forEach(function (x) { out.push('— ' + x); });
            }
            return out;
        })();
    }
    /** «Text as it came»: the repair undone, while the text is unchanged since (info.at); else it says to use Undo. */
    function rawButton(info) {
        const K = root.Kelk;
        return { icon: 'undo-2', id: 'incoming-raw', label: function () { return tr('in_raw'); }, hint: function () { return tr('in_rawHint'); },
            run: function (e) {
                const b = e && e.currentTarget;
                if (K.editor.step() !== info.at) {
                    if (b) { b.disabled = true; const h = b.parentNode && b.parentNode.querySelector('.report-safe-hint'); if (h) h.textContent = tr('in_rawChanged'); }
                    return;
                }
                K.ui.report.close(false);
                K.editor.undo();
            } };
    }

    function report(info) {
        const K = root.Kelk, t = tr;
        const fixes = (info && info.fixes) || [], sw = info && info.switched;
        if (!fixes.length && !sw) return false;
        const lines = function () { return findings(info); };
        const repairs = fixes.filter(function (f) { return f !== 'plain'; }).length > 0;
        const kind = repairs && sw ? 'Both' : sw ? 'Slides' : 'Repaired';
        const summary = function () { return [repairs ? t('in_sumRepaired') : '', sw ? t('in_sumSlides') : ''].filter(Boolean); };
        const buttons = [];
        if (sw) buttons.push({ icon: 'file-text', id: 'incoming-back', label: function () { return t(sw.from === 'excel' ? 'in_backExcel' : 'in_back'); },
            hint: function () { return t('in_backHint'); }, run: function () {
                // the view only: a repaired text's report stays, with «Text as it came»
                K.ui.report.close(false);
                K.slides.setView(sw.from, true).then(function () { if (info.repaired) report(Object.assign({}, info, { switched: null })); });
            } });
        if (info.repaired) buttons.push(rawButton(info));
        K.ui.report.custom({
            icon: sw ? 'presentation' : 'wand-sparkles',
            title: function () { return t(TITLE[kind]); },
            brief: function () { return t(BRIEF[kind]); },
            body: function (box) {
                summary().forEach(function (s) { const p = box.appendChild(document.createElement('p')); p.className = 'report-summary'; p.textContent = s; });
                const ul = box.appendChild(document.createElement('ul'));
                ul.className = 'report-findings';
                lines().forEach(function (l) { const li = ul.appendChild(document.createElement('li')); li.className = 'info'; li.textContent = l; });
            },
            buttons: buttons,
            copy: function () {
                return ['## ' + t(TITLE[kind]), ''].concat(summary().map(function (s) { return s + '\n'; }), ['**' + t('rep_findingsHead') + '**', ''],
                    lines().map(function (l) { return '- ' + l; })).join('\n') + '\n';
            }
        });
        return true;
    }

    // in the page: its words join Kelk.i18n's tables
    if (root.Kelk && root.Kelk.i18n && root.Kelk.i18n._strings) {
        const all = root.Kelk.i18n._strings;
        Object.keys(STRINGS).forEach(function (l) { if (all[l]) Object.assign(all[l], STRINGS[l]); });
    }

    const api = { repair: repair, preferPlain: preferPlain, paste: paste, report: report, findings: findings, rawButton: rawButton, ESCAPE: ESCAPE, STRINGS: STRINGS, _signs: function (t) {
        const lines = String(t).replace(/\r\n?/g, '\n').split('\n'); return signs(lines, lineMap(lines));
    } };
    root.KelkIncoming = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
