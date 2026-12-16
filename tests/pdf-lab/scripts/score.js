// Score an imported Markdown against its source: words (recall, order) and structure
// (headings with level, list items with ordered/task, tables cell-by-cell, code block lines, quotes).
const marked = require(require('./env.js').KELK + '/vendor/marked.umd.min_18.0.14.js');

// heh with hamza above has two encodings, ۀ (U+06C0) and ه + ٔ (U+0647 U+0654), drawn alike — the PDF names one
// (Chrome / HarfBuzz: the ligature's ۀ), the source may hold the other; neither is wrong. Folded before comparing.
const HEH_HAMZA = /\u0647\u0654/g;
function words(t) {
  return t.replace(HEH_HAMZA, '\u06C0').normalize('NFC').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\]\([^)]*\)/g, ' ')
    .replace(/[*_`#>|\\\[\]()~:\-–—.,;!?«»"'،؛؟]+/g, ' ').split(/\s+/).filter(Boolean);
}
const norm = (s) => String(s || '').replace(HEH_HAMZA, '\u06C0').replace(/<[^>]+>/g, '').replace(/[*_`\\]/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();

// A quote's text with its soft line breaks undone at every depth: a nested quote's paragraph written over two lines
// («> > A\n> > B», one paragraph «A B» on the page) kept the second line's «>» in the text, so no PDF — where the
// paragraph wraps where its measure says — could match it (fa-features' nested quote: 0 on every producer). A line
// joins the one above when both hold text at the same depth and it opens no block of its own (an item, a heading,
// a fence, a table row); at depth 0 this is what the whitespace folding did already.
function softJoin(text) {
  const out = [];
  let prev = null;
  String(text || '').split('\n').forEach((line) => {
    const m = /^((?:\s{0,3}>)*)\s*(.*)$/.exec(line), depth = (m[1].match(/>/g) || []).length, body = m[2];
    if (prev && body && prev.depth === depth && prev.body && !/^([-*+]\s|\d+[.)]\s|#|```|~~~|\|)/.test(body)) { prev.body += ' ' + body; return; }
    prev = { depth: depth, body: body }; out.push(prev);
  });
  return out.map((l) => '> '.repeat(l.depth) + l.body).join('\n');
}

function structure(md) {
  const s = { headings: [], items: [], tables: [], code: [], quotes: [], text: '' };
  const walk = (tokens, depth) => {
    tokens.forEach((t) => {
      if (t.type === 'heading') s.headings.push(t.depth + ':' + norm(t.text));
      else if (t.type === 'list') t.items.forEach((it) => {
        s.items.push((t.ordered ? 'o' : 'u') + (it.task ? (it.checked ? 'x' : 't') : '') + depth + ':' + norm(it.tokens.filter((x) => x.type === 'text' || x.type === 'paragraph').map((x) => x.text).join(' ')));
        walk(it.tokens.filter((x) => x.type === 'list'), depth + 1);
      });
      else if (t.type === 'table') s.tables.push([t.header.map((c) => norm(c.text))].concat(t.rows.map((r) => r.map((c) => norm(c.text)))));
      else if (t.type === 'code') s.code.push(t.text.replace(/\s+$/gm, '').trim());
      else if (t.type === 'blockquote') s.quotes.push(norm(softJoin(t.text)));
    });
  };
  walk(marked.lexer(md), 0);
  return s;
}

/** F1 of two multisets of strings */
function f1(a, b) {
  if (!a.length && !b.length) return undefined;
  const bag = new Map(); b.forEach((x) => bag.set(x, (bag.get(x) || 0) + 1));
  let hit = 0; a.forEach((x) => { const n = bag.get(x) || 0; if (n) { hit++; bag.set(x, n - 1); } });
  const p = b.length ? hit / b.length : 0, r = a.length ? hit / a.length : 0;
  return p + r ? 2 * p * r / (p + r) : 0;
}

function lcsRatio(src, got) {
  const n = src.length, m = got.length, band = Math.max(200, Math.abs(n - m) + 200);
  let prev = new Map(), lcs = 0;
  for (let i = 1; i <= n; i++) {
    const cur = new Map(), c = Math.round(i * m / Math.max(n, 1));
    for (let j = Math.max(1, c - band); j <= Math.min(m, c + band); j++) {
      const v = src[i - 1] === got[j - 1] ? (prev.get(j - 1) || 0) + 1 : Math.max(prev.get(j) || 0, cur.get(j - 1) || 0);
      cur.set(j, v); if (v > lcs) lcs = v;
    }
    prev = cur;
  }
  return n ? lcs / n : 1;
}

// Right-to-left details the word metrics blur (Persian, Arabic): of the source's words that carry a ZWNJ, a yeh
// or kaf (Persian ی ک or Arabic ي ك), or a digit (ASCII, Persian or Arabic-Indic), the share found exactly as
// written; and of its bracketed spans «(…)», the share found with their brackets the right way round. `rtl` is
// their mean, undefined for a document with no Arabic script. A column of its own, outside the total: the
// words already count these losses once; this column says which of them it was.
const AR_SCRIPT = /[\u0600-\u06FF]/;
function rtlScore(srcMd, gotMd) {
  if (!AR_SCRIPT.test(srcMd)) return {};
  const strip = (md) => md.replace(/^```[\s\S]*?^```/gm, ' ').replace(/\]\([^)]*\)/g, ']').replace(/https?:\/\/\S+/g, ' ');
  const sw = words(strip(srcMd)), gw = words(strip(gotMd));
  const bag = new Map(); gw.forEach((w) => bag.set(w, (bag.get(w) || 0) + 1));
  const recall = (re) => {
    const want = sw.filter((w) => re.test(w)); if (!want.length) return undefined;
    const b = new Map(bag); let hit = 0;
    want.forEach((w) => { const n = b.get(w) || 0; if (n) { hit++; b.set(w, n - 1); } });
    return hit / want.length;
  };
  const sq = (t) => t.replace(/\s+/g, ' ');
  const spans = (strip(srcMd).match(/\([^()\n]{1,40}\)/g) || []).map(sq), got = sq(strip(gotMd));
  const r = { zwnj: recall(/\u200C/), yehKaf: recall(/[یکيك]/), digits: recall(/[0-9\u06F0-\u06F9\u0660-\u0669]/),
              brackets: spans.length ? spans.filter((x) => got.indexOf(x) >= 0).length / spans.length : undefined };
  const v = Object.values(r).filter((x) => x !== undefined);
  r.rtl = v.length ? v.reduce((a, b) => a + b, 0) / v.length : undefined;
  return r;
}

