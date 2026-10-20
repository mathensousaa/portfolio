---
phase: 03-horizontal-experiencia
plan: 03
subsystem: ui
tags: [experience, a11y, aria-hidden, reduced-motion, fallback, handoff, probe]

# Dependency graph
requires:
  - phase: 03-horizontal-experiencia
    plan: 01
    provides: "the stage, the rail, the list and the mode attribute this plan makes true"
  - phase: 03-horizontal-experiencia
    plan: 02
    provides: "the card's field set and the two date helpers both paths read"
provides:
  - "the ordered list as the accessible content: the decoration is aria-hidden at its root, the list is not"
  - "a declared list mode in the stylesheet that hides [data-experience-pinned] and nothing else"
  - "the travel wrapper as the section's content box, so the sticky stage un-sticks one --pad-section-bottom before the handoff opens"
  - "the row-5 window clause and the fallback clauses that hold both facts"
affects: [03-horizontal-experiencia]

# Actuals (#2632) — chars/4 over the realized diff, same scale as the plan's estimate.
actuals:
  tokens: 10224
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "a decorative subtree is hidden once at its root (the pinned layer) rather than on every leaf, so a card stays a content component"
    - "a list-mode CSS rule is gated by a probe that requires its only hiding subject to be the pinned layer"
    - "the handoff distance is authored as the content-box height (max(travel, 100svh − pads)), never as a sum that adds the 100svh stage"

key-files:
  created: []
  modified:
    - src/components/experience/experience-list.tsx
    - src/components/experience/experience-stage.tsx
    - src/components/experience/experience-rail.tsx
    - src/globals.css
    - messages/pt-BR.json
    - messages/en.json
    - scripts/probe/phase-06-a11y.ts
    - scripts/probe/phase-08-handoff.ts
    - scripts/probe/phase-03-experience.ts

key-decisions:
  - "The pinned layer and the track carry aria-hidden, so the clipped <ol> is the only reading of the seven roles in the pinned mode (T-03-08); the card file is untouched and stays a content leaf."
  - "The declared list mode is [data-experience-mode='list'] [data-experience-pinned], beside the attribute-less resting rule, so the no-JS path and the attribute path are the same fact and a probe can gate both."
  - "The travel wrapper takes max(var(--experience-travel-height), calc(100svh − --pad-section-top − --pad-section-bottom)); the plan's content-box relation is the authored one and is asserted at three travels."
  - "The hint states the gesture ('role para navegar →' / 'scroll to navigate →', proposal row 12) rather than describing a rail filling, because the rail is decorative and the list is the reading path."

patterns-established:
  - "A stylesheet clause reads CSS with a block strip, not the line-oriented stripComments: a CSS comment's continuation lines can otherwise read as a selector."
  - "A new per-row attribute must not contain an existing marker's text (data-experience-list-item would make the shipped count 2), so the item marker is data-experience-item."

requirements-completed: [V2-EXP-05, V2-EXP-01]

