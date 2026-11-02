# Phase 1: Boot on Every Visit - Context

**Gathered:** 2026-11-02
**Status:** Ready for planning

<domain>
## Phase Boundary

The boot — the loading curtain and the entrance choreography — runs on **every** document load, and
the
curtain's hold is a **readiness wait** (web fonts resolved, the hero's masked layers painted, the
motion provider mounted) bounded by a ceiling, not a timer and not a stored flag.

In scope: the session gate (`src/hooks/use-first-visit.ts`, `src/hooks/use-first-visit-sync.ts`,
`portfolio_visited`), the pre-paint gate script in `src/app/[locale]/layout.tsx`, the curtain leaf
`src/components/sections/entrance-screen.tsx`, the readiness measurement, the entrance constants in
`src/components/sections/hero-constants.ts`, the probes that pin the old contract, the rendered read,
and the `docs/mockup-spec.json` rows that describe the sequence.

Out of scope: any visual change to the curtain or the choreography — the timeline's five positions,
the curtain layer, the eases and the per-section reveals are untouched. Nav, copy, pointer light and
folder cards are phases 2-5.

</domain>

<decisions>
## Implementation Decisions

### The gate

- **D-01 — No storage decides the boot; the session gate is deleted.** `use-first-visit.ts` and
  `use-first-visit-sync.ts` have **zero consumers** in `src/` (the live gate was the inline pre-paint
  script plus `entrance-screen.tsx`'s own `hasVisited()`); both files are removed with the
  `portfolio_visited` key. The pre-paint script always writes `dataset.entrance = 'play'`. Nothing
  reads or writes `sessionStorage` / `localStorage` to decide the boot. — **Reversibility:** costly —
  the key is a published contract in `docs/mockup-spec.json` (`entranceSequence.rules[0]`) and in the
  v1.0 archived evidence; restoring the gate would re-open it.
- **D-02 — The leaf never turns its own gate off.** `ENTRANCE_SKIP` and the `hasVisited()` write
  disappear from the leaf. The only thing that can release the curtain is the leaf's own timeline (it
  wipes) or the gate's self-heal timer. A `played` ref marks the timeline as built so a
  `reducedMotion` dependency flip inside the same document cannot build a second one.

### The hold

- **D-03 — Readiness is measured from the DOM in an uncharged module.** The three charged paths
  (`src/lib/motion/**`, `src/components/motion/**`, `src/providers/motion-provider.tsx`) are pinned by
  the budget probe at 61378 B with 62 B of headroom, so the measurement lives in a new
  `src/components/sections/boot-readiness.ts`. The set is exactly the three members the requirement
  names: `document.fonts.status === 'loaded'`; the three `[data-hero-layer]` nodes present with the
  mid/core `maskImage` written inline and a non-zero box; and the motion engine mounted, observed as
  the `lenis` class Lenis writes on `<html>` in its constructor — the provider's effect is the one
  place that constructs it. The engine class is the observable *because* the provider cannot be
  edited to publish one. — **Reversibility:** reversible — the module is one file with one consumer.
- **D-04 — The ceiling is 2500 ms, polled every 50 ms, and both are constants.** The wait releases on
  ready **or** on the ceiling; a slow asset can never trap the page. The gate's self-heal is derived
  from the ceiling plus the choreography's own duration plus a margin (6000 ms), so it always sits
  *past* a normal hold + wipe and never cuts the wipe. Every number lives in
  `src/components/sections/hero-constants.ts`; no literal ms value enters the leaf or the readiness
  module.
- **D-05 — The wait wraps the timeline; the timeline is never built without it.** Inside the single
  `useGSAP` callback, the timeline construction sits inside the callback `awaitBootReadiness` invokes.
  Polling uses `window.setTimeout` — `requestAnimationFrame(` stays absent under `src/`, and the
  curtain starts no ticker of its own.

### Reduced motion

- **D-06 — `reduce` keeps the spec's 200 ms fade: no hold, no choreography.** The
  `fallbackMatrix.entranceSequence.reducedMotion` cell reads "200ms page fade" and **cannot be
  changed by this phase**: it is a charged-path string compared verbatim against the spec by
  `phase-03-fallback.ts`, and the same wording is pinned in the v1.0 32-cell ledger that
  `phase-08-fallback.ts` compares against the spec. A reduce path that skipped the curtain entirely
  would falsify a declared promise and turn two probes red. ROADMAP criterion 3's two clauses ("no
  choreography", "no hold") are both satisfied by the fade branch, which returns before the timeline
  is built and never waits on readiness. The residual gap — V12-BOOT-03's phrase "no entrance
  overlay" is met as "no overlay that waits", not "no 200 ms overlay" — is recorded in
  `01-VERIFICATION.md` and reported to the owner.

### Evidence and probes

- **D-07 — Two probes are re-expressed, one is added, one read is committed.**
  `phase-04-entrance.ts` clause 2 ("exactly one `setItem`, invoked from the timeline callback") pinned
  the session write; it becomes **zero storage access anywhere in the boot** (`setItem`, `getItem`,
  `sessionStorage`, `localStorage`, and the key string absent from the leaf, the layout and `src/`),
  which is the new contract and still fails on a reintroduced gate. Clause 8 (`hasVisited()` plus a
  write back to `skip`) becomes **the gate alone decides**: the leaf must read
  `document.documentElement.dataset.entrance` against `ENTRANCE_PLAY` and carry no visit test. A new
  `scripts/probe/phase-01-boot.ts` pins the hold contract (readiness members, ceiling wiring, the
  timeline's position inside the wait, the self-heal's order), and a new
  `scripts/probe/render-reads-boot.cjs` records the two-reload, throttled and reduced-motion runs.
