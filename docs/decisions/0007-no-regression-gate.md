# 0007. No regressions in the PDF import

- Status: accepted
- Date: 2026-11-17

## Context

Rules that help one kind of PDF often hurt another, and tuning until a gate passes hides the damage.

## Decision

CI's lab gate compares each importer change with `main`: no lab file may score worse. A rule that lowers any other file is dropped, not narrowed or re-tuned; every importer pull request reports the files that changed and the means of the fuzz, golden and held-out sets; an expectation that looks wrong is flagged and changed only by the owner. A visible reversal of text is worse than a joined paragraph, whatever the score.

## Consequences

Progress is slower but never backwards; dropped ideas go to the backlog with the file they hurt.
