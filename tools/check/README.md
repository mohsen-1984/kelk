# tools/check/ — Checks

The checks CI runs on every pull request (`.github/workflows/`), and their data.

| File | What it does |
|---|---|
| **check-version.js** | Checks that every place stating a version agrees with its single source (`npm run check:version`, CI's *tooling*). |
| **check-i18n.js** | Checks the interface strings of `scripts/i18n.js` (fa / en / ar) against their use (`npm run check:i18n`). |
| **check-size.js** | The startup size budget of `index.html`: the JavaScript and CSS loaded before the page is usable, against `size-budget.json` (`npm run check:size`, CI's *site*). |
| **size-budget.json** | The startup budget in bytes, and why it changed (`_about`). |
| **check-a11y.js** | axe-core on `index.html` in Chromium, in fa / en / ar, light and dark (`npm run check:a11y`); allowed findings in `a11y-allow.json`. |
| **a11y-allow.json** | The accessibility findings allowed, each with its reason. |
| **report-sample.js** | A sample PDF import report with every mode, note and flag: for `check-a11y.js` and `tests/unit/report.test.js`. |
| **check-storage.js** | The app's pictures and OCR pages in IndexedDB, checked in Chromium from `file://`. |
