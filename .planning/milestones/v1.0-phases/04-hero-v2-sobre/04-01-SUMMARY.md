---
phase: 04-hero-v2-sobre
plan: 01
subsystem: ui
tags:
  [
    react-server-components,
    gsap,
    lenis,
    tailwind-v4,
    next-intl,
    lucide-react,
    probe-harness,
    motion-budget,
  ]

# Dependency graph
requires:
  - phase: 01-foundations-design-system
    provides: the 7 stacked shells, the 13-role type scale, the semantic token surface and `docs/CONVENTIONS.md`
  - phase: 02-data-layer
    provides: the frozen 5-accessor surface (`getResume()`), `ResumeResponse.socialLinks`, `Profile.name`
  - phase: 03-motion-scaffold-reveal-primitives
    provides: the one Lenis engine on one `gsap.ticker`, the 5-name ease registry, `usePrefersReducedMotion`, the 13-probe harness
provides:
  - a data-driven three-layer hero title whose `<h1>` reads `Profile.name` and whose socials render from `ResumeResponse.socialLinks`
  - `visibleSocialLinks` — the one pure filter/sort helper with the `https:`/`mailto:` scheme guard
  - `hero-constants.ts` — the uncharged section-local constant module and the budget routing split
  - `HeroFlashlight` — the client leaf that writes a real box-relative mask from the shared ticker
  - the pre-paint `data-entrance` gate, the server-rendered CSS-gated curtain on `z-85`, and one global entrance timeline
  - `phase-04-hero.ts` + `phase-04-data.ts`, and the `run.cjs` append (15 probes)
  - the amended `phase-03-debug.ts` CONVENTIONS declared-set clause
affects: [04-02, 04-03, 04-04, 07-header-rework, 08-section-handoff, 08-custom-cursor]

# Actuals (#2632) — pairs with the plan's `estimate` (120000 tokens, confidence low).
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 15061
  tasks: 3
  commits: 3
  plan_head_before: 2c84889
  plan_head_after: bdf209d9394f62825a843661dcc9e52961093878

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "A section-local named constant is the home for a value exactly one section's client leaf reads, even when a tween config reads it; `tokens.ts` holds only cross-section/cross-phase values (the budget routing split)"
    - "A mask is written as a raw `style` write inside ONE `gsap.ticker` subscription — never a tween-config key, never a hand-rolled frame source"
    - "A pre-paint gate is a server-rendered `<html>` attribute written by an interpolation-free inline script, consumed by a top-level CSS rule"
    - "A server-rendered curtain whose visibility is decided entirely by CSS, so the no-JS state is legible"
    - "A probe pin is amended in the same commit as the change it reflects, and only to a form that keeps the assertion's value"

key-files:
  created:
    - src/lib/presentation/social-links.ts
    - src/components/sections/hero-constants.ts
    - src/components/sections/hero-flashlight.tsx
    - scripts/probe/phase-04-hero.ts
    - scripts/probe/phase-04-data.ts
  modified:
    - src/app/[locale]/page.tsx
    - src/components/sections/hero.tsx
    - src/lib/motion/tokens.ts
    - src/app/[locale]/layout.tsx
    - src/globals.css
    - src/components/sections/entrance-screen.tsx
    - docs/CONVENTIONS.md
    - scripts/probe/phase-03-debug.ts
    - scripts/probe/run.cjs

key-decisions:
  - "The `tokens.ts` routing split: only `SEAM` and `NAV_STAGGER_SELECTOR` are charged; every hero/entrance/Sobre value lives in the uncharged `hero-constants.ts` (D-05, D-06)"
  - "`MotionPathPlugin` is NOT registered (D-08 superseded): 9690 B against 338 B of headroom, plus `phase-03-raf`'s set-equality plugin assertion"
  - "`HeroFlashlight` renders the shared title box and resolves the mid/core refs inside it; `hero.tsx` passes all three layers as children, so the Server Component still carries the one `<h1>` and the two `aria-hidden` copies"
  - "The curtain's markup renders unconditionally and CSS decides visibility, so the no-JS state is content-visible (the amended `noJs` row)"
  - "A repeat visit builds no timeline at all: the leaf reads `documentElement.dataset.entrance` and returns unless it is `play`"
  - "`hero.tsx` gains the additive `data-hero-lead` / `data-hero-socials` markers so the entrance's 1.3s step has real targets"

