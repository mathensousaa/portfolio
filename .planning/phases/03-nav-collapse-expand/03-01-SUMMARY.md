---
phase: 03-nav-collapse-expand
plan: "01"
subsystem: ui
tags: [css, transition, interpolate-size, nav, probes, rendered-read]

# Dependency graph
requires:
  - phase: 02-section-chrome-copy
    provides: the green 39-probe suite and the byte baseline 61378 / 62 this phase had to leave unmoved
provides:
  - the pill's width interpolating in both directions, 22/23 distinct widths across the two crossings
  - the expanded end declared `max-content` with `interpolate-size: allow-keywords` scoped to the pill
  - a 40th probe (`phase-nav-morph`) pinning the interpolation preconditions, the override order and `fitPill`'s contract
  - `scripts/probe/render-reads-nav.cjs` and `03-RENDERED-READS.json` — the per-frame crossings
  - the `dockMorph` spec row recording the mechanism (and its bezier corrected to the shipped one)
affects: [04-pointer-light, 05-folder-cards]

actuals:
  tokens: 9200
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Keyword-vs-keyword is a measurement question: sample `getComputedStyle(el).width` per frame and read `el.getAnimations()` for the transition's own `currentTime`/`progress`, so a value can be attributed to an animation instead of a guess"
    - "A CSS interpolable end is a *stable* keyword: `max-content` yes, `auto` no — `auto` resolves from the element's own animating used width, so the target moves with the animation"
    - "A static probe pins the *preconditions* of a painted behaviour and says so; the rendered read is the clause that proves the values"

key-files:
  created:
    - scripts/probe/phase-nav-morph.ts
    - scripts/probe/render-reads-nav.cjs
    - .planning/phases/03-nav-collapse-expand/03-RENDERED-EVIDENCE.md
    - .planning/phases/03-nav-collapse-expand/03-VERIFICATION.md
    - .planning/phases/03-nav-collapse-expand/03-RENDERED-READS.json
  modified:
    - src/globals.css
    - docs/mockup-spec.json
    - scripts/probe/run.cjs

key-decisions:
  - "D-01/D-02: the expanded end is `width: max-content` plus `interpolate-size: allow-keywords` on `[data-dock-nav]` — a declared start width, scoped to the pill"
  - "D-03: the up crossing's cause is `auto`'s self-reference, not the inline write — measured: with `auto` + keyword interpolation the up crossing reached its final width in ~48ms (3 widths); with `max-content` it took the full 380ms (23 widths)"
  - "D-04: `dock.tsx` is unchanged — `fitPill`'s top-state clearance is what hands the width to the stylesheet keyword"
  - "D-08/D-13: reduced motion and unsupported engines both fall back to the instant state change with every resting width intact; no JS branch was added"
  - "D-12 (deviation): the spec's `dockMorph` bezier was the capsule's, corrected to the shipped `--dock-morph-ease` in the same commit"

patterns-established:
  - "A rendered read whose samples carry the transition's own `currentTime` cannot be confused with a page that is merely settling"
  - "`exactBlocks` (whole-selector matching) is needed whenever a stylesheet's selector *list* begins with the selector a clause is about — the reduce belt starts with `[data-dock-nav],`"

key-files-note: "The JSX, the hooks, the constants modules and the motion layer were not opened for edit."

---

# Plan 03-01 — Summary

## What shipped

One CSS rule change, one spec row, one probe, one rendered read. `[data-dock-nav]` now declares
`width: max-content` and `interpolate-size: allow-keywords` beside the transition it already had, so
the pill's width interpolates from `536.17px` to `349px` and back over the shipped 380ms gesture,
instead of stepping in one frame each way.

## Tasks

| Task | Commit | What landed |
|------|--------|-------------|
| 03-01-01 | `19cf68f` `feat(03)` | the two declarations with the mechanism's comment; the `dockMorph` spec row (mechanism, two steps, the corrected bezier) |
| 03-01-02 | `ea74ee1` `test(03)` | `phase-nav-morph.ts` (40th probe), its `run.cjs` entry, `render-reads-nav.cjs` |
| 03-01-03 | `docs(03)` | `03-RENDERED-READS.json`, `03-RENDERED-EVIDENCE.md`, `03-VERIFICATION.md`, this summary, the roadmap and state rows |

## Evidence

- Down: 22 distinct widths; up: 23. Both over 380ms with the declared ease; every sample carries the
  transition's own `currentTime`/`progress`.
- Resting widths: `536.17px` / `349px`, the header's outer columns unmoved, capsule delta `0`.
- Magnify: the same crossing under the pointer steps (1 distinct width, no animation).
- Reduce: one distinct width per crossing, no animation.
- 390: the tab bar is `366px` in both states.
- Gate: `✓ all 40 probes passed`, byte line `61378 / 61440 / 62`.

## Deviations

- The spec row's bezier was the capsule's; corrected to the shipped morph ease (see D-12 in the
  verification ledger). No probe reads that string.
- The expanded marker is unplaced on a fresh load — verified pre-existing and left alone; recorded as
  deferred.
