# Releasing Kelk — checklist

Go through it top to bottom for every release (x.y.z). A step that does not apply is ticked with a word why.
Sections 1–5 go into the release's pull request; section 6 is the owner's, click by click.

## Versions

Kelk follows [Semantic Versioning 2.0.0](https://semver.org): `major.minor.patch`. It has **two versions**, each with
one source:

| Version | Source | Where else it appears |
|---|---|---|
| **The app** (Kelk) | `scripts/config.js` → `version` | `package.json`, the tag `vx.y.z`, the zips' names, the README's download links, CHANGELOG's headings, the creator written into exported files |
| **The library** (`lib/`) | `lib/package.json` → `version` | `BuilderBase.version`, each global's `VERSION`/`version`, `lib/README.md`, the BiDi lab |

`node tools/check/check-version.js` lists every place and fails until they agree. The library is used on its own
too, so its version follows its own changes: a release may raise one, the other or both.

**The public API** — what a major version protects:

- the app: the Markdown convention (how a document, a deck, a designed table or a cover is written), the files it
  writes for a given text and its settings, and the settings and documents stored in the browser;
- the library: its globals, their documented methods and options (`lib/README.md`, `lib/docs/`), the files and
  the load order `lib/README.md` lists.

**Which part to raise:**

- **major** — a change that breaks existing use of the public API: an existing document reads differently, stored
  settings are lost, a documented method or option is removed, renamed or moved, or a page that loads the library's
  files as `lib/README.md` listed them stops working (a required file removed, renamed or moved, or a new one
  required). An optional file whose absence the library works without may be dropped in a minor release, under
  *Removed* (4.1.0: `smart-art-layouts.js`);
- **minor** — new functionality, backward compatible: a format, a setting, a layout, an import case;
- **patch** — backward-compatible fixes only.

Refactors, documents, tests and tooling raise nothing by themselves; they ship with the next release. A published
release is never re-uploaded under the same number: a fix after it is a patch. The tags before 3.8.0 (`v1.0` …
`v3.7`) are two-part and stay as they are; read them as x.y.0. The library's own version starts at 4.0.0 (Kelk
3.13.0); before it, its files carried the app's version.

## 1. Version

- [ ] The app: `scripts/config.js` → `version: 'x.y.z'`; `package.json` the same.
- [ ] The library, when `lib/` changed since the last release (`git diff vLAST -- lib`): `lib/package.json` →
      `version`, the part by the rules above; `lib/CHANGELOG.md` gets its section.
- [ ] `node tools/check/check-version.js` — it lists every other place that must say the same and fails until they do.
- [ ] `node tests/golden/run.js --update`: the builders' snapshots carry the creator; check `git diff tests/golden`
      shows nothing but the version.

## 2. What the exported files say about themselves

- [ ] Export one short document to each format and read its properties: PDF *Creator*, DOCX *creator* and
      *lastModifiedBy*, PPTX *creator* and *lastModifiedBy* (and *Company*) — all `Kelk x.y.z`, the app's version;
      HTML `<meta name="generator">` — `Kelk HtmlBuilder` and the library's version; title and author from
      Settings → Document.

## 3. Words

