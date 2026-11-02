# Phase 4: One Pointer Light - Context

**Gathered:** 2026-11-02
**Status:** Ready for planning

<domain>
## Phase Boundary

One property, two shells: **the pointer-driven light keeps moving across the hero→Sobre boundary.**
Hero and Sobre share the same `--background` and read as one surface, so the light the pointer carries
must read as one field across both — no jump, no dip, no restart at the seam between them.

In scope: the field's **extent** (which shells host it), the gate that resolves it, the marker the two
shells declare, the constants that name the query, the read that proves per-frame continuity across
the boundary, and the spec row that records the extent.

Out of scope: the hero title's mask (its three layers, its colours, its radii, its breath, its drift,
its `mousemove on hero` trigger); the entrance choreography; the seam's scale/blur/darken; the cursor's
dot, ring, label, states or inversion; `src/lib/motion/tokens.ts` (the 62-byte headroom stays unspent);
any new GSAP plugin, frame loop, tween or element. Folder cards (5) are the next phase.

</domain>

<decisions>
## Implementation Decisions

### What "the field" is

- **D-01 — The field is the shipped 520 px pointer wash, not a second treatment.** `animations[hero.glowCursor]`
  already paints a `tertiary/0.22` radial wash that tracks the pointer, and it is already visible over
  the hero; Sobre has no masked title, so the honest continuous effect there is that same wash on the
  surrounding surface. No new element, no new gradient, no new colour, no second title mask.
  — **Reversibility:** one boolean gate; deleting it restores today's behaviour byte for byte.
- **D-02 — The pair is declared as one container: a `data-light-pair` element in `page.tsx` around
  `<Section index={1}>` and `<Section index={2}>`.** Measured at 1440×900 on the shipped build: the
  two shells are **never** visually adjacent during the handoff — the hero scales to `0.96` and lifts
  `-40px` while Sobre rises from `60vh` below, so between them there is always a band of body
  background (measured `101px` at `scrollY 750`, `20px` at `900`, `484px` at rest) — and that band is
  the *same* `--background`, which is why the pair reads as one surface. A marker on the two shells
  alone would leave that band outside the field and blink the light there; a container's layout box
  spans it (layout boxes are contiguous even while both shells are transformed), so the pointer's
  target stays inside the field across the whole crossing. The container is derived from the spec's
  leading same-surface run (`pageArchitecture.backgroundSequence[0..1]` = `dark, dark`) and encloses
  exactly the two shells that run names — not every dark surface on the page.
- **D-03 — The gate resolves by ancestry on the cursor's existing delegated pair.**
  `applyFromTarget` resolves `target.closest('[data-light-pair]') !== null` instead of
  `heroSection.contains(target)`. Crossing hero→Sobre therefore produces **no flag change at all**
  (the `pointerout` target is still inside the pair, the `pointerover` target is inside it too, and in
  the handoff band the target is the container itself), so there is nothing at the boundary that could
  dip; the flag changes exactly once, at the pair's outer edges. No per-frame hit-test, no rect maths,
  no scroll listener.

### One mount, one listener, one tracked element

- **D-04 — The field keeps the cursor's single tracked element.** `[data-slot="cursor-glow"]` is one
  node inside `<CustomCursor>`, which is mounted **once** from `src/app/[locale]/layout.tsx`. Its
  position is written by the cursor's one `document` `pointermove` handler through the tick; its
  visibility is the flag the tick publishes. This phase adds **zero** elements, **zero** mounts,
  **zero** listeners, **zero** ticker entries and **zero** tokens — it narrows nothing and widens one
  predicate.
- **D-05 — Nothing new is charged.** `src/components/cursor/` sits outside the motion budget's three
  charged paths, so the byte line cannot move; `src/lib/motion/tokens.ts` is not opened.
