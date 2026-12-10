# Releasing Kelk — checklist

Go through it top to bottom for every release (x.y.z). A step that does not apply is ticked with a word why.
Sections 1–5 go into the release's pull request; section 6 is the owner's, click by click.

**Version numbers** (the owner's rule, 2026-11-30): three-part semver from 3.8.0 — `major.minor.patch`, the same
`x.y.z` in the tag (`vx.y.z`), the zips' names, `scripts/config.js`, `package.json` and every `lib/` header. A fix
after a release is a **patch** (3.8.1), released like any other version; a published release is never re-uploaded
under the same number. A new feature raises the minor (3.9.0), a breaking change the major. The tags before 3.8.0
(`v1.0` … `v3.7`) are two-part and stay as they are; read them as x.y.0.

## 1. Version

- [ ] `scripts/config.js` → `version: 'x.y.z'` (the one source: the app, the version beside the name, the files' creator).
- [ ] `node tools/check/check-version.js` — it lists every other place that must say the same and fails until they do:
      `package.json` (`x.y.z` too), `lib/*.js` headers, `BuilderBase.version`, `MathCore`, `BidiView`, `lib/README.md`,
      `tools/labs/bidi-lab.html`, the README download links (`kelk_x.y.z.zip`), the newest CHANGELOG heading.
      (`PdfImporter` and `PptxBuilder` keep their own versions.)
- [ ] `node tests/golden/run.js --update`: the builders' snapshots carry the version (generator, creator); check
      `git diff tests/golden` shows nothing but the version and the shared sections' new names (2.3: CI's *builders*
      failed on the old version until then).

## 2. What the exported files say about themselves

- [ ] Export one short document to each format and read its properties: PDF *Creator*, DOCX *creator* and
      *lastModifiedBy*, PPTX *creator* and *lastModifiedBy* (and *Company*), HTML `<meta name="generator">` —
      all `Kelk x.y.z`; title and author from Settings → Document.

## 3. Words

- [ ] `CHANGELOG.md`: `## [x.y.z] — YYYY-MM-DD` with the day the release is published; concise release notes
      (Added / Changed / Fixed), not a work log.
- [ ] `README.md`, all three languages in step: features, figures (lab size, scores), download names, screenshots'
      alt text.
- [ ] `docs/samples/document/about-kelk-and-samples.{en,fa,ar}.md` and `docs/samples/slides/slides-sample.{en,fa,ar}.md` when a feature changed, then
      `node tools/build/build-samples.js`.
- [ ] `lib/README.md`, `lib/docs/SLIDES.md`, `lib/docs/PDFIMPORT.md`, `lib/docs/LATEX.md`: the API and the numbers they quote.
- [ ] `TODO.md`: done items out, new findings in, priorities (High / Medium / Optional) still true.
- [ ] Settings → Slides prompt (`scripts/slidesprompt.js`, at most 6,000 characters) and `lib/docs/SLIDES.md` say the same
      convention (`tests/unit/slidesprompt.test.js` checks the limit and the lists: themes, layouts, charts, logo forms).
- [ ] Settings → App → Markdown cover prompt (`scripts/coverprompt.js`) and `lib/docs/DESIGNED.md` say the same convention
      (its section «The prompt» holds the prompt word for word: `tests/unit/designed.test.js` checks it).

## 4. Pictures

- [ ] `node tools/release/screenshots.js` → `docs/screenshots/*.png`, after the version is set: every picture of the page shows
      it (1280 × 800, light theme; en / fa / ar).
- [ ] `tools/release/og-image.html` → `assets/og-image.png` (1200 × 630) when the features it names changed.

## 5. Generated files and checks

- [ ] `node tools/build/build-icons.js`, `node tools/build/build-samples.js`, `node tests/pdf-lab/scripts/build-corpus-js.js`
      (CI's *freshness* job fails on a stale one).
- [ ] `tools/check/size-budget.json`: the startup size, and why it changed.
- [ ] A pull request to `main` with every CI check green: tooling (lint, version, strings, unit tests), builders
      (goldens, OOXML), lab (the gate: corpus, fuzz, metamorphic, golden, held-out), size, links, accessibility,
      freshness. `node tests/run-slides-suite.js` for the slides.
- [ ] A PDF import change: the lab's gate passed with no file worse — the numbers go into the CHANGELOG.

## 6. Publishing (the owner)

**Publish only after the release PR is merged** (the owner's rule, 2026-11-09). The release PR is the one that
changes the version in `scripts/config.js`; until it is merged, `main` still has the old version and the *release*
workflow fails on the tag. So the assistant asks for publishing in one message of its own, after that merge, in so
many words: «the release PR is merged, now publish» — and never mentions publishing alongside any other PR (not
when one is ready to merge, not in the release PR's own «ready to merge» message). Release notes may be given
earlier, marked as for later.

On GitHub's web pages, click by click:

1. **Merge** the release PR: the PR's page → **Merge pull request** → **Confirm merge**.
2. **Publish** — only now, with the release PR merged: the repository's page → **Releases** (right side) → **Draft a new release** →
   **Choose a tag** → type `vx.y.z` (the new version) → **Create new tag: vx.y.z on publish**; *Target*: `main` →
   *Release title*: `Kelk x.y.z` → paste the notes → leave *Set as a pre-release* unticked (the README links
   `releases/latest`) → **Publish release**.
3. **Wait a minute or two**: the *release* workflow builds `kelk_x.y.z.zip` (the app) and
   `kelk-with-pdf-lab_x.y.z.zip` (the whole tree, `tests/pdf-lab` and `CLAUDE.md` with it) from the tag and attaches them to the release
   (`tools/release/build-release.sh`; it fails if the tag is not `scripts/config.js`'s version). Refresh the release's
   page: they appear under *Assets*. If they don't: **Actions** → *release* → the failed run → read its summary.
4. **Delete the merged branch**: on the merged PR's page → **Delete branch** (or **Code** → **Branches** → the
   bin icon beside it).
5. **Check**: open the site (GitHub Pages), and the downloaded `kelk_x.y.z.zip` from your disk (`index.html`): the
   version beside the name, one import, one export of each kind.
6. The repository's *About* and topics, if the features changed.

To look at the zips **before** publishing: **Actions** → *release* → **Run workflow** (branch `main`) → when it
finishes, its page → *Artifacts* → `release-zips`.

**Release notes format** (as 2.1–2.3): one sentence on what the release is about; five or so bullets, each a
change a user notices («Fixed: …» for fixes); one bullet for the PDF lab with its numbers when the importer
changed; then:

```text
Downloads:

- kelk_x.y.z.zip — the app: unzip and open index.html
- kelk-with-pdf-lab_x.y.z.zip — the whole repository, the PDF import lab (N test PDFs) with it, for development

Full notes: CHANGELOG.md
```
