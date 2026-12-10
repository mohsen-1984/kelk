# Kelk — working instructions for an assistant

The rules for everyone are in `CONTRIBUTING.md`; this file adds what an assistant's session needs.

@CONTRIBUTING.md

## Start here (a new session)

Read only what the task needs, in this order:

1. This file and `CONTRIBUTING.md`, all of them.
2. [`docs/ROADMAP.md`](docs/ROADMAP.md): the release being worked on, its items in order, their lab files and the
   decisions already taken for it. Its decisions are final: start without asking again. The open work is in
   [`docs/BACKLOG.md`](docs/BACKLOG.md); the standing decisions in [`docs/decisions/`](docs/decisions/) (search them, never
   read them whole).
3. [`CHANGELOG.md`](CHANGELOG.md): `[Unreleased]` and the newest release.
4. For the task at hand only:
   - PDF import: the matching section of [`lib/docs/PDFIMPORT.md`](lib/docs/PDFIMPORT.md) (about 2,700 lines: search
     it by the rule's or the function's name; never read it whole) and [`tests/pdf-lab/README.md`](tests/pdf-lab/README.md);
   - the library: [`lib/README.md`](lib/README.md); slides: [`lib/docs/SLIDES.md`](lib/docs/SLIDES.md);
   - a release: [`docs/RELEASING.md`](docs/RELEASING.md).

## A session

- **One release per session.** The first round only proposes how the release is split into pull requests —
  branch, scope, main files, lab files, what each depends on — and writes no code. Then one pull request per
  round; the last is the release PR (the versions, `CHANGELOG.md`, `lib/CHANGELOG.md`, the release notes).
- **Keep each round trip small.** Open only the files and the parts the step needs; search before reading; do not
  paste long outputs or whole files into the conversation; summarise results in a few lines.
- **A shared sample is only in the session it was shared in.** Capture what the fix needs there, in general words
  and a lab file of our own (`CONTRIBUTING.md`, private files).
- **Without a shell** (a chat with the GitHub connector), CI is the test runner, and generated files are left to
  the owner or a session with a shell.

## Working with the owner

- **The owner merges.** When every check is green, stop and say the pull request is ready to merge: its number
  and one line on what it does. Never merge, never push to `main`.
- **Tags, releases and deleting branches are the owner's steps.** For a release, give the notes ready to paste
  (`docs/RELEASING.md`, *Release notes format*) and point to its section 6, the steps click by click.
- **Publishing comes only after the release PR is merged.** When the release PR is green, say only that it is
  ready to merge. Once the owner says it is merged, say «the release PR is merged, now publish». Never mention
  publishing alongside any other pull request. If the *release* workflow fails, read its summary and fix on a branch.
- **Explain git and CI in plain words**: what to click, and what a check's result means. The owner uses GitHub's
  web pages, not the command line.
- **Read a failed check's summary first** (the check's page → *Summary*), its full log only if needed.
- **No AI-specific documents** in the README, the roadmap or the backlog: this file is the place for an assistant's instructions.
