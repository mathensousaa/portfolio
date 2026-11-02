# Phase 3: Nav Collapse & Expand - Context

**Gathered:** 2026-11-02
**Status:** Ready for planning

<domain>
## Phase Boundary

One property, both directions: **the header pill's width interpolates** between its expanded value and
its docked value — visibly shrinking on the way down and expanding on the way back up. Nothing else
about the morph moves.

In scope: `src/globals.css`'s `[data-dock-nav]` rule (the expanded end of the width), the same rule's
`interpolate-size`, the mechanism rows in `docs/mockup-spec.json`
(`interactionArchitecture.stateTransitions.dockMorph`), one new source probe, and one committed
rendered read that samples the width per frame across both crossings. `src/components/sections/dock.tsx`
is in scope only if the measurement says it must move — this context's decision is that it does not.

Out of scope: the `--dock-morph-duration` / `--dock-morph-ease` values, the capsule's geometry and
its 420ms overshoot, the theme swap, the dock contents' stagger, the mobile tab bar's insets and
height, `fitPill`'s docked cap, `src/lib/motion/tokens.ts` (the 62-byte headroom stays unspent),
and any new GSAP plugin or frame loop. Pointer light (4) and folder cards (5) are later phases.

</domain>

<decisions>
## Implementation Decisions

### The mechanism

- **D-01 — The expanded end of the width is declared `max-content`, not left `auto`.** `[data-dock-nav]`
  gains `width: max-content` and the docked rule keeps `width: var(--dock-width)` (and `fitPill`'s
  measured px). Both ends of the transition become interpolatable *lengths*; the keyword is
  content-derived, so the pill still fits its own four labels and nothing is measured by hand.
  — **Reversibility:** reversible — one declaration in one rule; deleting it restores today's
  behaviour byte for byte.
- **D-02 — `interpolate-size: allow-keywords` is declared on the same rule, scoped to the pill.**
  Measured: without it, `max-content` ↔ `349px` still steps (the property is what makes a keyword
  interpolate against a length). It is declared on `[data-dock-nav]` rather than `:root` so the
  keyword↔length behaviour it enables cannot leak to any other element on the page. It is inherited
  by the pill's contents, whose only width writings are the magnify's per-frame px (no transition),
  so the inheritance changes nothing there.