coverage:
  - id: D1
    description: "Under prefers-reduced-motion and below md the seven roles read as an in-flow list with the same dates and durations, and #experiencia-heading stays visible and focusable"
    requirement: V2-EXP-05
    verification:
      - kind: unit
        ref: "npm run probe — phase-06-a11y clauses 6, 6b, 8, 11: one <ol>, one item template, no nested list, the pinned layer/track hidden, one list-mode hiding rule"
        status: pass
      - kind: integration
        ref: "the built document served at 390px under emulated reduce: heading display block, focused via .focus(), no aria-hidden or CSS-hidden ancestor; 7 <li>, all seven periods, six durations and the open role's period alone; scrollWidth === innerWidth === 390"
        status: pass
  - id: D2
    description: "The accessible content is the list; the track, cards, rail, chips and counter are hidden; no card is focusable"
    requirement: V2-EXP-05
    verification:
      - kind: unit
        ref: "npm run probe — phase-06-a11y clause 8 (pinnedLayer/track/railRoot/fill/dots/chips/counter each aria-hidden once) and clause 9 (zero tabIndex, zero interactive child)"
        status: pass
      - kind: build
        ref: ".next/server/app/{pt-BR,en}.html — one <ol data-experience-list> with its label, seven <li data-experience-item>, <div data-experience-pinned=\"\" aria-hidden=\"true\">"
        status: pass
  - id: D3
    description: "The fallback states the card's six facts and no seventh line, in both locales"
    requirement: V2-EXP-05
    verification:
      - kind: unit
        ref: "npm run probe — phase-03-experience-fallback list {…rowGap:1}, facts 7 (mark, company, title, period, duration, description, tags), zero companySpan/startDate/endDate/location/spine/connector"
        status: pass
      - kind: unit
        ref: "npm run probe — both files call formatRolePeriod/formatRoleDuration with their own role object and locale; every role's period matches the tree's own grammar in both locales"
        status: pass
  - id: D4
    description: "The handoff window opens only after the stage has stopped sticking"
    requirement: V2-EXP-01
    verification:
      - kind: unit
        ref: "npm run probe — phase-08-handoff-window: wrapper \"max(var(--experience-travel-height),calc(100svh-var(--pad-section-top)-var(--pad-section-bottom)))\"; travel 2462 → wrapper 2462 section 2774 unstuck 1674 handoff 1874 (Δ = one --pad-section-bottom)"
        status: pass
      - kind: integration
        ref: "the built document at 1440: sectionHeight 2510 = 112 + 2198 + 200, wrapper bottom 200px above the section bottom, scrollWidth === innerWidth === 1440"
        status: pass
  - id: D5
    description: "The pinned track's painted travel, card widths and entrance under motion are unchanged and still unmeasured here"
    verification: []
    human_judgment: true
    rationale: "This plan changes no tween and no card geometry; the painted read at 1440 and 1280 remains plan 04's 03-RENDERED-EVIDENCE.md, as 03-01 and 03-02 recorded."

# Metrics
duration: ~12min
completed: 2026-10-20
status: complete
plan_head_before: d973af2cff34e5d1e4d46a34bbc9fa36e4957440
plan_head_after: e8f01896c4cad9b6281e97ec1693f13ea8b9232b
---

# Phase 3 Plan 03: Horizontal Experiência (the fallback and the handoff window) Summary

**The ordered list is the section's only accessible content, the decoration is hidden at its root, and
the travel wrapper is the content box that makes the sticky stage un-stick exactly one bottom padding
before Contato may begin.**

## Performance

- **Duration:** ≈12 min across two commits (`b502970`, `e8f0189`).
- **Tasks:** 2 / 2.
- **Files:** 9 changed — 0 created, 9 modified. 539 insertions, 26 deletions.
- **Requirement ids:** V2-EXP-05, V2-EXP-01.

## Accomplishments