- [ ] `CHANGELOG.md`: `## [x.y.z] — YYYY-MM-DD` with the day the release is published, then one sentence on what the
      release is about and, when something was measured for it, a paragraph `Checked: …` (the PDF lab's numbers,
      PowerPoint's Accessibility Checker on the samples), then its sections: concise release notes, not a work log.
- [ ] `README.md`, all three languages in step: features, figures (lab size, scores), download names, screenshots'
      alt text.
- [ ] `docs/samples/document/about-kelk-and-samples.{en,fa,ar}.md` and `docs/samples/slides/slides-sample.{en,fa,ar}.md` when a feature changed, then
      `node tools/build/build-samples.js`.
- [ ] `lib/README.md`, `lib/docs/SLIDES.md`, `lib/docs/PDFIMPORT.md`, `lib/docs/LATEX.md`: the API and the numbers they quote.
- [ ] `docs/ROADMAP.md`, in the release PR itself, so `main` is right the day it is published: the release's section
      out (it is in the CHANGELOG now); what it left open goes to `docs/BACKLOG.md` under «Left from x.y.z», with its
      priority; the next section is marked «(next)», and its number is written when its session starts. A patch release
      has no section of its own: what it leaves goes to the backlog the same way.
      `docs/BACKLOG.md`: done items out, new findings in, priorities (High / Medium / Optional) still true;
      `docs/decisions/`: a record for each architecture or process decision the release took.
- [ ] Settings → Slides prompt (`scripts/slidesprompt.js`, at most 10,000 characters with its skill front matter) and
      `lib/docs/SLIDES.md` say the same convention (`tests/unit/slidesprompt.test.js` checks the limit and the lists:
      themes, layouts, charts, logo forms, the catalog's SmartArt layouts).
- [ ] Settings → Document → Markdown cover prompt (`scripts/coverprompt.js`) and `lib/docs/DESIGNED.md` say the same convention
      (its section «The prompt» holds the prompt word for word: `tests/unit/designed.test.js` checks it).

## 4. Pictures

- [ ] `node tools/release/screenshots.js` → `docs/screenshots/*.png`, after the version is set: every picture of the page shows
      it (1280 × 800, light theme; en / fa / ar).
- [ ] `tools/release/og-image.html` → `assets/og-image.png` (1200 × 630) when the features it names changed.

## 5. Generated files and checks

- [ ] `node tools/build/build-icons.js`, `node tools/build/build-samples.js`, `node tests/pdf-lab/scripts/build-corpus-js.js`
      (CI's *freshness* job fails on a stale one).
- [ ] `tools/check/size-budget.json`: the startup size, and why it changed.
- [ ] A pull request to `main`, titled `chore(release): x.y.z` ([Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/),
      as `CONTRIBUTING.md` says), with every CI check green: tooling (lint, version, strings, unit tests), builders
      (goldens, OOXML), lab (the gate: corpus, fuzz, metamorphic, golden, held-out), size, links, accessibility,
      freshness. `node tests/run-slides-suite.js` for the slides.
- [ ] A PDF import change: the lab's gate passed with no file worse — the numbers go into the CHANGELOG.
- [ ] A PowerPoint change: the owner runs PowerPoint's Accessibility Checker (Review → Check Accessibility, «Show only
      issues on current slide» off) on `slides-sample-en.pptx` and `slides-sample-fa.pptx` from the release PR's
      artifact `slides-files`, with SmartArt on and off (`…-shapes.pptx`); what passes and what is left goes into the
      CHANGELOG's `Checked:` paragraph, what is left into the backlog.
- [ ] `node tools/release/notes.js x.y.z --out notes.md`: the release notes, given in the release PR's text marked as
      for after the merge.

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

**Release notes format.** The notes are made, not typed: `node tools/release/notes.js x.y.z [--out FILE]` writes them
from the release's section of `CHANGELOG.md` (3.14.1; `tests/unit/release-notes.test.js` checks it). GitHub turns
every newline of a release's text into a line break, so each paragraph and each list entry is one line there: the
script joins the CHANGELOG's lines, which stay wrapped at 120 characters. In order: the section's opening sentence and
its `Checked:` paragraph, a line naming the library's version when it changed (`lib/CHANGELOG.md`'s heading
«(Kelk x.y.z)»), the sections as they are (`### Added`, `### Changed`, `### Fixed` …), and the downloads, N counted in
`tests/pdf-lab/pdf/`:

```text
Downloads:

- kelk_x.y.z.zip — the app: unzip and open index.html
- kelk-with-pdf-lab_x.y.z.zip — the whole repository, the PDF import lab (N test PDFs) with it, for development

Full notes: CHANGELOG.md
```

**CHANGELOG format** ([Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)): `## [x.y.z] — YYYY-MM-DD`,
then only these sections, in this order, each only when it has entries: `### Added`, `### Changed`,
`### Deprecated`, `### Removed`, `### Fixed`, `### Security`. Each entry is a change a user or a library user
notices, in one or two sentences; the PDF lab's numbers go in one entry when the importer changed. Limits that
remain are not a section: they go into the backlog, and the release notes may name the main one in a sentence.
Work goes under `## [Unreleased]` as it is merged; the release PR gives it the version and the date.
