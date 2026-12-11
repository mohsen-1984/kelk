/**
 * Build the font line table in lib/pptx/pptx-builder.js (between «font-lines:begin» and «font-lines:end»): the single
 * line of each font Kelk ships, in ems, as PowerPoint spaces it — the typo line (ascender − descender + line gap) when
 * the font sets USE_TYPO_METRICS, else the Windows line (usWinAscent + usWinDescent). The largest of a family's styles
 * is kept. PptxBuilder takes its line spacing against it, never below 1.0 (3.14.0).
 *   node tools/build/build-font-lines.js        rewrite the table (npm run check:fresh runs it)
 * Sources: every PdfBuilder font file in lib/pdf/fonts/ (the same faces the .pptx embeds).
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..', '..');
const target = path.join(root, 'lib/pptx/pptx-builder.js');

/** The single line (em) of one TrueType font. */
function lineOf(buf) {
    const n = buf.readUInt16BE(4), at = {};
    for (let i = 0; i < n; i++) { const o = 12 + 16 * i; at[buf.toString('latin1', o, o + 4)] = buf.readUInt32BE(o + 8); }
    const upm = buf.readUInt16BE(at.head + 18), os2 = at['OS/2'];
    const useTypo = (buf.readUInt16BE(os2 + 62) & 0x80) !== 0;
    const units = useTypo ? buf.readInt16BE(os2 + 68) - buf.readInt16BE(os2 + 70) + buf.readInt16BE(os2 + 72)
        : buf.readUInt16BE(os2 + 74) + buf.readUInt16BE(os2 + 76);
    return units / upm;
}

const lines = {};
const walk = function (dir) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
        const f = path.join(dir, e.name);
        if (e.isDirectory()) return walk(f);
        if (!/^pdf-font-.*\.js$/.test(e.name)) return;
        const box = {};
        box.global = box; box.window = box; box.self = box; box.globalThis = box;
        vm.createContext(box);
        vm.runInContext(fs.readFileSync(f, 'utf8'), box);
        Object.values(box.PdfFonts || {}).forEach(function (fam) {
            Object.values(fam.styles || {}).forEach(function (st) {
                if (!st || !st.data) return;
                const l = lineOf(Buffer.from(st.data, 'base64'));
                lines[fam.family] = Math.max(lines[fam.family] || 0, l);
            });
        });
    });
};
walk(path.join(root, 'lib/pdf/fonts'));

const body = Object.keys(lines).sort().map(function (k) {
    return '        ' + JSON.stringify(k).replace(/"/g, '\'') + ': ' + (Math.ceil(lines[k] * 1000) / 1000).toFixed(3);
}).join(',\n');
const src = fs.readFileSync(target, 'utf8');
const re = /(\/\/ font-lines:begin[^\n]*\n)[\s\S]*?([ \t]*\/\/ font-lines:end)/;
if (!re.test(src)) { console.error('pptx-builder.js: no font-lines markers'); process.exit(1); }
const out = src.replace(re, function (m, a, b) { return a + body + '\n' + b; });
if (out !== src) fs.writeFileSync(target, out);
console.log('font lines: ' + Object.keys(lines).length + ' families' + (out !== src ? ' (written)' : ' (unchanged)'));
