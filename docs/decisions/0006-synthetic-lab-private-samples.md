# 0006. A synthetic lab; private samples never committed

- Status: accepted
- Date: 2026-10-21

## Context

Real documents show the PDF importer's problems, but the owner's files are private, and a one-person project cannot keep a large real corpus.

## Decision

Files shared to show a problem never enter the repository — not the file, its name, its text or a quote. Each problem is described in general words and reproduced by a lab file of our own, made by a script in `tests/pdf-lab/scripts/` with our own text and no personal metadata. Lab generators are deterministic.

## Consequences

The lab grows with every fix and can be published; a real sample only lives in the session it was shared in, so what a fix needs is captured there.