patterns-established:
  - "Uncharged section-local constants module: directive-free, import-free, readable as text by a probe"
  - "Raw style-write mask writer on the shared ticker with a box-relative origin recomputed on resize and ScrollTrigger refresh"
  - "Probe rows resolved from the spec's `animations` array with `find(a => a.id === …)`, never a dotted lookup"

requirements-completed: [HERO-01, HERO-04, MOTION-03]

coverage:
  - id: D1
    description: "The hero's `<h1>` renders `Profile.name` (lowercase) and the lead + socials render from `messages.hero.description` and `ResumeResponse.socialLinks` filtered/sorted by the pure helper"
    requirement: HERO-04
    verification:
      - kind: e2e
        ref: "playwright: fresh context → /en; h1s=1, h1Text='Matheus de Sousa', layers=[base,mid,core], ariaHiddenLayers=2, socials=[Github→github.com/mathensousaa, Linkedin→linkedin.com/in/matheus-de-sousa], lead=messages.hero.description"
        status: pass
      - kind: unit
        ref: "npm run probe → phase-04-data (data-ok): helperImports 1, schemeGuards 2, heroLiterals 0, getResumeCalls 1, clientDirectives 0"
        status: pass
    human_judgment: false
  - id: D2
    description: "The mid and core layers carry a real, box-relative mask written from the phase's one shared ticker, and no mask key reaches a tween config"
    requirement: HERO-01
    verification:
      - kind: e2e
        ref: "playwright: mid computed mask = radial-gradient(180px at 576px 43.5234px, …) — the title box's own half-extents, not the viewport; core = radial-gradient(80px at 576px 43.5234px, #000 0%, #000 0%, transparent 100%)"
        status: pass
      - kind: unit
        ref: "npm run probe → phase-04-hero (hero-ok): constants {180,80,300,130,35,0}, tickerPairs 1/1, maskKeyOffenders 0, frameSources 0"
        status: pass
      - kind: unit
        ref: "npm run probe → phase-03-props (props-ok): the tree-wide violating-file set still equals the two declared exceptions"
        status: pass
    human_judgment: false
  - id: D3
    description: "A first visit plays the entrance in the spec's order under a pre-paint-gated curtain and writes the session flag once; a repeat visit paints no curtain and builds no timeline"
    requirement: MOTION-03
    verification:
      - kind: e2e
        ref: "playwright: fresh → dataset.entrance='play' before paint, curtain count 1 display:block, sessionStorage null then 'true', curtain clip-path inset(0 0 0%)→inset(0 0 100%), layers opacity →1, lead opacity →1; reload → dataset.entrance='skip', curtain display:none, zero extra setItem writes; no page errors"
        status: pass
      - kind: unit
        ref: "npm run probe → phase-03-debug (debug-ok) with the amended declared-set clause"
        status: pass
    human_judgment: true
    rationale: "The six entrance steps are observed through computed styles and the flag is observed through an instrumented `Storage.prototype.setItem`, but 'no flash of the un-curtained hero' and the exact step ordering at a real frame rate are perceptual — a human should watch one first visit and one reload."
  - id: D4
    description: "The motion-layer budget is re-measured after the `tokens.ts` edit and lands under the ceiling, with `SEAM` + `NAV_STAGGER_SELECTOR` as the only charged additions"
    requirement: MOTION-03
    verification:
      - kind: unit
        ref: "npm run probe → phase-03-budget: total 61102 ceiling 61440 headroom 338 (own files 8); own normalised 5104"
        status: pass
    human_judgment: false

# Metrics
duration: 29min
completed: 2026-10-17
status: complete
---

# Phase 4 Plan 01: Hero v2 & Sobre — the tracer Summary

**One aggregate request resolved on the server into a data-driven three-layer hero whose mid/core layers carry a real box-relative mask on the shared ticker, behind a pre-paint-gated curtain that writes its session flag exactly once.**

