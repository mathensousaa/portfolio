---
phase: 03-motion-scaffold-reveal-primitives
fixed_at: 2026-10-17T16:20:00Z
review_path: .planning/phases/03-motion-scaffold-reveal-primitives/REVIEW.md
iteration: 1
findings_in_scope: 14
fixed: 14
skipped: 0
status: all_fixed
---

# Phase 03: Code Review Fix Report

**Fixed at:** 2026-10-17T16:20:00Z
**Source review:** `.planning/phases/03-motion-scaffold-reveal-primitives/REVIEW.md`
**Iteration:** 1

**Summary:**
- Findings in scope: 14 (CR-01, WR-01…WR-07, IN-01…IN-06)
- Fixed: 14
- Skipped: 0

**Where verification ran:** in the **main checkout**, not an isolated worktree — `.planning/config.json`
sets `workflow.use_worktrees: false`, so this run edited and committed in the working tree directly
(no worktree, no temp branch, no recovery sentinel). Every number below is reproducible from this
tree.

**The chain run before every commit** (13 times, once per fix):

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
```

All green every time: `npx tsc --noEmit` silent, `✔ No ESLint warnings or errors`, `✓ Compiled
successfully` / `✓ Generating static pages (8/8)`, `✓ all 13 probes passed`.

## Fixed Issues

### CR-01: The reverse reduced-motion toggle throws during trigger re-creation at a scrolled position

**Files modified:** `src/providers/motion-provider.tsx`, `src/components/motion/reveal.tsx`,
`src/components/motion/split-reveal.tsx`, `src/lib/motion/tokens.ts`, `scripts/probe/phase-03-raf.ts`
**Commit:** `7b173fe`
**Applied fix:** the mechanism, not the symptom — two of the three necessary conditions the reviewer
named are removed.

1. **No trigger is created past its own start.** Both primitives gained a module-private
   `hasPassedStart(target, threshold)` and return before creating anything when the element's top has
   already crossed the trigger line (`rect.top < innerHeight * threshold / 100`). Past its start the
   element is already in its `to` state, so nothing is created and nothing is left hidden. On the
   reverse toggle at a scrolled position every reveal is past its start, so **no** `once: true`
   trigger is re-created — the re-creation-with-start-passed condition is gone. The percent base is a
   named token (`PERCENT_BASE`), per CONVENTIONS (c).
2. **Every refresh is deferred and coalesced.** `refreshTriggers()` now calls
   `ScrollTrigger.refresh(true)` — ScrollTrigger's own deferred path (`_onResize(true)` →
   `_resizeDelay.restart(true)`, one delayed call on the ticker the phase already owns). A burst of
   font/image events becomes a single refresh that lands *after* creation has finished, and no
   refresh can nest inside another. `requestAnimationFrame` was deliberately **not** used: the raf
   probe bans it across `src/`, and the reviewer's sketch would have broken that invariant.

**Status: fixed — requires human verification.** This is a lifecycle/logic fix: Tier 1 (re-read) and
Tier 2 (tsc/lint/build/probe) cannot prove the browser crash is gone. `.planning/WINDOWS.md` entry 11
must stay **open** until the reviewer's own sequence is re-run against a browser: load a locale route,
scroll past ~3000px of the 5512px document, toggle `reduce → no-preference` with no reload, and
confirm the locale error boundary does not render. The reverse toggle must also be re-checked at the
bottom and at 0/800/1500.

### WR-01: Every variant animated `{ y: 24, opacity: 0 }` where the spec declares per-row `from` geometry

**Files modified:** `src/lib/motion/tokens.ts`, `src/components/motion/split-reveal.tsx`,
`scripts/probe/phase-03-primitives.ts`
**Commit:** `839676d`
**Applied fix:** a new `REVEAL_FROM` map in `tokens.ts` carries the spec's per-row `from` block
verbatim — `heading { yPercent: 100, rotation: 5 }`, `serifAccent { yPercent: 100, skewY: 4,
opacity: 0 }`, `paragraph { yPercent: 120, opacity: 0 }`, `eyebrow { y: 6, opacity: 0 }`,
`timelineEntry { y: 24, opacity: 0 }` — and `SplitReveal` spreads `REVEAL_FROM[resolved]` into both
branches. The heading's `mask: 'lines'` is no longer inert: its lines travel a full line-height, which
is what makes the mask read as a mask. `phase-03-primitives` gained assertion 5, which compares every
row's `from` key set and values **and** its `timing` block (`duration` for all five, `stagger` in
whichever of the spec's two shapes the row declares) against `docs/mockup-spec.json` read at run time.
Proven load-bearing: a captured RED mutant (`eyebrow: { y: 7 }`) printed
`PRIMITIVES-FAIL eyebrow.from.y: expected the spec's 6, measured 7`, then the mutant was reverted.