- **D-03 — The measured cause is `auto`'s self-reference, not the inline width.** The suspected cause
  (fitPill's write landing in the same frame as the attribute flip) explains the *down* step; the
  *up* step is `auto`: its resolved size feeds back from the element's own animating used width, so
  even with `interpolate-size` present the up crossing reached the final 536.17px within ~48ms
  (2 intermediate frames) while the down crossing produced 22. With `max-content` the up crossing
  produced 22 over the full 380ms. Recorded with its samples in
  `03-RENDERED-EVIDENCE.md`; both directions were sampled, and the fix was chosen from the samples.
- **D-04 — `fitPill` keeps its contract unchanged.** Inline width in the docked state (the cap to the
  header's content box), cleared in the top state. The clearance is what hands the top width back to
  the stylesheet's `max-content`; no new write, no `from`-value capture, no forced reflow, no
  `requestAnimationFrame`. The measured result confirms the stylesheet alone owns both ends.
- **D-05 — Resting widths are the shipped ones, at every width.** Measured before and after at
  1440 / 1024 / 768: expanded `536.172px`, docked `349px`, and the header's wordmark / nav-cluster /
  toggle rectangles identical to the pixel (the grid's outer columns do not move). At 390 the tab bar
  is `366px` before and after — the mobile block's `width: auto` wins on specificity, so the bar keeps
  the stylesheet's insets.
- **D-06 — The capsule is untouched and still tracks.** No write site in `dock.tsx` changes. The
  rendered read records the capsule's delta against its active item in both resting states.
- **D-07 — The magnify still suspends the interpolation.** The existing
  `[data-dock-nav]:has([data-magnify])` override drops the width property from the transition list;
  with the new keywords in place that override keeps its exact effect. Measured: a state flip with
  the pointer on the row shows no width animation and a single step, which is the suspension the
  requirement names.
- **D-08 — Reduced motion keeps an instant state change, with no new JS branch.** The reducemotion
  belt already removes `[data-dock-nav]`'s transitions with `!important`. Measured in a
  `reducedMotion: 'reduce'` context: zero animations on the nav across both crossings and the width
  going `349px` → `536.17px` between two frames. No `matchMedia` call is added to `dock.tsx`.

### The evidence

- **D-09 — A static probe cannot prove interpolation, so it asserts the preconditions by name and the
  rendered read proves the values.** The new probe (`phase-nav-morph`, label `nav-morph`) asserts:
  the base `[data-dock-nav]` rule declares `width: max-content` and **not** `auto`; the same rule
  declares `interpolate-size: allow-keywords`; the width transition still names
  `var(--dock-morph-duration)` and `var(--dock-morph-ease)`; the mobile block still declares
  `width: auto` for `[data-dock-state] [data-dock-nav]` after the base rule (source order + the
  higher specificity, so the bar cannot inherit `max-content`); `fitPill` still writes the docked
  width and still clears in the top branch; and the file tree carries no new `requestAnimationFrame`.
  The rendered read (`scripts/probe/render-reads-nav.cjs`) records the per-frame series for both
  crossings and is the clause that fails when the behaviour is wrong.
- **D-10 — The rendered read is committed and re-runnable, against a production build.** It writes
  `.planning/phases/03-nav-collapse-expand/03-RENDERED-READS.json`: per-frame width arrays for down
  and up, the two resting widths, the capsule delta in both states, the magnify-suspended flip, the
  reduce context and the 390 tab bar. It samples from the page's own `requestAnimationFrame` (the
  rendered read is a probe, not app code — the one-loop rule binds `src/`).
- **D-11 — Every changed pin says what replaced it.** No probe clause is weakened. `phase-04-glass`'s
  clause 7 (the docked rule's `width: var(--dock-width)` plus `max-width: 100%` plus `fitPill`'s
  `clientWidth`/`Math.min` cap) and `phase-07-dock`'s clause 1 (the transition names width,
  border-radius and transform) stay as they are, and the new probe adds the interpolation
  preconditions rather than re-stating either.
- **D-12 — The spec row records the mechanism in the same commit as the code.** `dockMorph.mechanism`
  and `dockMorph.steps` gain the interpolation's two facts (a keyword end, keyword↔length enabled);
  `duration`, `ease` and `trigger` are unchanged, which is what `phase-07-dock` compares.

### Fallback and scope

- **D-13 — `interpolate-size` is a progressive enhancement, and its absence is today's behaviour.**
  A browser without the property ignores it and keeps `max-content`, so every resting width and every
  other morph property is unchanged and the width steps as it does today. No polyfill, no JS branch,
  no plugin. Chromium's measured series is the phase's evidence; the fallback is recorded, not hidden.
- **D-14 — No new constant module.** The two declarations are keywords on an existing rule, not
  numbers; `--dock-morph-*` remain the only values the morph reads. `src/lib/motion/tokens.ts` gains
  nothing.

### the agent's Discretion

The owner was unavailable. The grey areas below were resolved from `ROADMAP.md` § Phase 3,
`REQUIREMENTS.md` `V12-NAV-01/02`, the owner's words ("a largura tem que estar animada", "ela diminui
mesmo") and the code: the mechanism (D-01/D-02), whether `dock.tsx` moves at all (D-04), the probe
split between a static precondition clause and a rendered read (D-09/D-10), and the spec row's
wording (D-12).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### The phase's contract
- `.planning/ROADMAP.md` § `### Phase 3: Nav Collapse & Expand` — goal, deliverable and the four
  success criteria; the width is the only property that may move.
- `.planning/REQUIREMENTS.md` § `Nav Collapse & Expand` — `V12-NAV-01` (both directions, observable
  = intermediate values per frame, proof = a rendered read) and `V12-NAV-02` (resting widths, capsule
  delta 0, magnify suspension).
- `docs/mockup-spec.json` § `interactionArchitecture.stateTransitions.dockMorph` — `trigger`,
  `duration 0.38`, `ease entrance`, `steps[]`, `return`; and `.components.header.docked` /
  `.components.header.top.navPill` — the pill's own geometry.

### The code the decision touches
- `src/globals.css` § the nav morph block (`[data-dock-nav]` transition), § the docked width block
  (`[data-dock-state='docked'] [data-dock-nav]`), § the magnify override
  (`[data-dock-nav]:has([data-magnify])`), § the mobile tab-bar block
  (`@media (max-width: 767px)`), § the reduced-motion belt.
- `src/components/sections/dock.tsx` — `fitPill`, `naturalWidth`, `contentWidth`, `sync`, the
  `ResizeObserver` and the `[data-dock-state]` `MutationObserver`.
- `src/components/sections/navbar.tsx` — the one `<nav data-dock-nav>` node and its utilities.
- `src/components/sections/header.tsx` — the grid that holds the pill; the outer columns must not move.
- `src/hooks/use-scroll-progress.ts` — the one writer of `data-dock-state`.

### The evidence the phase owes
- `scripts/probe/phase-07-dock.ts` — the morph's declared transition, the ease mirror and the
  duration (unchanged by this phase).
- `scripts/probe/phase-04-glass.ts` — the docked width's ceiling/clamp clause, the magnify override's
  ordering, and the belt's placement.
- `scripts/probe/render-reads-04.cjs` — the browser-read precedent (the dock cycle, the capsule delta,
  the reduce context) this phase's read follows.
- `scripts/probe/run.cjs` — the committed runner; a new probe is appended, never substituted.
- `.planning/phases/02-section-chrome-copy/02-RENDERED-EVIDENCE.md` — the evidence-document form.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `[data-dock-nav]`'s transition already names `width var(--dock-morph-duration) var(--dock-morph-ease)`
  — the phase needs no new transition, only an interpolatable width at each end.
- `fitPill` already owns the docked end (measured, capped). It needs no change: its top-state `''`
  clearance is exactly what hands the width back to the stylesheet.
- `--dock-morph-duration` / `--dock-morph-ease` mirror `EASES.entrance.css` and are asserted by
  `phase-07-dock`; reusing them means the owner's 380ms gesture is unchanged.

### Established Patterns
- Keyword-vs-keyword is a measurement question in this repo, not a spec-reading one: the phase's
  cause was found by sampling `getComputedStyle(nav).width` per frame and by reading the transition's
  own `currentTime`/`progress` off `nav.getAnimations()`.
- Evidence is committed twice: a static probe clause for the source facts and a rendered read (a
  `playwright` script under `scripts/probe/`) for the painted ones.
- Whole-line comments only; the CSS block comment above `[data-dock-nav]` is where the mechanism's
  "why" belongs.

### Integration Points
- `[data-dock-nav]` base rule ← the new `width` + `interpolate-size` declarations.
- `[data-dock-state='docked'] [data-dock-nav]` ← unchanged (349px + `max-width: 100%`).
- `@media (max-width: 767px)` block ← unchanged; its `width: auto` must keep winning for the bar.
- `scripts/probe/run.cjs` `PROBES` ← one appended entry (`nav-morph`), 39 → 40.

</code_context>
