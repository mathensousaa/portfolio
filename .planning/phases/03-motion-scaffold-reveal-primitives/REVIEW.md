---
phase: 03-motion-scaffold-reveal-primitives
reviewed: 2026-10-17T13:05:00Z
depth: deep
files_reviewed: 20
files_reviewed_list:
  - docs/CONVENTIONS.md
  - package.json
  - scripts/probe/phase-03-raf.ts
  - scripts/probe/phase-03-budget.ts
  - scripts/probe/phase-03-props.ts
  - scripts/probe/phase-03-primitives.ts
  - scripts/probe/phase-03-fallback.ts
  - scripts/probe/phase-03-debug.ts
  - scripts/probe/run.cjs
  - src/app/[locale]/layout.tsx
  - src/app/[locale]/page.tsx
  - src/components/motion/debug-overlay.tsx
  - src/components/motion/reveal.tsx
  - src/components/motion/split-reveal.tsx
  - src/globals.css
  - src/lib/motion/eases.ts
  - src/lib/motion/fallback-matrix.ts
  - src/lib/motion/physics-registry.ts
  - src/lib/motion/tokens.ts
  - src/providers/motion-provider.tsx
findings:
  critical: 1
  warning: 7
  info: 6
  total: 14
status: findings
---

# Phase 03: Code Review Report

**Reviewed:** 2026-10-17T13:05:00Z
**Depth:** deep
**Files Reviewed:** 20
**Status:** findings

## Summary

Scope was derived from the phase's own git range (`82bb503..HEAD` on `src/`, `scripts/probe/`,
`docs/CONVENTIONS.md`, `package.json`) cross-checked against the file lists in
`03-01-SUMMARY.md` … `03-05-SUMMARY.md`. The two sets agree; no `files` config block and no
`<structural_findings>` payload were supplied, so no structural section appears below.

The scaffold is, on the whole, unusually disciplined: the Lenis/ticker wiring matches the spec's
`wiring` verbatim, `gsap.registerPlugin` is a two-name allowlist with a stated reason, the ease
registry is a real closed set with the spec's own CSS-bearing subset, `tokens.ts` is directive-free
and genuinely holds every timing number the primitives read, the reduced-motion value is resolved
once through `useSyncExternalStore` with a live `change` listener, and the semantic-token rules of
CONVENTIONS (b) are honoured on all seven shells (cream → `text-muted-on-cream`, green →
`text-tertiary-foreground`). The `?debug=1` surface is clean: flag read in an effect, no query string
ever rendered, `aria-hidden` + `pointer-events-none`, `z-90` on the layer CONVENTIONS (e) documents,
and nothing sensitive exposed. `SplitText.split()` self-reverts (`this.isSplit&&this.revert()`), so
the re-split path cannot nest wrappers — I checked that rather than assuming it.

The defects cluster in two places. First, the primitives' `from` geometry: every variant animates
`{ y: 24, opacity: 0 }` where the approved spec declares per-row `yPercent`/`rotation`/`y` blocks, and
two tokens declared for exactly that purpose (`SERIF_ACCENT_REVEAL.skewY`, `HEADING_REVEAL.trigger`)
never reach a tween — including one the phase's own SUMMARY asserts *is* applied. Second, the
lifecycle: the reduced-motion destroy branch is unreachable, the split is never reverted, and the
provider's refresh policy fires unguarded from `document.fonts.ready`/image `load`.

---

## Narrative Findings (AI reviewer)

The severity sections below are this review's own narrative findings from direct code reading
(including cross-file tracing of the provider → primitive → GSAP/Lenis call chains).

## Critical Issues

### CR-01: The reverse reduced-motion toggle throws during trigger re-creation at a scrolled position

**File:** `src/providers/motion-provider.tsx:98-103` (contributing), `src/providers/motion-provider.tsx:27`,
`src/components/motion/split-reveal.tsx:199-203,225-264`

**Issue:** This is the defect already recorded in `03-RENDERED-EVIDENCE.md` Read 3b and
`.planning/WINDOWS.md` entry 11 — reported here with severity classification and the mechanism the
phase's own code supports, not rediscovered. On `reduce` → `no-preference` while the document is
scrolled past the later reveals, `TypeError: Cannot read properties of undefined (reading 'end')` is
thrown at `ScrollTrigger.refresh` via `ScrollTrigger.init`, inside a `gsap.from`-created scroll
trigger, and the locale error boundary replaces the page. Reproduces in dev and prod; clean at 0/800/
1500, failing at 3000 and at the bottom of a 5512px document; a reload recovers.