## Performance

- **Duration:** ~29 min
- **Started:** 2026-10-17T15:40:00Z (approx.)
- **Completed:** 2026-10-17T19:08:52Z
- **Tasks:** 3 / 3
- **Files modified:** 14 (5 created, 9 modified)

## Accomplishments

- `page.tsx` awaits `getResume()` once and hands `profile` + `socialLinks` to the hero — no sixth accessor, no fetch in the section (D-01, D-02).
- The hero's `<h1>` is `Profile.name` and the socials come from `ResumeResponse.socialLinks` through `visibleSocialLinks`, which also drops any row whose scheme is neither `https:` nor `mailto:` (T-4-01).
- `HeroFlashlight` writes the idle mask from the title box's own `getBoundingClientRect()` inside ONE `gsap.ticker` subscription, and no tween config anywhere in `src/` carries a mask key.
- The entrance is one global timeline in the spec's fixed order behind a pre-paint `data-entrance` gate, with a server-rendered CSS-gated curtain on the newly declared `z-85` layer.
- The budget holds: `total 61102 / ceiling 61440 / headroom 338`, with `SEAM` + `NAV_STAGGER_SELECTOR` the only charged additions.
- The probe suite grew from 13 to 15 and every probe is green.

## Task Commits

Each task was committed atomically:

1. **Task 1: One path from the aggregate to a data-driven hero** — `ae7c2ec` (feat)
2. **Task 2: The flashlight client leaf and the two new probes** — `b17523a` (feat)
3. **Task 3: The pre-paint gate, the `z-85` curtain and the CONVENTIONS pin** — `bdf209d` (feat)

**Plan metadata:** this summary's own docs commit (`docs(04-01): complete plan`)

## Files Created/Modified

- `src/lib/presentation/social-links.ts` — the one pure filter/sort helper with the URL-scheme guard
- `src/components/sections/hero-constants.ts` — the uncharged section-local Phase 4 constants (directive-free, import-free)
- `src/components/sections/hero-flashlight.tsx` — the client leaf: shared title box, box-relative mask writer, paired ticker subscription
- `scripts/probe/phase-04-hero.ts` — spec geometry, box-relative origin, absent mask keys, ticker pair, tree-wide frame-source ban
- `scripts/probe/phase-04-data.ts` — the helper, the data-driven hero, the props path, no client directive
- `src/app/[locale]/page.tsx` — `async Home` awaiting the aggregate once, props to `<Hero>`
- `src/components/sections/hero.tsx` — reworked into a thin directive-free Server Component (three layers, chrome lead, data-driven socials)
- `src/lib/motion/tokens.ts` — gained only `SEAM` and `NAV_STAGGER_SELECTOR`
- `src/app/[locale]/layout.tsx` — the interpolation-free `ENTRANCE_GATE_SCRIPT`, still a Server Component
- `src/globals.css` — the `data-entrance` curtain gate, the hero reduced-motion belt, the UI-SPEC §3b geometry variables
- `src/components/sections/entrance-screen.tsx` — the CSS-gated curtain on `z-85` with one `useGSAP` timeline
- `docs/CONVENTIONS.md` — the one new `z-85` layer entry with its CONVENTIONS (f) pairing
- `scripts/probe/phase-03-debug.ts` — the CONVENTIONS clause becomes a declared-set comparison (`{z-85, z-90}`)
- `scripts/probe/run.cjs` — two entries appended to `PROBES`

## Decisions Made

