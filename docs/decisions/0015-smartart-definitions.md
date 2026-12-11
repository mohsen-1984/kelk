# 0015. SmartArt from Office's own definitions, by content pattern

- Status: accepted
- Date: 2026-12-11
- Supersedes: the part of [0012](0012-smartart-built-in.md) on Kelk's own definitions (`urn:kelk/smartart/…`)

## Context

Since 3.10.0 Kelk writes diagrams as SmartArt with a few Office definitions and look-alikes of its own, and writes each
layout's presentation tree by hand. The reference decks in `tools/smartart/` (the whole gallery, made in PowerPoint)
make more layouts possible; written by hand, each new layout would need its own code, and a look-alike is not what
PowerPoint's gallery offers when a person edits the deck.

## Decision

- **Office's definitions only, unchanged.** A build script copies each chosen definition from the reference decks into
  `lib/pptx/smart-art-parts.js`. Kelk's look-alikes and `lib/pptx/smart-art-layouts.js` go. Where Office's text would grow
  past the title's size, the size is capped in the data (`custT`), never in the definition.
- **At most 30 layouts**, no definition over 50 KB; a layout in several gallery categories counts once. The choice and
  each layout's facts are kept in `tools/smartart/CATALOG.md`.
- **The presentation tree is generated** from each layout's definition, not written per layout; it is checked against
  the trees PowerPoint itself wrote in the reference decks.
- **Content patterns.** Each layout takes one pattern — L1 (items only), L2 (a label and one detail), L2+ (a label with
  sub-items), P (an icon or picture per item), T (a tree), C (a center and items), N (a fixed count) — and its
  orientation is its own. Kelk picks a layout from the slide's form and the content's pattern.
- **Gallery names in the layout directive** (`<!-- layout: Vertical Block List -->`, any case) beside the 13 form names; a
  form name wins over a gallery name of the same name. A name Kelk does not know, or content the layout cannot hold,
  falls back to the form with a slide-check note.

## Consequences

Adding a layout is a catalog entry and a build, not code. Decks grow by the definitions they use (up to 50 KB each).
Every changed layout is opened in PowerPoint, left to right and right to left, before a release (`lib/docs/SLIDES.md` §9);
layouts new in PowerPoint 2024 and later (`2024/`, `2026/` ids) carry their definition in the deck, and older versions are
checked where possible.
