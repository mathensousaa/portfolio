---
phase: 01-foundations-design-system
plan: 04
subsystem: ui
tags: [next.js, react, tailwind-v4, next-intl, next-themes, svg, dark-mode, grain, design-system, conventions]

requires:
  - phase: 01-01
    provides: 'canonical cn via extendTailwindMerge and TYPE_ROLES (13 names)'
  - phase: 01-02
    provides: 'full token surface, 13 @utility text-{role} and the @source inline safelist'
  - phase: 01-03
    provides: 'the Section primitive and the seven-shell page'
provides:
  - 'GrainOverlay — one server component owning both the SVG noise filter and the fixed full-viewport overlay'
  - 'server-rendered dark class on <html> plus enableSystem={false} with defaultTheme="dark"'
  - 'retired src/components/ui/noise-filter.tsx deleted, not patched'
  - 'docs/CONVENTIONS.md — the standard every later phase inherits, including the verification-integrity pairing rule'
affects: [02, 04, 05, 06, 07, 08]

actuals:
  tokens: 1384
  tasks: 3
  commits: 3
  plan_head_before: 70b6c2ea7b698079cbd8144c59e1411d516f8801
  plan_head_after: b007998e2f4df902e6f13ac5c5e8fa8035793eda

tech-stack:
  added: []
  patterns:
    - 'one server component owns both halves of an SVG filter effect (the definition and the applied element)'
    - 'dark pinned by a server-rendered class on <html> plus a provider with system-following off'
    - 'built-output assertions are paired with source-file assertions'

key-files:
  created:
    - src/components/grain-overlay.tsx
    - docs/CONVENTIONS.md
  modified:
    - 'src/app/[locale]/layout.tsx'
  deleted:
    - src/components/ui/noise-filter.tsx

key-decisions:
  - "GrainOverlay is a server component owning both the filter definition and the applied rect — one mount at the app root, no client JS, no state"
  - "Dark is pinned with both halves: a server-rendered class so the first paint is dark, and enableSystem={false} with defaultTheme='dark' so nothing can select the light set"
  - 'The retired noise-filter.tsx was deleted rather than patched — its chain names a filter result nothing produces and its frequency is the retired value'
  - 'pointer-events-none on the overlay is a security property, not a style: a fixed full-viewport layer without it would swallow every click'

patterns-established:
  - 'Full-viewport overlays must keep pointer events disabled'
  - 'Verification integrity: a built-output assertion must travel with a source-file assertion'

requirements-completed: [FOUND-04, FOUND-05, QUALITY-01, QUALITY-03]

coverage:
  - id: D1
    description: 'One static grain overlay covers the whole viewport above every shell, is mounted once at the app root, and never intercepts input'
    requirement: FOUND-04
    verification:
      - kind: other
        ref: '01-04-PLAN task 1 <automated> (npm run build + source greps for classes and filter params)'
        status: pass
    human_judgment: true
    rationale: 'Whether the page texture visibly changed and whether clicks/selection pass through the overlay — including over the cream panel — are visual/interactive judgments no grep can settle'
  - id: D2
    description: 'The dark token set is selected on first paint and no runtime path exists to leave it; no theme toggle anywhere'
    requirement: FOUND-05
    verification:
      - kind: other
        ref: "01-04-PLAN task 2 <automated> (grep enableSystem={false} / defaultTheme=\"dark\" / className=\"dark\" / suppressHydrationWarning == 1; setTheme|ThemeToggle|theme-toggle == 0)"
        status: pass
    human_judgment: true
    rationale: 'OS-light emulation and a stale theme=light storage value must be confirmed by a human in a browser; a source grep cannot prove the absence of a flash'
  - id: D3
    description: 'The retired broken filter component is gone and nothing under src/components/ui/ references it or the old filter id'
    requirement: QUALITY-03
    verification:
      - kind: other
        ref: '01-04-PLAN task 2 <automated> (file-existence + git ls-files --others src/components/ui == 0)'
        status: pass
    human_judgment: false
  - id: D4
    description: 'docs/CONVENTIONS.md records the inherited standard and the full toolchain + role-contract phase gate is green'
    requirement: QUALITY-01
    verification:
      - kind: integration
        ref: '01-04-PLAN task 3 <automated> (npm run build && npx tsc --noEmit && npx next lint && role-contract-ok)'
        status: pass
    human_judgment: false

duration: 9min
completed: 2026-10-15
status: complete
---

# Phase 1 Plan 04: Grain Overlay, Dark-Only Runtime, and the Working Standard Summary

**One mounted-once server-rendered grain overlay, a dark-pinned runtime with no escape hatch, the retired broken filter component removed, and `docs/CONVENTIONS.md` recording the standard every later phase inherits**

## Performance

- **Duration:** ~9 min
- **Started:** 2026-10-15T19:02:00-03:00
- **Completed:** 2026-10-15T19:10:53-03:00
- **Tasks:** 3
- **Files modified:** 4 (2 created, 1 modified, 1 deleted)

## Accomplishments