The mechanism the phase owns: every primitive's `useGSAP` declares `reducedMotion` as a dependency
with `revertOnUpdate: true`, so the reverse toggle tears the context down and **re-creates** every
trigger in one commit (`reveal.tsx:78`, `split-reveal.tsx:266`). Those triggers are created with
`once: true` (`reveal.tsx:74`, `split-reveal.tsx:202`) at a scroll position where their recorded
start has already passed, so each self-completes during its own initialisation refresh, while
`ScrollTrigger.defaults({ invalidateOnRefresh: true })` is applied globally (`motion-provider.tsx:27`)
and forces the refresh to reread recorded start/end values. In the same commit the provider's refresh
policy (`motion-provider.tsx:98-103`) calls `ScrollTrigger.refresh()` from `document.fonts.ready` and
from each pending image's `load` with **no re-entrancy guard and no deferral**. The throw lands on a
refresh pass that walks a trigger whose bounds are no longer recorded. I could not pin the exact GSAP
internal frame (the stack is minified) — what I can state is that the crash requires all three of:
re-creation with the start already passed, `once: true`, and a refresh running concurrently with
creation. `03-RENDERED-EVIDENCE.md` §7b independently confirms the re-creation path alone (forced
teardown at the bottom) reproduces the same failure, which is the sharpest available evidence that the
re-creation path — not the OS toggle itself — is the trigger.

**Fix:** at minimum, guard the refresh policy and stop refreshing during creation:

```ts
// motion-provider.tsx — defer every refresh to the next tick and skip it while ScrollTrigger is mid-refresh
function refreshTriggers() {
  if (ScrollTrigger.isRefreshing) {
    requestAnimationFrame(() => ScrollTrigger.refresh())   // deferred, never nested
    return
  }
  ScrollTrigger.refresh()
}
```

and stop creating one-shot triggers whose start has already passed — either drop `once: true` in favour
of `toggleActions: 'play none none none'` (the trigger stays alive and re-reads cleanly), or guard the
creation: `if (ScrollTrigger.isInViewport(target) === false)` skip, or set
`scrollTrigger: { ..., invalidateOnRefresh: false }` explicitly on the re-creatable primitives while
keeping the global default for Phases 4-8. This is a named follow-up already, so the fix belongs in the
gap-closure plan; it must not be closed as "known" without a test that pins the sequence.

## Warnings

### WR-01: Every variant animates `{ y: 24, opacity: 0 }` where the spec declares per-row `from` geometry

**File:** `src/components/motion/split-reveal.tsx:240-247` (and `208-221` for the non-split branch),
`src/lib/motion/tokens.ts:121-127`

**Issue:** The spec's `textSystem.primitives` rows each carry their own `from` block:
`heading.reveal` → `{ yPercent: 100, rotation: 5 }`, `paragraph.reveal` → `{ yPercent: 120, opacity: 0 }`,
`eyebrow.reveal` → `{ y: 6, opacity: 0 }`, `heading.serifAccent` → `{ yPercent: 100, skewY: 4, opacity: 0 }`.
The implementation animates `y: REVEAL_DEFAULTS.y` (24px) plus `opacity: 0` for **all** of them. Two
consequences beyond fidelity: (a) the heading's `mask: 'lines'` (an overflow-hidden wrapper per line) is
**inert** at a 24px offset — a masked line only reads as a mask if the line travels at least its own
height, which is what `yPercent: 100` supplies, so the flagship masked reveal renders as an ordinary
24px slide; (b) `03-03-SUMMARY.md:340` states the design choice, so it is disclosed, but D-10's claim
that "each spec row's `from`/`timing` block then has exactly one home" is not true of the shipped code,
and `phase-03-primitives.ts` compares only `split` and `mask` (`:387-417`), so no probe can catch it.

**Fix:** move the per-row geometry into `tokens.ts` and read it per variant, e.g.
`HEADING_REVEAL = { duration: 1, charStagger: 0.02, lineStagger: 0.08, yPercent: 100, rotation: 5 }`
and animate `tl.from(self.lines, { yPercent: HEADING_REVEAL.yPercent, rotation: HEADING_REVEAL.rotation, ... })`;
same for `PARAGRAPH_REVEAL.yPercent = 120` and `EYEBROW_REVEAL.y = 6`. Then extend
`phase-03-primitives.ts` to compare each row's `from`/`timing` block against the spec, so the claim has
an assertion behind it.

