---
phase: 04-hero-v2-sobre
plan: 03
subsystem: ui
tags:
  [
    client-leaf,
    gsap-ticker,
    pointer-tracking,
    raw-style-writes,
    probe-harness,
    motion-budget,
    reduced-motion,
    dom-attribute-contract,
  ]

# Dependency graph
requires:
  - phase: 04-hero-v2-sobre
    plan: 01
    provides: the 04-01 flashlight spine (`writeMasks(at?)`, the box ref, the three layer refs, the one ticker subscription), the uncharged `hero-constants.ts` with every token this plan reads, the app-root layout with the pre-paint gate, and the 15-probe harness
  - phase: 03-motion-scaffold-reveal-primitives
    provides: the one Lenis engine on one `gsap.ticker`, the 5-name ease registry, `usePrefersReducedMotion`, the closed 7-entry import allowlist, the props probe's animated-property allowlist and the raf probe's plugin set equality
  - phase: 04-hero-v2-sobre
    plan: 02
    provides: the reconciled `04-UI-SPEC.md` (D-08's supersession recorded at every mention), the 16-probe harness, and the attribute-only DOM-contract idiom
provides:
  - "`HeroFlashlight`'s three-state machine (`idle` / `tracking` / `breathing`) with the instantaneous radius handoff (180/80 ↔ 300/130), the 4s stillness gate and its `repeat: -1, yoyo: true` breath"
  - "the coarse-pointer looping two-axis `x`/`y` drift with `MotionPathPlugin` superseded — registered nowhere and imported nowhere under `src/`"
  - "`HERO_COLLAPSE_VAR` read from the title box's own inline style and multiplied into both radii, so 04-04's seam can collapse the flashlight through a raw `style.setProperty` write"
  - "`src/components/sections/hero-pointer-overlay.tsx` — the 520px glow and the 28px ring on the shared ticker, gated on `POINTER_QUERY`, reduced motion, and the `RING_FPS_*` frame sample"
  - "the `<HeroPointerOverlay />` mount at the app root, inside the motion provider and outside every section shell"
  - "five appended `phase-04-hero.ts` clauses pinning HERO-01/02/03 structurally, with the drift clause shown RED against the mandated `MotionPathPlugin` mutant"
affects: [04-04, 04-05, 08-section-handoff, 08-custom-cursor]

# Actuals (#2632) — pairs with the plan's `estimate` (98000 tokens, confidence low).
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 7991
  tasks: 2
  commits: 2
  plan_head_before: 32a2c55bee5822644b8632853295b4b4d9ded12f
  plan_head_after: 13e5c5ac870aeb1ef3d1e32e6958e98a4e811f0c

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "A listener pair is declared once (`attachPointer` / `detachPointer`) so the attach and its symmetric detach are one literal each with two call sites — the only shape that keeps a source-counting clause honest while the pair is genuinely used from two places"
    - "A raw style write that a reduced-motion revert cannot undo is carried by a pure-CSS belt instead (the mid/core layers are `display: none` under `reduce`), which is what D-10 means by 'the belt, not the primary mechanism'"
    - "A decorative full-viewport overlay is mounted inside the reduced-motion provider and outside every section shell: the provider renders no DOM, so the placement costs no node while keeping the `fixed inset-0` root viewport-relative and the `usePrefersReducedMotion()` read live"
    - "A probe clause that must detect a tree-wide plugin ban reads the whole `src/` walk, so the mandated mutant (registering the plugin in the provider) turns it RED independently of the raf probe's set equality"
    - "A spec figure stated in a row's prose (`description`) is read from that field, not from `params` — the glow's `offset -260px` lives there"

key-files:
  created:
    - src/components/sections/hero-pointer-overlay.tsx
  modified:
    - src/components/sections/hero-flashlight.tsx
    - src/app/[locale]/layout.tsx
    - scripts/probe/phase-04-hero.ts

key-decisions:
  - "The overlay mounts inside `<MotionProvider>` (after `{children}`), not beside `<GrainOverlay />` — the plan's literal placement put its mandated `usePrefersReducedMotion()` read outside the provider, where it returns the context default `false` and the overlay mounts under `reduce`"
  - "The coarse-pointer drift is a looping `xPercent`/`yPercent` tween (`repeat: -1, yoyo: true`), and `MotionPathPlugin` is registered nowhere under `src/` — D-08 superseded, with both blockers recorded verbatim at the drift's call site"
  - "The pointer listener is bound to the hero `<section>` (`box.closest('section')`), the spec's `mousemove on hero` trigger, rather than to `window`"
  - "`breathing` returns the mask to the idle centre and radii — the spec's 'Idle state sits centered and breathes' — with the transition instantaneous, because `maskImage` may not be a tween-config key"
  - "The overlay's glow and ring children are always mounted while the pointer gate matches, and their visibility is an `opacity` write gated on the pointer's hero ancestry; conditional rendering would flash the 520px glow at the viewport's top-left for one frame before the first transform write"
  - "`z-80` is the overlay's layer (CONVENTIONS (e)'s 'Future cursor: 80'); `docs/CONVENTIONS.md` is deliberately untouched, so `phase-03-debug`'s declared-set clause stays exactly `['z-85','z-90']`"
  - "The two 4s facts are asserted as two tokens read from two sources — `breathDurationMs` from the spec's `hero.flashlight.idle.params.breathDuration`, `idleStillnessGateMs` from the ROADMAP's 'after 4s of stillness' (A1)"

patterns-established:
  - "A state machine whose mask geometry is a pure function of the current state, written every frame from one shared ticker, with no tween on the mask"
  - "A frame-sample gate (`RING_FPS_FLOOR` over `RING_FPS_SAMPLE_MS`) that rides the phase's existing ticker and starts no frame source"
  - "A negative probe clause shown RED against the exact mutant the plan names before being trusted"

requirements-completed: [HERO-01, HERO-02, HERO-03]

coverage:
  - id: D1
    description: "Moving the pointer over the hero moves the flashlight across the three layers at the spec's 180/80 idle and 300/130 pointer radii, with the mask written raw from the one shared ticker and no transition on the mask"
    requirement: HERO-01
    verification:
      - kind: e2e
        ref: "playwright (dev :3111, Chromium): idle mid `radial-gradient(180px at 576px 43.5234px, …)` / core `…80px…`; after a pointer move mid `radial-gradient(300px at 40px 20px, …)` / core `…130px…` — the pointer's own box-relative coordinates"
        status: pass
      - kind: unit
        ref: "npm run probe → phase-04-hero (hero-ok): tickerPairs 1/1, maskKeyOffenders 0, frameSources 0; phase-03-props set-equality still exactly the two declared exceptions"
        status: pass
    human_judgment: false
  - id: D2
    description: "After 4s of stillness the light breathes (`repeat: -1, yoyo: true`, scale 0.96→1.04, opacity 0.85→1); any pointer move kills the breath and returns to tracking; a coarse pointer auto-drifts with no plugin and no ring"
    requirement: HERO-02
    verification:
      - kind: e2e
        ref: "playwright: 4.5s of stillness → mask recentred at 180/80, mid transform `matrix(0.9894…)` → `matrix(1.0067…)` over 600ms (changed: true), opacity 0.9051 — inside 0.96–1.04 and 0.85–1; coarse-pointer context → drift transform present (`matrix(1,0,0,1,-111.6,-9.3)`), glow 0, ring 0"
        status: pass
      - kind: unit
        ref: "npm run probe → phase-04-hero surface clause: `driftLoop [\"repeat\",\"yoyo\"]`, `pointerPair 1/1`, `supersededPlugin 0`"
        status: pass
      - kind: unit
        ref: "drift clause shown RED against the mandated mutant (MotionPathPlugin registered in the provider) → `HERO-FAIL D-08 is superseded — MotionPathPlugin must be registered nowhere and imported nowhere under src/: src/providers/motion-provider.tsx:3`, then restored"
        status: pass
    human_judgment: false
  - id: D3
    description: "The 520px glow at 0.22 and the 28px ring with a 1.5px `--primary` border follow the pointer, offset by half their size, gated on `(hover: hover) and (pointer: fine)` and on the ring's frame sample; under reduced motion the overlay mounts nothing"
    requirement: HERO-03
    verification:
      - kind: e2e
        ref: "playwright: fine pointer → overlay 1, glow 1, ring 1, glow transform `translate3d(-156px, 48.25px, 0px)` (the −260px offset applied); `emulateMedia({ reducedMotion: 'reduce' })` → overlay 0, glow 0, ring 0"
        status: pass
      - kind: unit
        ref: "npm run probe → phase-04-hero surface clause: glow {520, 0.22, 70, −260}, ring {28, 1.5, −14}, `overlay {\"pointerEvents\":1,\"tickerPairs\":1}`, `layoutMounts 1`"
        status: pass
    human_judgment: false

# Metrics
duration: 40min
completed: 2026-10-17
status: complete
---

# Phase 4 Plan 03: Hero v2 & Sobre — the flashlight state machine and the cursor overlay Summary

**The hero's flashlight now tracks the pointer across three layers at the spec's radii, breathes after 4s of stillness, drifts on coarse pointers without paying for a plugin artifact, and carries a 520px glow plus a 28px ring that mount on fine pointers only — all on the phase's one shared ticker.**

## Performance

- **Duration:** ~40 min (approximate; the two task commits land 16:32:03 → 16:41:56 −03:00, after the read-through)
- **Completed:** 2026-10-17
- **Tasks:** 2 / 2
- **Files modified:** 4 (1 created, 3 modified)
- **Commits:** 2 (measured — `git rev-list --count 32a2c55..HEAD`)

## Accomplishments

- `hero-flashlight.tsx` is the full state machine: `idle` centres the gradient on the box's own half-extents at 180/80, `tracking` puts it at the pointer's box-relative coordinates at 300/130, `breathing` returns to the idle centre and radii and runs the `repeat: -1, yoyo: true` scale/opacity oscillation. The radius handoff is a raw write inside one frame — never a tween, because `maskImage` may not be a tween-config key.
- The stillness gate is a **second 4s fact with its own token**: `idleStillnessGateMs` is the ROADMAP's "after 4s of stillness", `breathDurationMs` is the spec's `hero.flashlight.idle.params.breathDuration`. The probe reads both from their own sources at run time, so neither can silently move the other (A1).
- `MotionPathPlugin` is **registered nowhere and imported nowhere under `src/`**. The coarse-pointer drift is a looping `xPercent`/`yPercent` tween, and both blockers are recorded verbatim at its call site (9690 B gzipped against 338 B of headroom; the raf probe's set equality on `{ScrollTrigger, SplitText}`).
- `hero-pointer-overlay.tsx` is new: a `fixed inset-0` decorative root carrying `pointer-events-none`, `overflow-hidden` and `aria-hidden="true"`, with the 520px glow at `color-mix(in oklab, var(--tertiary) 22%, transparent)` fading out at 70%, and the 28px ring on a `1.5px` `--primary` border — both positioned by raw `transform` writes inside the shared ticker, with the ring behind the `RING_FPS_FLOOR`/`RING_FPS_SAMPLE_MS` sample.
- Every subscription is paired: one `gsap.ticker.add(` with one `gsap.ticker.remove(`, one `addEventListener('pointermove'` with one `removeEventListener('pointermove'`, one `matchMedia(POINTER_QUERY)` with its `removeEventListener('change'`. No frame source of its own, and `requestAnimationFrame(` stays absent across all of `src/` (T-4-09).
- The probe suite is still **16 probes, all green**, with the `props` probe's tree-wide exception set unchanged at its two declared entries and the `raf` probe's plugin set unchanged.
- The budget is **unmoved**: `total 61102 / ceiling 61440 / headroom 338`. Nothing this plan added lands in a charged path, and no new module entered the motion layer's 7-entry import allowlist.

## Task Commits

Each task was committed atomically:

1. **Task 1: The flashlight's full state machine and the pointer overlay** — `6adde06` (feat)
2. **Task 2: Mount the overlay at the app root, and pin the hero surface in the probe** — `13e5c5a` (feat)

**Plan metadata:** this summary's own docs commit (`docs(04-03): complete … plan`)

## Files Created/Modified

- `src/components/sections/hero-pointer-overlay.tsx` — **created**: the decorative cursor overlay (the glow, the ring, the pointer gate, the frame gate, the paired ticker subscription)
- `src/components/sections/hero-flashlight.tsx` — the three-state machine, the stillness gate and breath, the coarse-pointer drift, the `HERO_COLLAPSE_VAR` multiplier, the pointer listener pair and the `POINTER_QUERY` gate
- `src/app/[locale]/layout.tsx` — one import and one `<HeroPointerOverlay />` mount inside the motion provider; still a Server Component with `<MotionProvider` exactly once
- `scripts/probe/phase-04-hero.ts` — five appended clauses (6–10) and a second summary line; the 04-01 clauses are untouched

## Decisions Made

- **The overlay mounts inside the motion provider.** The plan said "beside `<GrainOverlay />` and `<DebugOverlay />`", which is outside `<MotionProvider>` — and there `usePrefersReducedMotion()` returns the context default `false`, so the overlay mounted under `reduce` with glow 1 / ring 1. The plan's own key_link ("outside every section shell") is still satisfied because the provider renders no DOM. See Deviations 2.
- **The drift's amplitude is `xPercent`/`yPercent` ±`touchDriftAmplitudePercent`** via `gsap.fromTo`, so the oscillation is symmetric about the centre rather than a one-sided `gsap.to` sweep.
- **The pointer listener is bound to the hero section**, not to `window`: the spec's trigger is `mousemove on hero`, and a window-bound listener would drag the light off the title whenever the pointer is over Sobre.
- **The overlay's children are always mounted while the pointer gate matches**, with visibility as an `opacity` write gated on the pointer's hero ancestry. Conditional rendering would paint the 520px glow at the viewport's top-left for one frame before the ticker's first transform write.
- **`z-80` is the overlay's layer and `docs/CONVENTIONS.md` is untouched.** CONVENTIONS (e) already names "Future cursor: 80"; adding a `z-80` token to the document would turn `phase-03-debug`'s declared-set clause RED against a set the plan requires unchanged.
- **`animationDescription()` reads the spec's prose field.** The glow's `offset -260px` is stated in the row's `description`, not in `params`, so a params-only read would have been RED on the correct implementation.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Task 2's first clause invoked the probe runner with an unresolvable relative path**

- **Found during:** Task 2 (running the hero probe directly)
- **Issue:** the plan's clause runs `node --conditions=react-server scripts/probe/run.cjs --run-probe .next/gsd-probe/scripts/probe/phase-04-hero.js hero`. Node treats `.next/…` as a **bare specifier** (neither absolute nor `./`-prefixed), so it searches `node_modules` and the child fails to resolve the module. `run.cjs`'s own `main()` never hits this because it passes an absolute `path.join(PROBE_DIR, …)`. This is the same clause-form defect 04-01 (its deviation 1) and 04-02 (its deviation 1) recorded.
- **Fix:** invoked the same child with an absolute path (`"$(pwd)/.next/gsd-probe/scripts/probe/phase-04-hero.js"`), the invocation form `run.cjs` itself uses. The probe logic was untouched — a clause bug, not an implementation bug (critical_notes 8).
- **Files modified:** none (verification-only change)
- **Verification:** `hero-ok` with both printed summary lines; `npm run probe` → `✓ all 16 probes passed`
- **Committed in:** n/a (no source change)

**2. [Rule 2 - Missing Critical] The plan's mandated mount position disabled the overlay's own reduced-motion gate**

- **Found during:** Task 2 (the rendered smoke read, `emulateMedia({ reducedMotion: 'reduce' })`)
- **Issue:** the plan places `<HeroPointerOverlay />` "beside `<GrainOverlay />` and `<DebugOverlay />`" — which in `layout.tsx` is **outside** `<MotionProvider>`. `usePrefersReducedMotion()` is a context read whose default is `false`, so mounted there the overlay's mandated reduced-motion gate could never fire: the measured read under `reduce` was overlay 1, glow 1, ring 1, against the plan's own must_have truth ("the glow and ring element counts are 0") and HERO-03 / D-10. The UI-SPEC also forbids a second `matchMedia` reduced-motion reader, so reading the query locally was not an option.
- **Fix:** mounted the overlay as the **last child inside `<MotionProvider>`**, after `{children}`. This keeps the plan's stated requirement — the overlay is still outside every section shell, so the seam's `scale` on the hero shell cannot turn its `fixed inset-0` root into a shell-relative one — because the provider renders no DOM node. Re-measured under `reduce`: overlay 0, glow 0, ring 0.
- **Files modified:** `src/app/[locale]/layout.tsx`
- **Verification:** the reduced-motion read above; `<MotionProvider` still appears exactly once and the file still carries no `'use client'`; `npm run probe` → 16/16; the full clean-build chain green
- **Committed in:** `13e5c5a` (Task 2 commit)

**3. [Rule 1 - Bug] The mandated pointer-pair count was RED on the first correct implementation**

- **Found during:** Task 1 (running the clause)
- **Issue:** the mandated clause asserts exactly one `removeEventListener('pointermove'`. The first correct implementation removed the listener from **two** call sites — the `POINTER_QUERY` change handler and the effect's cleanup — so the count was 2 and the clause exited 1 with `count mismatch: removeEventListener('pointermove' x2`. The clause's own `fails_when` documents the intent: "the pointer event is counted as its two mandated literals … because T-4-09 mandates symmetric add/remove teardown".
- **Fix:** declared the pair **once** — `const attachPointer = () => hero.addEventListener('pointermove', onPointerMove)` and `const detachPointer = () => hero.removeEventListener('pointermove', onPointerMove)` — and called each from both places. One literal each, two call sites each, and the symmetric teardown is now a single named pair rather than two ad-hoc calls. No behaviour change.
- **Files modified:** `src/components/sections/hero-flashlight.tsx`
- **Verification:** the clause prints `flashlight: one ticker pair, one pointermove add/remove pair, no MotionPathPlugin, one matchMedia gate`; the rendered tracking read is unchanged
- **Committed in:** `6adde06` (Task 1 commit)

**4. [Rule 3 - Blocking] The probe's first draft read the glow's offset from the wrong spec field**

- **Found during:** Task 2 (the first hero-probe run)
- **Issue:** `HERO-FAIL the spec's hero.glowCursor.description offset is not a string`. `animationById()` returns the row's `params`, but the spec states the glow's offset in the row's **`description`** ("520px radial green glow (alpha 0.22) tracking the cursor, offset -260px."). A params-only read could never see it.
- **Fix:** added `animationDescription()` (a sibling of `animationById()`, resolving the same row by `find(a => a.id === …)`) and read the offset from the description. The spec is still read as data at run time; only the field was wrong. This is a probe-form repair, not an implementation change (critical_notes 8/10).
- **Files modified:** `scripts/probe/phase-04-hero.ts`
- **Verification:** `hero-ok`; the surface line prints `glow {"sizePx":520,"alpha":0.22,"stopPercent":70,"offsetPx":-260}`
- **Committed in:** `13e5c5a` (Task 2 commit)

**5. [Rule 1 - Bug] A tag-shaped literal in a placement comment tripped Task 2's `provider mount count` clause**

- **Found during:** Task 2 (running the plan's third clause after the mount fix)
- **Issue:** the clause counts `/<MotionProvider/g` on **raw** file text (only the `'use client'` check strips comments). The JSX placement comment I had written named the provider in angle brackets, so the count was 2 and the clause exited 1 with `provider mount count` — even though the *stripped* count was the correct 1. The repo's own probes read files as text, so prose must not impersonate a tag.
- **Fix:** reworded the comment to name "the motion provider" without angle brackets, keeping the explanation intact. The clause is left **verbatim as the plan wrote it** — the correct code has exactly one `<MotionProvider` tag, and the plan's mandated clause form is not a bad count.
- **Files modified:** `src/app/[locale]/layout.tsx`
- **Verification:** the clause prints `overlay mounted once at the app root; layout unchanged in every other respect`
- **Committed in:** `13e5c5a` (Task 2 commit)

---

**Total deviations:** 5 auto-fixed (1 missing critical, 2 bugs, 2 blocking)
**Impact on plan:** No scope creep. Deviation 2 is the only one that changes where a planned element lives, and it does so to make a truth the plan itself declares achievable; deviations 3 and 5 are source-shape repairs to satisfy the plan's own count clauses without weakening them; deviations 1 and 4 are verification-form repairs (the clause-invocation path and a spec field), not implementation changes.

## Issues Encountered

- **The flashlight's raw mask write survives the reduced-motion revert.** Hydration order is the cause: the first client render uses the SSR snapshot (`false`), `useGSAP` runs and writes the mask straight to `element.style`, then the snapshot flips to `true` and the context reverts — and GSAP's context revert cannot undo a raw `style` write. The mid/core layers are `display: none` under `reduce` via the belt, so nothing is visible, and this plan's own must_have assigns "the absence of a painted mask" to that belt ("the hero's cream core and the absence of a painted mask are carried by the pure-CSS belt 04-01 landed"). **Pre-existing 04-01 behaviour, not introduced here, and deliberately not changed** (scope boundary). Flagged for 04-05's reduced-motion read, whose UI-SPEC shape says "no mask element present".
- **The curtain root carries an inline `opacity: 0` under reduced motion.** The entrance's reduced branch is `gsap.to(curtain, { autoAlpha: 0 })` (`entrance-screen.tsx:101`), which writes `opacity: 0` inline. Pre-existing 04-01/04-02 behaviour; 04-05's read shape says "zero elements carry an inline zero opacity". Not touched by this plan.
- **The `built-css` count in the entrance probe varies with the build.** A clean `rm -rf .next` build emits 2 stylesheets carrying `data-entrance`; the earlier incremental build emitted 3. The clause asserts *at least one* file, so both are green. Recorded so a future reader does not read the number as a regression.
- **`z-80` is used in the overlay but is not a `z-` token in `docs/CONVENTIONS.md`.** Deliberate: `phase-03-debug` asserts the document's declared set is exactly `['z-85','z-90']`, and this plan's acceptance criteria require the tree-wide probe lattice unchanged. CONVENTIONS (e) already names layer 80 ("Future cursor: 80"), so the value is documented; only the token form is absent.

## Known Stubs

None introduced. This plan adds two client leaves, one mount and five probe clauses; no placeholder, no unwired data path, no hardcoded empty value flows to a rendered surface.

**Carried forward, unchanged by this plan:** `.planning/WINDOWS.md` entry 12 (`--dash-photo` tree-shaken for its raw-SVG consumer) and entry 13 (the `[data-hero-cue]` element the entrance's 1.6s step targets). **Entry 13 is not this plan's**: 04-04's Task 2 declares `data-hero-cue` on the scroll cue element in `hero.tsx` (alongside `data-hero-lead`, `data-hero-socials` and `data-hero-darken`). 04-02's summary predicted the cue would land "with the pointer/breath expansion in 04-02"; 04-04's plan text supersedes that. Entry 13 therefore **stays open** and is left for 04-04.

## Verification Evidence

**Canonical clean-build chain** (order matters — `next build` wipes `.next/`, which holds the probe output):

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
```

- `npx tsc --noEmit` — clean
- `npm run lint` — `✔ No ESLint warnings or errors`
- `npm run build` — `✓ Compiled successfully`; `/[locale]` prerendered, 13.2 kB
- `npx tsc -p tsconfig.probe.json` — clean
- `npm run probe` — **`✓ all 16 probes passed`**, no `-FAIL` line

**Hero probe line (both summary lines, 04-01's untouched and this plan's appended):**

```
phase-04-hero constants {"idleMid":180,"idleCore":80,"pointerMid":300,"pointerCore":130,"midStop":35,"coreStop":0} tickerPairs 1/1 maskKeyOffenders 0 frameSources 0
phase-04-hero surface glow {"sizePx":520,"alpha":0.22,"stopPercent":70,"offsetPx":-260} ring {"sizePx":28,"borderPx":1.5,"offsetPx":-14} stillnessGateMs 4000 breathMs 4000 driftLoop ["repeat","yoyo"] pointerPair 1/1 supersededPlugin 0 overlay {"pointerEvents":1,"tickerPairs":1} layoutMounts 1
```

**RED capture for the drift clause (the plan's mandated mutant):**

```
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'      # added to src/providers/motion-provider.tsx
gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin)
→ HERO-FAIL D-08 is superseded — MotionPathPlugin must be registered nowhere and imported nowhere under src/: src/providers/motion-provider.tsx:3   (exit 1)
→ restored; `git diff --stat src/providers/motion-provider.tsx` is empty
```

**Budget (D-06) — unchanged, as expected:**

```
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 5104 (raw 13936)
phase-03-budget total 61102 ceiling 61440 headroom 338 (own files 8)
phase-03-budget external specifiers ["@gsap/react","class-variance-authority","gsap","gsap/ScrollTrigger","gsap/SplitText","lenis","react"]
```

The 7-entry allowlist is unmoved and carries no `MotionPathPlugin`; no file this plan touched sits under the three charged paths (`src/lib/motion/**`, `src/components/motion/**`, `src/providers/motion-provider.tsx`).

**Rendered smoke read** (`npx next dev -p 3111` + Playwright, Chromium — an extra read beyond the plan's clauses, because both leaves are new client code):

| Observation | Fine pointer, at rest | After a pointer move over the title | After 4.5s of stillness |
|---|---|---|---|
| `[data-slot="hero-pointer-overlay"]` | 1 | 1 | 1 |
| `[data-slot="hero-glow"]` / `hero-ring` | 1 / 1 | 1 / 1 | 1 / 1 |
| mid computed mask | `radial-gradient(180px at 576px 43.5234px, …)` | `radial-gradient(300px at 40px 20px, …)` | `radial-gradient(180px at 576px 43.5234px, …)` |
| core computed mask | `radial-gradient(80px at 576px 43.5234px, …)` | `radial-gradient(130px at 40px 20px, …)` | `radial-gradient(80px at 576px 43.5234px, …)` |
| glow `style.transform` | — | `translate3d(-156px, 48.25px, 0px)` (the −260px offset) | — |
| mid `transform` / `opacity` | — | — | `matrix(0.9894…)` → `matrix(1.0067…)` over 600 ms / `0.9051` |
| page errors / console errors | none | none | none |

| Observation | `emulateMedia({ reducedMotion: 'reduce' })` | Coarse pointer (`hasTouch`) |
|---|---|---|
| overlay / glow / ring counts | **0 / 0 / 0** | **0 / 0 / 0** |
| mid `transform` | — | `matrix(1, 0, 0, 1, -111.6, -9.3)` — the two-axis drift, running |
| page errors | none | none |

## Next Phase Readiness

- **04-04 can collapse the flashlight.** `HERO_COLLAPSE_VAR` (`--hero-flashlight-scale`) is read from the title box's own inline style on every ticker frame and multiplies both radii, so the seam's `box.style.setProperty(HERO_COLLAPSE_VAR, String(factor))` collapses the light with no tween-config key and no probe change.
- **04-04's seam has real targets.** `data-hero-lead` and `data-hero-socials` already exist; `data-hero-cue` and `data-hero-darken` are 04-04's to declare, and WINDOWS entry 13 stays open for it.
- **04-05's rendered reads have their hooks.** `data-slot="hero-pointer-overlay"`, `hero-glow` and `hero-ring` are on the three overlay nodes, and the flashlight's masks are readable from `getComputedStyle` at any scroll offset.
- **The plugin question is closed.** `MotionPathPlugin` is registered nowhere under `src/` and the hero probe now asserts it tree-wide, so a future implementer reaching for the spec's "auto drift path" gets two independent RED probes rather than one.
- **Two pre-existing reduced-motion artifacts are flagged for 04-05** (see Issues): the flashlight's raw mask string survives its own revert behind the belt's `display: none`, and the curtain root carries an inline `opacity: 0` from the 200 ms fade. Neither is visible; both are recorded so the UI-SPEC's reduced-motion read shape is interpreted against what the phase actually ships.

---

*Phase: 04-hero-v2-sobre*
*Completed: 2026-10-17*

## Self-Check: PASSED

- FOUND: `src/components/sections/hero-pointer-overlay.tsx`
- FOUND: `src/components/sections/hero-flashlight.tsx`
- FOUND: `src/app/[locale]/layout.tsx`
- FOUND: `scripts/probe/phase-04-hero.ts`
- FOUND: `.planning/phases/04-hero-v2-sobre/04-03-SUMMARY.md`
- FOUND: `6adde06` (Task 1 commit, ancestor of HEAD)
- FOUND: `13e5c5a` (Task 2 commit, ancestor of HEAD)
- MEASURED: `commits: 2` via `git rev-list --count 32a2c55..HEAD` (ledger base `plan_head_before: 32a2c55`)
