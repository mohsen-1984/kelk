/**
 * Text coming in (3.9.0; Kelk.config.libs.incoming: loaded when a paste, the Paste button or an opened .md / .txt file
 * brings text that the startup's quick look, Kelk.incoming.sniff in scripts/importer.js, finds worth reading). Never
 * on typing, never on a Shift paste.
 *
 *   KelkIncoming.repair(text)            → { text, fixes }   fixes: 'fence' | 'escapes', in the order done; with no
 *                                          fix the text comes back as it was given (line ends included)
 *   KelkIncoming.preferPlain(html, text) → true when the clipboard's plain text is the Markdown its HTML shows rendered
 *                                          (a model's copy button): the plain text is pasted, not Turndown's reading
 *   KelkIncoming.message(fixes)          (in the page) the words that say what was repaired
 *   KelkIncoming.paste(text, html, rich, convert)   (in the page) a paste's text — the plain text, or the HTML read by
 *                                          convert (Kelk's rich paste) — repaired and put in at the cursor: the text as it
 *                                          came first, then the repair, one Undo apart; the message → { md: the text put
 *                                          in, repaired: whether a repair step followed the text as it came }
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

    function repair(text) {
        const given = String(text == null ? '' : text);
        let t = given.replace(/\r\n?/g, '\n');
        const fixes = [];
        let u = unwrap(t);
        if (u != null) { t = u; fixes.push('fence'); }
        const e = unescapeText(t);
        if (e != null) {
            t = e; fixes.push('escapes');
            // an escaped wrapper (\`\`\`markdown … \`\`\`) is a fence only now
            if (fixes.indexOf('fence') < 0 && (u = unwrap(t)) != null) { t = u; fixes.push('fence'); }
        }
        return { text: fixes.length ? t : given, fixes: fixes };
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
            in_escapes: 'مارک‌داونِ گریزخورده (escaped Markdown) درست شد',
            in_fence: 'بلوک کدی که همهٔ متن در آن آمده بود برداشته شد',
            in_plain: 'خودِ متن مارک‌داون چسبانده شد، نه نمای قالب‌بندی‌شدهٔ آن',
            in_repaired: 'متن هنگام ورود اصلاح شد: {0}. با «واگرد (Undo)» متن همان‌طور که آمده بود برمی‌گردد.'
        },
        en: {
            in_escapes: 'escaped Markdown repaired (\\# back to #)',
            in_fence: 'the code block the whole text came in was removed',
            in_plain: 'the Markdown text itself was pasted, not its rendered view',
            in_repaired: 'The text was repaired on its way in: {0}. Undo gives it back as it came.'
        },
        ar: {
            in_escapes: 'أُصلح الماركداون المُهرَّب (escaped Markdown)',
            in_fence: 'أُزيلت كتلة الشيفرة التي جاء النص كله داخلها',
            in_plain: 'لُصق نص الماركداون نفسه، لا عرضه المنسَّق',
            in_repaired: 'أُصلح النص عند وروده: {0}. التراجع يعيده كما جاء.'
        }
    };
    /** the fixes' keys, each written in full */
    const KEYS = { escapes: 'in_escapes', fence: 'in_fence', plain: 'in_plain' };

    /** What was repaired, in the interface's language: a repair names Undo; the plain text alone needs none. */
    function message(fixes) {
        const K = root.Kelk, t = function () { return K.i18n.t.apply(K.i18n, arguments); };
        const parts = fixes.filter(function (f) { return KEYS[f]; }).map(function (f) { return t(KEYS[f]); });
        if (!parts.length) return '';
        const sep = K.i18n.lang === 'en' ? '; ' : '؛ ';
        if (fixes.length === 1 && fixes[0] === 'plain') return parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
        return t('in_repaired', parts.join(sep));
    }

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
        const msg = message(fixes.concat(r.fixes));
        if (msg) K.ui.toast(msg, 'info', 7000);
        else if (converted) K.ui.toast(K.i18n.t('imported'));
        return { md: md, repaired: md !== raw };
    }

    // in the page: its words join Kelk.i18n's tables
    if (root.Kelk && root.Kelk.i18n && root.Kelk.i18n._strings) {
        const all = root.Kelk.i18n._strings;
        Object.keys(STRINGS).forEach(function (l) { if (all[l]) Object.assign(all[l], STRINGS[l]); });
    }

    const api = { repair: repair, preferPlain: preferPlain, message: message, paste: paste, ESCAPE: ESCAPE, STRINGS: STRINGS, _signs: function (t) {
        const lines = String(t).replace(/\r\n?/g, '\n').split('\n'); return signs(lines, lineMap(lines));
    } };
    root.KelkIncoming = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
