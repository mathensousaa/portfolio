---
phase: 01-foundations-design-system
plan: 03
subsystem: ui
tags: [tailwind-v4, stacked-sections, section-primitive, z-index, data-bg, svh, layout-rhythm, design-system]

# Dependency graph
requires:
  - phase: 01-foundations-design-system
    provides: "`cn` (`src/lib/utils.ts`) extended with the 13-name type-role `font-size` class group — plan 01-01; `text-mono-tiny text-muted-foreground` survives the merge"
  - phase: 01-foundations-design-system
    provides: "the token surface in `src/globals.css` — `--section-overlap`, `--radius-section-top`, `--hero-min-height`, `--gutter`, the 13 `@utility text-{role}` classes and `--color-muted-on-cream` — plan 01-02"
provides:
  - "`Section` — the shell primitive in `src/components/sections/section.tsx`, the single source of truth for the stacked-panel seam (D-14/D-15)"
  - "`SURFACES` — a module-local `as const` table mapping the closed union `dark`|`green`|`cream` to a surface class string via a literal lookup (never interpolated)"
  - "`SHELLS` — a module-local `as const` 7-entry table `{ index, id, surface, anchor }` in spec order with surfaces `dark, dark, green, dark, cream, green, dark`"
  - "the 7-shell page document — hero (the wrapped existing `<Hero />`), sobre, skills, projetos, experiencia, contato, footer — each carrying `data-bg` / `data-index` / its z-index, with the −56px pull-up and 56px top-only radius on shells 2..7 only"
  - "the 5 placeholder heading slots (`sobre/skills/projetos/experiencia/contato`) plus the footer landmark, so QUALITY-04's one-real-heading-per-section is structurally satisfiable from Phase 1 without inventing copy"
affects: [01-04, phase-4-hero, phase-5-skills, phase-6-projects, phase-7-header, phase-8-cursor]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 936
  tasks: 2
  commits: 2
  plan_head_before: c3f7a04d7304f2d09c7264ca17547e6770c4c030
  plan_head_after: 3ba17c1a088ff51bd4123f7415cfa7712dbd7f83

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "One shell primitive owns all four universal seam facts — the −56px pull-up, the 56px top-only radius, the minimum height, and the z-index/surface pairing — driven by a single `index` prop; later phases compose `<Section n>` instead of re-deriving layout"
    - "A closed TypeScript union (`dark` | `green` | `cream`) mapped to a class string through a literal `SURFACES[...]` lookup — the attribute value is never interpolated into a class name (the CSS-injection control for T-1-05)"
    - "Arbitrary-value bracket classes reference a CSS variable (`mt-[var(--section-overlap)]`, `rounded-t-[var(--radius-section-top)]`, `min-h-[max(var(--hero-min-height),100svh)]`) so each spec number exists exactly once, in `globals.css`"
    - "`data-bg` / `data-index` attributes as the machine-readable seam contract that Phase 7's dock theme and Phase 8's cursor inversion read"

key-files:
  created:
    - src/components/sections/section.tsx
  modified:
    - src/app/[locale]/page.tsx

key-decisions:
  - "The hero shell uses `min-h-[max(var(--hero-min-height),100svh)]` — the variable, not the 900px literal — so the spec floor stays single-sourced in globals.css (goes one better than RESEARCH's literal `max(900px,100svh)` snippet)"
  - "Shells use `min-h-svh`, never `min-h-screen` (CC-1: `min-h-screen` compiles to `100vh` and would feed the mobile address-bar resize jump into Phase 8's ScrollTrigger measurement)"
  - "The overlap is `margin-top` from `--section-overlap`, never `transform: translateY` — a transform would offset the sticky containing block Phases 6 and 8 depend on"
  - "The shell root never clips overflow (no `overflow-hidden`) — clipping would break the `position: sticky` children Phases 6 and 8 rely on"
  - "The `Section` primitive lives in `src/components/sections/`, deliberately not `src/components/ui/`, so `components.json` stays pristine and `npx shadcn@latest add <primitive>` keeps resolving (QUALITY-01)"
  - "The experiencia placeholder uses `text-muted-on-cream`; the other four use `text-muted-foreground` — the dark-surface muted token is prohibited on cream and green (it measures 2.03:1 on green)"
  - "`data-index` renders the numeric index and `data-bg` the closed surface name, keeping the stacking contract auditable and preventing an accidental full-viewport panel from masking content beneath it (T-1-06)"

patterns-established:
  - "Shell composition: `<Section index={n}>` from `@/components/sections/section` is the only sanctioned way to add a page section — it is the seam's single source of truth"
  - "Type comes from a role class (`text-mono-tiny`), colour from a semantic token; a section file never writes a size/weight/tracking/leading utility or a bracketed literal"