### WR-02: `SERIF_ACCENT_REVEAL.skewY` and `HEADING_REVEAL.trigger` were declared but never applied

**Files modified:** `src/lib/motion/tokens.ts`, `src/components/motion/split-reveal.tsx`,
`scripts/probe/phase-03-primitives.ts`
**Commit:** `588bacf` (the skew landed in `839676d`, as part of the same per-variant `from` geometry)
**Applied fix:** the skew now reaches a tween — `REVEAL_FROM.serifAccent.skewY = 4` is spread into the
serif accent's whole-element reveal — and the now-duplicated `SERIF_ACCENT_REVEAL.skewY` was deleted,
so the value has exactly one home. `HEADING_REVEAL.trigger` is parsed by a new module-private
`parseTrigger('top 82%, once')` → `{ start: 'top 82%', once: true }` and supplies the primitive's
ScrollTrigger `start`/`once` (the spec declares a trigger for `heading.reveal` only, and every Phase-3
variant fires at that same viewport position — the start value is byte-identical to the hand-built
string it replaces). Assertion 12 makes the token's consumer greppable. D-08 was honoured: the token
was **applied**, not dropped.

### WR-03: The reduced-motion `destroy()` branch was unreachable, and the probe asserted that dead path

**Files modified:** `src/providers/motion-provider.tsx`, `scripts/probe/phase-03-raf.ts`
**Commit:** `83d73a0`
**Applied fix:** `lenisRef` and the branch's `destroy()` call are gone; the effect's returned cleanup
is the single teardown. The probe's `assertDestroyInReducedBranch` was replaced by
`assertReducedMotionTeardown`, which asserts the branch returns **before** constructing an engine or
adding a ticker entry, and that the effect's cleanup contains exactly one each of
`gsap.ticker.remove(`, `lagSmoothing(LAG_SMOOTHING_MS, LAG_SMOOTHING_FRAMES)`,
`lenis.off('scroll', ScrollTrigger.update)` and `lenis.destroy()` — with `lenis.destroy()` appearing
exactly once in the file. Deleting the cleanup's destroy now turns the probe red.

### WR-04: `useGSAP` dependency arrays omitted every prop the callback reads

**Files modified:** `src/components/motion/reveal.tsx`, `src/components/motion/split-reveal.tsx`
**Commit:** `9d18455`
**Applied fix:** `dependencies: [reducedMotion, y, delay, threshold, once]` and
`dependencies: [fontsReady, reducedMotion, resolved]`. `revertOnUpdate: true` was already set, so the
revert-and-rebuild is what now happens.

### WR-05: `will-change` was cleared only in `onComplete`, so a killed tween leaked it permanently

**Files modified:** `src/components/motion/reveal.tsx`, `src/components/motion/split-reveal.tsx`
**Commit:** `98f1531`
**Applied fix:** `onInterrupt` clears the hint at all three tween sites, alongside `onComplete`. GSAP
fires `onInterrupt` on every kill/revert path (`Animation.kill` → `_interrupt`, which calls
`onInterrupt` whenever `progress() < 1`), which covers exactly the two cases the finding names: the
`useGSAP` revert on a reduced-motion flip and the context revert on unmount. The reviewer's preferred
alternative (passing `willChange` as a tween var) was **not** used: GSAP 3.13's core and CSSPlugin
contain no `willChange` handling at all (verified by grepping `gsap/dist/gsap.js`), so it would have
written an unknown property instead of managing the hint.

