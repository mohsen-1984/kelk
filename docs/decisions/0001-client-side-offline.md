# 0001. Client-side, offline, from file://

- Status: accepted
- Date: 2026-09-29

## Context

Kelk converts documents people may not want to upload, and must work where there is no network or no server.

## Decision

Everything runs in the browser: no server, no upload, no account. Every third-party library is vendored in `vendor/` (never a CDN) and every feature works when `index.html` is opened from `file://`. Code needed by one feature only loads on its first use (`Kelk.libs.need`), by script tags, so `file://` keeps working; a startup size budget (`tools/check/size-budget.json`) keeps the first load small.

## Consequences

No feature may need a server or a fetch from another site. Libraries that only ship as ES modules are rebuilt as classic scripts (`tools/vendor/`). Large data (OCR models, glyph data) loads on demand and stays out of the startup budget.