requirements-completed: [FOUND-03]  # QUALITY-01 and QUALITY-03 are shared with plans 01-01/01-02/01-04 and stay Pending until the last declaring plan (01-04) finishes (#2388 shared-ID gate — requirements.ready-ids returned FOUND-03 only)

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "The `Section` primitive owns the seam: `SURFACES` (closed union → class via literal lookup) and `SHELLS` (7 entries, spec order) as `as const`, with non-first shells carrying `mt-[var(--section-overlap)]` + `rounded-t-[var(--radius-section-top)]`, the first shell carrying `min-h-[max(var(--hero-min-height),100svh)]`, every other shell `min-h-svh`, z-index sourced from the shell index, and no overflow-clipping utility"
    requirement: "FOUND-03"
    verification:
      - kind: other
        ref: 'npm run build && grep -q -F "mt-[var(--section-overlap)]" section.tsx && grep -q -F "min-h-[max(var(--hero-min-height),100svh)]" section.tsx && grep -c overflow-hidden section.tsx == 0 && built .next/verify-built.css contains margin-top:var(--section-overlap), border-top-left-radius:var(--radius-section-top), min-height:max(var(--hero-min-height),100svh), min-height:100svh'
        status: pass
    human_judgment: false
  - id: D2
    description: "The page composes exactly 7 `<Section>` shells in spec order (index 1..7), with 5 placeholder headings plus the footer landmark; experiencia uses `text-muted-on-cream`, the other four `text-muted-foreground`; zero typographic literals in either file"
    requirement: "FOUND-03"
    verification:
      - kind: other
        ref: 'npm run build && grep -o "<Section" page.tsx | wc -l == 7 && grep -o "text-mono-tiny text-muted-foreground" | wc -l == 5 && grep -c "text-mono-tiny text-muted-on-cream" == 1 && grep -q "<footer" && grep -q aria-hidden="true" && grep -rnE "text-\[|font-size:|font-weight:|letter-spacing:|line-height:" == 0 hits'
        status: pass
    human_judgment: false
  - id: D3
    description: "The −56px pull-up is visibly revealed at all 6 seams at true scroll scale, and no shell introduces horizontal overflow at 320px with `--gutter` clamping to 20px"
    verification: []
    human_judgment: true
    rationale: "ROADMAP success criterion 1's 6-seam count and the 320px overflow item are held-out visual UI-state checks (01-UI-SPEC § UI Considerations 'overflow → backstop'; 01-VALIDATION § Manual-Only Verifications). Neither is assertable by grep; both are reserved for the end-of-phase manual pass."

# Metrics
duration: 3min
completed: 2026-10-15
status: complete
---

# Phase 1 Plan 03: Shell primitive & the 7-shell document Summary

**`Section` primitive owning the −56px pull-up, 56px top-only radius, surface and z-index per shell, composing the page as 7 stacked panels in spec order with the existing hero wrapped as shell 1 and mono placeholder headings in shells 2–6 plus a footer landmark**

## Performance

- **Duration:** 3 min (189 s)
- **Started:** 2026-10-15T21:55:20Z
- **Completed:** 2026-10-15T21:58:29Z
- **Tasks:** 2
- **Files modified:** 2 (1 created, 1 modified)

