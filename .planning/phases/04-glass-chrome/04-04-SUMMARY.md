---
phase: 04-glass-chrome
plan: 04
subsystem: ui
tags: [a11y, focus-ring, reduced-motion, rendered-reads, playwright, gate, detector]

# Dependency graph
requires:
  - phase: 04-glass-chrome
    plan: 01
    provides: the six-icon glass dock, the capsule, the tooltip and the phase's own source probe
  - phase: 04-glass-chrome
    plan: 02
    provides: the expanded pill's glass, the section-fed capsule and the label tint
  - phase: 04-glass-chrome
    plan: 03
    provides: the shared proximity magnify in both states, so the row and the gaps can be measured
provides:
  - the phase's accessible contract closed in both states — a two-pixel inset `currentColor` ring
    declared by each item file, a tooltip on hover **and** focus, both decorative nodes `aria-hidden`
    and asserted by opening tag
  - a reduced-motion fallback that is a fallback rather than an absence — the single belt covers the
    capsule, the tooltip and the icons, the boxes never move, and the capsule still marks the section
  - the two pins this plan owed — `phase-08-a11y`'s decorative walk and `phase-04-entrance`'s
    six-carrier assertion (a clause that could only log before, and can fail now)
  - `scripts/probe/render-reads-04.cjs`, the committed reader, plus `04-RENDERED-READS.json`,
    `04-RENDERED-EVIDENCE.md` and `04-GATE-EVIDENCE.md`
  - a detector that can reach all six sections, and a marker that stays on its label while docked
affects: []

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
actuals:
  tokens: 19854
  tasks: 2
  commits: 2
  plan_head_before: e3cb14f270949cfc4e065a79dc202151f4d6a367
  plan_head_after: e80e106

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "an interactive target declares its own `:focus-visible` ring as a Tailwind arbitrary property, so the state ships with the file that owns the target"
    - "a ring inset by its own width, in `currentColor`, reads whatever colour state the item is in and coins no token"
    - "browser evidence is a committed reader plus a JSON keyed by the criterion it proves, and the markdown interprets the file rather than restating it"
    - "a rendered read opens a fresh document per state, so no value is taken across a morph in flight"
    - "a probe clause that only logs becomes an assertion in the same change that makes it meaningful"

key-files:
  created:
    - scripts/probe/render-reads-04.cjs
    - .planning/phases/04-glass-chrome/04-RENDERED-READS.json
    - .planning/phases/04-glass-chrome/04-RENDERED-EVIDENCE.md
    - .planning/phases/04-glass-chrome/04-GATE-EVIDENCE.md
  modified:
    - src/globals.css
    - src/components/sections/dock.tsx
    - src/components/sections/navbar-link.tsx
    - src/components/sections/navbar.tsx
    - src/hooks/use-active-section.ts
    - scripts/probe/phase-04-glass.ts
    - scripts/probe/phase-04-entrance.ts
    - scripts/probe/phase-08-a11y.ts

key-decisions:
  - "the focus ring moved out of `globals.css` and onto the two item files: one declaration per target, `2px` of `currentColor` at `-2px` offset, both read from `--dock-focus-ring-width` — the stylesheet's duplicate rule retired with its one consumer"
  - "`surface.carriers` counts the six carrier roles D-12 names and proves each present, with `carriersTotal: 9` recorded beside it — the attribute is on nine elements, so the plan's 'count the elements ... 6' was a file count mistaken for an element count and is recorded as a falsification, not smoothed"
  - "the capsule's `x` is measured against the icon or label it marks, with the absolute lefts recorded beside it — the pill re-centres as its row grows, so only the relative value can be the claim D-03 makes"
  - "the expanded marker now writes `left` from the row's own `offsetLeft`: while docked the row overflows the pill, and a marker pinned to the padding painted a full item to the right of its label"
  - "the detector divides the intersection by the reading band instead of by the section's own height, so a tall pinned stage can no longer outrank a short one that also covers the band"

