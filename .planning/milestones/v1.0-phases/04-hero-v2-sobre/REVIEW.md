---
phase: 04-hero-v2-sobre
reviewed: 2026-10-17T21:51:03Z
depth: standard
files_reviewed: 32
files_reviewed_list:
  - src/app/[locale]/page.tsx
  - src/app/[locale]/layout.tsx
  - src/globals.css
  - src/components/sections/hero.tsx
  - src/components/sections/hero-constants.ts
  - src/components/sections/hero-flashlight.tsx
  - src/components/sections/hero-pointer-overlay.tsx
  - src/components/sections/hero-seam.tsx
  - src/components/sections/about.tsx
  - src/components/sections/about-portrait.tsx
  - src/components/sections/about-cta.tsx
  - src/components/sections/entrance-screen.tsx
  - src/components/sections/header.tsx
  - src/components/sections/navbar.tsx
  - src/components/sections/navbar-link.tsx
  - src/components/ui/logo.tsx
  - src/components/language-switcher.tsx
  - src/components/download-cv-button.tsx
  - src/components/motion/reveal.tsx
  - src/lib/motion/tokens.ts
  - src/lib/presentation/social-links.ts
  - src/providers/motion-provider.tsx
  - messages/en.json
  - messages/pt-BR.json
  - scripts/probe/phase-04-data.ts
  - scripts/probe/phase-04-hero.ts
  - scripts/probe/phase-04-entrance.ts
  - scripts/probe/phase-04-about.ts
  - scripts/probe/phase-03-primitives.ts
  - scripts/probe/phase-03-debug.ts
  - scripts/probe/run.cjs
  - docs/CONVENTIONS.md
findings:
  critical: 1
  warning: 4
  info: 6
  total: 11
status: findings
---

# Phase 4: Code Review Report

**Reviewed:** 2026-10-17T21:51:03Z
**Depth:** standard
**Files Reviewed:** 32
**Status:** findings

## Summary

Scope was taken from the phase's own commits (`ae7c2ec..HEAD` touching `src/`, `scripts/probe/`,
`docs/CONVENTIONS.md`, `messages/`), cross-checked against the seven `04-0*-SUMMARY.md` file lists and
`04-VERIFICATION.md`'s `covered_files`. The 32 files above are the phase's source surface; every one was
read in full. `04-CONTEXT.md` (D-01..D-16), `04-UI-SPEC.md`, `04-RENDERED-EVIDENCE.md`,
`04-VERIFICATION.md`, `docs/CONVENTIONS.md` and `.planning/WINDOWS.md` were read as the contract of
record; `WINDOWS.md`'s 16 entries are treated as already-disposed and none is re-reported.

**Assessment.** The phase's architecture is real and unusually well self-documented: one `gsap.ticker`
per leaf with paired teardown, `useGSAP` + `revertOnUpdate` everywhere, raw `style` writes for anything
the props probe's allowlist cannot carry, `aria-hidden` + `pointer-events-none` on every decorative
layer, a scheme guard on the only `href` fed from data, no `any`, no `console.log`, no debt markers, and
a spec-read-at-runtime probe suite whose RED captures I re-derived by hand (all four mutants do turn the
named clause RED). The G1 fix is genuinely robust: `fromTo` with a literal `autoAlpha: 1` cannot infer a
hidden end value, and `clearProps` removes every inline property the tween wrote at its end, so the
carrier falls back to its natural CSS state whatever the per-target render did — the mechanism is sound
and the re-taken read (empty inline style on all five leaves) is consistent with it. `NAV_STAGGER_TO` is
applied only by spread, so the applied vars cannot drift from the declared constant.

**One new defect that the phase's own evidence already contains but never adjudicated**, plus four
warnings and six info items. The defect is CR-01: `stopBreath()` kills the breath tween without restoring
`scale`/`opacity`, and `04-RENDERED-EVIDENCE.md`'s read H records the residue verbatim
(`H_afterMove {"opacity":"0.9718"}`) — a value that is neither the breath's start (0.85) nor its rest (1).

