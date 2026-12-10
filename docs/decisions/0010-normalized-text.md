# 0010. Imported text is normalized: ASCII digits, Persian letters, numbers as numbers

- Status: accepted
- Date: 2026-11-18 – 2026-12-08

## Context

Persian and Arabic-Indic digits and Arabic ي/ك cannot be typed on most keyboards, so imported text that keeps them cannot be searched.

## Decision

By default every import and rich paste writes ASCII digits and Persian ی/ک (both settings, changing the Markdown itself, not only its display); typed text and opened .md files are left alone. Digits keep the codepoint the file names. Numbers are treated as numbers first: their sign is not moved to look right in right-to-left text, so Excel still sees a number.

## Consequences

Search works across imported documents; display questions for numbers are handled separately.
