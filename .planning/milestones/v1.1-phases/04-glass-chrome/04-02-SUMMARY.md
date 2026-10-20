---
phase: 04-glass-chrome
plan: 02
subsystem: ui
tags: [glass, nav, capsule, active-section, label-tint, grid, probe, supersession]

# Dependency graph
requires:
  - phase: 04-glass-chrome
    plan: 01
    provides: the one glass recipe on `[data-dock-nav]`, the three theme surface pairs, the six-icon dock and the phase's own probe file
  - phase: 07-header
    provides: the one shared header node, the six-observer detector's section index and the expanded nav's four anchors
provides:
  - the expanded pill wearing the dock's glass, so the 80px crossing is a pure size morph with a byte-identical background
  - one declared table (`NAV_CAPSULE_SECTION_INDEX`) from the detector's six section ids to the four nav items, with no hover state and no pointer callback
  - a three-colour item (muted content, full cream on a gated hover, the capsule's glyph when current) over the spec's 150ms
  - an `md+` three-column header grid whose outer columns are equal, so the wordmark and the toggle cannot be displaced
  - the spec's two recorded supersessions (`navPill.behaviour` and `microInteractions[nav.item.hover]`)
affects: [04-03 the shared magnify, 04-04 the rendered evidence]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
actuals:
  tokens: 13188
  tasks: 2
  commits: 2
  plan_head_before: d347bd57e6e0127939c2acc811aa466a34bf14d2
  plan_head_after: d225992a797d1861a00a6196219497bfc9f5ab8a

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "one declared section-id → nav-index table is the capsule's only input; no pointer event can reach its transform"
    - "a hover expressed as a colour transition on the item, with the `group` on the wrapper so Tailwind's descendant variant can match"
    - "the surface declared in exactly one `[data-dock-nav]` rule, so a state change can only resize it"
    - "a docked-state rule hides the expanded marker, leaving exactly one marker per scroll position"
    - "the header's centre pinned by `grid-cols-[1fr_auto_1fr]` + per-group `justify-self`, so growth is absorbed symmetrically"

key-files:
  created: []
  modified:
    - src/components/sections/header-constants.ts
    - src/components/sections/navbar.tsx
    - src/components/sections/navbar-link.tsx
    - src/components/sections/header.tsx
    - src/components/language-switcher.tsx
    - src/globals.css
    - docs/mockup-spec.json
    - scripts/probe/phase-07-header.ts
    - scripts/probe/phase-04-glass.ts

key-decisions:
  - "D-03 shipped as one table and no rest index: `NAV_CAPSULE_SECTION_INDEX` maps all six `DOCK_SECTIONS` ids, and `NAV_INDICATOR_REST_INDEX`, `NAV_ITEM_HOVER`, `onHover`/`setIndicatorIndex`/`onLeave` and `isIndicatorTarget` are deleted rather than left dead"
  - "the expanded capsule reads the dock's own `--dock-capsule-fill`/`--dock-capsule-glyph` pair instead of a second pair, so the cream capsule carrying an ink glyph is one declaration serving both states"
  - "a fourth theme value, `--pill-content-muted`, is the idle label's md+ token: `--muted-foreground` on the dark glass (the spec's measured 7.44:1) and `--nav-idle-text` on the two light surfaces, where a muted cream would be invisible"
  - "the tint's `group` sits on the `<li>`, not the anchor: Tailwind's `group-hover` compiles to `:where(.group):hover *`, a descendant selector that can never match the hovered element itself"
  - "the retired hover leaves nothing behind: `--nav-item-hover-duration`, `--nav-underline-height`, `--nav-label-lift`, the underline span and `[data-nav-underline]` all go with their last consumers"

patterns-established:
  - "a hover that must not move anything is a colour transition with no state, so the pointer cannot reach the marker's position"
  - "a superseded spec row keeps its values and gains `supersededBy`, so a later edit cannot silently restore the retired behaviour"
  - "an invariant about two frozen edges is expressed as grid columns, not as a spacing rule that a wider child can overrun"

requirements-completed: [V2-NAV-01, V2-NAV-02]

coverage:
  - id: D1
    description: "Both header states paint one material: one `[data-dock-nav]` surface rule carrying `--pill-surface`, `--pill-content`, `--glass-filter` (with its `-webkit-` alias) and the composed `--glass-edge`/`--glass-lift` shadow, with no `border` property"
    requirement: V2-NAV-02
    verification:
      - kind: automated_ui
        ref: "playwright @1440x900: background oklab(0.11492 2.01050e-7 -0.00000999798 / 0.52) at both scrollY 79 and 81, filter blur(24px) saturate(1.8) brightness(1.06), the same two shadows, border-width 0px"
        status: pass
      - kind: unit
        ref: "phase-04-glass: pillSurfaceRules 1, no border on any of the 4 [data-dock-nav] spans, dockedRules 11 with no colour"
        status: pass
    human_judgment: false
  - id: D2
    description: "The capsule marks the section being read: `NAV_CAPSULE_SECTION_INDEX` covers the six `DOCK_SECTIONS` ids with valid `NAV_ITEMS` indices and the spec's v12 mappings, and hovering another item leaves its transform and width untouched"
    requirement: V2-NAV-01
    verification:
      - kind: automated_ui
        ref: "playwright @1440x900: at scrollY 0 the capsule is translateX(0) 92px; after scrolling #skills into the middle it is translateX(92px) 88px with Skills current; hovering Projetos at rest leaves it translateX(0) 92px"
        status: pass
      - kind: unit
        ref: "phase-07-header capsuleSections 6 + the six-mapping deep-equal; phase-04-glass capsuleSections 6"
        status: pass
    human_judgment: false
  - id: D3
    description: "Hover is a 150ms tint and nothing else: idle at md+ is the theme's muted content token, the hovered label rises to full cream, the current label reads the capsule's foreground, and no underline or lift exists"
    requirement: V2-NAV-01
    verification:
      - kind: automated_ui
        ref: "playwright @1440x900: data-nav-link transition color 0.15s cubic-bezier(0.33, 1, 0.68, 1); Projetos oklch(0.709 0.01 56.259) at rest → oklch(0.98611 0.03648 102.074) hovered while Início stays oklch(0.11492 0.00001 271.152)"
        status: pass
      - kind: unit
        ref: "phase-07-header NAV_LABEL_TINT vs navPill.hover; the retired lift/underline needles asserted absent; phase-04-glass currentSites 2"
        status: pass
    human_judgment: false
  - id: D4
    description: "At md+ the header is a three-column grid with equal outer columns and per-group `justify-self`, so a wider or taller nav cannot move the `ms` mark or the `PT-BR | EN` toggle"
    requirement: V2-NAV-01
    verification:
      - kind: automated_ui
        ref: "playwright @1440x900: logo left 16 → 16 and toggle right 1424 → 1424 across a hover on Projetos at rest"
        status: pass
    human_judgment: false
  - id: D5
    description: "Every pin the change moved asserts the new shape: phase-07-header's groups 9, 10 and 12, and phase-04-glass's four new groups, with the suite green and the budget line unmoved"
    verification:
      - kind: integration
        ref: "npm run probe → ✓ all 37 probes passed; phase-03-budget total 61378 ceiling 61440 headroom 62"
        status: pass
    human_judgment: false

# Metrics
duration: 19min
completed: 2026-10-20
status: complete
---

# Phase 4 Plan 2: The Expanded Pill Summary

**The expanded pill now wears the dock's glass and the dock's meaning — one surface rule serving both states, a capsule fed by the active section through one declared table, a 150ms label tint in place of the pointer-driven indicator, and a three-column header centre that keeps the wordmark and the toggle still.**

## Performance

- **Duration:** 19 min
- **Started:** 2026-10-20T11:14:00-03:00
- **Completed:** 2026-10-20T11:32:23-03:00
- **Tasks:** 2
- **Files modified:** 9 (0 created, 9 modified)

## Accomplishments

- **One material.** `navbar.tsx` lost its `md:bg-[var(--nav-pill-surface)]` class, so the `[data-dock-nav]` rule inside `@media (min-width: 768px)` is the pill's only surface — for the top state and the docked state alike. The measured background is byte-identical at `scrollY 79` and `81`: `oklab(0.11492 2.01050e-7 -0.00000999798 / 0.52)`, with `border-width: 0px` and the same `inset` edge and lift in both states. The 80px crossing resizes the glass; it cannot recolour it.
- **One meaning.** `NAV_CAPSULE_SECTION_INDEX` declares all six `DOCK_SECTIONS` ids against a nav index (`hero`/`sobre` → 0, `skills` → 1, `projetos` → 2, `experiencia`/`contato` → 3). `navbar.tsx` resolves the detector's section index through it and positions the capsule from `NAV_ITEM_WIDTHS` — with no `indicatorIndex` state, no `onMouseEnter`, no `onMouseLeave` and no `isIndicatorTarget` prop left in the tree. At `scrollY 0` the capsule is `translateX(0)` / `92px`; after `#skills` sits in the viewport middle it is `translateX(92px)` / `88px` with Skills marked current; hovering Projetos leaves it at `translateX(0)` / `92px`.
- **One hover.** The item carries three colour states: `--muted-foreground` below `md`, `--pill-content-muted` at `md+`, `--pill-content` (full cream) while hovered, and `--dock-capsule-glyph` when current. Measured on the production build: `Projetos` goes `oklch(0.709 0.01 56.259)` → `oklch(0.98611 0.03648 102.074)` over `color 0.15s cubic-bezier(0.33, 1, 0.68, 1)`, while the current `Início` stays `oklch(0.11492 0.00001 271.152)` on its cream capsule. The underline span, the label lift and their three variables are gone.
- **One marker per scroll position.** A new docked-state rule sets `opacity: 0` on `[data-nav-indicator]`; measured while docked, the expanded indicator reads `0` and the dock's own capsule reads `1`.
- **One centre.** At `md+` the header root is `grid grid-cols-[1fr_auto_1fr]` with `justify-self-start/center/end` on the three groups; `LanguageSwitcher` takes a `className` merged last through `cn`. Measured at 1440: logo `left 16 → 16`, toggle `right 1424 → 1424` across a hover that widens the middle column.
- **One spec record.** `navPill.behaviour` now carries the v12 sentence, `navPill.hover` carries the tint's two ends and `0.15`, and `microInteractions[nav.item.hover]` keeps its old values with `supersededBy: "components.header.top.navPill.hover"`. `indicator.background` and `itemStates` were corrected to the shipped cream capsule / muted idle pair rather than left contradicting the code.

## Task Commits

Each task was committed atomically:

1. **Task 1: The capsule is fed by the section, and the pill is dark glass** — `74f855e` (feat) — the six source files, the spec's two supersessions, and `phase-07-header.ts`'s three moved clause groups (see Deviations 2)
2. **Task 2: The expanded pill joins the phase's own evidence** — `d225992` (test) — `phase-04-glass.ts`'s four new groups, plus the `<li>`/`group` correction from the rendered read

**Plan metadata:** the docs commit carrying this file (`docs(04-02): complete the expanded pill plan`; a hash cannot name the commit that contains it)

## Files Created/Modified

- `src/components/sections/header-constants.ts` — `NAV_CAPSULE_SECTION_INDEX`, `NAV_LABEL_TINT`; `NAV_INDICATOR_REST_INDEX` and `NAV_ITEM_HOVER` deleted
- `src/components/sections/navbar.tsx` — the capsule from the section index; no hover state, no pointer callback, no solid pill class; `Dock` unchanged
- `src/components/sections/navbar-link.tsx` — one anchor, three colour states, capability-gated tint; label span keeps only its `data-nav-label` carrier
- `src/components/sections/header.tsx` — the `md+` three-column grid and the three `justify-self` placements
- `src/components/language-switcher.tsx` — a `className` prop merged last through `cn`
- `src/globals.css` — `--nav-label-tint-duration: 150ms`, `--pill-content-muted` in the three theme rules, the `[data-nav-link]` colour transition, the docked-indicator hide, the retired three variables deleted, the belt's underline selector removed
- `docs/mockup-spec.json` — the new `behaviour`, the `hover` row, the `supersededBy` marker, the corrected `indicator`/`itemStates`
- `scripts/probe/phase-07-header.ts` — groups 9 (capsule table), 10 (tint + supersession) and 12 (the md+ token pair) rewritten; every other clause byte-unchanged
- `scripts/probe/phase-04-glass.ts` — groups 7–10 and a brace-matched `declarationBlocks` helper; the printed line extended, not replaced

## Measured evidence (1440 × 900, production build)

| Read | `scrollY 79` | `scrollY 81` |
|---|---|---|
| `background-color` | `oklab(0.11492 2.01050e-7 -0.00000999798 / 0.52)` | identical, byte for byte |
| `backdrop-filter` | `blur(24px) saturate(1.8) brightness(1.06)` | identical |
| `box-shadow` | `rgba(255,255,255,0.28) 0 1px 0 inset, rgba(0,0,0,0.18) 0 10px 40px` | identical |
| `border-top-width` | `0px` | `0px` |
| nav height | 56 | 56 |

| Read | Value |
|---|---|
| capsule at rest (`scrollY 0`) | `translateX(0)`, `92px`, fill `oklch(0.98611 0.03648 102.074)` |
| capsule while hovering Projetos | `translateX(0)`, `92px` — unchanged |
| capsule with `#skills` active | `translateX(92px)`, `88px` |
| current label | `oklch(0.11492 0.00001 271.152)` (ink, on the cream capsule) |
| idle label | `oklch(0.709 0.01 56.259)` |
| hovered label | `oklch(0.98611 0.03648 102.074)` (full cream) |
| label transition | `color 0.15s cubic-bezier(0.33, 1, 0.68, 1)` |
| logo left / toggle right, rest → hover | `16 → 16` / `1424 → 1424` (0px) |
| markers while docked | expanded indicator `opacity 0`, dock capsule `opacity 1` |

## Decisions Made

- **The table, not a rest index.** A "return to item 0" position only exists while the pointer is the input. With the section as the input the capsule always has a target, so the constant is deleted rather than kept at `0`.
- **The capsule reuses the dock's pair.** `--dock-capsule-fill` / `--dock-capsule-glyph` already express "cream capsule, ink glyph on dark". A second `--nav-capsule-*` pair would have been a copy that could drift, and D-01 asks for the same three named values.
- **`--pill-content-muted` is a fourth theme value.** The spec's v10 table measures the idle label at 7.44:1 on the ink glass and the plan asks for a tint *from* the content token *to* full cream, so the idle token cannot be `--pill-content` itself. On the green and cream surfaces it resolves to `--nav-idle-text`, so the pill stays readable if it is ever shown over a light section.
- **`group` lives on the `<li>`.** Tailwind's `group-hover` variant compiles to `:where(.group):hover *`; with `group` on the anchor the selector required a descendant, and the label silently never tinted (caught in the browser, see Deviations 1).
- **Two commits, split by "every moved pin" vs "the phase's own evidence".** `next build` type-checks `scripts/probe/**`, and `NAV_ITEM_HOVER`'s deletion made the old header clauses a type error, so the pin amendments had to land with the source (the 04-01 precedent).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The tint never applied — `group-hover` cannot match the hovered element itself**
- **Found during:** Task 2's rendered read on the production build
- **Issue:** The anchor carried both `group` and `md:group-hover:text-[color:var(--pill-content)]`. The class was present and the element matched `:hover`, but the computed colour stayed `oklch(0.709 0.01 56.259)`: the emitted rule is `:is(:where(.group):hover *)`, a **descendant** selector.
- **Fix:** `group` moved to the `<li>` wrapper, which is the item's own box, so the anchor is a descendant of the hovered group. The utility and its gating are unchanged.
- **Files modified:** `src/components/sections/navbar-link.tsx`
- **Verification:** Playwright — `Projetos` reads `oklch(0.98611 0.03648 102.074)` while hovered, `Início` keeps `oklch(0.11492 0.00001 271.152)`, and the capsule stays at `translateX(0)` / `92px`.
- **Committed in:** `d225992`

**2. [Rule 3 - Blocking] The header probe's three groups had to move with the source**
- **Found during:** Task 1's `npx tsc --noEmit`
- **Issue:** `next build` type-checks `scripts/probe/**`; deleting `NAV_ITEM_HOVER` and `NAV_INDICATOR_REST_INDEX` made `phase-07-header.ts` fail to compile, so no green commit could carry the source alone.
- **Fix:** Commit 1 carries the source, the spec and the three amended header groups; commit 2 carries `phase-04-glass.ts`'s additive groups. No clause was removed without a stricter property taking its place.
- **Files modified:** `scripts/probe/phase-07-header.ts` (commit 1), `scripts/probe/phase-04-glass.ts` (commit 2)
- **Committed in:** `74f855e` and `d225992`

**3. [Probe bug] One stylesheet clause was RED on correct code**
- **Found during:** Task 1's second `<automated>` check
- **Issue:** The clause searched the emitted CSS for `blur(24px) saturate(1.8) brightness(1.06)` **with spaces**. Lightning CSS minifies the value to `blur(24px)saturate(1.8)brightness(1.06)`, so the recipe was present and the clause still failed.
- **Fix:** The clause now matches `/blur\(24px\)\s*saturate\(1\.8\)\s*brightness\(1\.06\)/` — the same three values, whitespace-insensitive. The property is unchanged; only the instrument was brought level.
- **Files modified:** none (`src/globals.css` was already correct)
- **Committed in:** n/a (the check is inline in the plan's verify block, not a committed file)

**4. [Measurement] The plan's commit ledger held a stale base**
- **Found during:** SUMMARY write
- **Issue:** `$(git rev-parse --git-dir)/gsd-plan-head-before-04-02` already existed from an earlier session and held `beb7fe7` — 300 commits back — so `git rev-list --count` measured the whole history rather than this plan's commits.
- **Fix:** Re-pinned to `d347bd5` (the commit this plan started from) before measuring: `commits: 2`, `plan_head_before`/`plan_head_after` recorded above.
- **Files modified:** none in the repo (the ledger lives in `.git/`)

---

**Total deviations:** 2 auto-fixed (1 bug, 1 blocking) + 1 probe-instrument fix + 1 measurement correction.
**Impact on plan:** No scope creep. Deviation 1 is a real rendering defect the build could not catch; deviation 3 is exactly the "a clause RED on correct code is a probe bug" case the plan predicted.

## Issues Encountered

- `next start` was serving the pre-rebuild `.next` while a new build replaced it on disk, so the browser received a `400` for a chunk and never hydrated — which looked like a missing indicator. Restarting the server from the new build resolved it; no code change.
- `pkill -f "next start"` does not stop the Windows process; the port holder had to be terminated by PID (`taskkill //F //PID`).

## User Setup Required

None — no external service configuration required. No package was installed; `package.json` and the lockfile are byte-untouched.

## Next Phase Readiness

- 04-03's magnify can grow the 44px boxes and the capsule will follow: it is positioned from `NAV_ITEM_WIDTHS` and the active index, and the `[data-nav-link]` colour transition is independent of geometry.
- The header's three columns absorb the nav's growth symmetrically, so 04-04's ≤2px rendered read starts from a structural guarantee rather than a tolerance.
- `src/lib/motion/tokens.ts` is byte-untouched, `no requestAnimationFrame(` is still absent, and the budget line is unmoved: `phase-03-budget total 61378 ceiling 61440 headroom 62`.
- No blockers.

---

*Phase: 04-glass-chrome*
*Completed: 2026-10-20*

## Self-Check: PASSED

- Files: 9/9 present (0 created, 9 modified, plus this summary).
- Commits: `74f855e` and `d225992` both ancestors of HEAD.
- Suite: `✓ all 37 probes passed`; `phase-03-budget total 61378 ceiling 61440 headroom 62`.
