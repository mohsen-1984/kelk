# 0005. Semantic versioning

- Status: accepted
- Date: 2026-11-30 (three parts), 2026-12-10 (rules)

## Context

Early releases raised the major quickly and fixes were re-uploaded under the same number.

## Decision

Semantic Versioning 2.0.0 from 3.8.0: major for a breaking change of the public API, minor for new backward-compatible functionality, patch for fixes only; refactors and documents raise nothing by themselves. The public API and the rules are in `docs/RELEASING.md`. A published release is never re-uploaded; a fix is a patch. Older tags stay as they are.

## Consequences

The CHANGELOG follows Keep a Changelog and the release notes are its section, so a release says the same thing everywhere.