## Accomplishments
- `src/components/sections/section.tsx` exports the reusable `Section` primitive — the single source of truth for the stacked-panel seam. It keeps two module-local `as const` tables: `SURFACES` (the closed union `dark`|`green`|`cream` → a surface class string, selected by a literal lookup so an attribute value can never reach a class name) and `SHELLS` (the 7-entry spec-order table with surfaces `dark, dark, green, dark, cream, green, dark`).
- The four universal shell facts are owned in exactly one place and driven by the `index` prop: the first shell uses `min-h-[max(var(--hero-min-height),100svh)]`; shells 2–7 add `mt-[var(--section-overlap)]` (the −56px pull-up) and `rounded-t-[var(--radius-section-top)]` (the 56px top-only radius) and use `min-h-svh`; every shell renders `data-bg`, `data-index` and its numeric z-index (`1..7`). The shell root sets **no** overflow clipping, so the `position: sticky` children Phases 6 and 8 depend on stay possible.
- `src/app/[locale]/page.tsx` now composes the full 7-shell document in spec order: shell 1 wraps the untouched existing `<Hero />` (still the page's single `<h1>`), shells 2–6 carry the exact ASCII bracket placeholder headings (`[ sobre ]`, `[ skills ]`, `[ projetos ]`, `[ experiencia ]`, `[ contato ]`) in the mono-tiny role, and shell 7 renders a `<footer>` landmark whose only child is an `aria-hidden` mono-tiny `[ footer ]` paragraph. No heading is added to the hero or footer shell.
- The cream-surface rule is honoured: `[ experiencia ]` uses `text-muted-on-cream` while the other four placeholders use `text-muted-foreground` — the dark-only muted token is prohibited on cream and green.
- Zero typographic literals: neither new file declares a size, weight, tracking or leading value (`text-[`, `font-size:`, `font-weight:`, `letter-spacing:`, `line-height:` return 0 hits), so every value comes from a shared role class.
- `npm run build`, `npx tsc --noEmit` and `npx next lint` are all green on the resulting tree, and the built stylesheet contains the four compiled declarations (the pull-up margin, the top-left radius, the hero min-height and the `100svh` floor) paired with their class tokens asserted in `section.tsx`.

## Task Commits

Each task was committed atomically:

1. **Task 1: The shell primitive plus the first seam, end-to-end** - `831facb` (feat) — *tracer*
2. **Task 2: The remaining five shells and the footer landmark** - `3ba17c1` (feat)

**Plan metadata:** (this commit) (docs: complete plan)

_Note: task 1 was a `type="tracer"` task; its `<verify>` passed end-to-end at commit time (⚡ Tracer verified end-to-end — expanding), which is the tracer feedback gate for a plan with only `<automated>` evidence under `human_verify_mode: end-of-phase`._

## Files Created/Modified
- `src/components/sections/section.tsx` — **created**. The `Section` primitive, `SURFACES` and `SHELLS` tables; renders `<section>` with `id` from the anchor (leading `#` stripped), `data-bg`, `data-index`, the variable-driven seam classes and `style={{ zIndex: shell.index }}`.
- `src/app/[locale]/page.tsx` — **modified**. Kept `LoadingScreen` and `Header`, wrapped `<Hero />` as `<Section index={1}>`, and composed shells 2–7 with their placeholders and the footer landmark.

## Decisions Made
- The hero shell reads `var(--hero-min-height)` rather than the 900px literal, so the spec floor exists once, in `globals.css`.
- `min-h-svh` over `min-h-screen` (CC-1) — the `svh` unit avoids the mobile address-bar resize jump that would fight Phase 8's measurement.
- The overlap is `margin-top` from `--section-overlap`, never a transform, preserving the sticky containing block.
- No `overflow-hidden` on the shell root — a hard prohibition because it would break the `position: sticky` children Phases 6 and 8 rely on.
- The primitive lives in `src/components/sections/`, deliberately not `src/components/ui/`, keeping `components.json` untouched and valid (QUALITY-01).
- `data-bg` is a closed union mapped through a literal lookup — never interpolated into a class name (T-1-05).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Removed the page's `max-w-[1920px]` wrapper div so the 7 shells compose as the full-bleed stacked document**
- **Found during:** Task 1 (first seam)
- **Issue:** The original route wrapped `Header` + `Hero` in `<div className="relative inset-x-0 mx-auto w-full max-w-[1920px]">`. Keeping that div around the seven shells would have constrained the full-bleed `w-full` panels and double-constrained the seam against the plan's own target shape (`01-PATTERNS.md` § page.tsx composes the shells directly; the plan's Task 1/2 `<action>` describes only `Section` composition). `Header` is `position: fixed` and already carries `className="max-w-[1920px]"`, so the div was never doing layout work for the chrome.
- **Fix:** Dropped the wrapper div; `LoadingScreen`, `Header className="max-w-[1920px]"` and the 7 `<Section>` shells are now siblings. Nothing else was deleted from the route — the existing `<Hero />` is preserved and wrapped as shell 1.
- **Files modified:** `src/app/[locale]/page.tsx`
- **Verification:** `npm run build` exit 0; `grep -c '<Section'` == 7; the `<Hero />` mount and its `<h1>` remain; `npx tsc --noEmit && npx next lint` green.
- **Committed in:** `831facb` (Task 1 commit)

**2. [Rule 3 - Blocking] The pre-commit branch guard is unimplemented in the installed toolchain (net-zero file change)**
- **Found during:** Task 1 (pre-commit HEAD assertion)
- **Issue:** The executor's environment carries a newer-version guard that calls `gsd_run query git.base-branch --is-protected <branch>` and expects a `true`/`false`. The installed toolchain (`@opengsd/gsd-core@1.10.0`) returns the **branch name** (`"main"`) instead — the verb is silently ignored. The guard is unsatisfiable as written in this environment. Identical to the deviation already documented in `01-01-SUMMARY.md`.
- **Fix:** Committed with plain `git commit` (hooks ON, never `--no-verify`) on `main`, per the orchestrator's explicit "SEQUENTIAL executor agent on the main working tree" instruction and consistent with the two prior plan commits that already landed on `main`.
- **Files modified:** none (net zero)
- **Verification:** Both task commits landed on `main` with the husky hook running (prettier → `next lint --fix` → `tsc --noEmit`, all green); `git show --diff-filter=D` shows no file deletions.
- **Committed in:** n/a (no file change)