### WR-02: `SERIF_ACCENT_REVEAL.skewY` and `HEADING_REVEAL.trigger` are declared but never applied

**File:** `src/lib/motion/tokens.ts:52,56-61`; consumers `src/components/motion/split-reveal.tsx:129-135,201-203`

**Issue:** `SERIF_ACCENT_REVEAL.skewY: 4` is the spec's own `heading.serifAccent.from.skewY`, and
`03-03-SUMMARY.md:383` states as the resolution of deviation 4: "The serif accent's skew is read from
`SERIF_ACCENT_REVEAL.skewY`, so the `skew` category is token-sourced as Task 2's acceptance requires."
That is false — `grep -rn skewY src/` returns only the declaration in `tokens.ts:60`; the non-split
branch (`split-reveal.tsx:208-221`) passes `y`, `opacity`, `duration`, `delay`, `ease` and nothing else.
So the serif accent ships without the skew the spec (and the deviation record) says it has, and the
token is dead. The same holds for `HEADING_REVEAL.trigger: 'top 82%, once'` (`tokens.ts:52`), which no
consumer parses — `split-reveal.tsx:201` rebuilds the start from `REVEAL_DEFAULTS.threshold` and passes
`once: true` literally, so D-08's "trigger" value has no home.

**Fix:** apply the skew in the non-split branch
(`gsap.from(target, { y: REVEAL_DEFAULTS.y, opacity: 0, skewY: SERIF_ACCENT_REVEAL.skewY, ... })`), or
delete the token and correct the SUMMARY claim. For `trigger`, either parse it (one place that turns
`'top 82%, once'` into `{ start, once }`) or drop it from `tokens.ts` — a declared spec value that no
code reads is the failure mode D-08 exists to prevent.

### WR-03: The reduced-motion destroy branch is unreachable, and the probe asserts that dead path

**File:** `src/providers/motion-provider.tsx:82-86` (branch) and `:105-113` (cleanup);
`scripts/probe/phase-03-raf.ts:347-374`

**Issue:** `lenisRef` is written only in the effect body (`:89`) and nulled in the cleanup (`:111`). On
a `false → true` transition React runs the previous cleanup **before** the new effect body, so by the
time `if (prefersReducedMotion)` executes, `lenisRef.current` is always `null` and
`lenisRef.current?.destroy()` is a no-op in every reachable sequence — including Strict Mode's
double-invoke, where the second mount's cleanup already nulled it. The engine is in fact destroyed by
`lenis.destroy()` in the cleanup, which is correct; the branch's call is defensive dead code. The
integrity problem is the assertion: `phase-03-raf.ts` locates `destroy()` **positionally inside the
branch** and asserts the branch returns without a ticker entry — so criterion 2's assertion passes on a
path that never runs, while the call that actually tears the engine down (`lenis.destroy()` at `:110`)
is asserted by nothing. Deleting `lenis.destroy()` from the cleanup keeps the probe green and leaves a
live engine under reduced motion.

**Fix:** drop `lenisRef` and the branch's destroy call entirely (the cleanup is the single teardown), and
re-point the probe at the effective path: assert `lenis.destroy()` appears exactly once in the effect's
returned cleanup, paired with `gsap.ticker.remove(`, `lenis.off('scroll', ScrollTrigger.update)` and the
`lagSmoothing(LAG_SMOOTHING_MS, LAG_SMOOTHING_FRAMES)` restore.

### WR-04: `useGSAP` dependency arrays omit every prop the callback reads

**File:** `src/components/motion/reveal.tsx:78`, `src/components/motion/split-reveal.tsx:266`