patterns-established:
  - "a rendered reading records the raw values behind every ratio, so a reader can repeat the subtraction instead of trusting the result"
  - "when a plan's expected number is unreachable, the reachability itself is the finding — and the fix belongs to the criterion, not to the number"

requirements-completed: [V2-NAV-01, V2-NAV-02, V2-NAV-03, V2-NAV-04]

coverage:
  - id: C1
    description: "Both pills wear one glass recipe and measure a zero border width"
    requirement: V2-NAV-03
    verification:
      - kind: automated_ui
        ref: "render-reads-04 @1440x900: backdrop-filter blur(24px) saturate(1.8) brightness(1.06) and border-top-width 0px in both states, one background and one shadow list"
        status: pass
    human_judgment: false
  - id: C2
    description: "The capsule marks the current section in both states and does not move when the pointer enters a different item; hover is a label tint"
    requirement: V2-NAV-01
    verification:
      - kind: automated_ui
        ref: "dock capsule x 0 -> -0.33 and width 44 -> 44 while the last icon is hovered; expanded marker x 0 -> 0 and width 92 -> 92; hovered label oklch(0.98611 0.03648 102.074) vs idle oklch(0.709 0.01 56.259)"
        status: pass
      - kind: e2e
        ref: "the six-anchor sweep: hero 0, sobre 0, skills 1, projetos 2, experiencia 3, contato 3, each agreeing with the nav's own aria-current"
        status: pass
    human_judgment: false
  - id: C3
    description: "Six icons with one aria-current, a tooltip on hover and focus, and no progress bar"
    requirement: V2-NAV-01
    verification:
      - kind: automated_ui
        ref: "6 [data-dock-link] at 44x44, tooltip opacity 1 on hover and 1 on keyboard focus with the same text 'Skills'"
        status: pass
      - kind: unit
        ref: "phase-04-glass: progress 0 across the six retirement files; tooltipTriggers 2, decorative 2, anchorTargets 6"
        status: pass
    human_judgment: false
  - id: C4
    description: "Hovering magnifies the item and widens the row; the space beside the pointer opens and settles back on leave"
    requirement: V2-NAV-04
    verification:
      - kind: automated_ui
        ref: "dock 349 -> 395 (+46) and gap 28 -> 35.09, back to 28 on leave; expanded 438 -> 487.98 (+49.98) and gap 36.11 -> 43.86; item boxes [47.91, 54.55, 59.38, 54.67, 48, 44.95]"
        status: pass
    human_judgment: false
  - id: C5
    description: "One model in both states, and the item under the pointer is what grows"
    requirement: V2-NAV-04
    verification:
      - kind: automated_ui
        ref: "peak 59.38/44 = 1.3495 at the pointer, neighbours 1.24, the row's ends 1.089 and 1.022 — the Gaussian's own shape"
        status: pass
      - kind: unit
        ref: "phase-04-glass: magnifyCallers 2, magnifyTicker 1, MAGNIFY deep-equal to the spec row"
        status: pass
    human_judgment: false
  - id: C6
    description: "The wordmark and the language toggle do not move while the nav magnifies"
    requirement: V2-NAV-02
    verification:
      - kind: automated_ui
        ref: "logo x 16 -> 16, toggle x 1302.8 -> 1302.8 and right 1424 -> 1424 across a hover that grew the nav by 49.98px"
        status: pass
    human_judgment: false
  - id: C7
    description: "Under reduced motion nothing magnifies, and the capsule still tracks while every icon still navigates"
    requirement: V2-NAV-03
    verification:
      - kind: automated_ui
        ref: "reducedMotion: reduce — largest box delta 0, gap delta 0, capsuleTracks true, 6 of 6 icons resolve to a shipped section"
        status: pass
      - kind: unit
        ref: "phase-04-glass: beltHeads 1 with the belt naming the capsule, the tooltip and the icons; the ring survives the belt"
        status: pass
    human_judgment: false
  - id: C8
    description: "The page surface stays 0/0/0/0 and the six carriers survive"
    requirement: V2-NAV-02
    verification:
      - kind: automated_ui
        ref: "scrollWidth 1440 = innerWidth 1440; 6 of 6 carrier roles present with carriersTotal 9 recorded beside it"
        status: pass
      - kind: unit
        ref: "phase-08-a11y: width {overflowXHidden 0, shellMinWidth 0, shellClip 0, nonVisible 0}; phase-04-entrance: carriers 6, dockCarriers 0"
        status: pass
    human_judgment: false

