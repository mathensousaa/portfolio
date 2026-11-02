# Phase 4 — Verification: One Pointer Light

**Verified:** 2026-11-02
**Build:** production, from `rm -rf .next` (the gate's own build then served for the rendered read)
**Status:** passed — 1/1 plan, 4/4 success criteria on measurement

## Success criteria

| # | Criterion (ROADMAP § Phase 4) | Evidence | Result |
|---|------------------------------|----------|--------|
| 1 | A pointer path crossing from the hero into Sobre yields one continuous light: no visible jump, dip or restart at the boundary. | `04-RENDERED-EVIDENCE.md` rows 5-9: the vertical path is lit at **36 of 36** steps (`dips 0`, `minOpacity 1`, `outsideField 0`), the diagonal at **13 of 13**; the centre tracks the pointer with `0 / 0` per-step deviation across 36 distinct centres. The shipped tree measured **28 of 36** unlit on the same path. | **Pass** |
| 2 | One listener, one mount — the effect is not duplicated per section. | Rows 10-13: the field adds exactly **one** `pointermove` (the cursor's delegated `document` stream) and the mask keeps exactly **one** (the hero `<section>`); one tracked wash node, one `<CustomCursor>` mount. `phase-04-light` clause 3 pins the closed five-file owner set and zero listeners in the pair's own sections. | **Pass** |
| 3 | Reduced motion still paints the resting treatment, and no pointer listener is attached there. | Rows 14-15: no cursor root, no glow node, the field adds `0` listeners, the base layer is cream and the masked layers are `display: none`. The mask's transient add/remove pair (net `0`) is the pre-existing hydration-order artifact recorded in `01-VERIFICATION.md`. | **Pass** |
| 4 | The canonical gate is green. | § Gate below: `✓ all 41 probes passed`, byte line `61378 / 61440 / 62`. | **Pass** |

## Requirements

| Id | Delivered by | Proof |
|----|--------------|-------|
| `V12-LIGHT-01` | `8c056f4` — one `data-light-pair` container in `page.tsx`; `LIGHT_FIELD_QUERY`; the wash's flag resolved through `closest(...)` | rendered rows 5-9 (the observable) and `phase-04-light` clauses 1-2 (the mechanism) |
| `V12-LIGHT-02` | unchanged mount, ticker, tokens and element count; the same flag | rendered rows 10-17, `phase-04-light` clauses 3 and 5, `phase-08-cursor`'s source-shape clauses (still green) |

## Gate

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
```

```
✓ all 41 probes passed
phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)
phase-04-light pair ["dark","dark"] fieldQuery "[data-light-pair]" glowNodes 1 mounts 1 pointermoveOwners ["custom-cursor.tsx","hero-flashlight.tsx","magnetic-button.tsx","gravity-box.tsx","use-proximity-magnify.ts"] fieldListenersInSections 0 maskScope "mousemove on hero" scope "one field across the two dark shells: the " frameSources 0
```

The first build after `rm -rf .next` exited **0** — the known no-diagnostics flake did not fire. The
byte line is unchanged at `61378 / 61440 / 62`; `src/lib/motion/tokens.ts` was not opened.

## RED proof

Each break was made in turn, the probe run, and the file restored with `git checkout --`.

| Break | Probe output |
|-------|--------------|
| The pair marker made an empty sibling (`<div data-light-pair />` beside an anonymous `<div>`) | `LIGHT-FAIL src/app/[locale]/page.tsx does not open exactly one <div data-light-pair> — the pair must be a real container around the two shells, not a marker beside them` |
| The gate returned to the hero ancestry (`closest('section')`) | `LIGHT-FAIL src/components/cursor/custom-cursor.tsx does not resolve the field through closest(LIGHT_FIELD_QUERY) — the gate must be the declared pair` |
| A second `data-slot="cursor-glow"` node | `LIGHT-FAIL the tracked wash must be exactly one node in src/components/cursor/cursor-glow.tsx — measured src/components/cursor/cursor-glow.tsx:2` |
| A `pointermove` listener added to `about.tsx` | `LIGHT-FAIL src/components/sections/about.tsx registers a pointermove listener — neither of the pair's sections, nor the tracked wash, may attach one` |
| `params.scope` deleted from the spec's glow row | `LIGHT-FAIL docs/mockup-spec.json's hero.glowCursor row carries no scope naming both the hero and Sobre — the extent is recorded with the code` |

The behavioural clause's RED is the pre-change rendered baseline: the same pointer path, the same
scroll offset, `28 of 36` steps with `opacity 0` and the first dip over `body`
(`04-RENDERED-EVIDENCE.md` row 5). The first break attempt also exposed a hole in the probe — a
self-closing marker plus an anonymous wrapper passed the index checks — which is why the clause now
asserts the opening container literal, not only a count.

## Probe clauses changed

| File | Change |
|------|--------|
| `scripts/probe/phase-04-light.ts` | **New** (41st probe, label `light`, unique). Seven clause groups: the spec's leading dark run and the one real container around sections 1-2; `LIGHT_FIELD_QUERY` declared once with the literal `page.tsx` writes and resolved through `closest(...)`, with `HERO_GLOW_QUERY` gone tree-wide; one glow node, one mount, the closed five-file `pointermove` owner set and zero in the pair's sections; the mask's unchanged one-pair scope and its freedom from the field's names; the disabled early return ahead of the stream; the spec's `scope` plus the unchanged four numbers and the mask's own `mousemove on hero`; append discipline and zero `requestAnimationFrame(`. |
| `scripts/probe/run.cjs` | One appended `PROBES` entry (`light`), 40 → 41. Nothing removed or reordered. |
| `phase-04-hero.ts` | **Untouched** — its twelve clauses (the mask's pointer pair, the box origin, the mask keys ban, the ticker pair, the glow's needs) are still the claim they were, and still green. |
| `phase-08-cursor.ts` | **Untouched** — clause 4's glow numbers, clause 8's source shape, clause 10's `z-80` owner and clause 13's mount all still hold; the probe's own clause 12 needs `phase-04-hero.ts` to name the two cursor files, which it still does. |
| `phase-08-handoff.ts` | **Untouched** — `section.tsx` was not edited at all, so its `anchor:`/`index: 7`/`data-index` pins are untouched. |

No clause was weakened. What replaced the implicit claim "the wash is gated by the hero" is the stated
claim "the wash's gate is the declared pair, and the old selector has no home left" — which fails on
the shipped tree in the rendered read (row 5) and on any partial rename in the source probe.

## Deviations

- **The pair is a container, not a marker on the two shells.** The context first recorded the marker
  shape (D-02 as drafted); the geometry read changed it before any code was written: at `scrollY 600`
  a `461px` band of body background sits between the shells' painted boxes, and a marker on the shells
  would leave it outside the field — the light would blink in the band. The container's layout box
  stays contiguous. `section.tsx` is therefore not edited at all.
- **The texture of the reduce read.** Under `reduce` the mask's listener is added once during the first
  client render and removed on the provider's first flip (net `0`). That is the pre-existing
  hydration-order artifact recorded in `01-VERIFICATION.md`, not something this phase introduced; the
  field itself never registers.
- **`tools` roles.** This run had no subagent spawning available, so research, planning and checking
  were performed inline by the orchestrator against the same artefacts the roles would read
  (`04-CONTEXT.md`, the two probe files, the spec). No plan gate was skipped, and the plan-checker's
  criteria were applied to `04-01-PLAN.md` by hand before execution.

## Deferred

1. **The pair's outer edges are a hard cut.** The wash flips off at Sobre→Skills as it did at
   hero→Sobre. A fade would be new chrome and was not asked for (CONTEXT § Deferred).
2. **The other dark shells** (Projetos, footer) get no field. That is a question about the page's
   surfaces, not this phase.
3. **Firefox/Safari were not driven.** The read is Chromium-measured; the mechanism (an ancestry walk
   on the delegated pair and a CSS `opacity`) has no engine-specific path.
