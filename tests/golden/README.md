# tests/golden/ — snapshots of every export

`node tests/golden/run.js` builds each case in Chromium (Playwright) and compares every output (DOCX, DOC, PDF, HTML)
with `expected/`; `--update` rewrites them after a change meant to change the output. CI's *builders* check runs it.

- **files.js** — the cases; **build.js** — builds one case; **normalize.js** — takes out what changes on every run
  (dates, ids); **run.js** — the runner.
- **expected/** — the snapshots, one folder per case.