- **Budget routing split (D-05, D-06).** `tokens.ts` gained only `SEAM` + `NAV_STAGGER_SELECTOR`; `HERO_FLASHLIGHT` / `HERO_GLOW` / `HERO_RING` / `POINTER_QUERY` / `RING_FPS_*` / `ENTRANCE` / `SOBRE_REVEAL` / `HERO_COLLAPSE_VAR` live in the uncharged `hero-constants.ts`. Measured landing: `61102 / 61440 / +338` (RESEARCH predicted `61109 / +331`).
- **`MotionPathPlugin` is not registered** (D-08 superseded) — 9690 B against 338 B of headroom, and `phase-03-raf` asserts the registered plugin set is exactly `{ScrollTrigger, SplitText}` by set equality.
- **`HeroFlashlight` owns the box, `hero.tsx` owns the layers.** The leaf renders `data-hero-title-box` and resolves the mid/core refs by query inside it; the Server Component passes the base `<h1>` and the two `aria-hidden` copies as children, which keeps `hero.tsx` the single carrier of the accessible heading and keeps the "children render verbatim / server renders the visible state" doctrine intact.
- **A repeat visit builds no timeline.** The leaf reads `documentElement.dataset.entrance` and returns unless it is `play`, so D-09's "skip straight to the end state" is a property of the code rather than of the CSS gate alone.
- **`hero.tsx` gained the additive `data-hero-lead` / `data-hero-socials` markers** so the 1.3s stagger step has real targets (see Deviations 3).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The Task 2 verify clauses invoked the probe runner with an unresolvable relative path**

- **Found during:** Task 2 (the two new probes)
- **Issue:** the plan's clauses run `node --conditions=react-server scripts/probe/run.cjs --run-probe .next/gsd-probe/scripts/probe/phase-04-hero.js hero`. Node treats `.next/…` as a **bare specifier** (it is neither absolute nor `./`-prefixed), so it searches `node_modules` and the child fails with `HERO-FAIL Cannot find module`. `run.cjs`'s own `main()` never hits this because it passes an absolute `path.join(PROBE_DIR, …)`.
- **Fix:** invoked the same child with an absolute path (`"$(pwd)/.next/gsd-probe/scripts/probe/phase-04-hero.js"`), which is the invocation form `run.cjs` itself uses. The probe logic was untouched — this was a clause bug, not an implementation bug (critical_notes 8).
- **Files modified:** none (verification-only change)
- **Verification:** `hero-ok` and `data-ok` with the printed summaries; `npm run probe` → `✓ all 15 probes passed`
- **Committed in:** n/a (no source change)

**2. [Rule 3 - Blocking] `hero.tsx` had to be wrapped in Task 2, which is not in Task 2's `files_modified`**

- **Found during:** Task 2 (creating `hero-flashlight.tsx`)
- **Issue:** Task 1's `hero.tsx` cannot import `HeroFlashlight` (the file does not exist yet, and Task 1's verify runs `npm run build`), so Task 1 rendered the title box inline. The plan's Task 1 action says explicitly: "if `HeroFlashlight` does not exist yet at this task's boundary, render the box directly and let Task 2 wrap it" — but `src/components/sections/hero.tsx` is absent from Task 2's `files_modified` list.
- **Fix:** Task 2 replaced the inline `<div data-hero-title-box …>` with `<HeroFlashlight>` and added the import. The declaration and the markup stay where Task 1 put them; only the wrapper moved.
- **Files modified:** `src/components/sections/hero.tsx`
- **Verification:** `npx tsc --noEmit`, `npm run lint`, `npm run build` and the full probe suite all green; the Playwright read confirms one `<h1>`, three layers and two `aria-hidden` copies
- **Committed in:** `b17523a` (Task 2 commit)

**3. [Rule 2 - Missing Critical] The entrance's 1.3s step had no target without two additive markers**

- **Found during:** Task 3 (the entrance timeline)
- **Issue:** the plan builds the "lead + socials stagger" step at 1.3s but names no selector, and no element carried a marker for either. A step with an empty target list is a dead step, and the plan's own held-out read requires the six steps to be observable in order.
- **Fix:** added the additive attributes `data-hero-lead` (the lead `<p>`) and `data-hero-socials` (the socials row) to `hero.tsx` — attribute-only, no class/size/weight change, exactly the mechanism the UI-SPEC's DOM contract already sanctions for `data-nav-item`. The step is guarded on a non-empty target list.
- **Files modified:** `src/components/sections/hero.tsx`, `src/components/sections/entrance-screen.tsx`
- **Verification:** the Playwright read shows the lead resolving to `opacity: 1` after the timeline runs; the probe suite stays green
- **Committed in:** `bdf209d` (Task 3 commit)

