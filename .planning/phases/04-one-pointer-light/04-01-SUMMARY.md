# Plan 04-01 — Summary: one field across the hero and Sobre

**Status:** Complete (4/4 tasks, verified — `04-VERIFICATION.md`)
**Commits:** `5fe56ba` (the read) · `8c056f4` (the field) · `b98d3a2` (the probe) · the docs commit

## What shipped

The pointer light is one field across the two dark shells. The wash was already one
`[data-slot="cursor-glow"]` node inside one `<CustomCursor>` mount, driven by one delegated
`pointermove`; the only thing that stopped it at the seam was its **gate**, which asked whether the
pointer was inside the hero `<section>`. It now asks whether the pointer is inside the one
`data-light-pair` container `page.tsx` declares around the two leading shells.

- `src/app/[locale]/page.tsx` — one `<div data-light-pair>` around `<Section index={1}>` and
  `<Section index={2}>`, with the measurement that made it a container rather than a marker on the
  shells.
- `src/components/cursor/cursor-constants.ts` — `HERO_GLOW_QUERY` → `LIGHT_FIELD_QUERY`.
- `src/components/cursor/custom-cursor.tsx` — `inFieldRef.current = target.closest(LIGHT_FIELD_QUERY)`,
  flag renamed end to end, published from the tick.
- `src/components/cursor/cursor-glow.tsx` — the prop is `visible`; still one node, still `opacity 0/1`.
- `docs/mockup-spec.json` — `animations[hero.glowCursor].params.scope` records the extent.

Added: `scripts/probe/phase-04-light.ts` (41st probe, label `light`), one `run.cjs` entry,
`scripts/probe/render-reads-light.cjs` and its committed `04-RENDERED-READS.json`.

## The measurement

| Read | Before | After |
|------|--------|-------|
| Vertical pointer path, 36 steps across the boundary | 28 unlit, `minOpacity 0`, first dip over `body` | **0 unlit**, `minOpacity 1`, `outsideField 0` |
| Diagonal path, 13 steps | 10 unlit | **0 unlit** |
| Centre vs pointer, per step | 0 / 0 deviation | 0 / 0 deviation (unchanged — position was never broken) |
| `pointermove` added by the light | field 1, mask 1 | field 1, mask 1 (unchanged) |
| Reduced motion | — | field 0, no cursor, no glow, cream base layer |
| Touch | — | field 0, no cursor, no glow, the title still drifts |

## Deviations

The context's first draft of D-02 put a marker on the two shells. The geometry read changed it before
any code was written: the shells are never visually adjacent during the handoff (a `461px` band of
body background at `scrollY 600`), and a marker would have left that band outside the field. The
container's layout box stays contiguous, so the pointer's target stays inside the field. `section.tsx`
was therefore not edited at all.

Role note: this run had no subagent spawning, so research/plan/check were performed inline against the
same artefacts the roles read. No gate was skipped.
