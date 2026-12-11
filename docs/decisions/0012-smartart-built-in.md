# 0012. PowerPoint diagrams as SmartArt

- Status: accepted; its part on Kelk's own definitions superseded by [0015](0015-smartart-definitions.md)
- Date: 2026-12-08

## Context

Diagrams drawn as grouped shapes are hard to edit by hand: adding an item means rearranging everything.

## Decision

Diagrams are written as PowerPoint's own SmartArt, on by default, with no drawing part: PowerPoint lays the graphic out itself. Office's definitions are used where available (credited in `THIRD-PARTY-NOTICES.md`), and Kelk's own definitions (`urn:kelk/smartart/…`) elsewhere. The preview keeps Kelk's shapes. Every change to a deck's package is opened in PowerPoint before a release.

## Consequences

Decks are editable by hand; programs that ignore SmartArt (some viewers) draw them roughly.