**4. [Rule 2 - Missing Critical] The `z-85` built-output pairing had to be verified by hand**

- **Found during:** Task 3 (the CONVENTIONS entry)
- **Issue:** CONVENTIONS (f) requires a built-output assertion to travel with the source assertion. The plan states the pairing in the document but the phase's own probe for it (`phase-04-entrance.ts` clause 5) belongs to a later plan, so nothing in this plan's automated suite would catch the utility failing to emit.
- **Fix:** read the emitted stylesheet after `npm run build` and confirmed `z-85` appears exactly once alongside `z-90`, plus `--hero-title-offset`, `data-curtain` (×2), `data-hero-layer` (×3) and `data-entrance`. Recorded here as the pairing's evidence for this plan.
- **Files modified:** none
- **Verification:** `.next/static/css/e00b0a911c41cc28.css` → `z-85: 1`, `z-90: 1`
- **Committed in:** n/a

---

**Total deviations:** 4 auto-fixed (2 missing critical, 2 blocking)
**Impact on plan:** No scope creep. Deviation 2 is the plan's own instruction carried out across a task boundary the `files_modified` list did not record; deviation 3 is additive markup in the phase's established attribute-only idiom; deviations 1 and 4 are verification-form repairs, not implementation changes.

## Issues Encountered

- **Tailwind v4 tree-shakes unused `@theme inline` variables.** The §3b variables that have no consumer yet (`--pad-btn-x`, `--border-width-strong`, `--border-width-hairline`, `--sobre-row-margin-top`, `--sobre-row-gap`, `--sobre-text-gap`, `--sobre-photo-min`, `--sobre-text-min`, `--sobre-photo-ratio`, `--dash-photo`) are **not present in the emitted stylesheet** — only the ones a utility references are (`--hero-title-offset`, `--hero-lead-offset`, `--hero-lead-max-width`, `--pad-social-x/y`). This is pre-existing repo behaviour (`--touch-target`, declared in Phase 1, is likewise absent), not something this plan introduced. See "Deferred Issues" below for the one that needs action in 04-04.
- **`mid.style.maskImage` reads empty at `domcontentloaded`.** Expected: `useGSAP` runs on a layout effect, after hydration. The mask is present from the first frame after hydration, and the curtain covers the hero until 0.7s, so the pre-mask state is never visible.
- **Chromium normalises `radial-gradient(circle 180px at X Y, …)` to `radial-gradient(180px at X Y, …)`** when a length radius is given. The mask centre is unchanged, so the assertion reads the centre rather than the `circle` keyword.

## Deferred Issues

**`--dash-photo` will not be emitted for its intended consumer.** The Sobre portrait placeholder reads it as a raw SVG `stroke-dasharray` style write, not through a Tailwind utility, so `@theme inline` will not emit it and the placeholder outline would silently lose its dash pattern. 04-04 must either route the value through a utility or move that one variable out of `@theme inline`. Tracked in `.planning/WINDOWS.md`.

**The scroll-cue step has no target yet.** The entrance timeline builds the 1.6s cue step against `[data-hero-cue]`, which no element carries; the step is skipped while its target list is empty. The cue element lands with the pointer/breath expansion in 04-02. Tracked in `.planning/WINDOWS.md`.

**`messages.hero.title` / `hero.github` / `hero.linkedin` are now unused.** The `<h1>` renders `Profile.name` and the socials labels come from `SocialLink.label`, so those three keys have no reader. They are deliberately left in place — Phase 7's i18n sweep owns message-file hygiene.

## Known Stubs

| Stub | File | Line | Reason |
|------|------|------|--------|
| `[data-hero-cue]` selector with no matching element | `src/components/sections/entrance-screen.tsx` | the `HERO_CUE_SELECTOR` declaration and the 1.6s step | The cue element is 04-02's; the step is guarded so it does not fire a no-op tween |
| `--sobre-*` / `--pad-btn-x` / `--border-width-*` / `--dash-photo` declared but tree-shaken | `src/globals.css` | the §3b block in `@theme inline` | Their consumers land in 04-04; Tailwind emits each the moment a utility references it, except `--dash-photo` (see Deferred Issues) |