# Metrics
duration: 78min
completed: 2026-10-20
status: complete
---

# Phase 4 Plan 4: The Accessible Contract and the Rendered Evidence Summary

**The phase closed on its accessible contract and on measured evidence: the focus ring drawn inside
every target by the file that owns it, the tooltip on keyboard focus as well as hover, the fallback
proved rather than assumed, and a committed reader plus a canonical gate that put a measured value
behind all eight roadmap criteria — two of which turned out to be false until this plan fixed them.**

## Performance

- **Duration:** 78 min
- **Tasks:** 2
- **Files changed:** 12 (4 created, 8 modified)
- **Suite:** `✓ all 37 probes passed`
- **Budget:** `phase-03-budget total 61378 ceiling 61440 headroom 62` — unmoved

## Accomplishments

- **The ring is the item's own.** Each of `dock.tsx` and `navbar-link.tsx` now declares
  `focus-visible:[outline:var(--dock-focus-ring-width)_solid_currentColor]` and
  `focus-visible:[outline-offset:calc(-1*var(--dock-focus-ring-width))]`, and the stylesheet's
  duplicate `[data-dock-link]:focus-visible` rule retired with its one consumer. Measured in the
  browser: `2px solid`, `outline-offset: -2px`, `outline-color` byte-equal to the element's own
  `color` in both states — the ring reads the item's colour, so it inverts with the capsule and coins
  no token, and the reduced-motion belt (which removes transitions only) cannot remove it.
- **The tooltip answers both triggers.** `readTooltip` returns opacity `1` with the pointer on an
  icon and opacity `1` with that anchor focused, and the same text (`Skills`) from both — the tooltip
  is driven by the one hover/focus state, and both decorative nodes are asserted `aria-hidden` by
  their opening tag rather than by a count.
- **The pins are assertions now.** `phase-08-a11y`'s decorative walk gained the capsule and the
  tooltip by file; `phase-04-entrance`'s carrier clause, which could only log, now fails if the
  carrier list stops naming six files, if a carrier file stops naming the marker, or if `dock.tsx`
  ever puts `data-nav-item` on the dock's anchors. `dockCarriers 0` with `carriers 9` is the measured
  proof that the docked anchors are outside the stagger set.
- **The reader is committed.** `scripts/probe/render-reads-04.cjs` opens a fresh document per state,
  settles every sample across two consecutive reads, adds no dependency, and writes
  `04-RENDERED-READS.json` under exactly the keys the verify reads by name.
- **All eight criteria have a measured value.** `04-RENDERED-EVIDENCE.md` runs to 57 numbered rows
  across the eight criteria, the capsule's per-section table and the fallback, each with the command
  and the viewport, plus a limit stated up front and four falsified expectations kept rather than
  smoothed.
- **The gate is recorded.** `04-GATE-EVIDENCE.md` carries the six commands with their exit statuses
  from a removed `.next`, the pass line at 37 probes and the unmoved budget line.

## Task Commits

1. **Task 1: The accessible contract, the fallback and the two pins** — `05bda88` (feat) — the two
   item files, the stylesheet's retired duplicate, the two amended probes and `phase-04-glass`'s
   group 12.
2. **Task 2: The rendered read and the canonical gate** — `e80e106` (test) — the reader, the JSON, the
   two evidence files, and the two Rule-1 fixes the read found (see Deviations 1 and 2).

**Plan metadata:** the docs commit carrying this file (`docs(04-04): complete the rendered evidence
plan`; a hash cannot name the commit that contains it).

## Measured evidence (1440 × 900, production build)

