# 0002. One direction engine for every output

- Status: accepted
- Date: 2026-09

## Context

Right-to-left text mixed with Latin text came out differently in each output when each builder decided direction itself.

## Decision

Every direction decision — the document, each block, each run, tables, the table of contents, headers and footers, designed HTML — is made once in `lib/core/bidi-core.js` and applied by each builder. The preview relies on the browser's own BiDi (`bidi-view.js`), not on the builders' decisions.

## Consequences

DOCX, DOC, PDF, HTML and PPTX agree on direction; a fix in one place reaches every output. A new builder uses BidiCore, never its own rules.