function score(srcMd, gotMd, opts) {
  // fold: compare case-insensitively (the fuzz sets: a style may set headings in capitals)
  if (opts && opts.fold) { srcMd = srcMd.toLowerCase(); gotMd = gotMd.toLowerCase(); }
  const sw = words(srcMd.replace(/^```.*$/gm, '')), gw = words(gotMd.replace(/^```.*$/gm, ''));
  const bag = new Map(); gw.forEach((w) => bag.set(w, (bag.get(w) || 0) + 1));
  let hit = 0; sw.forEach((w) => { const n = bag.get(w) || 0; if (n) { hit++; bag.set(w, n - 1); } });
  const a = structure(srcMd), b = structure(gotMd);
  const cells = (ts) => ts.reduce((acc, t, ti) => acc.concat(t.reduce((x, row, ri) => x.concat(row.map((c, ci) => ri + '/' + ci + ':' + c)), [])), []);
  // dup: the words the output gives more often than the source does — of the words the source has at all, so text read
  // twice is told from garbage (3.15.0: a payslip's header fields came both as a paragraph and as a list). A share of the
  // source's words, outside the total; the gate fails a file whose dup rises
  const srcN = new Map(); sw.forEach((w) => srcN.set(w, (srcN.get(w) || 0) + 1));
  let dup = 0; bag.forEach((n, w) => { if (n > 0 && srcN.has(w)) dup += n; });
  const r = {
    recall: sw.length ? hit / sw.length : 1, order: lcsRatio(sw, gw), extra: gw.length / Math.max(1, sw.length), dup: sw.length ? dup / sw.length : 0,
    headings: f1(a.headings, b.headings), lists: f1(a.items, b.items),
    tables: a.tables.length || b.tables.length ? f1(cells(a.tables), cells(b.tables)) * Math.min(1, a.tables.length ? Math.min(a.tables.length, b.tables.length) / Math.max(a.tables.length, b.tables.length) : 0) : undefined,
    code: f1(a.code.join('\n').split('\n'), b.code.join('\n').split('\n')),
    quotes: f1(a.quotes, b.quotes),
    nTables: [a.tables.length, b.tables.length]
  };
  const parts = ['recall', 'order', 'headings', 'lists', 'tables', 'code', 'quotes'].map((k) => r[k]).filter((x) => x !== undefined);
  r.total = parts.reduce((s, x) => s + x, 0) / parts.length;
  Object.assign(r, rtlScore(srcMd, gotMd));
  return r;
}
module.exports = { score, structure, words, rtlScore };