| Criterion | Read | Value |
|---|---|---|
| 1 | backdrop-filter, both states | `blur(24px) saturate(1.8) brightness(1.06)`, one background, one shadow list |
| 1 | border-top-width, both states | `0px` |
| 2 | dock capsule `x` / `width`, rest → other icon hovered | `0 → −0.33` / `44 → 44` |
| 2 | expanded marker `x` / `width`, rest → other label hovered | `0 → 0` / `92 → 92` |
| 2 | idle → hovered label colour | `oklch(0.709 0.01 56.259)` → `oklch(0.98611 0.03648 102.074)` |
| 3 | icons / icon box | `6` / `44 × 44` |
| 3 | tooltip on hover / on focus | `1` / `1`, text `Skills` both |
| 4 | dock pill width, rest → hovered | `349 → 395` (`+46`) |
| 4 | dock gap beside the pointer | `28 → 35.09`, back to `28` on leave |
| 4 | expanded nav width | `438 → 487.98` (`+49.98`) |
| 4 | expanded gap | `36.11 → 43.86` |
| 5 | item boxes, pointer on the third | `[47.91, 54.55, 59.38, 54.67, 48, 44.95]` |
| 6 | logo `x` / toggle `x` / toggle right | `16 → 16` / `1302.8 → 1302.8` / `1424 → 1424` |
| 7 | reduced-motion box delta / gap delta | `0` / `0` |
| 7 | capsule tracks / icons navigating | `true` (647.5 = 647.5) / `6 of 6` |
| 8 | `scrollWidth` = `innerWidth` | `1440 = 1440` |
| 8 | carriers present / attribute total | `6 of 6` / `9` |
| — | capsule index per section | hero `0`, sobre `0`, skills `1`, projetos `2`, experiencia `3`, contato `3` |

## Decisions Made

- **The ring lives on the target, not in the stylesheet.** The plan's own automated check asks the two
  item files to ship a keyboard-focus state, and two declarations of the same ring would be a second
  place to drift. The Tailwind arbitrary property is the same two properties the CSS rule carried, and
  the built stylesheet emits it (`outline:var(--dock-focus-ring-width)solid …`).
- **`carriers` counts roles.** D-12 names six *carriers*, and `[data-nav-item]` is on nine elements
  (the header root and the four nav items included). Counting elements could only ever have been 9, so
  the key counts the six named roles and each is proven present, with `carriersTotal: 9` beside it.
  Recorded as a falsification, not a silent reinterpretation.
- **The capsule is measured against the icon it marks.** Both pills re-centre as their rows grow, so an
  absolute left moves for reasons that have nothing to do with the pointer. The relative value is what
  D-03 claims; the absolute pair is recorded so the subtraction is visible.
- **A fresh document per state.** The first pass captured `expanded.widthHover 349` — the docked
  width — because one page had been through both states and the 380 ms morph was still settling. Each
  state now gets its own page.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The expanded marker painted one item to the right of its label while docked**
- **Found during:** Task 2's first rendered read of the per-section table
- **Issue:** `indicatorLeft 643.5` against `itemLefts[1] = 599` for `skills` — 44.5 px, one full item
  to the right, so the coverage walk reported index `2` for a marker whose width (`88`) is `Skills'`
  own. The marker's containing block is the pill's padding box and its declared `left` is
  `var(--nav-pill-padding)`, but while docked the 426 px row overflows the 349 px pill by 38.5 px a
  side, so the row's left edge is not the padding edge.
- **Fix:** `placeIndicator` writes `indicator.style.left` from `items.offsetLeft`, which *is* the
  padding at the top state — the painted position there is unchanged, and the marker travels with the
  row that overflows. Invisible today (`opacity: 0` while docked), wrong all the same.
- **Files modified:** `src/components/sections/navbar.tsx`
- **Verification:** the sweep now reads `599.5 / 687.5 / 795.5` against item lefts `599 / 687 / 795`.
- **Committed in:** `e80e106`