---

**Total deviations:** 2 auto-fixed (2 blocking; one with a net-zero file change)
**Impact on plan:** No scope creep. Deviation 1 aligns the route with the plan's documented target shape; deviation 2 concerns the harness's own guard being a newer-version artifact than the installed toolchain, not the plan's code.

## Issues Encountered
- **No test framework exists in the repo** (no jest/vitest). The plan deliberately ships no test file, and adding one would mean a package install — out of scope and behind a human checkpoint. Each task's `<verify><automated>` compile-and-grep command therefore served as the behavioural test, and every one passed.
- **Pre-existing working-tree noise not staged:** `.planning/state.json`, CRLF-only diffs in `messages/en.json` / `messages/pt-BR.json`, and untracked `.gsd/`. Each task staged only the files it changed.
- **Plan-internal inconsistency, noted not fixed:** the must-have truth "Every Phase 1 string is 12 ASCII characters or fewer" cannot hold for `[ experiencia ]` (15 chars). The binding copy contract (`01-UI-SPEC.md` § Shell placeholder copy) and Task 2's `<action>` both fix that exact string, so the explicit enumeration was followed. Recorded here so the drift is visible to the verifier rather than silently reconciled.
- **The `min-h-screen` wording in D-15 / UI-SPEC prose** is satisfied by intent (`min-h-svh`), per RESEARCH CC-1 — the plan's Task 1 `<action>` already mandates `min-h-svh`, so no change was needed.

## Threat Surface Scan
No new security-relevant surface. The plan's threat register is satisfied:
- **T-1-05 (mitigate)** — `data-bg` is a closed TypeScript union (`dark` | `green` | `cream`) and the class string is chosen by a literal `SURFACES[...]` lookup; the attribute value is never interpolated into a class name, so a mutated attribute cannot inject a CSS declaration.
- **T-1-06 (mitigate)** — shell z-index is exactly `1..7`, ascending in document order, sourced from the numeric `SHELLS` entry; no ad-hoc value sits between the shell range and 60, and the shell root never clips overflow.
- **T-1-SC (mitigate)** — no package-manager install ran anywhere in this plan; the no-install posture (hence the supply-chain control) is intact.

## Known Stubs
The 7 shell placeholders (`[ sobre ]` … `[ footer ]`) are **intentional** Phase 1 stubs, not defects: D-16 keeps Phase 1 out of copy that belongs to Phases 4–6 and Phase 7's i18n sweep. They are `<h2>` heading slots (the footer one `aria-hidden`), so Phases 4–6 swap the string and the class without deleting the element. No unwired data source, no hardcoded empty value flows to a UI. No entry was added to `.planning/WINDOWS.md` for these — they are the designed contract, not broken windows.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- The seam is now single-sourced: every later phase adds a section by composing `<Section index={n}>` and reads type from the role classes — no phase re-derives the pull-up, radius, min-height or z-index.
- `data-bg` and `data-index` are live on all 7 shells, ready for Phase 7's dock theme and Phase 8's cursor inversion to read.
- Plan 01-04 owns `src/app/[locale]/layout.tsx` next (grain overlay, dark-only runtime) and the `docs/CONVENTIONS.md` / strict-TS toolchain gate; it also completes the QUALITY-01 / QUALITY-03 shared-ID requirement pair.
- End-of-phase manual checks remain (non-blocking here, from the plan's `<verification>`): the 6 visible seams at true scroll scale, the 320px no-horizontal-overflow check, and `npx shadcn@latest add <primitive>` still resolving.
- No blockers.

---
*Phase: 01-foundations-design-system*
*Completed: 2026-10-15*

## Self-Check: PASSED

- **Files exist:** `src/components/sections/section.tsx` and `src/app/[locale]/page.tsx` both FOUND; this SUMMARY FOUND.
- **Commits exist:** `831facb` and `3ba17c1` both verified as ancestors of HEAD (`git merge-base --is-ancestor`).
- **Measured commits since ledger base `c3f7a04`:** 2 (`git rev-list --count c3f7a04..HEAD` at SUMMARY time).
- **Plan verification re-run on the committed tree:** `npm run build` exit 0; `npx tsc --noEmit && npx next lint` green; all four built-CSS declarations present and paired with their source class tokens.