**Checked and found sound (no finding raised):** the flashlight's listener/ticker/`matchMedia` teardown
symmetry and its `revertOnUpdate` dependency set; the coarse-pointer drift's `repeat`/`yoyo` loop and the
`MotionPathPlugin` supersession (registered nowhere, imported nowhere, asserted twice); the pointer
overlay's three mount gates and its `(hover: hover) and (pointer: fine)` gate; the seam's single scrubbed
trigger, its `onUpdate` collapse write, its reversal, and its `closest('section[id]')` shell resolution;
`visibleSocialLinks`' purity and scheme guard; the entrance timeline's once-per-session write guard and
its StrictMode idempotency; `t.raw`'s copy path; CONVENTIONS (e)'s single `z-85` entry and (f)'s
source+built-output pairing for the gate; and `tokens.ts` being byte-untouched by 04-07 (G2's deferral).

## Critical Issues

### CR-01: `stopBreath()` leaves the mid/core layers at a residual scale and opacity forever

**File:** `src/components/sections/hero-flashlight.tsx:126-131` (kill site), `:170-175` (`onPointerMove`), `:240` (coarse branch), `:261-273` (cleanup)
**Issue:** `gsap.fromTo`'s breath is torn down with `breath.kill()`. `kill()` removes the tween from the
ticker and leaves every target exactly where the playhead stood — it does **not** restore the pre-tween
state. Nothing else in the file resets the animated properties: `writeMasks()` writes only `maskImage`,
and the only writer of `scale`/`opacity` on those layers is `startBreath()`, which runs only when a
*fresh* 4s stillness expires. So the sequence "breath starts after 4s of stillness → the visitor moves
the pointer" leaves `[data-hero-layer='mid']` and `[data-hero-layer='core']` permanently offset from the
base `<h1>`.

This is not theoretical — the phase's own read already measured it and treated it as an observation
rather than a defect:

```console
H_postGate(4.0-5.5s) opacity 0.8622 / 0.8969 / 0.9291 / 0.9532, transform matrix(0.9665) → matrix(1.015)
H_afterMove          {"opacity":"0.9718","mask":"radial-gradient(300px at 836px 280.75px, …)"}
```

`0.9718` is the killed breath's mid-flight opacity, not the rest value (`1`). `04-VERIFICATION.md`'s
Falsified-Expectations table adjudicates four residues as acceptable (M5's inline zero-opacity and
curtain counts, the raw mask write behind `display: none`, M6's identity matrix) — **this one is not in
that list**. The residue is a misalignment of the cream core and the green mid layer against the base
title: the breath scales the layer *box* about its centre (0.96→1.04), so at a 1152px box width the
extremes are up to ~23px off the base layer's glyphs. It persists indefinitely while the pointer keeps
moving (every later move calls `stopBreath()`, which is a no-op once `breath` is null, and no breath
restarts until a full 4s of stillness elapses), and it also survives the coarse-pointer transition at
`:240`. It is the same defect class as G1 — an animated target not returned to its rest state — with a
decorative rather than functional blast radius.

**Fix:** restore the pre-tween state on teardown. GSAP 3.11+ (the repo pins 3.13) has
`tween.revert()` for exactly this:

```ts
const stopBreath = () => {
  if (breath) {
    // kill() leaves the targets wherever the playhead stood; revert() restores the
    // pre-tween values, so the layers never keep a residual scale/opacity.
    breath.revert()
    breath = null
  }
}
```

If `revert()` is unavailable for any reason, the equivalent explicit form is
`breath.kill(); breath = null; gsap.set(layers, { scale: 1, opacity: 1 })`. Either way, add a clause to
`scripts/probe/phase-04-hero.ts` that pins the teardown (e.g. the breath's cleanup must not be a bare
`kill()`), and re-take the read-H pointer-move sample: it must read `opacity: 1`, `transform: none`.

## Warnings

### WR-01: The entrance replays on any client-side re-entry to the home route

**File:** `src/components/sections/entrance-screen.tsx:139-142` (the play/skip decision), `src/app/[locale]/layout.tsx:46-47` (the only writer), `src/globals.css:326-332` (the gate)
**Issue:** The runtime decision reads the *document attribute*, never `sessionStorage`:

```ts
if (document.documentElement.dataset.entrance !== ENTRANCE_PLAY) return
if (!hasVisited()) markVisited()
```

`dataset.entrance` is written once per **document load** by the pre-paint script and is never reset
(`grep -rn "dataset.entrance" src/` → the layout's script and this one read). `LoadingScreen` is rendered
from `page.tsx:22`, not the layout, so any client-side navigation that remounts the home page re-runs
this callback with the attribute still `'play'`, rebuilds the timeline and repaints the curtain for
another ~2.4s — while `sessionStorage['portfolio_visited']` is already `'true'`. Reachable triggers today:
the language switcher (`src/components/language-switcher.tsx:32`,
`router.push(pathname, { locale: newLocale })`) and any future in-app link back to `/`. The
`hasVisited()` result is computed on the very next line and then ignored for the decision. This
contradicts `entranceSequence.rules[0]` ("the entrance plays once per session — repeat visits skip to the
end state") and D-09; `04-VERIFICATION.md` verified `play`/`skip` and the `setItem` count on a *fresh
document* only, so the path is untested.

**Fix:** make the runtime decision agree with the pre-paint decision, and turn the CSS gate off at the
same time:

```ts
if (document.documentElement.dataset.entrance !== ENTRANCE_PLAY) return
if (hasVisited()) {
  // The pre-paint gate only runs on a full document load; a client-side remount
  // inside the same session must skip too, and the gate must stop painting.
  document.documentElement.dataset.entrance = 'skip'
  return
}
markVisited()
```

### WR-02: The `data-entrance='play'` gate fails *dark* — a stalled client leaves the page covered

**File:** `src/globals.css:326-332`, `src/components/sections/entrance-screen.tsx:132-259` and `:261-268`, `src/app/[locale]/layout.tsx:101`
**Issue:** The gate is deliberately fail-open for **no JS at all** (no attribute → `[data-curtain]`
keeps `display: none`), which is correct. It fails the other way for *JS that starts but does not
finish*: the inline script writes `play` (including from its `catch`, by design), the CSS rule turns the
curtain on, and the element then sits at `z-85` with `fixed inset-0 bg-background` and the inline
`clipPath: inset(0 0 0% 0)` from `entrance-screen.tsx:266`. The only thing that ever un-covers the page
is the GSAP timeline (or the 200ms fade under reduced motion). A hydration error, a failed chunk, or a
throw inside `useGSAP` therefore leaves an **opaque full-viewport layer above all chrome, permanently**
— the curtain is `pointer-events-none`, so clicks pass through to content the visitor cannot see. There
is no timeout, no `<noscript>`-style fallback, and no CSS self-heal; `data-entrance` is never cleared.
The phase's own notes record that a production server serving 400s for its chunks "hydrates with no
JavaScript" (`04-RENDERED-EVIDENCE.md` frontmatter) — i.e. this environment has already produced the
stalled-client condition.

**Fix:** bound the curtain's life independently of the animation. Minimum: clear the gate when the
timeline settles, so any later failure cannot re-cover the page —

```ts
timeline.eventCallback('onComplete', () => {
  document.documentElement.dataset.entrance = 'skip'
})
```

and give the reduced-motion fade the same `onComplete`. Belt: an inline safety timer in
`ENTRANCE_GATE_SCRIPT` (`setTimeout(() => document.documentElement.dataset.entrance = 'skip', 4000)`),
or a CSS `@keyframes` on `html[data-entrance='play'] [data-curtain]` that ends at `display: none`, so a
dead bundle cannot hold the viewport.

### WR-03: A remote `avatarUrl` throws inside `next/image` and bypasses the placeholder the file documents

**File:** `src/components/sections/about-portrait.tsx:34` and `:75-85`, `next.config.ts` (no `remotePatterns`)
**Issue:** The file's header states "`onLoad` unmounts the placeholder and `onError` returns to it … a
broken source degrades to the honest empty state rather than to a broken-image glyph", and "`next/image`
can only ever resolve a local source". The second claim is inverted: with no `images.remotePatterns`, a
**remote** `src` is not silently skipped — Next 15 throws `Invalid src prop … hostname not configured
under images` *during render*, before any `onError` can fire. `avatarUrl` is typed `string | null`
(`Profile.avatarUrl`) and the null-check/`onError` pair therefore does not cover the one class of bad
source the config guarantees will arrive once a real backend serves a photo. The result on that path is
the locale error boundary, not the dashed placeholder — a much worse outcome than the degradation the
comment promises. Today the path is unexercised (`src/lib/mock/profile.ts` returns `null`), which is why
no read caught it.

**Fix:** gate the `<Image>` on a source the config can actually serve, and let everything else fall back:

```ts
// A remote host is not allow-listed (T-4-12), and next/image throws for one rather than
// firing onError — so only a same-origin path may reach the Image at all.
const isServable = Boolean(avatarUrl) && avatarUrl!.startsWith('/')
const showPlaceholder = !isServable || failed || !loaded
```

and render `{isServable && !failed ? <Image … /> : null}`. When the real asset lands, add the host to
`images.remotePatterns` and relax `isServable` in the same edit — `phase-04-about.ts:272-276` asserts
`remotePatterns` is absent, so that assertion moves with it.

### WR-04: The stillness gate can never fire from `idle` — the setup-time arm is dead and a motionless visitor never sees the breath

**File:** `src/components/sections/hero-flashlight.tsx:159-167` (the gate), `:234` (the setup-time arm), `:170-175` (the only state setter)
**Issue:** `restartStillness()` is called once at setup (`:234`, fine-pointer branch) and the gate's
callback then refuses to act unless the state is already `tracking`:

```ts
stillnessTimer = window.setTimeout(() => {
  stillnessTimer = null
  if (state !== 'tracking') return      // at setup time the state is always 'idle'
  state = 'breathing'
  startBreath()
}, HERO_FLASHLIGHT.idleStillnessGateMs)
```

`state` becomes `'tracking'` only in `onPointerMove`, so the timer armed at setup can only ever no-op —
provably dead code — and a visitor who loads the page and holds the pointer still for 4s (or never moves
it at all) gets no breath, on the criterion-2 path "after 4 s of stillness it breathes". The verifier's
read H only exercised the post-move path, so the gap is invisible to it. Either reading is defensible as
intent, but the code currently encodes both: it arms a timer at setup *and* makes that timer incapable of
acting.

**Fix:** pick one and make it explicit. If the breath should start from the idle state too:

```ts
stillnessTimer = window.setTimeout(() => {
  stillnessTimer = null
  if (state === 'tracking' || state === 'idle') {
    state = 'breathing'
    startBreath()
  }
}, HERO_FLASHLIGHT.idleStillnessGateMs)
```

If the intent is "only after a move", delete the `restartStillness()` call at `:234` and say so in the
header — a dead timer that reads as live is worse than either behaviour.

## Info

### IN-01: A guard in the hero probe is unreachable, so its clause cannot fail

**File:** `scripts/probe/phase-04-hero.ts:486-488`
**Issue:** `if (breathSeconds === gateSeconds && !constants.includes('breathDurationMs:'))` can never be
true: the block immediately above (`:478-485`) already fails unless
`breathDurationMs: ${breathSeconds * 1000}` is present, so the `&&` short-circuits on every passing run.
The clause reads as the A1 guarantee ("the two 4s facts are two distinct tokens") but the distinctness is
in fact enforced only by the two separate needles in `surfaceTokens` — which is sufficient, making this
line dead.
**Fix:** drop the line, or replace it with an assertion that can fail — e.g. fail when the two tokens are
declared with the same identifier, or when `idleStillnessGateMs` and `breathDurationMs` are not both
present as *distinct* keys in the constants text.

### IN-02: The ring's low-end tokens are the only spec-derived values not read from the spec at run time

**File:** `scripts/probe/phase-04-hero.ts:543-556`; `src/components/sections/hero-constants.ts:54,57`; spec `interactionArchitecture.fallbackMatrix.cursorSystem.lowEnd` (`"never mounts if frames < 50fps for 1s"`)
**Issue:** Clause 9 asserts only that the overlay *mentions* `RING_FPS_FLOOR` and `RING_FPS_SAMPLE_MS` —
the values `50` and `1000` are transcribed, while every other spec-derived number in this phase (radii,
stops, glow geometry, ring geometry, entrance positions, curtain duration, breath duration) is parsed out
of `docs/mockup-spec.json` at run time. A change to the spec's low-end cell would leave the probe green.
**Fix:** capture `(\d+)fps` and `for (\d+)s` out of the spec cell (as `capture()` already does for the
ROADMAP's stillness sentence at `:465`) and add the two needles to a `surfaceTokens`-style list.

### IN-03: Four `from` tweens in the entrance retain the inference pattern G1 was fixed for

**File:** `src/components/sections/entrance-screen.tsx:174` (layers), `:188` (title box), `:220` (lead + socials), `:236` (cue)
**Issue:** Only the nav step was rebuilt as `fromTo` + `clearProps`; the other four still let GSAP infer
each target's end value from its computed style at init, which is exactly the failure mode G1 named. They
are safe *today* only because none of those targets carries a CSS transition — the `Button`'s
`transition-all` (`src/components/ui/button.tsx:8`) is what made the nav group special. A future class
added to `[data-hero-lead]`, `[data-hero-socials]` or `[data-hero-cue]` silently re-opens the class.
**Fix:** either move them to the same `fromTo` shape, or add one line to the file header recording that
`from`-inference is acceptable here only because these four target sets carry no CSS transition, with the
nav group named as the counter-example.

### IN-04: Two bare `1000` conversions where the file already names the constant

**File:** `src/components/sections/hero-flashlight.tsx:143` (`HERO_FLASHLIGHT.breathDurationMs / 1000`), `src/components/sections/hero-pointer-overlay.tsx:137` (`sampledMs / 1000`); cf. `src/components/sections/entrance-screen.tsx:62` (`MS_PER_SECOND = 1000`)
**Issue:** CONVENTIONS (c) bans a bare number in a computation. `entrance-screen.tsx` names the ms→s
conversion `MS_PER_SECOND` and uses it five times; the two other phase-4 leaves hardcode `1000`. Same
family: `hero-pointer-overlay.tsx:57`'s `Math.round(HERO_GLOW.alpha * 100)`.
**Fix:** export `MS_PER_SECOND` (and, if the percent base is wanted, `PERCENT_BASE` already exists in
`tokens.ts:139`) from the section-local `hero-constants.ts` and use it in all three leaves.

### IN-05: `t.raw('paragraphs')` is asserted, not guarded

**File:** `src/components/sections/about.tsx:37`, `:72`, `:79`
**Issue:** `const paragraphs = t.raw('paragraphs') as string[]` is a blind assertion, and
`paragraphs[0]` / `paragraphs[1]` are indexed without a length check. A locale whose `about.paragraphs`
is a one-element array renders a silently empty paragraph; a locale missing the key makes `t.raw` throw
inside the Server Component (next-intl's missing-message error), which the locale error boundary turns
into a full-page replacement. `phase-04-about.ts:414-416` asserts a two-element array, so the source
relies on the probe rather than on its own guard.
**Fix:** `const paragraphs = (t.raw('paragraphs') as unknown[]).filter((p): p is string => typeof p === 'string')`
and render `paragraphs.map(...)`, so a short or malformed payload degrades to fewer paragraphs instead of
a blank line or a thrown boundary.

### IN-06: The seam's fade-group start values depend on an implicit ordering against the entrance's `from` states

**File:** `src/components/sections/hero-seam.tsx:105-111` vs `src/components/sections/entrance-screen.tsx:216-245`; `src/providers/motion-provider.tsx:43-45,144-149`
**Issue:** The entrance's `from` tweens carry GSAP's default `immediateRender: true`, so at timeline
creation they write inline `opacity: 0; visibility: hidden` onto `[data-hero-cue]`,
`[data-hero-lead]` and `[data-hero-socials]` — the same three nodes the seam later tweens with
`autoAlpha: 0` in a scrubbed timeline, whose start values are read from the DOM. The correct behaviour
the verifier measured (read F: `cue inherit/1` at 0 → `hidden/0` at 180) therefore holds only because the
seam's values are re-read after the entrance settles, via `ScrollTrigger.defaults({ invalidateOnRefresh })`
plus the provider's deferred `fonts.ready` / image-load refreshes. Nothing in either file states that
dependency, and a refresh that lands inside the entrance window (before ~1.64s) would record a start of
`0` and flatten the fade group to a no-op.
**Fix:** no code change required if the behaviour is intended, but record the dependency — either a
comment at `hero-seam.tsx:105` naming the ordering, or make it explicit by passing
`immediateRender: false` to the entrance's three `from` calls so the DOM is never pre-zeroed.

---

_Reviewed: 2026-10-17T21:51:03Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: standard_

## REVIEW COMPLETE

**Status:** `findings` — 1 critical, 4 warnings, 6 info (11 total) across 32 files.

- **CR-01** `hero-flashlight.tsx:126` — `stopBreath()` kills the breath without restoring `scale`/`opacity`, so the mid/core layers keep a residual offset (read H measured `0.9718`) indefinitely after any pointer move during a breath.
- **WR-01** `entrance-screen.tsx:139` — the play/skip decision reads the never-reset `dataset.entrance`, so a client-side remount of the home page replays the entrance inside the same session, against `entranceSequence.rules[0]`.
- **WR-02** `globals.css:326-332` — the gate fails *dark*: a stalled client leaves the opaque `z-85` curtain covering the page with no timeout, fallback, or gate reset.
- **WR-03** `about-portrait.tsx:34,75` — a remote `avatarUrl` makes `next/image` throw before `onError` can fire, so the documented placeholder degradation does not hold on the path the config guarantees.
- **WR-04** `hero-flashlight.tsx:159-167,234` — the gate's `state !== 'tracking'` guard makes the setup-time arm dead and denies the breath to a visitor who never moves the pointer.
- **IN-01** `phase-04-hero.ts:486` — unreachable guard; the A1 clause cannot fail. **IN-02** `phase-04-hero.ts:543` — `RING_FPS_*` values transcribed, not spec-read. **IN-03** `entrance-screen.tsx:174,188,220,236` — four `from` tweens retain the G1 inference pattern. **IN-04** `hero-flashlight.tsx:143`, `hero-pointer-overlay.tsx:57,137` — bare `1000`/`100` where `MS_PER_SECOND`/`PERCENT_BASE` exist. **IN-05** `about.tsx:37,72,79` — `t.raw(...) as string[]` with unguarded indexing. **IN-06** `hero-seam.tsx:105` — the fade group's start values rest on an undocumented ordering against the entrance's `immediateRender` `from` states.