- **The list is the accessible content.** The pinned layer and the track carry `aria-hidden`, so the
  cards (which repeat the list's text) are read once, through the clipped `<ol>` — never twice
  (T-03-08). The list itself carries no `aria-hidden`, no `data-state` and no dim opacity; it is
  labelled from the section's own `timelineLabel` and lays out in flow with
  `--experience-list-gap` (measured 40px).
- **The list mode is a declared layout.** `[data-experience-mode='list'] [data-experience-pinned]`
  sits beside the attribute-less resting rule, so the no-JS markup and the attribute path state the
  same fact. The a11y probe fails — not warns — on any list-mode hiding rule that does not name
  `[data-experience-pinned]`, and on any that names `.experience-stage`, the heading slot,
  `.experience-list-slot` or `[data-experience-list]`.
- **The clip and the heading.** `overflow-hidden` is on the clipping viewport and nowhere on the
  travel wrapper, the pinned layer, the section root or the shell root, and the probe now holds
  that. `#experiencia-heading` keeps its `tabindex="-1"` and has no hidden ancestor in either mode.
- **The fallback states six facts and no seventh line.** Mark, company, title, period, duration,
  description and tags — from the same two helpers the card calls — and no company total, no
  location, no spine and no connector (proposal rows 21 and 32). The hint now states the gesture in
  both locales (row 12).
- **The handoff cannot fire early.** The wrapper's height is
  `max(var(--experience-travel-height), calc(100svh - var(--pad-section-top) - var(--pad-section-bottom)))`
  with the invariant and the reason in a comment beside it, and `phase-08-handoff` carries the row-5
  window clause reading both padding tokens out of the stylesheet.

## The measured list-mode read

The built site served at 390 × 844 with `prefers-reduced-motion: reduce`:

| Fact | Measured |
|---|---|
| `data-experience-mode` on the stage | **absent** — the server's list resting state |
| `#experiencia-heading` display / visibility / rect | `block` / `visible` / 247 × 44 |
| `#experiencia-heading.focus()` → `document.activeElement` | **the heading** (`tabIndex -1`) |
| hidden ancestor (aria or CSS) of the heading | **none** |
| list items / row gap | **7** / **40px** |
| periods | `fev 2023 – mar 2023` … `jun 2026 – atual` (all seven) |
| durations | `2 meses`, `9 meses`, `1 ano 3 meses`, `1 ano 1 mês`, `2 meses`, `9 meses`, and the open role period-only |
| pinned layer | `display: none`, `aria-hidden` on its root |
| page width | `scrollWidth === innerWidth === 390` |

## The wrapper arithmetic

Authored relation: `wrapperHeight = sectionHeight − --pad-section-top − --pad-section-bottom`, so the
wrapper's bottom sits one `--pad-section-bottom` above the section's bottom.

| Context | Top | Wrapper | Bottom | Section | Gap to section bottom |
|---|---|---|---|---|---|
| measured at 1440, resting | 112px | 2198px | 2310px | 2510px | **200px** |
| travel 0 (degenerate) | 112px | 588px | 700px | 900px | 200px |
| travel 1800 | 112px | 1800px | 1912px | 2112px | 200px |
| travel 2462 (the shipped formula) | 112px | 2462px | 2574px | 2774px | 200px |

Un-stick vs handoff at 900px viewport: travel 2462 → stage un-sticks at scroll **1674**, the handoff
opens at **1874** — the same 200px, so the window never overlaps a stuck stage.

## Task Commits

1. **Task 1 — the list is the accessible content, and the decoration is not** — `b502970` (feat), 5 files
2. **Task 2 — the fallback in full, and the handoff that must not fire early** — `e8f0189` (feat), 5 files

## Verification

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build \
  && npx tsc -p tsconfig.probe.json && npm run probe
```

- `npx tsc --noEmit` — exit 0
- `npm run lint` — `✔ No ESLint warnings or errors`
- `npm run build` — compiled, `/en` and `/pt-BR` prerendered
- `npm run probe` — **`✓ all 36 probes passed`**
- `phase-06-a11y … decorative {"pinnedLayer":1,"track":1,"railRoot":1,"railFill":1,"dots":1,"chips":1,"counter":1,…} clip {"viewportTag":1,"stage":1,"travel":0,"pinned":0,"section":0,"shell":0} listModeHiding 1`
- `phase-03-experience-fallback list {"orderedLists":1,"itemTemplate":1,"itemAttribute":1,"label":1,"nested":0,"hidden":0,"state":0,"dim":0,"rowGap":1} facts 7 guards {reduce:1134,list:1341,modeWrite:2491}`
- `phase-08-handoff rows 5 hookRows 4 …` and `phase-08-handoff-window …` (three readings)
- `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)` — **unchanged**;
  `src/lib/motion/tokens.ts` byte-identical and no motion-layer file touched
- The plan's node one-liner prints `a11y source ok`

## Decisions Made

- **The decorative subtree is hidden once at its root.** The pinned layer carries `aria-hidden`, and
  the track too, so `experience-card.tsx` stays a content component and no leaf has to know it is a
  second reading of the list.
- **The declared `list` mode exists beside the resting rule.** The server writes no attribute, so the
  bare `[data-experience-pinned]` rule is the no-JS path; the attribute-scoped twin is what the probe
  can gate, and it is the only rule the list mode may hide.
- **The wrapper's height is the content box, not the travel alone.** `max(travel, 100svh − pads)`
  keeps `wrapper = sectionHeight − padTop − padBottom` true by construction instead of by arithmetic
  coincidence, which is what the row-5 clause asserts.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Critical] The decoration was hidden on the wrong file**
- **Found during:** Task 1
- **Issue:** the plan's acceptance names the cards as decorative, but `experience-card.tsx` is outside
  both tasks' file sets and is a content leaf; hiding it there would have needed a marker on content.
- **Fix:** `aria-hidden` on the pinned layer and the track in `experience-stage.tsx`, so every card is
  hidden through its ancestor and the list stays the only reading. The a11y probe asserts each site.
- **Committed in:** `b502970`

**2. [Rule 1 - Bug] A per-row attribute named after the list would have reddened a shipped clause**
- **Found during:** Task 1, writing the item marker
- **Issue:** `phase-06-timeline` requires `count(listSource, 'data-experience-list') === 1`; an
  attribute named `data-experience-list-item` contains that text and would have read as 2.
- **Fix:** the item marker is `data-experience-item`, and the a11y probe counts it as the one template.
- **Committed in:** `b502970`

**3. [Rule 1 - Bug] The line-oriented comment strip reads CSS continuation lines**
- **Found during:** Task 1, designing the list-mode clause
- **Issue:** `stripComments` drops only lines that start with `/*` or `*`; a CSS comment's continuation
  lines survive and contain the words "list" and "mode", which a selector regex would read as a rule.
- **Fix:** a `stripCssComments` block strip for both CSS clauses (the `phase-03-experience.ts`
  precedent). It cannot match a comment's prose as a selector.
- **Committed in:** `b502970`

**4. [Rule 1 - Bug] The plan's `wrapper + stage = content − bottom` form is arithmetically wrong**
- **Found during:** Task 2, writing the window clause
- **Issue:** the stage's box is `100svh` and sticky *inside* the wrapper, so adding it double-counts
  the viewport, and omitting `--pad-section-top` leaves the 112px error the plan names.
- **Fix:** the clause asserts `wrapperHeight = sectionHeight − --pad-section-top − --pad-section-bottom`,
  with both tokens read out of `globals.css`, over three travels.
- **Committed in:** `e8f0189`

**5. [Process] Commits landed on `main`**
- **Issue:** `workflow.use_worktrees` is `false` and the dispatch instructs sequential commits on the
  main working tree; this repo's history is entirely on `main`.
- **Fix:** per-task commits on `main` with the husky hook (`prettier`, `next lint`, type check).

---

**Total deviations:** 4 auto-fixed (3 Rule 1, 1 Rule 2) plus one process note.
**Impact on plan:** no clause was deleted or widened; the one written form that could not hold was
re-expressed in the form the plan itself mandates.

## Issues Encountered

- **The plan ledger was stale for the third plan running.** The sentinel at
  `$(git rev-parse --git-dir)/gsd-plan-head-before-03-03` did not exist, so it was written fresh with
  `d973af2`; the count is measured from there and reads **2**.
- **The MCP browser session does not execute JavaScript** (`window.ScrollTrigger` undefined, no
  `data-state` on any card after 5s), so the pinned mode could not be measured in that session. The
  list-mode read is the *served* document and is therefore the stronger evidence for the fallback;
  the pinned-mode paint stays plan 04's rendered read.

## Known Stubs

None. No placeholder data, no skipped test, no unrun `<verify>`; every task's automated verification
ran in the canonical chain.

## Threat Flags

None beyond the plan's register. T-03-08 is implemented (pinned layer + track `aria-hidden`, the list
not hidden); T-03-09 holds (`overflow-hidden` on the viewport only, `scrollWidth === innerWidth`
measured at 390 and 1440); T-03-10 holds (both early returns precede the mode write at
1134 < 1341 < 2491, and the reduce DOM read shows no mode attribute and a `display: none` pinned
layer); T-03-11 is accepted and now held by the row-5 window clause.

## Next Phase Readiness

- Plan 03-04 owes the canonical gate and the rendered evidence: the two-per-viewport widths, the
  travel at two scroll positions, the painted entrance, the seam, and the pinned-mode window.
- One recorded limit for 03-04: the MCP browser used here does not run JavaScript, so any rendered
  read that needs hydration must use a browser with JS enabled.
- The byte line is still `61378 / 61440`, headroom **62 B**, and `src/lib/motion/tokens.ts` is
  byte-identical.

---

*Phase: 03-horizontal-experiencia*
*Completed: 2026-10-20*

## Self-Check: PASSED