- **D-08 — The spec rows move with the code, in the same commit.** `entranceSequence.rules[0]`
  ("plays once per session (sessionStorage flag)"), the `$comment`, `steps[0].what` (which already
  says "preloader holds" — it now says what it holds *on*), the `global.entrance` note and the
  `openQuestions` entry ("per visit, or once per session?") become the every-load contract.
  `fallbackMatrix` rows are untouched (D-06). The probe reads the first `NNNms` in `steps[0].what`,
  so the curtain duration stays the first number in that string.
- **D-09 — The hold is not charged, and the byte line is asserted, not hoped for.** Everything this
  phase adds lands outside the three charged paths. `src/lib/motion/tokens.ts` gains nothing; the
  canonical gate must print `phase-03-budget total 61378 ceiling 61440 headroom 62` unchanged.

### the agent's Discretion

The owner was unavailable; every grey area above was resolved from `ROADMAP.md` + `REQUIREMENTS.md`
+ the shipped code, and each resolution is recorded as a numbered decision rather than assumed.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### The contract

- `.planning/ROADMAP.md` § Phase 1 — the goal and the four success criteria (the gate).
- `.planning/REQUIREMENTS.md` § Boot on Every Visit — `V12-BOOT-01…03` and their observables/proofs.
- `docs/mockup-spec.json` — `interactionArchitecture.entranceSequence` (steps, rules),
  `animations[global.entrance]`, `fallbackMatrix` (the reduce cell this phase must not change).

### The shipped boot

- `src/components/sections/entrance-screen.tsx` — the curtain leaf, the single timeline, the gate read.
- `src/app/[locale]/layout.tsx` — the pre-paint gate script and the self-heal timer.
- `src/providers/motion-provider.tsx` — where Lenis is constructed (the readiness member that is
  measured, never edited).
- `src/components/sections/hero-flashlight.tsx` — writes the mid/core `maskImage` inline.
- `src/components/sections/hero-constants.ts` — the section-local constants home (uncharged).
- `src/globals.css` § `[data-curtain]` — the CSS half of the gate.

### The pins

- `scripts/probe/phase-04-entrance.ts` — clauses 1-9; clauses 2 and 8 are re-expressed here.
- `scripts/probe/phase-03-budget.ts` — the pinned byte total and the registered plugin set.
- `scripts/probe/phase-03-fallback.ts`, `scripts/probe/phase-08-fallback.ts` — the matrix/ledger
  comparison that makes the reduce cell immutable.
- `scripts/probe/phase-07-metadata.ts` — pins the gate needles in `layout.tsx`.
- `scripts/probe/phase-07-header.ts` — mirrors `CARRIER_FILES` out of `phase-04-entrance.ts`.
- `scripts/probe/run.cjs` — the runner manifest; a new probe is appended, never replaces.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets

- `ENTRANCE` / `HERO_FLASHLIGHT` / `ENTRANCE_GATE_SAFETY_MS` in
  `src/components/sections/hero-constants.ts` — the uncharged constants home; the hold's ceiling, poll
  and layer count belong beside them.
- `useGSAP({ scope, dependencies, revertOnUpdate: true })` — the established one-context build with
  symmetric teardown; the hold's timer must be cleared by the same cleanup.
- The CSS gate pair in `src/globals.css` (`[data-curtain] { display: none }` /
  `html[data-entrance='play'] [data-curtain] { display: block }`) — no change needed; it already keys
  on the attribute alone.

### Established Patterns

- Whole-line comments only; no `any`; every number in a constants module.
- Probes read files as text and never import `src/` (Pitfall 10).
- No `requestAnimationFrame(` under `src/` — `setTimeout` is the frame-free poll.
- The gate's self-heal is a fail-open guarantee, not a fallback for a broken timeline.

### Integration Points

- `src/components/sections/boot-readiness.ts` (new) → imported by `entrance-screen.tsx`.
- `src/components/sections/hero-constants.ts` → `ENTRANCE_HOLD` (ceiling/poll/layers) and the derived
  `ENTRANCE_GATE_SAFETY_MS`, which `layout.tsx` interpolates into the gate script.
- `scripts/probe/phase-01-boot.ts` (new) → appended to `scripts/probe/run.cjs`.

</code_context>

<specifics>
## Specific Ideas

The owner's framing, verbatim from `ROADMAP.md`: "the loader exists so the site's animations are
preloaded, and it must appear every time." The trap to close is a loader that flashes: the hold must
wait on a real readiness set **and** always lift by a ceiling.

</specifics>

<deferred>
## Deferred Ideas

- **A reduce path with no curtain at all.** It needs the `fallbackMatrix` cell, the spec cell and the
  v1.0 32-cell ledger to change together, and it spends charged bytes. Owner's call; recorded in
  `01-VERIFICATION.md` rather than silently shipped, and contradicting the matrix would be worse.
- **Hold-progress feedback.** The in-curtain `TextFill` / `NumberTicker` keep their 700 ms ownership
  and finish counting before a long hold ends; making the counter track the hold was not asked for
  and would change the curtain's visual contract.

</deferred>

---

*Phase: 1-boot-on-every-visit*
*Context gathered: 2026-11-02*