**Issue:** `Reveal`'s callback closes over `y`, `delay`, `threshold` and `once` but declares
`dependencies: [reducedMotion]`; `SplitReveal`'s closes over `resolved` (the resolved `variant`) but
declares `dependencies: [fontsReady, reducedMotion]`. A parent that changes any of those props gets no
new animation and no reverted old one — the element keeps the tween built from the first render's
values. `variant` is the sharpest case: `SplitReveal`'s split type, mask, timing and ease are all keyed
off `resolved`, so a variant change silently keeps the previous variant's split config. `react-hooks/
exhaustive-deps` cannot see through `useGSAP`, so lint will not catch this.

**Fix:** include every read prop:
`dependencies: [reducedMotion, y, delay, threshold, once]` and
`dependencies: [fontsReady, reducedMotion, resolved]`. With `revertOnUpdate: true` already set, the
revert-and-rebuild is exactly what should happen.

### WR-05: `will-change` is cleared only on `onComplete`, so an interrupted tween leaks it permanently

**File:** `src/components/motion/reveal.tsx:65-70`, `src/components/motion/split-reveal.tsx:214-219,232-237`

**Issue:** `will-change: transform` is set imperatively in `onStart` and cleared only in `onComplete`.
When the tween is killed rather than completed — which is precisely what the reduced-motion toggle does
via `useGSAP`'s `revertOnUpdate`, and what a route change does on unmount — `onComplete` never fires, so
`target.style.willChange = 'transform'` persists for the life of the element. That contradicts the
spec's `performanceBudget.rules` ("will-change applied only during the active tween, then removed") and
the doc comment on `WILL_CHANGE_DURING_TWEEN` ("only for the duration of an active tween"). GSAP's
`context.revert()` does not undo it, because the property was written directly to `style`, not through
GSAP.

**Fix:** let GSAP own it — pass `willChange: WILL_CHANGE_DURING_TWEEN` as a tween var (GSAP applies and
removes it around the animation, and reverts it with the context), or clear it in `onInterrupt` as well
as `onComplete`.

### WR-06: The demo surface puts two ScrollTriggers on one section, against the spec's own budget rule

**File:** `src/app/[locale]/page.tsx:55-65`; asserted into that shape by
`scripts/probe/phase-03-primitives.ts:476-486`

**Issue:** `performanceBudget.rules` states "one ScrollTrigger per section". Shell 7 nests a
`SplitReveal variant="eyebrow"` inside a `Reveal`, and both create a scroll trigger on the same section
(`reveal.tsx:71-75` triggers on the outer div, `split-reveal.tsx:199-203` on the inner `<p>`), so shell 7
carries 2 of the 7 live triggers that `03-RENDERED-EVIDENCE.md` Read 7a measured at load. Shell 1 carries
0. The probe asserts exactly "6 split wraps … and 1 generic wrap", i.e. the violating shape is now
pinned by an assertion, so the rule cannot be satisfied without editing the probe too.

**Fix:** drop the redundant outer `Reveal` on shell 7 (the `SplitReveal` already reveals its own target),
or wrap only the footer's non-split content and let the `SplitReveal` be the section's single trigger.
Update the probe's demo-surface expectation in the same edit.

### WR-07: The split is never reverted or killed, so the phase's stated revert rule is unimplemented

**File:** `src/components/motion/split-reveal.tsx:225-264` (and `:266`)

**Issue:** `SplitText.create(...)`'s return value is discarded, and nothing calls `revert()` or `kill()`
on it — not on unmount, not when `reducedMotion` goes true. `useGSAP`'s `revertOnUpdate`/automatic revert
covers the GSAP context (tweens, timelines, ScrollTriggers, recorded inline styles); it does **not**
cover SplitText's DOM mutation. D-12 states that "`useGSAP`'s automatic revert on unmount satisfies the
spec rule 'revert splits on route change / unmount'"; it does not. I verified in
`node_modules/gsap/dist/SplitText.min.js` that the `autoSplit` font listener is registered as
`document.fonts.addEventListener('loadingdone', this._split)` and is removed **only** inside
`revert()` (`_==null||_.removeEventListener("loadingdone",this._split)`), so each split that is never
reverted leaves a `document.fonts` listener holding the instance and the (possibly detached) elements,
and a later `loadingdone` re-enters `_split` on a node that is no longer in the document.

**Fix:** hold the instance and tear it down in the same place the context is torn down:

```ts
const splitRef = useRef<SplitText | null>(null)
// in the effect:
splitRef.current = SplitText.create(target, { ... })
return () => { splitRef.current?.revert(); splitRef.current = null }
```

(or use `useGSAP`'s `contextSafe`/`cleanup` support to run the revert inside the same context).

## Info

### IN-01: Declared tokens and exports with no consumer in `src/`

**File:** `src/lib/motion/tokens.ts:33,36,52,60,82,85,88,111`; `src/lib/motion/eases.ts:26`;
`src/lib/motion/physics-registry.ts:27`; `src/components/motion/split-reveal.tsx:151`

**Issue:** `LENIS_ANCHOR_OFFSET`, `LENIS_ANCHOR_DURATION`, `MOTION_BUDGET_BYTES`,
`HERO_DISPLAY_UNMASK_MS`, `BLUR_CAP_PX`, `BLUR_MIN_VIEWPORT_PX`, the `Ease` type and
`setPhysicsBodyCount` have no reader in `src/` (each is documented as a later-phase consumer, which is
legitimate); `fallback-matrix.ts` likewise has no `src/` importer. `HEADING_REVEAL.trigger` and
`SERIF_ACCENT_REVEAL.skewY` are the two that are not merely deferred — see WR-02.
`SPLIT_TIMING.timelineEntry.parts = 'chars'` is dead too: `timelineEntry` declares no split type, so the
non-split branch returns before `timing.parts` is read.

**Fix:** no action required for the deliberately deferred ones; delete or wire `HEADING_REVEAL.trigger`,
`SERIF_ACCENT_REVEAL.skewY` and `timelineEntry.parts`. Note that `MOTION_BUDGET_BYTES` duplicates a
number `phase-03-budget.ts:176-186` re-derives from the spec — pick one source before Phase 4.

### IN-02: Unused import in the primitives probe

**File:** `scripts/probe/phase-03-primitives.ts:47`

**Issue:** `statSync` is imported from `node:fs` and never used (`grep -c statSync` → 1, the import
line). `tsconfig.probe.json` sets neither `noUnusedLocals` nor `noUnusedParameters`, so nothing catches
it.

**Fix:** `import { readFileSync, readdirSync } from 'node:fs'`.

### IN-03: One probe requires a module from the motion layer, contrary to the text-only constraint

**File:** `scripts/probe/phase-03-fallback.ts:40-44`

**Issue:** The five other new probes are text/artifact-only; this one `require`s
`@/lib/motion/physics-registry`. It is safe today (that module is directive-free and import-free) and the
header discloses it, but it makes the probe's compile depend on `src/`: `tsconfig.probe.json`'s `include`
covers only `scripts/probe/**/*.ts`, so this import silently pulls `src/lib/motion/physics-registry.ts`
into the emitted program. Phase 5 is the phase that will add code to that file; if it gains any import,
the probe's "never loads the motion layer" property is gone.

**Fix:** keep the execution round-trip (it is the strongest available evidence that the setter works),
but state the coupling in the probe header and add the path to `tsconfig.probe.json`'s `include` so the
emitted program is intentional rather than incidental.

### IN-04: The one-loop probe asserts subscriptions but not their paired teardowns

**File:** `scripts/probe/phase-03-raf.ts:73-81,483-494`

**Issue:** The change and load listeners are asserted as add/remove pairs, but the two subscriptions the
one-loop rule actually turns on are not: `gsap.ticker.add(` is counted with no matching
`gsap.ticker.remove(`, `lenis.on('scroll', …)` with no matching `lenis.off('scroll', …)`, and
`lagSmoothing(0)` with no assertion that the cleanup restores the ticker's documented defaults. Deleting
any of the three teardowns keeps the probe green.

**Fix:** add the three paired assertions in the same style the listener pairs already use.

### IN-05: `DebugOverlay` does not follow CONVENTIONS (a)

**File:** `src/components/motion/debug-overlay.tsx:84-94`

**Issue:** CONVENTIONS (a) requires every primitive to import `cn`, spread component props and merge
`className` last. `DebugOverlay` takes no props, has no `className`, and does not use `cn`, unlike
`Reveal`/`SplitReveal` which both do. Low impact (dev-only, mounted without props), but the file is a
component and the convention is binding.

**Fix:** accept `className` and render `className={cn('pointer-events-none fixed inset-0 z-90 …', className)}`.

### IN-06: `FALLBACK_MATRIX`'s type does not constrain the system axis

**File:** `src/lib/motion/fallback-matrix.ts:46,54`

**Issue:** `FallbackRow = Record<FallbackAxis, string> & { system: FallbackSystem }` makes every *axis*
mandatory — the stated goal — but the array's annotation `readonly FallbackRow[]` permits a duplicated or
missing `system` row (dropping the `dockMorph` row compiles). Only `phase-03-fallback.ts`'s set equality
(`:418-422`) catches it, so the compile-time guarantee the module's header claims is half-present.

**Fix:** if the compile-time half matters, key the declaration by system:
`Record<FallbackSystem, Record<FallbackAxis, string>>` and derive the array, which makes a missing system
a type error.

---

_Reviewed: 2026-10-17T13:05:00Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: deep_
