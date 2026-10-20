---
phase: 04-glass-chrome
plan: 01
subsystem: ui
tags: [dock, glass, backdrop-filter, lucide, capsule, tooltip, css-variables, probe]

# Dependency graph
requires:
  - phase: 03-horizontal-experiencia
    provides: the shipped page surface, the six anchored shells and the motion budget headroom this plan had to leave untouched
  - phase: 07-header-dock
    provides: the one shared header node, the six-observer detector, the dock-state writer and the morph block this plan rewrote
provides:
  - the six-icon glass dock: six real anchors with their own labels and one aria-current, one capsule from the active icon's measured box, one tooltip below the pill, the CV behind a hairline divider
  - the one glass recipe (`--glass-filter`/`--glass-edge`/`--glass-lift`/`--glass-surface-alpha`) and the three `[data-dock-theme='…']` surface pairs on the header root
  - the dock's surface moved onto the node both header states share, so the expanded pill inherits it in 04-02
  - the retirement of the progress bar, of `--p`, and of nine constants whose consumers left with them
  - `scripts/probe/phase-04-glass.ts` as the phase's own evidence, registered once in the runner
affects: [04-02 the expanded pill's glass, 04-03 the shared magnify, 04-04 the rendered evidence]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
actuals:
  tokens: 34624
  tasks: 2
  commits: 2
  plan_head_before: c02ceb592a937a0302b92f6ed7f60607fc9fac2c
  plan_head_after: e0f1724

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "a glass surface declared once as named values and read by the one node both states share"
    - "per-background surface pairs declared where the attribute that selects them lives"
    - "a decorative marker positioned from a measured element box, never from index arithmetic"
    - "a docked-state surface assertable from source text: the recipe, the three pairs and the absence of `border`"

key-files:
  created:
    - scripts/probe/phase-04-glass.ts
  modified:
    - src/components/sections/dock.tsx
    - src/components/sections/dock-constants.ts
    - src/components/sections/header.tsx
    - src/hooks/use-active-section.ts
    - src/hooks/use-scroll-progress.ts
    - src/globals.css
    - docs/mockup-spec.json
    - scripts/probe/phase-07-dock.ts
    - scripts/probe/phase-07-i18n.ts
    - scripts/probe/phase-08-cursor.ts
    - scripts/probe/run.cjs
    - messages/en.json
    - messages/pt-BR.json

key-decisions:
  - "D-01/D-02 shipped as one recipe plus three surface pairs: the pill is the one glass element and the theme swap is a 300ms CSS transition, so `DOCK_THEMES`, `DOCK_THEME_TWEEN` and `DOCK_THEME_PROPERTIES` all retired"
  - "the surface rule is scoped to `min-width: 768px`: below `md` the same `<nav>` is the unfilled wrapping link row the spec leaves alone"
  - "`DOCK_THEME_EASE` moved from 'soft' to 'ui' because the swap is now CSS and only `ui` carries a `css` member"
  - "the capsule is re-measured through a `ResizeObserver` on the contents root, not once at mount, so the 380ms width morph cannot leave it on the wrong icon's box"
  - "`DockProps.bg` was dropped rather than carried: after the theme rules moved to CSS it had no consumer (IN-01)"
  - "the plan's two tasks landed as two commits split by 'every moved pin' vs 'the phase's own evidence', because `next build` type-checks `scripts/probe/**` and a pin-only commit could not have been green"

patterns-established:
  - "a surface literal (the 52% alpha, the 28% edge, the 18% lift) is named as a **glass** value, not a `--shadow-*` token, so the elevation set stays closed at three"
  - "`data-dock-theme` stays a single-writer contract: the detector writes it, `globals.css` reads it, no component writes it"
  - "decorative nodes take `aria-hidden` and their geometry from measured boxes; the announced state is the anchor's own `aria-label`/`aria-current` pair"

requirements-completed: [V2-NAV-01, V2-NAV-03]

coverage:
  - id: D1
    description: "The docked pill renders six real anchors in document order (#top … #contato), each named with the section's own resolved label and exactly one carrying aria-current"
    requirement: V2-NAV-01
    verification:
      - kind: e2e
        ref: "node -e reading .next/server/app/en.html — six <a data-dock-link> in order with six aria-labels and one aria-current"
        status: pass
      - kind: unit
        ref: "scripts/probe/phase-04-glass.ts#icons 6"
        status: pass
    human_judgment: false
  - id: D2
    description: "No progress element survives anywhere: no data-dock-progress, no progressbar role, no fill, no --p writer or reader"
    requirement: V2-NAV-01
    verification:
      - kind: unit
        ref: "scripts/probe/phase-04-glass.ts#progress 0"
        status: pass
      - kind: e2e
        ref: "node -e asserting no /data-dock-progress|role=\"progressbar\"/ in the prerendered en.html"
        status: pass
    human_judgment: false
  - id: D3
    description: "The pill wears the one glass recipe — backdrop-filter blur(24px) saturate(1.8) brightness(1.06), an ink surface at 52%, the 28% inset edge, the 18% lift and no border property — in both header states"
    requirement: V2-NAV-03
    verification:
      - kind: automated_ui
        ref: "playwright @1440x900: docked background oklab(0.11492 …/0.52), backdrop-filter blur(24px) saturate(1.8) brightness(1.06), box-shadow rgba(255,255,255,0.28) inset + rgba(0,0,0,0.18) 0 10px 40px, border-width 0px; the top state measures the same pair"
        status: pass
      - kind: unit
        ref: "scripts/probe/phase-04-glass.ts#surfaces 3 and the three-pair equality"
        status: pass
    human_judgment: false
  - id: D4
    description: "One capsule marks the active section from that icon's own measured box, one tooltip names the hovered/focused section below the pill, and the CV sits inside behind a hairline divider"
    requirement: V2-NAV-03
    verification:
      - kind: automated_ui
        ref: "playwright @1440x900: capsule 44x44 at left 515.09 = the active anchor's own left; unchanged at 515.09 after hovering PROJETOS; tooltip text 'Projects', data-active=true, opacity 1"
        status: pass
      - kind: unit
        ref: "scripts/probe/phase-04-glass.ts#capsule 1 tooltip 1 divider 1 cv 1"
        status: pass
    human_judgment: false
  - id: D5
    description: "Every pin the change moved asserts the new shape: phase-07-dock's twelve groups, phase-07-i18n's retired copy, phase-08-cursor's sibling list, and the spec's docked rows"
    verification:
      - kind: integration
        ref: "npm run probe → ✓ all 37 probes passed"
        status: pass
    human_judgment: false

# Metrics
duration: 22min
completed: 2026-10-20
status: complete
---

# Phase 4 Plan 1: The Glass Dock Summary

**The compact pill became the six-icon glass dock — six named anchors with the current one marked, one capsule measured off the active icon, a tooltip below the pill, the CV behind a hairline, one glass recipe on the node both states share, and the progress bar and `--p` deleted outright.**

## Performance

- **Duration:** 22 min
- **Started:** 2026-10-20T13:51:58Z
- **Completed:** 2026-10-20T14:13:03Z
- **Tasks:** 2
- **Files modified:** 14 (1 created, 13 modified)

## Accomplishments

- The docked pill is the spec's six-icon dock: `house · user-round · layers · folder-open · briefcase · mail` in document order, each a real `<a data-dock-link>` with `aria-label` set to the section's own resolved name (four from `NAV_ITEMS`, two from `SECTION_LABELS`) and exactly one `aria-current="true"`, derived from the same index the capsule reads.
- One capsule, written from the active anchor's `offsetLeft`/`offsetTop`/`offsetWidth`/`offsetHeight`; measured 44 × 44 at `left 515.09`, exactly the active anchor's own left edge, and unchanged while a different icon is hovered — the marker means "you are here", not "you are pointing here".
- One tooltip below the pill (`top-[calc(100%+var(--dock-tooltip-offset))]`), `aria-hidden`, mono-tiny, painting the same resolved label and only while an anchor is hovered or focused; one hairline divider; the CV inside the pill behind it.
- The glass recipe is declared once — `--glass-filter: blur(24px) saturate(1.8) brightness(1.06)`, `--glass-edge: inset 0 1px 0 rgb(255 255 255 / 0.28)`, `--glass-lift: 0 10px 40px rgb(0 0 0 / 0.18)`, `--glass-surface-alpha: 52%` — and read by `[data-dock-nav]` through `backdrop-filter`, its `-webkit-` alias and one `box-shadow` list, with **no `border` property**.
- Three `[data-dock-theme='…']` rules on the header root declare the surface, the content and the capsule pair: dark = ink glass at 52% + cream content + a cream capsule carrying an ink glyph; green/cream = the light `--nav-pill-surface` at 52% + ink content + an ink capsule carrying a cream glyph. The theme swap is a 300ms CSS transition on the `ui` bezier.
- The progress bar, its `role`, its `aria-valuenow`, its fill ref and the whole `--p` write path are gone — `useActiveSection()` is the detector alone (no progress state, no precision constant, no scroll listener) and `useScrollProgress()` is one guarded passive listener writing `data-dock-state`.
- Nine constants were deleted rather than left dead (`DOCK_THEMES`, `DOCK_THEME_TWEEN`, `DOCK_THEME_PROPERTIES`, `DOCK_LABEL_SEPARATOR`, `DOCK_LABEL_INDEX_PAD`, `DOCK_LABEL_NO_INDEX`, `DOCK_PROGRESS_WIDTH_PX`, `PROGRESS_MIN`, `PROGRESS_MAX`, `DOCK_ICON_GLYPH`), and `dock-constants.ts` now has no import at all.
- `scripts/probe/phase-04-glass.ts` is the phase's own evidence: recipe, three surface pairs against the spec, six glyphs and anchors in order, the capsule's four measured edges, the divider/CV order, and `progress 0`.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end — the docked pill is the six-icon glass dock** — `8a1ca74` (feat) — the six files of the tracer plus every pin the change moved (spec, both phase-7 probes, the phase-8 cursor sibling list, both message trees)
2. **Task 2: The dock's pins and the spec's docked rows move with the dock** — `e0f1724` (test) — `scripts/probe/phase-04-glass.ts` and its single runner entry

**Plan metadata:** the docs commit carrying this file (`docs(04-01): complete the glass dock plan`; a hash cannot name the commit that contains it)

## Files Created/Modified

- `src/components/sections/dock.tsx` — the six anchors from one map, the capsule, the tooltip, the divider and the CV; no surface, no gsap, no progress
- `src/components/sections/dock-constants.ts` — `DockGlyph`, the six rows with their glyph names, the two-key write contract, `DOCK_THEME_EASE = 'ui'`; no import, no `cva`
- `src/components/sections/header.tsx` — no `--p`, no fill ref, forwards `activeIndex` only
- `src/hooks/use-active-section.ts` — the six-observer detector and the background, nothing else
- `src/hooks/use-scroll-progress.ts` — the dock-state writer alone
- `src/globals.css` — the glass recipe, the three surface pairs, the surface rule inside `@media (min-width: 768px)`, the capsule/tooltip/focus rules, the extended reduced-motion selector list, `--dock-width: 349px`
- `docs/mockup-spec.json` — the docked rows (sectionIcons/divider/cv), `indicator`, `tooltip`, `size` with its mockup-measurement note, the three variants, the six-icon `dockMorph.steps`
- `scripts/probe/phase-07-dock.ts` — twelve groups amended clause by clause to the new shape
- `scripts/probe/phase-07-i18n.ts` — `dock.progress` moved from `COVER` to `EXCLUDED`
- `scripts/probe/phase-08-cursor.ts` — the shipped sibling list loses `dock`
- `scripts/probe/phase-04-glass.ts` — **created**, the phase's own evidence
- `scripts/probe/run.cjs` — the `glass` entry appended once
- `messages/en.json`, `messages/pt-BR.json` — the retired bar copy deleted with the namespace

## Measured evidence (1440 × 900, production build)

| Read | Docked | Top |
|---|---|---|
| pill box | **349 × 56** | 438 × 56 |
| `background-color` | `oklab(0.11492 … / 0.52)` | identical |
| `backdrop-filter` | `blur(24px) saturate(1.8) brightness(1.06)` | identical |
| `box-shadow` | `rgba(255,255,255,0.28) 0 1px 0 inset, rgba(0,0,0,0.18) 0 10px 40px` | identical |
| `border-width` | `0px` | `0px` |
| capsule | 44 × 44 at left 515.09, top 18 — the active anchor's own left | — |
| icon anchors | 6, each 44 × 44 | — |
| `scrollWidth === innerWidth` | 1440 = 1440 | 1440 = 1440 |

The spec's 357 × 52 is a mockup measurement at 1440 with Inter metrics and a 4px pad; the shipped pill keeps the single `--nav-pill-padding` token (6px) so both states measure the same 56px height, and `--dock-width` is the measured fit of the new contents (6 + 264 + 28 + 1 + 44 + 6 = 349).

## Decisions Made

- **The surface rule is `md+`-scoped.** `[data-dock-nav]` is also the below-`md` wrapping link row, which the spec leaves unfilled; the surface, the filter and the shadow therefore live inside `@media (min-width: 768px)`, and the unlayered rule wins over `md:bg-[var(--nav-pill-surface)]` because Tailwind's utilities sit in a cascade layer.
- **`DOCK_THEME_EASE` is `'ui'`, not `'soft'`.** The swap is CSS now, `soft` carries no `css` member, and coining a bezier is forbidden — so the CSS transition reads the registry's one CSS-bearing member and `--dock-theme-ease` mirrors it.
- **The capsule re-measures through `ResizeObserver`, not a mount-time write.** The top state centres the row in a 438px pill and the docked state pins it to 349px, so a single measurement left the capsule on the wrong box after the first scroll (caught in the browser, fixed before commit).
- **`DockProps.bg` is gone.** The theme rules read the header's attribute, so a forwarded `bg` would have been a dead parameter.
- **Two commits instead of the plan's two tasks.** `next build` type-checks `scripts/probe/**`, so the tracer could not be green with the old pins in place; commit 1 carries the slice plus every pin it moved, commit 2 the phase's own probe (additive, independently green).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The capsule was placed from a stale box**
- **Found during:** Task 1 verification (browser read against the production build)
- **Issue:** The capsule effect ran once on `activeIndex`; at mount the header is in the top state, where the row is centred in a 438px pill, so the capsule sat at `left 51px` and never moved when the header docked to 349px. The docked capsule measured 45px right of the active icon.
- **Fix:** Replaced the one-shot write plus window `resize` listener with a `ResizeObserver` on the contents root, which fires through the 380ms width morph and on every later resize; `no requestAnimationFrame(` is introduced.
- **Files modified:** `src/components/sections/dock.tsx`
- **Verification:** Playwright at 1440×900 — capsule `left 515.09` equals the active anchor's `left 515.09`, and it does not move while PROJETOS is hovered.
- **Committed in:** `8a1ca74`

**2. [Rule 1 - Bug] Two probe clauses were RED on correct code**
- **Found during:** Task 1 (`npm run probe`) and Task 2 (after the message trees lost their `dock` block)
- **Issue:** (a) `phase-07-dock`'s "one map over `DOCK_SECTIONS`" clause counted the label-resolver map as well as the render map — two sites on correct code; (b) `phase-08-cursor`'s sibling list still named `dock`, so deleting the retired copy's namespace read as a missing sibling.
- **Fix:** (a) the clause now counts map sites inside the render body only; (b) the sibling list loses `dock` and the set-equality (shipped + `cursor`, nothing else) is unchanged — the pin was brought level, not loosened.
- **Files modified:** `scripts/probe/phase-07-dock.ts`, `scripts/probe/phase-08-cursor.ts`
- **Verification:** `✓ all 37 probes passed`; no assertion was deleted, only brought level.
- **Committed in:** `8a1ca74`

---

**Total deviations:** 2 auto-fixed (2 bugs)
**Impact on plan:** Both were correctness fixes required to make the suite honest; no scope creep, and the second is exactly the "a clause RED on correct code is a probe bug" case the plan predicted.

## Issues Encountered

- `next build` fails with `Failed to collect page data for /[locale]/opengraph-image` when run while `next start` is serving the same `.next` directory; the measurement run was restarted from a clean build after the first attempt produced a broken read (mobile layout, no CSS). No code change was needed.
- `next build` type-checks `scripts/probe/**`, which is why the probe amendments had to land in the same commit as the source change (see Decisions).

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- The surface now lives on the node both states share, so 04-02's expanded pill inherits the recipe and only has to replace its own contents; the geometry it pins is untouched here (6px pad, 44px items, four labels, the sliding indicator).
- 04-03's magnify can grow the 44px boxes and the capsule will follow, because it re-measures from the active anchor's live box rather than from `48 × index`.
- `src/lib/motion/tokens.ts` is byte-untouched and the budget line is unmoved: `phase-03-budget total 61378 ceiling 61440 headroom 62`.
- No blockers.

---

*Phase: 04-glass-chrome*
*Completed: 2026-10-20*

## Self-Check: PASSED

- Files: 15/15 present (1 created, 13 modified, the summary).
- Commits: `8a1ca74` and `e0f1724` both ancestors of HEAD.
- Suite: `✓ all 37 probes passed`; `phase-03-budget total 61378 ceiling 61440 headroom 62`.
