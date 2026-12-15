# Contributing to Kelk

How work is done in this repository, for anyone who changes it. The owner is
[@mohsen-1984](https://github.com/mohsen-1984): work is done on branches and pull requests; the owner merges and
releases. The release checklist is [`docs/RELEASING.md`](docs/RELEASING.md).

## The map

| Path | What it is |
|---|---|
| `index.html`, `scripts/`, `styles/`, `assets/` | The app page (GitHub Pages serves the repository's root) |
| `lib/` | The library, usable on its own: builders, importers, their documents in `lib/docs/` ([`lib/README.md`](lib/README.md)) |
| `vendor/` | Third-party libraries, never loaded from a CDN |
| `docs/` | The release checklist, the plans and decisions below, the app's samples, the README's screenshots |
| `tests/` | Unit tests, golden snapshots, the test pages, the PDF import lab ([`tests/README.md`](tests/README.md)) |
| `tools/` | Build scripts, checks, release tools, development pages ([`tools/README.md`](tools/README.md)) |
| `docs/ROADMAP.md`, `docs/BACKLOG.md` | The releases planned, in order; the open work not placed yet |
| `docs/decisions/` | The decisions taken: architecture and process records, and the product rules by release |

Every folder has a README saying what is in it.

## Principles

- **Client-side, offline, from `file://`.** Nothing is uploaded; every library is in `vendor/`; code needed only
  for one feature loads on its first use (`Kelk.libs.need`), and it still works from `file://`.
- **Right-to-left first.** Persian, Arabic, Hebrew and Urdu text, and its mix with Latin text, is the first case,
  not an afterthought; every direction decision goes through `lib/core/bidi-core.js`.
- **Parametric.** A behaviour is a setting with a default; the page's defaults are the library's defaults.
- **Honest.** What the README, the docs and the release notes claim is measured or checked, and limits are said.
- **House style.** Plain, short sentences; English in code, comments and docs (American spelling); the README in
  three languages kept in step (`en`, `fa`, `ar`).

## Commands

Node as in `package.json` (`engines`); `npm ci` installs the dev dependencies.

| Command | What it checks |
|---|---|
| `npm run lint` | [ESLint](https://eslint.org/) with the rules of `eslint.config.js` |
| `npm test` | Unit tests (`tests/unit/`) |
| `npm run check:version` | The app's and the library's versions agree everywhere |
| `npm run check:i18n` | The interface strings in fa / en / ar against their use |
| `npm run check:size` | The startup size budget (`tools/check/size-budget.json`) |
| `npm run check:fresh` | Generated files are up to date (icons, samples, the importer's data) |
| `npm run test:golden` | Every export against its snapshot (`--update` after an intended change) |
| `node tests/run-slides-suite.js` | The slides suite |
| `node tests/pdf-lab/scripts/run-import.js` | The PDF import lab (see [`tests/pdf-lab/README.md`](tests/pdf-lab/README.md)) |

CI runs them on every pull request (`.github/workflows/`): *tooling*, *builders*, *lab* (when the importer or the
lab changed), *site* (links, accessibility, size, freshness) and *release* (the zips).

## A change

1. **A branch from `main`**, named `<type>/<topic>` with the commit types below (`feat/smartart-lists`,
   `fix/pptx-line-spacing`, `docs/release-process`). Every pull request targets `main`. When one builds on another
   not merged yet, its text says so at the top, with the order to merge them.
2. **One pull request per batch, one commit per item.** Related low-risk items share a pull request, each in a commit
   of its own with its `CHANGELOG.md` line, so any one can be reverted alone. Risky work — the PDF importer, fonts —
   gets pull requests of its own.
3. **Messages and titles** follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):
   `<type>(<scope>): <summary>`, the summary in the imperative or as a plain description, lower case, no period.
   Types: `feat`, `fix`, `perf`, `refactor`, `docs`, `test`, `build`, `ci`, `chore`. Scopes: the area — `pdf-import`,
   `pptx`, `docx`, `pdf`, `xlsx`, `html`, `lib`, `app`, `lab`, `fonts`, `docs`. A release PR is `chore(release): x.y.z`.
   No version numbers or «(2/4)» counters in titles: a release's pull requests share its GitHub milestone. The body
   says what changed and why.
4. **The pull request** fills in the template: what it does, the checks run, the lab report when the importer
   changed, what to check by eye.
5. **CI green**, then the owner merges with «Create a merge commit».

## Rules that keep the work safe

- **Private files stay private.** Files shared to show a problem never go into the repository — not the file, its
  name, its text or a quote from it — nor into commit messages, pull requests or issues. A problem is described in
  general words in `docs/BACKLOG.md` and reproduced by a lab file of our own, made by a script in `tests/pdf-lab/scripts/`
  with our own text. New lab files carry no personal metadata.
- **No regressions in the PDF import.** An importer change passes the lab's gate: no lab file scores worse. A fix
  comes with its own lab file.
- **A change that makes another lab file worse is dropped, not tuned around.** When a rule helps its own lab file but
  lowers any other (a corpus, golden, fuzz or held-out file), the rule goes; it is not narrowed or re-tuned until the
  gate passes. The pull request says what was dropped and which file it hurt; the idea goes to the backlog.
- **Every importer pull request reports the lab**: a table of the files whose score changed, before and after; the
  means of the fuzz, golden and held-out sets, before and after; one line counting the files that got worse (0).
- **A lab expectation that looks wrong is flagged, not changed.** The expected Markdown, a golden file or
  `expect.json` changes only with the owner's approval.
- **The startup size budget** (`tools/check/size-budget.json`): code goes where it belongs, loaded on demand when
  that is its place; it is never moved or squeezed just to fit. A change that needs room asks the owner, with the
  measured size, and the reason goes into the file's `_about`.
- **Generated files** are written by their script, never by hand; CI's *freshness* check says when one is stale.

## Fonts without a licence: the B fonts

B Nazanin, B Mitra and B Titr (© Borna Rayaneh) set no embedding restriction but have no published licence; the
owner chose to publish them with attribution, accepting that a takedown may be needed. So:

- they live in folders of their own named `borna-rayaneh/`, never mixed with the OFL fonts or their licence files;
- `NOTICE.txt` (the publisher, the source, «all rights belong to Borna Rayaneh») travels with every copy: in the
  font zip, next to `pdf-font-b-*.js`, and wherever the TTFs are committed;
- regular and bold are shipped byte-identical to the originals; only the generated oblique italics are modified,
  and their header says so;
- text about them says «(c) Borna Rayaneh, no published license, see borna-rayaneh/NOTICE.txt», and «downloadable
  from Borna Rayaneh's website» («از وب‌سایت شرکت برنا رایانه قابل دریافت‌اند») — never «free», «open», «OFL»,
  «free download» or «دریافت رایگان»;
- embedding into a .docx or .pptx follows the rule for any font: only the fonts the document uses;
- the B-font files and every reference to them stay removable in one commit (nothing else mixed into theirs, the
  references listed in its message).

## Plans and decisions

A release's scope is agreed before its work starts and written in `docs/ROADMAP.md`; an item found on the way goes to
`docs/BACKLOG.md` (with its priority) unless it belongs to the release. A decision that shapes the architecture or the
process gets a record in `docs/decisions/` in the [MADR](https://adr.github.io/madr/) form of an Architecture
Decision Record (ADR): context, decision, consequences (the next number; a later record supersedes it); a decision on
how a feature behaves goes into `docs/decisions/product-rules.md` and into the feature's document in `lib/docs/`.

## Releases

Versions follow [Semantic Versioning 2.0.0](https://semver.org/), the app's and the library's each its own; the
CHANGELOGs follow [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/). What raises which part, the release
notes and the steps: [`docs/RELEASING.md`](docs/RELEASING.md). The owner publishes, and only after the release pull
request is merged.
