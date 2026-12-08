// Import and score a table set (make-tables.js): the means per family and per style value; on dev, the weakest files.
//   node scripts/run-tables.js [dev|heldout] [--against <another run's LAB_OUT>] [--show]
// fit    what the file is about: its table cells (score.js `tables`), the list items of a one-column striped table, or —
//        for a page with no table — 1 when none was found, else 0
// nums   the share of the page's numbers found whole, anywhere: a table read badly may lose its shape, never its numbers
// --against: the gate. Both runs read the same PDFs; it fails on a crash, when the split's fit, nums or total drops more than
//        1 point, or a family's fit drops more than 3 (15 files a family: half a file's worth) — on dev the files that
//        got worse are named, for agreement 12.
// heldout: means only — no Markdown and no row is written or printed. --show opens it (logged, HELDOUT.md).
const fs = require('fs'), path = require('path');
const { chromium } = require('./env.js').req('playwright');
const { score, structure, words } = require('./score.js');
const { writeOut } = require('./keys-writeout.js');
const { OUT, FUZZ, lab } = require('./env.js');
const DIMS = ['family', 'lang', 'rules', 'fill', 'rows', 'wrap', 'empty', 'total', 'layout', 'context', 'pad', 'align', 'digits', 'tagged', 'kind'];
const COLS = ['fit', 'nums', 'recall', 'order', 'total'], TOL = 0.01, TOL_FAMILY = 0.03;
const mean = (rows, k) => { const v = rows.map((r) => r[k]).filter((x) => typeof x === 'number'); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : undefined; };
const pct = (x) => x === undefined ? '    -' : (100 * x).toFixed(1).padStart(5);

function numbers(src, got) {
  // (a list's own numbers are Markdown's)
  const pick = (t) => words(t.replace(/^\s*\d+[.)] /gm, '')).filter((w) => /\d/.test(w)), bag = new Map(), want = pick(src);
  pick(got).forEach((w) => bag.set(w, (bag.get(w) || 0) + 1));
  let hit = 0; want.forEach((w) => { const n = bag.get(w) || 0; if (n) { hit++; bag.set(w, n - 1); } });
  return want.length ? hit / want.length : undefined;
}

(async () => {
  const args = process.argv.slice(2), ai = args.indexOf('--against'), against = ai >= 0 ? args.splice(ai, 2)[1] : null;
  const split = args.find((a) => !a.startsWith('--')) || 'dev', show = split === 'dev' || args.includes('--show');
  const dir = path.join(FUZZ, 'tables-' + split), outDir = path.join(OUT, 'tables-' + split);
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  if (show && split !== 'dev') require('./heldout.js').logOpened({ split: 'tables:' + split + ' (run-tables.js --show)', generator: manifest.env.generator, base: manifest.base });
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage(), rows = [];
  await page.goto(lab);
  for (const s of manifest.samples) {
    const r = await page.evaluate(async (b64) => {
      const bin = atob(b64), u = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      try { return { md: (await PdfImporter.create({ images: 'drop' }).fromArrayBuffer(u.buffer)).markdown }; } catch (e) { return { error: String(e && e.stack || e) }; }
    }, fs.readFileSync(path.join(dir, s.name + '.pdf')).toString('base64'));
    const row = { name: s.name, style: s };
    if (r.error) Object.assign(row, { error: r.error.split('\n')[0], fit: 0, nums: 0, total: 0 });
    else {
      const src = writeOut(fs.readFileSync(path.join(dir, s.name + '.md'), 'utf8')), want = structure(src), x = score(src, r.md);
      COLS.slice(2).forEach((k) => { row[k] = x[k]; });
      row.nums = numbers(src, r.md);
      row.fit = want.tables.length ? x.tables : structure(r.md).tables.length ? 0 : s.rules === 'onecol' ? x.lists : 1;
      if (show) fs.writeFileSync(path.join(outDir, s.name + '.md'), r.md);
    }
    rows.push(row);
  }
  await browser.close();

  const means = (rs) => { const m = { n: rs.length }; COLS.forEach((k) => { m[k] = mean(rs, k); }); return m; };
  const summary = { split, env: manifest.env, errors: rows.filter((r) => r.error).length, mean: means(rows), family: {} };
  [...new Set(rows.map((r) => r.style.family))].forEach((f) => { summary.family[f] = means(rows.filter((r) => r.style.family === f)); });
  fs.writeFileSync(path.join(outDir, '_scores.json'), JSON.stringify(show ? { summary, rows } : { summary }, null, 1));
  const line = (t, m) => console.log(t.padEnd(26), COLS.map((k) => pct(m[k])).join(' '));
  console.log(('tables/' + split + ' (' + rows.length + ')').padEnd(26), COLS.map((k) => k.slice(0, 5).padStart(5)).join(' '));
  line('mean', summary.mean);
  DIMS.forEach((d) => {
    const vals = [...new Set(rows.map((r) => r.style[d]).filter((v) => v !== undefined))].filter((v) => d !== 'rows' || !/\+/.test(v));
    if (vals.length > 1) vals.map((v) => [v, means(rows.filter((r) => r.style[d] === v))]).sort((a, b) => a[1].fit - b[1].fit).forEach(([v, m], i) => line((i ? '' : d).padEnd(9) + v + ' (' + m.n + ')', m));
  });
  if (show) { console.log('\nweakest files'); rows.slice().sort((a, b) => a.fit - b.fit).slice(0, 25).forEach((r) => line(r.name, r)); }

  const fails = summary.errors ? [summary.errors + ' PDF(s) crash'] : [];
  if (against) {
    const f = path.join(against, 'tables-' + split, '_scores.json');
    const b = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
    if (!b || JSON.stringify(b.summary.env) !== JSON.stringify(summary.env)) console.log('\nnot compared: ' + (b ? 'the other run read other PDFs' : 'no results in ' + f));
    else {
      console.log('\nbefore → after'); line('before', b.summary.mean); line('after', summary.mean);
      ['fit', 'nums', 'total'].forEach((k) => { if (summary.mean[k] - b.summary.mean[k] < -TOL) fails.push(k + ' ' + pct(b.summary.mean[k]) + ' → ' + pct(summary.mean[k])); });
      Object.keys(summary.family).forEach((k) => {
        const x = b.summary.family[k], y = summary.family[k]; if (!x) return;
        console.log('  ' + k.padEnd(12), pct(x.fit), '→', pct(y.fit));
        if (y.fit - x.fit < -TOL_FAMILY) fails.push(k + ': fit ' + pct(x.fit) + ' → ' + pct(y.fit));
      });
      if (show && b.rows) {
        const old = new Map(b.rows.map((r) => [r.name, r])), worse = rows.filter((r) => old.has(r.name) && r.fit < old.get(r.name).fit - 0.005);
        console.log('files with a lower fit: ' + worse.length); worse.forEach((r) => console.log('  ' + r.name, pct(old.get(r.name).fit), '→', pct(r.fit)));
      }
    }
  }
  if (fails.length) { console.log('\nFAILED\n  ' + fails.join('\n  ')); process.exit(1); }
})().catch((e) => { console.error(e); process.exit(1); });