Neither stub prevents this plan's goal: the hero, the mask writer and the entrance all work end-to-end (proven by the rendered read below).

## Verification Evidence

**Canonical clean-build chain** (order matters — `next build` wipes `.next/`, which holds the probe output):

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
```

- `npx tsc --noEmit` — clean
- `npm run lint` — `✔ No ESLint warnings or errors`
- `npm run build` — `✓ Compiled successfully`; both `/[locale]` entries prerendered (`/pt-BR`, `/en`), 12.6 kB
- `npm run probe` — **`✓ all 15 probes passed`** (13 Phase 2/3 + `data` + `hero`), no `-FAIL` line

**Budget (D-06):**

```
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 5104 (raw 13936)
phase-03-budget total 61102 ceiling 61440 headroom 338 (own files 8)
```

**Rendered read** (`npx next dev -p 3111` + Playwright, Chromium):

| Observation | Fresh visit | Reload (same session) |
|---|---|---|
| `document.documentElement.dataset.entrance` | `play` (before paint) | `skip` |
| `[data-curtain]` count / computed `display` | 1 / `block` | 1 / `none` |
| Curtain computed `clip-path` | `inset(0px 0px 0%)` → `inset(0px 0px 100%)` | n/a (no timeline built) |
| `<h1>` count / text | 1 / `Matheus de Sousa` (`lowercase` is the CSS utility) | 1 |
| `[data-hero-layer]` order / `aria-hidden` count | `base, mid, core` / 2 | same |
| mid computed mask | `radial-gradient(180px at 576px 43.5234px, …)` — the box's own half-extents | same |
| core computed mask | `radial-gradient(80px at 576px 43.5234px, #000 0%, #000 0%, transparent 100%)` | same |
| socials hrefs | `github.com/mathensousaa`, `linkedin.com/in/matheus-de-sousa` | same |
| `sessionStorage['portfolio_visited']` | `null` → `true` (one write) | `true`, zero further writes |
| page errors / console warnings | none | none |

## Next Phase Readiness

- The phase's spine is proven: one aggregate request → props → a three-layer data-driven title → a box-relative mask → a pre-paint-gated entrance. 04-02/04-03 hang the pointer tracking, the radius handoff, the stillness gate, the breath, the drift, the glow, the ring and the cue off this spine; 04-04 owns the Sobre shell, the `about.*` chrome copy, the portrait placeholder and the `phase-03-primitives` page-surface amendment.
- The ticker callback is shaped (`writeMasks(at?)`) so the pointer branch appends without restructuring, and `entrance-screen.tsx` already carries the cue step and the nav-stagger target filter.
- **Two things 04-02/04-04 must pick up:** the `--dash-photo` emission gap and the cue element (both in Deferred Issues). Also note `phase-03-primitives`'s page-surface tuple is still `6 / 5 / 1 / 0` — this plan deliberately left the Sobre shell in `page.tsx`, so 04-04 must amend it to `5 / 4 / 1 / 0` in the same commit as the move.

---

*Phase: 04-hero-v2-sobre*
*Completed: 2026-10-17*

## Self-Check: PASSED

- FOUND: `src/lib/presentation/social-links.ts`
- FOUND: `src/components/sections/hero-constants.ts`
- FOUND: `src/components/sections/hero-flashlight.tsx`
- FOUND: `scripts/probe/phase-04-hero.ts`
- FOUND: `scripts/probe/phase-04-data.ts`
- FOUND: `.planning/phases/04-hero-v2-sobre/04-01-SUMMARY.md`
- FOUND: `ae7c2ec` (Task 1 commit, ancestor of HEAD)
- FOUND: `b17523a` (Task 2 commit, ancestor of HEAD)
- FOUND: `bdf209d` (Task 3 commit, ancestor of HEAD)
- MEASURED: `commits: 3` via `git rev-list --count 2c84889..HEAD` (ledger base `plan_head_before: 2c84889`)
