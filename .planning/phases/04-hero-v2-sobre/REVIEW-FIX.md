---
phase: 04-hero-v2-sobre
fixed_at: 2026-10-17T22:10:00Z
review_path: .planning/phases/04-hero-v2-sobre/REVIEW.md
iteration: 1
findings_in_scope: 11
fixed: 11
skipped: 0
status: all_fixed
---

# Phase 4: Code Review Fix Report

**Fixed at:** 2026-10-17T22:10:00Z
**Source review:** `.planning/phases/04-hero-v2-sobre/REVIEW.md`
**Iteration:** 1

**Summary:**
- Findings in scope: 11 (1 critical, 4 warnings, 6 info)
- Fixed: 11
- Skipped: 0

All fixes landed in the main checkout (`workflow.use_worktrees` is `false` — no isolated worktree was
created). Every gate number below was measured in that checkout.

**Canonical chain after the last fix (`rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe`):**

```console
===TSC OK===        (npx tsc --noEmit, clean)
===LINT OK===       ✔ No ESLint warnings or errors
===BUILD OK===      ✓ Compiled successfully
===PROBETSC OK===   (npx tsc -p tsconfig.probe.json, clean)
phase-03-budget total 61358 ceiling 61440 headroom 82 (own files 8)
✓ all 17 probes passed
```

The budget is **unchanged** at `total 61358 / ceiling 61440 / headroom 82`. No charged path
(`src/lib/motion/**`, `src/components/motion/**`, `src/providers/motion-provider.tsx`) was edited; the
ceiling was not widened, no artifact was deleted, and no pre-existing probe expectation was loosened.

## Fixed Issues

### CR-01: `stopBreath()` left the mid/core layers at a residual scale and opacity forever

**Files modified:** `src/components/sections/hero-flashlight.tsx`, `scripts/probe/phase-04-hero.ts`, `.planning/phases/04-hero-v2-sobre/04-05-SUMMARY.md`
**Commit:** `d6900ef`
**Applied fix:** `stopBreath()` now calls `breath.revert()` (GSAP 3.13's `Animation.revert`, which
restores the pre-tween values and then kills the tween) instead of `breath.kill()`. `revert()` is
surgical — it restores only the props the breath tween recorded (`scale`, `opacity`) and leaves the
coarse-pointer drift's `xPercent`/`yPercent` untouched. A new `phase-04-hero` clause 11 pins the
teardown (the leaf must call `breath.revert()` and must not carry a bare `breath.kill()`), shown RED
against the pre-fix source.

**Read-H residue adjudication (was unadjudicated).** `04-RENDERED-EVIDENCE.md`'s read H recorded
`H_afterMove {"opacity":"0.9718", …}` but never adjudicated it, and it was **not** one of the four
residues `04-VERIFICATION.md` accepted. `0.9718` is the killed breath's mid-flight opacity — neither
the breath's start (`0.85`) nor its rest (`1`) — so this is a **real defect, not an acceptable
residue**: the same class as G1 (an animated target not returned to its rest state), with a decorative
rather than functional blast radius (the breath scales the layer *box* about its centre, `0.96`→`1.04`,
up to ~23px off the base glyphs at a 1152px box width). The adjudication is now recorded explicitly in
`04-05-SUMMARY.md` (the plan that owns read H) under "CR-01 — the read-H residue, adjudicated".

**Verification tier:** `requires human verification` — the fix is a semantic change (a teardown path),
and the review's re-take ("the read-H pointer-move sample must read `opacity: 1`, `transform: none`")
is a live-browser read that this fixer did not take. The mechanism is pinned structurally by probe
clause 11; the **live read-H re-take is owed** to the verifier phase.

### WR-01: The entrance replayed on any client-side re-entry to the home route

