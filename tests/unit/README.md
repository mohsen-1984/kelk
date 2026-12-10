# tests/unit/ — unit tests

Node's test runner: `npm test` (CI's *tooling* check). Some tests need the dev dependencies (`npm ci`: jsdom, JSZip).
One file per module or rule; a test names the file it checks. Run one with `node --test tests/unit/<name>.test.js`.