- **D-06 — A `fixed`, viewport-space element already spans both shells.** The field's coordinate space
  is `clientX`/`clientY` (the pointer's own), identical on both sides of the boundary; the shells are
  what the pointer happens to be over, never a second coordinate space. That is what makes "one
  tracked element spanning both shells" true without asking the wash to live inside a shell: a
  `fixed` element is not clipped to any section, and the pair's container is what declares *where* the
  field is allowed to paint, not where it lives.

### What does not move

- **D-07 — The hero title mask is untouched.** It stays inside `[data-hero-title-box]`, hero-scoped, per
  the spec's `trigger: "mousemove on hero"`: its origin is the title box's own rect, so a
  document-wide stream would drag the light off the title whenever the pointer is elsewhere (the
  Phase-4 record already rejected that). It keeps its three layers, its colours, its radii, its
  breath, its stillness gate and its touch drift. The field's continuity does not extend the mask.
- **D-08 — The entrance choreography stays per-section.** No `ScrollTrigger`, no timeline and no seam
  value is touched. The phase moves one predicate.

### Fallbacks

- **D-09 — Touch keeps its fallback and gains no field.** `POINTER_QUERY` (`(hover: hover) and (pointer:
  fine)`) still gates the cursor's mount, and the field lives inside that mount, so a touch device
  gets no field at all; the hero title keeps its own looping drift, unchanged.
- **D-10 — Reduced motion attaches no pointer listener and paints the resting treatment.** The cursor
  returns `null` before any listener is attached, and the flashlight's guard returns before its own
  listener; the belt paints the base layer cream (`[data-hero-layer='base']` → `--primary`). Recorded
  as inherited, not re-implemented.
- **D-11 — The low-end gate is inherited, not widened.** The field has always been part of the cursor
  layer (Phase 8 re-parented it there), so it keeps the cursor's FPS floor. Nothing regresses: on a
  low-end device the surface wash is absent today as well, and the title mask is independent of that
  gate today as well.

### The evidence

- **D-12 — Continuity is proved by a rendered read, the mechanism by a source probe.** The rendered
  read (`scripts/probe/render-reads-light.cjs`) parks the hero→Sobre boundary mid-viewport, walks the
  pointer across it in steps, and samples per step: the glow's computed `opacity` and its `transform`
  (the gradient's centre is `transform + 260px`), so the dip and the jump are both numbers. The source
  probe (`phase-04-light.ts`, label `light`) pins the pair marker, the gate's ancestry, the single
  tracked element, the single mount, and the absence of any pointer listener in the two sections'
  content files.
- **D-13 — Every changed pin says what replaced what, and the RED baseline is recorded.** The
  pre-fix read is taken **before** the code change and committed with it: the same pointer path records
  `opacity` falling `1 → 0` at the boundary. The source probe's new clauses replace exactly one claim
  the tree made implicitly ("the glow's gate is the hero") with a stated one ("the glow's gate is the
  declared pair"), and `HERO_GLOW_QUERY` is renamed `LIGHT_FIELD_QUERY` so the old, narrower meaning
  cannot survive anywhere.

### The spec

- **D-14 — `docs/mockup-spec.json` records the extent in the same commit as the code.**
  `animations[hero.glowCursor]` gains `params.scope` naming the pair (the hero + Sobre, one continuous
  field across the two dark shells). `size`, `background` and the `-260px` offset are unchanged, which
  is what `phase-04-hero` and `phase-08-cursor` compare.

### the agent's Discretion

No owner was available. The grey areas below were resolved from `ROADMAP.md` § Phase 4,
`REQUIREMENTS.md` `V12-LIGHT-01/02`, the owner's words ("o mouse ilumina por onde ele passa… tem que
ser uma só, no sentido de animação. Não deve ficar visível nenhuma transição") and the code:

- **Which light continues** — the surface wash, not the title mask (D-01/D-07). The prompt's own
  boundary states it: the mask is a hero thing, Sobre's effect is the light on the surrounding surface.
- **How the extent is expressed** — a shell marker derived from the spec's background run rather than
  ids, class names or a wrapper (D-02/D-06).
- **How the gate is resolved** — ancestry on the existing delegated pair, not a per-frame rect test
  (D-03).
- **What stays untouched** — the mask, the choreography, the tokens, the budget (D-05/D-07/D-08).
- **Where the evidence lives** — one source probe plus one committed rendered read with a recorded
  RED baseline (D-12/D-13).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### The phase's contract
- `.planning/ROADMAP.md` § `### Phase 4: One Pointer Light` — goal, deliverable, the four success
  criteria.
- `.planning/REQUIREMENTS.md` § `One Pointer Light` — `V12-LIGHT-01` (continuous track, observable =
  a rendered read sampling the light's position) and `V12-LIGHT-02` (one mount, one listener,
  fallbacks intact; proof = probe + a reduce read).
- `docs/mockup-spec.json` § `animations[hero.glowCursor]` (the wash's size, alpha, stop and offset),
  § `animations[hero.flashlight.pointer]` (`trigger: mousemove on hero` — the mask's own scope),
  § `pageArchitecture.backgroundSequence` (`dark, dark, …` — the pair's source),
  § `interactionArchitecture.fallbackMatrix` (`cursorSystem`'s three axes).

### The code the decision touches
- `src/components/cursor/cursor-constants.ts` — `HERO_GLOW`, `HERO_GLOW_QUERY` (the gate's selector),
  `POINTER_QUERY`.
- `src/components/cursor/custom-cursor.tsx` — `applyFromTarget`, `overHeroRef` / `setOverHero`, the
  `tick`'s `writeTransform(glowRef.current, at, HERO_GLOW.offsetPx)`, `enabled`, `if (!enabled) return null`.
- `src/components/cursor/cursor-glow.tsx` — the one `[data-slot="cursor-glow"]` node and its
  `opacity: overHero ? 1 : 0`.
- `src/components/sections/section.tsx` — `SHELLS`, `SURFACES`, `data-bg`, the `-56px`
  `--section-overlap` and the 56px top radius (read to confirm the shells do **not** move).
- `src/app/[locale]/page.tsx` — the seven `<Section>` mounts, the one place the pair can be declared.
- `src/components/sections/hero-flashlight.tsx` — the mask writer and its hero-scoped listener (read
  to confirm it does **not** move).

### The evidence the phase owes
- `scripts/probe/phase-04-hero.ts` — clause 7 (the leaf's one `pointermove` pair and its one
  `matchMedia`) and clause 9 (the glow's node, `HERO_GLOW`, the cursor/glow ticker pair).
- `scripts/probe/phase-08-cursor.ts` — clause 4 (the glow's four numbers), clause 8 (the one
  delegated pair, one ticker), clause 10 (the one `z-80` owner), clause 13 (the one mount).
- `scripts/probe/phase-08-a11y.ts` — the decorative layer kinds and the full-viewport scrim rule.
- `scripts/probe/phase-08-handoff.ts` § 10 — `section.tsx`'s `anchor:` literals, `index: 7` and
  `data-index={index}` counts (the shell file's own pins).
- `scripts/probe/render-reads-nav.cjs` — the browser-read shape this phase's read follows (settle
  loops, `READ_ONLY`, the committed JSON).
- `scripts/probe/run.cjs` — the `PROBES` manifest; a new probe is appended, never substituted.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `[data-slot="cursor-glow"]` — the 520 px wash, already one node, already pointer-driven, already
  `aria-hidden` and `pointer-events-none`, already inside the one `z-80` layer.
- `applyFromTarget` — the ancestry resolver that already runs on the delegated `pointerover`/
  `pointerout` pair; widening it needs no new listener.
- `HERO_GLOW.offsetPx` (`-260`) — the centre's offset, so a read can recover the gradient's centre
  from the transform without a second number.
- `pageArchitecture.backgroundSequence` — the spec's own `dark, dark, …` run, so the pair is derivable
  rather than transcribed.

### Established Patterns
- A boolean that flips at a boundary is a **measurement**, not a reading: the phase records the
  per-step `opacity` and `transform` series before and after.
- Probe expectations about the spec are read out of `docs/mockup-spec.json` at run time, never
  transcribed into the probe.
- Whole-line comments only; the "why" belongs in the file's header block, and a renamed identifier is
  renamed everywhere so the old meaning cannot survive.

### Integration Points
- `src/app/[locale]/page.tsx` ← one `data-light-pair` container around the two leading `<Section>`s.
- `cursor-constants.ts` ← `LIGHT_FIELD_QUERY` replaces `HERO_GLOW_QUERY`.
- `custom-cursor.tsx` ← `applyFromTarget` resolves the pair; the published flag is renamed with it.
- `docs/mockup-spec.json` ← `animations[hero.glowCursor].params.scope`.
- `scripts/probe/run.cjs` `PROBES` ← one appended entry (`light`), 40 → 41.

</code_context>

<specifics>
## Specific Ideas

- The owner's framing is the acceptance sentence: "o mouse ilumina por onde ele passa… tem que ser uma
  só, no sentido de animação. Não deve ficar visível nenhuma transição." The seam must not be
  *softened* — it must not exist.
- "One field" is a statement about the boundary, not about the page: the pair ends where the surface
  changes (Sobre→Skills), and the light stops there as it does at any edge today.
</specifics>

<deferred>
## Deferred Ideas

- A fade at the pair's outer edges (the light easing out as it approaches a non-dark surface) — new
  chrome, not asked for; the shipped binary gate stays.
- A per-section light on the other dark shells (Projetos, footer) — a different question about the
  page's surfaces, not this phase.
- Any change to the title mask's trigger scope — rejected on the Phase-4 record (the mask origin is the
  title box's rect, and a document-wide stream would drag the light off the title).
</deferred>
