# 0013. Designed tables and covers: a CSS subset

- Status: accepted
- Date: 2026-11-30

## Context

Covers and designed tables need more than GFM, but arbitrary HTML and CSS cannot be carried into every output.

## Decision

Markdown may hold HTML tables and page breaks with a subset of inline CSS, accepted by every output (an App setting, on by default). Direction and fonts are Kelk's: the subset excludes `direction` and `font-family`. A cover (up to two pages) is a section of its own, without header and footer, its page numbers restarting; a deck leaves it out with a warning. A prompt tells AI models how to write it.

## Consequences

The same Markdown gives the same designed look in DOCX, DOC, PDF and HTML; the convention is in `lib/docs/DESIGNED.md`.
