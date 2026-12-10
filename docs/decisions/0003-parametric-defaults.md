# 0003. Behaviours are settings; the page's defaults are the library's

- Status: accepted
- Date: 2026-11-08

## Context

Many choices (fonts, digits, merged cells, unknown fonts, scanned pages) suit most documents but not all.

## Decision

A behaviour is a setting with a default rather than a fixed rule. The page's defaults are the library's defaults, so the library used on its own behaves as the app does.

## Consequences

New behaviour comes with its setting and default in both places; tests read the library's defaults. The lab runs with the defaults, with no overrides.