### WR-07: The split was never reverted or killed

**Files modified:** `src/components/motion/split-reveal.tsx`
**Commit:** `ad88d63`
**Applied fix:** a `splitRef` holds the `SplitText` instance, and the `useGSAP` callback returns a
cleanup that calls `splitRef.current?.revert()` and nulls it. GSAP's `Context` pushes a callback's
returned function into its revert list and runs it on every `kill(revert)`, so this runs on unmount
and on every dependency change, in the same teardown that reverts the tween. `revert()` is also what
removes the plugin's `document.fonts` `loadingdone` listener, so the leak the finding documents is
closed with it.

### WR-06: The demo surface put two ScrollTriggers on one section

**Files modified:** `src/app/[locale]/page.tsx`, `scripts/probe/phase-03-primitives.ts`
**Commit:** `ee37a37`
**Applied fix:** the redundant outer `Reveal` on shell 7 is gone (its import with it), so the footer's
`SplitReveal variant="eyebrow"` is that section's single trigger and the demo surface carries exactly
one ScrollTrigger per section — 6 total instead of 7. The probe's expectation was corrected from
`revealWraps === 1` to `revealWraps === 0` (see the corrected-expectations section below).

### IN-01: Declared tokens and exports with no consumer in `src/`

**File modified:** `src/components/motion/split-reveal.tsx`
**Commit:** `0bcd7d5`
**Applied fix:** `SPLIT_TIMING.parts` is gone from all five variants; the animated parts are derived
from the declared split type (`type.includes('lines') ? 'lines' : 'chars'`), so no variant carries a
`parts` value the non-split branch would never read and the two can never disagree.
`HEADING_REVEAL.trigger` and `SERIF_ACCENT_REVEAL.skewY` were wired rather than deleted (WR-02). The
deliberately deferred tokens (`LENIS_ANCHOR_*`, `MOTION_BUDGET_BYTES`, `HERO_DISPLAY_UNMASK_MS`,
`BLUR_*`, the `Ease` type, `setPhysicsBodyCount`, `fallback-matrix.ts`) were left in place, as the
finding allows. The `MOTION_BUDGET_BYTES` vs `phase-03-budget.ts` duplicate is **not** resolved here —
it is Phase 4's call, as the finding states.

### IN-02: Unused `statSync` import in the primitives probe

**File modified:** `scripts/probe/phase-03-primitives.ts`
**Commit:** `839676d` (the import line was already being edited for WR-01's `TOKENS_FILE` constant, so
the removal rides in that commit rather than earning a commit of its own)
**Applied fix:** `import { readFileSync, readdirSync } from 'node:fs'`.

### IN-03: One probe required a module from the motion layer

**Files modified:** `tsconfig.probe.json`, `scripts/probe/phase-03-fallback.ts`
**Commit:** `89601a1`
**Applied fix:** `tsconfig.probe.json`'s `include` now names `src/lib/motion/physics-registry.ts`
explicitly, so the emitted program covers that file intentionally rather than incidentally (verified:
`.next/gsd-probe/src/lib/motion/physics-registry.js` is emitted), and the probe header states the
coupling and what would change it.

### IN-04: The one-loop probe asserted subscriptions but not their paired teardowns

**File modified:** `scripts/probe/phase-03-raf.ts`
**Commit:** `fbc1f9c`
**Applied fix:** `gsap.ticker.remove(`, `lenis.off('scroll', ScrollTrigger.update)` and
`lagSmoothing(LAG_SMOOTHING_MS, LAG_SMOOTHING_FRAMES)` are each asserted exactly once at file scope,
in the same style as the existing listener pairs, and the probe prints the located teardown.

