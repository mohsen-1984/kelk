# 0008. An honest import: say what could not be read

- Status: accepted
- Date: 2026-11-16

## Context

A PDF import that looks complete but is garbled, or that silently drops or hides text, is worse than one that says what went wrong.

## Decision

The import report says what was recovered only approximately, what is garbled, and what was lost for no known reason; text hidden from view comes back at the document's end in a marked block (a warning alert in the document's language), never mixed into the body; text wins over pictures, and a figure with text woven in comes out as one picture. Claims about quality are measured on the lab and stated with their numbers.

## Consequences

Users see the limits; the hidden-text block guards against prompt injection through invisible text.