**Files modified:** `src/components/sections/entrance-screen.tsx`, `scripts/probe/phase-04-entrance.ts`
**Commit:** `0405fe8` (clause tightened in `e614982`)
**Applied fix:** the runtime play/skip decision now agrees with the pre-paint decision — `if (hasVisited()) { document.documentElement.dataset.entrance = ENTRANCE_SKIP; return }` — so a client-side remount inside the same session (the language switcher's `router.push(pathname, { locale })`, a future in-app link to `/`) skips *and* turns the CSS gate off, rather than rebuilding the timeline and repainting the curtain for another ~2.4s against `entranceSequence.rules[0]` and D-09. A new `ENTRANCE_SKIP = 'skip'` section-local constant carries the value. `phase-04-entrance` clause 8 pins it.

### WR-02: The `data-entrance='play'` gate failed *dark*

**Files modified:** `src/app/[locale]/layout.tsx`, `src/components/sections/hero-constants.ts`, `scripts/probe/phase-04-entrance.ts`
**Commit:** `21d3c2f` (clause tightened in `e614982`)
**Applied fix:** `ENTRANCE_GATE_SCRIPT` now arms a self-heal timer —
`setTimeout(function(){document.documentElement.dataset.entrance='skip'},${ENTRANCE_GATE_SAFETY_MS})` —
so the gate is released independently of the animation. A hydration error, a failed chunk or a throw
inside `useGSAP` can no longer leave the opaque `z-85` curtain covering the page permanently. The
bound is the new section-local `ENTRANCE_GATE_SAFETY_MS = 4000` (interpolated, not transcribed;
CONVENTIONS (c)), chosen past the ~2.4s entrance plus the effect's build time. **The pre-paint property
is intact** — the attribute is still written synchronously before first paint; only the timer is
deferred, and after a normal entrance it is a no-op (the curtain is already wiped). A CSS-side fallback
was considered and rejected: `display` keyframe animation support is uneven, and the inline timer is
the mechanism that actually covers the stalled-client case the finding names.

### WR-03: A remote `avatarUrl` threw inside `next/image` and bypassed the placeholder

**Files modified:** `src/components/sections/about-portrait.tsx`, `scripts/probe/phase-04-about.ts`
**Commit:** `7398275`
**Applied fix:** the `<Image>` is now gated on a source the config can actually serve —
`const isServable = !avatarUrl ? false : avatarUrl.startsWith('/')` — and the render condition is
`avatarUrl && !failed && isServable`. A remote `src` now degrades to the documented dashed placeholder
instead of throwing `Invalid src prop … hostname not configured` *during render* (before `onError` can
fire) and replacing the page with the locale error boundary. The file header's inverted claim ("`next/image`
can only ever resolve a local source") was corrected, and the `phase-04-about` clause now pins the
same-origin guard. `phase-04-about`'s `remotePatterns`-absent assertion is untouched — when the real
asset lands, add the host to `images.remotePatterns` and relax `isServable` in the same edit.

### WR-04: The stillness gate could never fire from `idle`

**Files modified:** `src/components/sections/hero-flashlight.tsx`, `scripts/probe/phase-04-hero.ts`
**Commit:** `4a3579a`
**Applied fix:** the gate callback's guard is now `if (state === 'tracking' || state === 'idle')`, so
the timer armed at setup (where the state is still `idle`) can actually start the breath. A visitor who
loads the page and never moves the pointer now gets the breath after the 4s gate — criterion 2's "after
4s of stillness it breathes". The coarse-pointer branch is unaffected (it never arms the timer). Probe
clause 11 pins the absence of the `state !== 'tracking'` early-return, shown RED against the mutant.

### IN-01: An unreachable guard in the hero probe

**Files modified:** `scripts/probe/phase-04-hero.ts`
**Commit:** `236febc`
**Applied fix:** the dead `breathSeconds === gateSeconds && !constants.includes('breathDurationMs:')`
conjunction (which short-circuited on every passing run) is replaced by a loop that asserts each of
`idleStillnessGateMs:` and `breathDurationMs:` is declared **exactly once** — a property that can
actually go RED (token removed, renamed or duplicated). Shown RED by renaming `idleStillnessGateMs:`.

### IN-02: The ring's low-end tokens were transcribed, not spec-read

**Files modified:** `scripts/probe/phase-04-hero.ts`
**Commit:** `da88d1d`
**Applied fix:** added `fallbackRow()`, which resolves `interactionArchitecture.fallbackMatrix` (an
array keyed by `system`) by `find`, and captured `(\d+)fps` / `for (\d+)s` out of the `cursorSystem`
row's `lowEnd` cell ("never mounts if frames < 50fps for 1s"). The probe now asserts `hero-constants.ts`
declares `RING_FPS_FLOOR = 50` and `RING_FPS_SAMPLE_MS = 1000` as spec-derived values — the last
transcribed number in the phase. Shown RED by mutating the constant to `RING_FPS_FLOOR = 55`.

### IN-03: Four `from` tweens retained the inference pattern G1 was fixed for

**Files modified:** `src/components/sections/entrance-screen.tsx`
**Commit:** `7321279` (comment-only; shares IN-04's commit — see the commit-mapping note below)
**Applied fix:** the review offered two options; the **header-comment** option was taken (the `fromTo`
conversion of all four steps is a larger, higher-risk change to the entrance timeline the G1 read
already covers). A new "Why the other four steps keep a bare `from`" section records that the inference
is safe *only* because those four target sets carry no CSS transition, names the nav group's `Button`
(`src/components/ui/button.tsx`'s `transition-all`) as the counter-example, and states that a future
class adding a transition to any of them re-opens the G1 class and must move that step to `fromTo`.

### IN-04: Two bare `1000` conversions where the file already names the constant

**Files modified:** `src/components/sections/hero-constants.ts`, `src/components/sections/entrance-screen.tsx`, `src/components/sections/hero-flashlight.tsx`, `src/components/sections/hero-pointer-overlay.tsx`
**Commit:** `7321279`
**Applied fix:** `MS_PER_SECOND = 1000` is now exported from the section-local `hero-constants.ts`;
`entrance-screen.tsx`'s private copy is replaced by the import, and `hero-flashlight.tsx`
(`breathDurationMs / MS_PER_SECOND`) and `hero-pointer-overlay.tsx` (`sampledMs / MS_PER_SECOND`) use
it too. `hero-pointer-overlay.tsx`'s `Math.round(HERO_GLOW.alpha * PERCENT_BASE)` reuses `tokens.ts`'s
existing `PERCENT_BASE` (imported, so the charged module is byte-untouched).

### IN-05: `t.raw('paragraphs')` was asserted, not guarded

**Files modified:** `src/components/sections/about.tsx`
**Commit:** `1d4a46b`
**Applied fix:** `const paragraphs = (t.raw('paragraphs') as unknown[]).filter((paragraph): paragraph is string => typeof paragraph === 'string')`.
A short or malformed payload now degrades to fewer paragraphs instead of a blank line. **The review's
literal `paragraphs.map(...)` was deliberately not used**: `phase-04-about` pins `about.tsx` at exactly
four `<Reveal>` leaves and four `duration={SOBRE_REVEAL.durationS}` passes, and mapping the two
paragraph Reveals would collapse that count to three — i.e. it would have *weakened* a probe to make
the fix pass. The two explicit `{paragraphs[0]}` / `{paragraphs[1]}` leaves are kept, which preserves
the pinned invariant while still guarding the type and the length.

### IN-06: The seam's fade-group start values rested on an undocumented ordering

**Files modified:** `src/components/sections/hero-seam.tsx`
**Commit:** `39c4ef9`
**Applied fix:** a comment at the fade group records the dependency the review asked to be made legible:
the entrance's `from` tweens carry GSAP's default `immediateRender: true`, so at timeline creation they
write inline `opacity: 0; visibility: hidden` onto the cue / lead / socials nodes, and the correct start
value is only read *after* the entrance settles (via `ScrollTrigger.defaults({ invalidateOnRefresh })`
plus the provider's deferred `fonts.ready` / image-load refreshes). A refresh landing inside the entrance
window (before ~1.64s) would record a start of `0` and flatten the fade group.

## Commit mapping

Each finding was committed atomically as `fix(04): …` except where noted. All 11 fixes are in history;
none was skipped or reverted.

| Finding | Commit | Files |
|---|---|---|
| CR-01 | `d6900ef` | `hero-flashlight.tsx`, `scripts/probe/phase-04-hero.ts`, `04-05-SUMMARY.md` |
| WR-01 | `0405fe8` | `entrance-screen.tsx`, `scripts/probe/phase-04-entrance.ts` |
| WR-02 | `21d3c2f` | `hero-constants.ts`, `src/app/[locale]/layout.tsx`, `scripts/probe/phase-04-entrance.ts` |
| WR-03 | `7398275` | `about-portrait.tsx`, `scripts/probe/phase-04-about.ts` |
| WR-04 | `4a3579a` | `hero-flashlight.tsx`, `scripts/probe/phase-04-hero.ts` |
| IN-01 | `236febc` | `scripts/probe/phase-04-hero.ts` |
| IN-02 | `da88d1d` | `scripts/probe/phase-04-hero.ts` |
| IN-03 | `7321279` | `entrance-screen.tsx` — **folded into IN-04's commit** (see below) |
| IN-04 | `7321279` | `hero-constants.ts`, `entrance-screen.tsx`, `hero-flashlight.tsx`, `hero-pointer-overlay.tsx` |
| IN-05 | `1d4a46b` | `about.tsx` |
| IN-06 | `39c4ef9` | `hero-seam.tsx` |
| WR-01/WR-02 clause tightening | `e614982` | `scripts/probe/phase-04-entrance.ts` |

**Two deliberate deviations from one-commit-per-finding, both disclosed:**
- **IN-03 folded into IN-04 (`7321279`).** IN-03's change is a comment-only addition to
  `entrance-screen.tsx` and IN-04 edits the same file; the two landed in one commit rather than being
  split by hunk. The commit message names IN-04 only — the IN-03 comment is in its diff.
- **A follow-up commit `e614982`** carries the tightened WR-01/WR-02 clauses. Those clauses were
  introduced by `0405fe8`/`21d3c2f`; their first draft could not fail (see the table below), so a
  corrective commit was added rather than amending a commit already below three later commits.

## Probe changes and RED captures

No pre-existing probe expectation was weakened, loosened or corrected. New clauses were added for
CR-01, WR-01, WR-02, WR-03 and WR-04; IN-01 and IN-02 replaced/fixed clauses that could not fail.

**Two of my own new clauses were found partly vacuous by their own RED capture and were tightened**
(commit `e614982`) — this is the "old expectation was wrong" note:

| Clause | First draft (wrong) | Why it could not fail | Corrected to |
|---|---|---|---|
| WR-01 (`phase-04-entrance` clause 8) | `entrance.includes('dataset.entrance')` | the *read* (`dataset.entrance !== ENTRANCE_PLAY`) already satisfies it, so removing the gate-skip write still passed | `entrance.includes('dataset.entrance = ENTRANCE_SKIP')` — the write itself |
| WR-02 (`phase-04-entrance` clause 6) | `layoutSource.includes('ENTRANCE_GATE_SAFETY_MS')` | the *import* alone satisfies it | `layoutSource.includes('ENTRANCE_GATE_SAFETY_MS})')` — the template interpolation |

**RED captures (each mutant reverted with `git checkout --`; tree clean afterwards):**

```console
# CR-01: breath.revert() -> breath.kill()
HERO-FAIL … 's breath teardown must call breath.revert() — a bare kill() leaves the mid/core layers at a residual scale/opacity forever (read H measured opacity 0.9718)
# WR-01: remove the gate-skip write
ENTRANCE-FAIL … 's play/skip decision does not consult hasVisited() and write the gate back to skip — a client-side remount would replay the entrance inside the same session (D-09)
# WR-02a: setTimeout -> timeoutRef
ENTRANCE-FAIL … 's entrance gate carries no self-heal timer — a stalled client would leave the opaque curtain covering the page permanently (WR-02)
# WR-02b: },${ENTRANCE_GATE_SAFETY_MS}) -> },4000)
ENTRANCE-FAIL … 's self-heal timer does not interpolate the section-local ENTRANCE_GATE_SAFETY_MS bound
# WR-03: startsWith('/') -> startsWith('http')
ABOUT-FAIL … does not gate the <Image> on a same-origin source — a remote avatarUrl would make next/image throw during render, bypassing the onError placeholder (WR-03)
# WR-04: restore the tracking-only guard
HERO-FAIL … 's stillness gate refuses to act from the idle state — the setup-time arm would be dead code and a motionless visitor would never see the breath after the 4s gate (HERO-02)
# IN-01: idleStillnessGateMs: -> idleStillnessGateMsRenamed:
HERO-FAIL … does not declare the spec's cursor and stillness tokens: the stillness gate (expected "idleStillnessGateMs: 4000")
# IN-02: RING_FPS_FLOOR = 50 -> 55
HERO-FAIL … does not declare the spec's low-end ring gate: the ring fps floor (expected "RING_FPS_FLOOR = 50")
```

## Invariants preserved

- `src/components/ui/` is **byte-untouched** (no finding required a change there; the WR-03 fix and the
  IN-04 `PERCENT_BASE` import both live outside it).
- `scripts/probe/phase-03-raf.ts` and `scripts/probe/phase-03-props.ts` are **untouched**; no new
  non-property tween-config key was written inline (no `clearProps`/`gsap.set` reset was used, precisely
  to avoid tripping the props allowlist's set equality — `breath.revert()` adds no config key).
- `src/lib/motion/fallback-matrix.ts` stays import-free.
- The entrance's `fromTo` + completion `clearProps`, the `[data-nav-item]` non-ancestor filter, the
  5-carrier rest state, `requestAnimationFrame(` absent from `src/`, the closed 7-entry import
  allowlist, and `MotionPathPlugin` registered nowhere are all still asserted and green.
- No locked decision (D-01..D-16) was contradicted; D-02's `LENIS_CONFIG` verbatim and D-16's G2
  deferral (ledger entry 16, owner Phase 7) stand — the anchor offset was **not** touched.
- The working tree holds no uncommitted fix changes; the only remaining modifications are the two
  pre-existing `.planning/**` files (`03-VERIFICATION.md`, `04-VERIFICATION.md`) and the untracked
  `REVIEW.md`, none of which this pass committed.

## Owed to the verifier phase

- **The live read-H re-take** (CR-01): the pointer-move sample must read `opacity: 1`,
  `transform: none`. This pass pinned the mechanism structurally but did not take a browser read.
- **A rendered re-read of the entrance** (WR-01/WR-02): the gate now clears to `skip` after the
  entrance settles, so M1's recorded `entranceAfter: "play"` is expected to read `skip`; the M1
  evidence file is a point-in-time record and was not rewritten.
- **The new `from`-inference comment** (IN-03) and the `fromTo` conversion it defers are a judgement
  call for the owner if the four `from` steps are ever touched again.

---

_Fixed: 2026-10-17T22:10:00Z_
_Fixer: the agent (gsd-code-fixer)_
_Iteration: 1_