- `GrainOverlay` is a single server component that owns both halves of the effect — the `<filter id="noiseFilter">` definition and the `<rect>` that applies it — mounted exactly once at the app root, so it renders once per document rather than once per section.
- The overlay carries the spec's literal turbulence parameters (`baseFrequency="0.8"`, `numOctaves="3"`, `stitchTiles="stitch"`, a `saturate 0` colour matrix) and is fully static: no animation, no keyframes, no `will-change`.
- The site is dark on first paint: a server-rendered `dark` class on `<html>` (with `suppressHydrationWarning` kept) plus `enableSystem={false}` and `defaultTheme="dark"` on the provider, so no runtime path can select the light token set. Zero `setTheme`/toggle call sites exist under `src/`.
- The broken `src/components/ui/noise-filter.tsx` is deleted — its chain referenced a filter result nothing produced — and no registry-shaped replacement was added under `src/components/ui/`.
- `docs/CONVENTIONS.md` records the working standard (component shape, semantic-token-only surfaces, no magic numbers, strict TypeScript, layering, and the verification-integrity pairing rule).
- The phase gate is green end to end: `npm run build`, `npx tsc --noEmit`, `npx next lint`, no explicit `any`, no magic-number literals, a registry-free `components.json`, and the cross-plan 13-name role contract (`role-contract-ok`).

## Task Commits

Each task was committed atomically:

1. **Task 1: One self-contained grain overlay, mounted once at the app root** - `404f3c2` (feat) — tracer
2. **Task 2: Pin dark at runtime and retire the broken filter component** - `20f4cd6` (feat)
3. **Task 3: Record the working standard and run the phase gate** - `b007998` (docs)

## Files Created/Modified

- `src/components/grain-overlay.tsx` - server component owning the SVG noise filter and the fixed full-viewport overlay
- `src/app/[locale]/layout.tsx` - single `<GrainOverlay />` mount, server-rendered `dark` class, provider pinned dark
- `src/components/ui/noise-filter.tsx` - deleted (retired broken filter)
- `docs/CONVENTIONS.md` - the inherited working standard

## Decisions Made

- **Overlay as a server component owning both halves.** The filter definition and the applied element live in one file with no client directive, no state and no effects, so the layer is inert markup a single time for the whole document.
- **Dark pinned on both sides.** The server-rendered class removes the first-paint flash; `enableSystem={false}` with an explicit `defaultTheme="dark"` removes the runtime escape. Read as a pair — either alone leaves a light path.
- **Delete, don't patch, the retired filter.** Repairing the broken chain would keep a retired frequency value in the tree; removal is the contract.
- **`pointer-events-none` treated as security, not style.** A fixed full-viewport layer above all content that still receives pointer events is a clickjacking-shaped defect.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- **Stale `.next` cache made the first `npm run build` fail** with `Failed to collect page data for /sitemap.xml` (`PageNotFoundError`). Confirmed pre-existing/environmental, not caused by this plan's changes: the unmodified HEAD tree rebuilt green, and clearing `.next` made the changed tree rebuild green. No source change was required — the fix was `rm -rf .next` and rebuild. Verifies green on both HEAD and the final tree.
- **Commits landed on `main`** per the orchestrator's sequential-executor directive (the established pattern for waves 01-01…01-03). The husky pre-commit hook (prettier → `next lint --fix` → `tsc --noEmit`) ran on every commit; no `--no-verify` was used.

## User Setup Required

None - no external service configuration required.

## Known Stubs

None. No placeholder values, TODOs, or unwired data sources were introduced (`grain-overlay.tsx` is inert markup; `docs/CONVENTIONS.md` is documentation).

## Threat Flags

None. The overlay's trust-boundary concerns (full-viewport pointer capture, runtime theme mutation, empty registries) are all covered by the plan's `<threat_model>` (T-1-07, T-1-08, T-1-SC) and its asserted mitigations; no new security-relevant surface was introduced.

## End-of-Phase Manual Checks (recorded, not blocking — from the phase validation strategy)

1. With the site running, select text through the overlay and click a link beneath it — including over the cream panel; neither is intercepted (ROADMAP success criterion 3).
2. Emulate `prefers-color-scheme: light`, reload, then set `theme` to `light` in storage and hard reload; the site stays dark (ROADMAP success criterion 4).
3. Commit a deliberate type error and confirm the pre-commit hook refuses it (ROADMAP success criterion 6).
4. Confirm the page texture visibly changed from the previous flat black scrim (ROADMAP — the rebuild altering the texture is the fix).
5. Confirm `npx shadcn@latest add <primitive>` still resolves against the untouched `components.json` (ROADMAP success criterion 7).

## Next Phase Readiness

- The design-system foundation is complete: canonical `cn`, the token surface, the type-role contract, the `Section` primitive, the seven shells, one grain overlay, and a dark-only runtime.
- The cross-plan role-name contract between `TYPE_ROLES` and the `@source inline(...)` safelist is now asserted at the phase gate — future plans that add a type role must update both halves together.
- `docs/CONVENTIONS.md` is the reference Phases 4–8 inherit; the verification-integrity pairing rule is the one most likely to bite a later phase, so it should travel with every built-output check.

---
*Phase: 01-foundations-design-system*
*Completed: 2026-10-15*

## Self-Check: PASSED

- FOUND: `src/components/grain-overlay.tsx`
- FOUND: `docs/CONVENTIONS.md`
- FOUND: `.planning/phases/01-foundations-design-system/01-04-SUMMARY.md`
- FOUND: `src/components/ui/noise-filter.tsx` (deleted as required)
- FOUND: commit `404f3c2`
- FOUND: commit `20f4cd6`
- FOUND: commit `b007998`