**2. [Rule 1 - Bug] Two of the six sections could never be the active section**
- **Found during:** Task 2's per-section sweep
- **Issue:** a 60 px scroll sweep from 0 to 10500 produced exactly four active states —
  `[[0, top], [720, sobre], [1560, skills], [8520, contato]]`. `projetos` and `experiencia` were never
  marked, so the capsule and the pill's theme stayed on `Skills` while the visitor read them — which is
  the phase's own criterion 2, unmet. Cause: `entry.intersectionRatio` divides by the section's own
  height, and the pinned stages are 2869 px and 3372 px against `Skills'` 846 px, so a stage covering
  the whole 90 px band scored `0.031` against `0.106`.
- **Fix:** the map stores the section's share of the band (`intersectionRect.height / rootBounds.height`),
  so "covers the band" is the unit and the existing later-wins tie rule picks the stage painted on top —
  the one being read. `ACTIVE_SECTION_ROOT_MARGIN`, the six observers and the disconnect pair are
  untouched, and every probe that pins them stays green.
- **Files modified:** `src/hooks/use-active-section.ts`
- **Verification:** the sweep now reads the spec's mapping exactly — `0, 0, 1, 2, 3, 3` — each agreeing
  with the nav's own `aria-current`.
- **Committed in:** `e80e106`

**3. [Probe bug] Two clauses were RED on correct code, and one read was taken after a blur**
- **Found during:** Task 1's `<automated>` checks and Task 2's first tooltip read
- **Issue:** (a) the belt-head count used a substring search, which counted the three *comment* lines
  that quote the head as well as the one head — `4`, not `1`; (b) the entrance clause asserted a
  per-element total of `6` for an attribute that is on nine elements; (c) the tooltip's focus read ran
  after `blur()`, so it recorded `opacity 0` and text `''`.
- **Fix:** (a) the head is counted with an anchored regex, so only a line-initial head matches; (b) the
  clause asserts the list is six files and each names the marker — the assertion the plan asked for —
  rather than a total the markup never had; (c) the read happens while the anchor is still focused.
- **Files modified:** `scripts/probe/phase-04-glass.ts`, `scripts/probe/phase-04-entrance.ts`,
  `scripts/probe/render-reads-04.cjs`
- **Committed in:** `05bda88` and `e80e106`

---

**Total deviations:** 2 auto-fixed (2 bugs) + 1 probe-instrument correction (three clauses).
**Impact on plan:** No scope creep. Deviations 1 and 2 are the phase's own criteria failing in the
painted page, found only because the plan insisted on a rendered read; both are recorded as falsified
expectations in `04-RENDERED-EVIDENCE.md` with their pre-fix measurements.

## Issues Encountered

- `page.waitForSelector('[data-dock-link]')` times out on visibility: the dock's anchors are
  `visibility: hidden` in the top state by design. The reader waits for `state: 'attached'`.
- The first `expanded` read landed mid-morph because one page had served both states. Fixed by opening
  a fresh document per state, which also removed a 44.5 px offset that had nothing to do with the
  criteria being measured.
- A `npx next start` on port 4005 was serving a stale `.next` while the gate rebuilt it; the port
  holder was killed **by PID** (`taskkill //F //PID`), never with `pkill`, and the server was restarted
  from the gate's own build before the readings were re-taken.

## User Setup Required

None. No package was installed: the reader uses the already-installed `playwright`, and `package.json`
and the lockfile are byte-untouched.

## Next Phase Readiness

- All eight Phase 4 criteria now have a measured value behind them, and both evidence files are
  reproducible from their own records.
- `src/lib/motion/tokens.ts` is byte-untouched, `no requestAnimationFrame(` is still absent from
  `src/`, and the budget line is unmoved: `61378 / 61440 / 62`.
- The phase's four requirements (V2-NAV-01…04) are complete; no blockers.

---

*Phase: 04-glass-chrome*
*Completed: 2026-10-20*

## Self-Check: PASSED

- Files: 12/12 present (4 created, 8 modified, plus this summary).
- Commits: `05bda88` and `e80e106` both ancestors of HEAD; `commits: 2` measured from the ledger base
  `e3cb14f`.
- Suite: `✓ all 37 probes passed`; `phase-03-budget total 61378 ceiling 61440 headroom 62`.
- Rendered: `rendered reads ok`.
