# 0014. Repository layout and process documents

- Status: accepted
- Date: 2026-12-10

## Context

The library's root held 25 files, tools were flat, and the working rules, plans and decisions lived in one large TODO file.

## Decision

`lib/` by format with kebab-case file names, its documents in `lib/docs/`; `tools/` by purpose; the samples by view; a README in every folder. The rules for every contributor are in `CONTRIBUTING.md` (an assistant's additions in `CLAUDE.md`); the plan in `docs/ROADMAP.md`, the open work in `docs/BACKLOG.md`, the decisions in `docs/decisions/`. Pull requests use Conventional Commits titles and a milestone per release.

## Consequences

A library user loads files by their new paths (library 4.0.0).