### IN-05: `DebugOverlay` did not follow CONVENTIONS (a)

**File modified:** `src/components/motion/debug-overlay.tsx`
**Commit:** `51c29b2`
**Applied fix:** the overlay takes `ComponentProps<'div'>`, spreads them onto the root and merges
`className` last through `cn(base, className)`, like `Reveal`/`SplitReveal`. The debug probe's counts
are unchanged (`z-90` once, `pointer-events-none` once, `aria-hidden` present, no frame source, no
query string in the markup).

### IN-06: `FALLBACK_MATRIX`'s type did not constrain the system axis

**Files modified:** `src/lib/motion/fallback-matrix.ts`, `scripts/probe/phase-03-fallback.ts`
**Commit:** `a076ab2`
**Applied fix:** the declaration is now keyed by system —
`export const FALLBACK_MATRIX: Record<FallbackSystem, FallbackRow>` — so a missing **or duplicated**
system is a compile error, which is the guarantee the module's header claims. `FallbackRow` is now
just `Record<FallbackAxis, string>` (the `system` cell is the key). Verified by mutant: deleting the
`dockMorph` entry produced `error TS2741: Property 'dockMorph' is missing …`, then the file was
restored. The probe's `matrixRows` parser reads the keyed record (the `system` cell from the key) and
the now-unused `objectBodies` helper was replaced by `objectBodyOf`.

## Corrected probe expectations

Two probe expectations were changed, and neither is a loosening:

1. **`phase-03-primitives`, demo surface (`ee37a37`):** `revealWraps === 1` → `revealWraps === 0`.
   The old expectation was **wrong** — it pinned the violating shape. Shell 7 carried a `Reveal`
   around a footer whose `SplitReveal` already creates a trigger on the same section, so the assertion
   was enforcing 2 ScrollTriggers against the spec's `performanceBudget.rules` ("one ScrollTrigger per
   section"). The corrected expectation is the spec's rule.
2. **`phase-03-raf`, refresh needle (`7b173fe`):** `ScrollTrigger.refresh()` → `ScrollTrigger.refresh(`.
   The zero-argument needle was right for the old unguarded call; the provider now uses the deferred
   form, so the needle moved to the invocation form. The assertion is still "exactly one
   trigger-recompute refresh call in the provider" — the argument changed, the count did not.

## Budget

| Figure | Baseline (before fixes) | After all fixes |
|---|---|---|
| Third-party subtotal (five pinned artifacts) | 55,998 | 55,998 |
| Own-module total, comment-stripped | 4,653 | **4,955** |
| Total | 60,651 | **60,953** |
| Ceiling (60 KB × 1024, parsed from the spec) | 61,440 | 61,440 |
| Headroom | 789 | **487** |

**Within the ceiling — green, and no reduction was needed.** No ceiling was widened, no artifact
deleted and no probe loosened to get there. The +302 own-module bytes are the cost of the guards, the
teardown and the assertions; the honest note for Phase 4 is that headroom is now **0.79 % of the
ceiling** (it was 1.28 % before this pass), and the only lever left is the phase's own code size.
(Note for reproducibility: the own-module figure gzips the files as they are on disk, so a CRLF/LF
difference moves it by a byte per line — the numbers above are from the same checkout state the
commits were verified in.)

## Findings deliberately not fixed

None were skipped. Two adjacent items were deliberately left alone because they are out of this
pass's scope and the review says so:

- **`MOTION_BUDGET_BYTES` vs `phase-03-budget.ts`'s re-derived ceiling** — IN-01 asks for one source
  "before Phase 4", not now.
- **`.planning/WINDOWS.md` entry 11** — left `open`. Closing it requires the browser re-run described
  under CR-01; a text-only probe cannot settle it, and marking it fixed without that re-run would
  claim more than this pass can prove.

---

_Fixed: 2026-10-17T16:20:00Z_
_Fixer: the agent (gsd-code-fixer)_
_Iteration: 1_
