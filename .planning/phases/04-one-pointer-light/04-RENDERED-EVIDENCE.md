# Phase 4 — Rendered Evidence: the light across the hero→Sobre boundary

**Build:** production (`npm run build` from `rm -rf .next`), served at `http://localhost:3000`.
**Reader:** `scripts/probe/render-reads-light.cjs` → `04-RENDERED-READS.json`.
**Viewport:** 1440 × 900 for the crossing and reduce reads, 390 × 844 for the touch read, scale factor 1.
**Browser:** the project's own `playwright` Chromium.

The command for every row is

```
npx next start -p 3000 &
node scripts/probe/render-reads-light.cjs            # writes 04-RENDERED-READS.json
READ_ONLY=1 node scripts/probe/render-reads-light.cjs # prints the summary, writes nothing
```

and every value below is quoted out of that JSON or out of the printed summary of the `READ_ONLY` run.

---

## 1. The boundary, measured

The two shells are never visually adjacent during the handoff: the hero scales to `0.96` and lifts
`-40px` while Sobre rises from `60vh` below, so a band of **body** background — the same
`--background` — sits between their painted boxes. That band is why the pair is a container and not a
marker on the two shells: the pointer's target in the band is the container, which is inside the field;
it would be `body`, which is not.

| # | Read | Measured (verbatim, `04-RENDERED-READS.json`) |
|---|------|-----------------------------------------------|
| 1 | At rest (`scrollY 0`) | hero `0 → 900`, Sobre `1384 → 2404.03`, **gap `484px`**; title box `241.23 → 367.95` (visible) |
| 2 | At the crossing (`scrollY 600`) | hero `-620.77 → 260.51` (scaled `0.9792`), Sobre `721.7 → 1693.9`, **gap `461.19px`** |
| 3 | The pair container at the crossing | one `[data-light-pair]`, box `-600 → 1264.03` (height `1864.03`), children exactly `section#top [index 1, bg dark]` and `section#sobre [index 2, bg dark]` |
| 4 | The title mask at the crossing | title box `-384.55 → -260.47` — **off screen**, `520.98px` above the hero's painted bottom. The mask has nothing to light where the field crosses, which is why it did not need to move (D-07). |

## 2. The pointer path, before and after

One vertical path, `x=720`, `y` from `120` to `820` in `20px` steps (36 samples) at `scrollY 600`; one
diagonal path from `(300,120)` to `(1140,820)` in 12 steps (13 samples). Each sample records the wash's
computed `opacity`, its box (the gradient's centre is the box's centre) and the element under the
pointer with whether it is inside the declared pair.

| # | Read | **Before** (shipped tree, `READ_ONLY=1`) | **After** (`04-RENDERED-READS.json`) |
|---|------|------------------------------------------|--------------------------------------|
| 5 | Vertical path — steps lit | **8 of 36**; `opacity` is `1` for `y 120…260` (the hero) and `0` from `y 280` — first dip over `body`, `minOpacity 0` | **36 of 36**; `opacity` is `1` at every step, **`dips 0`, `minOpacity 1`** |
| 6 | Vertical path — elements under the pointer | `section` (hero), `body` (the band), `section#sobre` — the band is `body`, outside every shell | `section` (hero), **`div` (the container, inside the field)**, `section#sobre` — `outsideField 0` |
| 7 | Vertical path — the gradient's centre | 36 distinct centres, per-step deviation **`0 / 0`** | 36 distinct centres, per-step deviation **`0 / 0`** |
| 8 | Diagonal path | 13 steps, **10 dips**, `minOpacity 0` | 13 steps, **`dips 0`**, `minOpacity 1`, deviation **`0 / 0`** |
| 9 | The centre's track | `y`: `120, 140, …, 820` for pointer `y`: `120, 140, …, 820` — the position was never broken; the **gate** was | identical: `centre.y == pointer.y` at all 36 steps, `centre.x == pointer.x` on the diagonal |

Rows 5 and 6 are the phase: the shipped tree wrote the centre 1:1 with the pointer and then hid the
whole wash for 28 of 36 steps; the change leaves the centre's track untouched and removes the dip
entirely — `28 → 0` steps unlit.

## 3. Listeners, mounts and the tracked element

`addEventListener` / `removeEventListener` are instrumented with `addInitScript`, so the census is taken
from before the first document script. Counts are **net** registrations by event type and owner.

| # | Read | Default | Reduced motion | Touch |
|---|------|---------|----------------|-------|
| 10 | `pointermove` on `document` (net) | `3` | `2` | `2` |
| 11 | `pointermove` on the hero `<section>` (net) | `1` | `0` | `-1`¹ |
| 12 | The light's own registrations (default − reduced) | **field `1`, mask `1`** | **field `0`, mask `0`** | **field `0`** |
| 13 | Tracked wash nodes / cursor roots in the document | `1 / 1` | `0 / 0` | `0 / 0` |

¹ The touch branch calls the symmetric `detachPointer()` without a prior attach (a coarse pointer never
arms it), so the net is `-1` — a pre-existing, harmless asymmetry (T-4-09 keeps the pair symmetric in
code; this is a detach of nothing).

Row 10's default `3` is the framework's two (`__next-route-announcer`) plus the cursor's one; the
reduced context's `2` is the framework alone, so the field adds exactly one. Row 11's default `1` is the
title mask's own; under reduce it adds once during the first client render and removes it on the
provider's first flip (net `0`) — the hydration-order artifact recorded in `01-VERIFICATION.md` § The
residual, unchanged by this phase.

## 4. Fallbacks

| # | Read | Measured |
|---|------|----------|
| 14 | Reduced motion (`reducedMotion: 'reduce'`) — the light | cursor root `0`, glow nodes `0`, `pointermove` field adds `0` |
| 15 | Reduced motion — the resting treatment | base layer `display: block`, `color: oklch(0.98611 0.03648 102.074)` (cream), `opacity: 1`; mid and core layers `display: none` |
| 16 | Touch (`hasTouch: true, isMobile: true`, 390×844) | cursor root `0`, glow nodes `0`, `(hover: hover) and (pointer: fine)` → `false`, field `pointermove` adds `0` |
| 17 | Touch — the title keeps its own fallback | the mid layer's transform sampled 1.2s apart: `matrix(1, 0, 0, 1, 11.2943, 4.45838)` → `matrix(1, 0, 0, 1, 33.9268, 13.3925)` — the drift is running |
| 18 | `CSS.supports('mix-blend-mode', 'difference')`; page errors | `true`; no page error in any of the three contexts |

## 5. What did not move

- The title mask: same file, same three layers, same radii and colours, same `mousemove on hero`
  scope. `phase-04-light` clauses 4 and 6 pin it; `phase-04-hero`'s twelve clauses are unamended and
  green.
- The entrance choreography: no `ScrollTrigger`, timeline or seam value was opened.
- The budget: `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)` — byte-identical,
  `src/lib/motion/tokens.ts` untouched.
