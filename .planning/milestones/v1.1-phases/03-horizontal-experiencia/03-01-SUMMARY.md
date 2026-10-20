---
phase: 03-horizontal-experiencia
plan: 01
subsystem: ui
tags: [gsap, scrolltrigger, horizontal-track, container-query, next-intl, probe]

# Dependency graph
requires:
  - phase: 01-experience-data-model-logo-assets
    provides: "flattenExperienceRoles (the single oldest-first order source), the derived role period/duration helpers, and the six local company logos"
  - phase: 06-projetos-experi-ncia-contato
    provides: "the cream shell, the section's own heading id and the X1 tokens this phase extends"
provides:
  - "the pinned horizontal stage: one scrubbed ScrollTrigger translating a seven-card track, no pin option"
  - "the static rail with seven derived dates, seven dots and seven 18px chips"
  - "the <ol> reading path that is also the reduced-motion and below-md fallback"
  - "the phase's own probe (phase-03-experience.ts), the suite at 36 probes"
  - "the horizontal truth in docs/mockup-spec.json, read at run time by phase-06-timeline"
affects: [03-horizontal-experiencia, 04-horizontal-experiencia]

# Actuals (#2632) — chars/4 over the realized diff, same scale as the plan's estimate.
actuals:
  tokens: 34750
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "one scrubbed trigger per section, tween destinations hoisted above their call (D-13)"
    - "CSS owns layout (sticky stage, container-query card width, measured travel as a custom property); the script owns one trigger"
    - "an attribute-scoped mode (`data-experience-mode`) with the server rendering the list resting state and no attribute"
    - "state written from the timeline's own smoothed progress, never from the trigger's raw scroll fraction"

key-files:
  created:
    - src/components/experience/experience-stage.tsx
    - src/components/experience/experience-card.tsx
    - src/components/experience/experience-rail.tsx
    - src/components/experience/experience-list.tsx
    - src/components/experience/experience-mark.tsx
    - scripts/probe/phase-03-experience.ts
  modified:
    - src/components/experience/experience-constants.ts
    - src/components/sections/experience.tsx
    - src/globals.css
    - messages/pt-BR.json
    - messages/en.json
    - docs/mockup-spec.json
    - scripts/probe/phase-01-experience.ts
    - scripts/probe/phase-06-timeline.ts
    - scripts/probe/phase-06-a11y.ts
    - scripts/probe/phase-07-i18n.ts
    - scripts/probe/run.cjs
  deleted:
    - src/components/experience/timeline.tsx
    - src/components/experience/timeline-entry.tsx
    - src/components/experience/timeline-node.tsx

key-decisions:
  - "The pinned layer is the only hidden subtree: the heading slot and the list mount stay visible in list mode, so #experiencia-heading keeps its tab stop and the fallback keeps its content (D-08, D-09)."
  - "The travel height is written to the wrapper as a CSS custom property from the measured overflow, never tweened, so a resize cannot leave the track translated by a stale number (T-03-02)."
  - "The dot and chip states use a filled-trail semantic (`i <= index`) while the cards dim by identity (`i === index`); both are written from `tl.progress()`, so no state flips ahead of the paint."
  - "NODE_FOCUS and its three CSS mirrors were retired together with their assertions: the vertical node's in-view scale had no consumer on a static rail."
  - "The rail's 8px inset is consumed by the hairline's `inset-x`, so `--timeline-rail-inset` has a real consumer and the spec's geometry is the one read at run time."

patterns-established:
  - "An `aria-hidden` decorative layer may carry the section's only tertiary ring: the dot keeps `border-tertiary`, so the tertiary accounting stays exactly three."
  - "A probe clause that measures a retired shape is re-expressed against the file that now owns the fact, and never deleted."
  - "A regex needle on a numeric literal must be whole-value anchored (`\\b0\\.7\\b`), or it reds correct code on `0.72`."

requirements-completed: [V2-EXP-01, V2-EXP-02, V2-EXP-03]

coverage:
  - id: D1
    description: "Seven role cards in a track that one scrubbed ScrollTrigger translates horizontally and reverses, with no pin option"
    requirement: V2-EXP-01
    verification:
      - kind: unit
        ref: "npm run probe — phase-03-experience: the seven-row order, the ABDOU adjacency, the one-trigger budget"
        status: pass
      - kind: unit
        ref: "npm run probe — phase-06-timeline: `rail 2px inset 8px node 16px border 2px … triggers 1`"
        status: pass
  - id: D2
    description: "The rail carries seven labels in one grammar (MMM YYYY – MMM YYYY, the locale's present label on the open end)"
    requirement: V2-EXP-03
    verification:
      - kind: unit
        ref: "npm run probe — phase-03-experience case 3, pattern built from each tree's presentLabel and case-normalized"
        status: pass
  - id: D3
    description: "The seven roles read as an in-flow <ol> below md and under reduced motion, with the heading still visible and focusable"
    requirement: V2-EXP-02
    verification:
      - kind: unit
        ref: "npm run probe — phase-06-a11y clause 6 (the list's shape) and clause 7 (the pinned layer, not the heading, is what hides)"
        status: pass
      - kind: integration
        ref: ".next/server/app/pt-BR.html — one <h2>, one `data-experience-pinned`, zero `data-experience-mode`, one `data-experience-list`"
        status: pass
  - id: D4
    description: "The three vertical leaves are gone and all eight probe reads of their paths are re-expressed"
    verification:
      - kind: unit
        ref: "npm run probe — `✓ all 36 probes passed`, no ENOENT"
        status: pass
  - id: D5
    description: "The track actually paints as a sideways travel: two cards fully visible at rest, the rail filling left to right, the counter stepping"
    verification: []
    human_judgment: true
    rationale: "This plan ships source truth and an arithmetic travel model only; no browser read was taken. The rendered measurement at 1440 and 1280 (card widths, the translate at two scroll positions, both directions) is plan 04's 03-RENDERED-EVIDENCE.md, so the painted behaviour must be judged there."

# Metrics
duration: ~55min
completed: 2026-10-20
status: complete
---

# Phase 3 Plan 01: Horizontal Experiência (tracer) Summary

**A seven-card track that a single scrubbed ScrollTrigger translates sideways, with a static rail of seven derived dates and an `<ol>` that stays the reduced-motion and below-`md` reading path.**

## Performance

- **Duration:** ≈55 min. The three commits land between `11:44Z` and `11:49Z`; the earlier reading-and-writing window is not timestamped because the plan-start capture was not run in this session, so the elapsed figure is approximate.
- **Tasks:** 3 / 3
- **Files:** 20 changed (5 created components + 1 new probe, 11 modified, 3 deleted)
- **Requirement ids:** V2-EXP-01, V2-EXP-02, V2-EXP-03

## Accomplishments

- **The track.** `experience-stage.tsx` renders the travel wrapper, the sticky stage, three slots (heading, pinned layer, list mount), the clipping viewport and the seven-card track, and owns the section's **one** `scrollTrigger:`. The travel height is `max(2 viewports, 0.72 × overflow)` written to the wrapper as `--experience-travel-height`; the track's `x` and the rail fill's `scaleX` are the two tweens at position 0, both destinations hoisted above their call.
- **The rail.** Seven absolutely-positioned groups, each positioned at `index / (count − 1)` **and** translated by that same percentage of its own width, so the first group's left edge sits at the rail's start and the last group's right edge at its end. Every label is `formatRolePeriod` over the role's own ISO dates and is uppercased by CSS.
- **The fallback.** The `<ol>` renders the same seven roles in flow and is a real list, never hidden content; only `data-experience-pinned` (the clipping viewport plus the rail slot) is hidden in list mode, so `#experiencia-heading` keeps its `tabIndex` and the section's one heading survives both modes.
- **The deletions and their eight reads.** The three vertical leaves are gone and every probe read of their paths was re-expressed in the same commit (table below); the suite is green at **36** probes with no `ENOENT`.
- **The spec now tells the same truth.** `sections[experiencia]` declares `layout: horizontal`, `order: oldest-first`, `entriesPerView: 2` and the travel formula; `components.timelineNode` and the `experience.timelineFill` row restate the rail as a 2px horizontal rule inset 8px in the gutter, and `phase-06-timeline` reads the thickness and the inset out of the spec at run time.

## The eight deleted-path reads

| # | Probe, clause | Was | Re-expressed as |
|---|---|---|---|
| 1 | `phase-01-experience`, zero-sort gate | `TIMELINE_FILE = timeline.tsx` | `experience-stage.tsx` — the gate now covers the stage; `.sort(` count stays 0 |
| 2 | `phase-06-timeline` 3, `EXPERIENCE_FILES` | `[constants, node, entry, timeline]` | `[constants, stage, rail, card, list, mark]`; the `height:` / `width:` loop keeps measuring the same absence |
| 3 | `phase-06-timeline` 10, `OWNED_FILES` | `[…EXPERIENCE_FILES, section]` | the same tuple replacement carries it; both positive controls moved to `experience-card.tsx` |
| 4 | `phase-06-timeline` 2, `timelineSource` | read of `timeline.tsx` | read of `experience-stage.tsx` (the file that now owns the fill and the trigger) |
| 5 | `phase-06-timeline` 4 | `cvaVariantKeys(read(NODE_FILE))` | set equality of `EXPERIENCE_NODE_STATES` (the constants tuple) against `Experience.node` |
| 6 | `phase-06-timeline` 5 | static `data-state={node}` vs `dataset.state` | one write site: the stage; zero writes in the card, rail and list |
| 7 | `phase-06-timeline` 6 | `ENTRY_REVEAL` / `ENTRY_REVEAL_FROM` in `timeline.tsx` | `CARD_ENTRANCE` declared in the constants module and read by the stage |
| 8 | `phase-06-timeline` 9 + `phase-06-a11y` 6/7/8/9 | entry/timeline/node reads | `experience-list.tsx` (list shape), `experience-rail.tsx` (rail parentage, decorative layers), `experience-card.tsx` (no tab stop) and `experience-mark.tsx` (the decorative mark) |

## Track measurements

Arithmetic from the shipped formulas at 1440 × 900 (the rendered read is plan 04's):

| Quantity | Value |
|---|---|
| gutter (`clamp(20px, 5vw, 80px)`) | 72px |
| card width `(100cqw − 3 × gutter) / 2` | **612px** |
| card gap | 48px |
| track width (7 cards + 6 gaps) | **4572px** |
| overflow (track − viewport) | **3132px** |
| travel `max(2 × 900, 0.72 × 3132)` | **2255px ≈ 2.5 viewport heights** |
| visible at rest | card 1 fully, card 2 fully, card 3 clipped at the viewport edge |

At 1280 × 900 the same formulas give a 544px card, a 4096px track and a 2027px travel (≈2.25 viewports) — inside the proposal's 2.4–2.8 band only at 1440, which is the width the band was stated for.

## Task Commits

1. **Task 1 — the stage, the track, the rail and the list** — `ec49150` (feat), 17 files
2. **Task 2 — the phase probe, at 36 probes** — `1aa1f91` (test), 2 files
3. **Task 3 — the spec rows the horizontal track makes true** — `2de0dd4` (docs), 3 files

## Verification

The canonical chain, from a removed `.next`:

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build \
  && npx tsc -p tsconfig.probe.json && npm run probe
```

- `npx tsc --noEmit` — exit 0
- `npm run lint` — `✔ No ESLint warnings or errors`
- `npm run build` — compiled, `/en` and `/pt-BR` prerendered (8/8 pages)
- `npm run probe` — **`✓ all 36 probes passed`**
- `phase-03-experience roles 7 first 1 last 7 triggers 1`
- `phase-06-timeline nodes 6 roles 7 split 4/2 rail 2px inset 8px node 16px border 2px scrub 0.6 sample 62 triggers 1 tertiary 3 nodeKeys ["active","past"]`
- `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)` — **unchanged**, `src/lib/motion/tokens.ts` byte-identical

RED evidence for the new probe was taken by mutation, since the behaviour it asserts landed in Task 1:
`EXPERIENCE-03-FAIL row 0, field title: expected "Web Development", measured "Web Developer"` — the row index, the field, the expectation and the measurement, then reverted.

The prerendered document carries one `<h2 id="experiencia-heading">` with `tabindex="-1"`, one `data-experience-pinned`, **zero** `data-experience-mode` (the server's list resting state), one `data-experience-list`, and the span line reading `fev 2023 – atual`.

## Decisions Made

- **The stage owns the card entrance.** `CARD_ENTRANCE` is declared in the constants module and read by `experience-stage.tsx`; the card is a server leaf and cannot run a tween. See deviation 6.
- **Two state semantics, one write loop.** Cards dim by identity (`i === index`), dots and chips fill as a trail (`i <= index`); both are `data-state` values, both written from `tl.progress()`.
- **`NODE_FOCUS` retired with its assertions.** The plan allowed keeping it only if a dot or chip consumed it; the rail's dots use the spec's ring and fill instead, so the constant, `NODE_FOCUS_COMPANY_SHIFT_PX` and the three CSS mirrors went with clause 1's deep-equal and clause 2's three comparisons.
- **The rail's inset is consumed by the hairline.** `inset-x-[var(--timeline-rail-inset)]` is what makes the token more than a probe value.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] A whole-value literal check red on `0.72`**
- **Found during:** Task 1, first suite run — `TIMELINE-FAIL … retypes the token value 0.7`
- **Issue:** the clause used `indexOf('0.7')`, which matches the new travel ratio `0.72`.
- **Fix:** the three retyped-token checks became anchored patterns (`/\b0\.7\b/`, `/\b0\.08\b/`, `/\by: 24\b/`).
- **Committed in:** `ec49150`

**2. [Rule 1 - Bug] The `width:` needle matched a media query**
- **Found during:** Task 1 — `TIMELINE-FAIL … experience-stage.tsx writes width:`
- **Issue:** the box-dimension ban counted `'(max-width: 767px)'`, the stage's own breakpoint string.
- **Fix:** the needle became `BOX_PROPERTY_WRITE = /(?:^|[^-\w])(?:height|width)\s*:/m`, which cannot match a `max-width:` declaration.
- **Committed in:** `ec49150`

**3. [Rule 2 - Critical] Two helper functions had no subject left**
- **Found during:** Task 1, after clause 4 moved to the constants tuple
- **Issue:** `cvaVariantKeys` and its `topLevelKeys` walker parsed a `cva(` leaf that no longer exists.
- **Fix:** both deleted; clause 4 now compares `EXPERIENCE_NODE_STATES` by set equality to `Experience.node`.
- **Committed in:** `ec49150`

**4. [Rule 2 - Critical] `phase-06-a11y` clause 7 compared offsets across two files**
- **Found during:** Task 1 — `A11Y-FAIL … places its <h2> after <ExperienceStage>`
- **Issue:** the heading is now a *slot passed into* the stage, so the section's `<h2>` necessarily follows the `<ExperienceStage` tag; the old slice test was meaningless, and the first patch compared a section offset to a stage offset.
- **Fix:** clause 7 now asserts (a) the section carries one heading and one stage mount, (b) both the stage and the rail carry **zero** `<h2>`, (c) exactly one `data-experience-pinned`, (d) the section's `<h2>` precedes its `rail={` slot, and (e) the stage renders no `heading` slot after the pinned layer.
- **Committed in:** `ec49150`

**5. [Rule 2 - Critical] Clause 8's decorative-node check pointed at content**
- **Found during:** Task 1
- **Issue:** re-pointing `node` at `experience-card.tsx` would have required `aria-hidden` on the card, which is content.
- **Fix:** the decorative check moved to `experience-mark.tsx` (the mark *is* the decorative layer, `alt=""` + `aria-hidden`); the card keeps clause 9's zero-`tabIndex` check.
- **Committed in:** `ec49150`

**6. [Rule 3 - Blocking] `CARD_ENTRANCE` has one consumer, and it is the stage**
- **Found during:** Task 1, writing the entrance tween
- **Issue:** the plan's clause 6 required `experience-card.tsx` to read `CARD_ENTRANCE`; the card is a directive-free server leaf and cannot run a tween.
- **Fix:** the constants module declares `CARD_ENTRANCE` (spec row 22: `yPx: 16`, `duration: 0.5`, `ease: 'ui'`, `stagger` from the re-exported `ENTRY_REVEAL`) and `experience-stage.tsx` is its reader; clause 6 asserts the stage, plus the module's `yPx: 16`.
- **Committed in:** `ec49150`

**7. [Rule 3 - Blocking] A bare `<img>` would have added the tree's only lint warning**
- **Found during:** Task 1, first `npm run lint` after the mark landed
- **Issue:** `@next/next/no-img-element` warned; the plain `img` was chosen because the optimizer rejects SVG without `dangerouslyAllowSVG`.
- **Fix:** `next/image` with `unoptimized` (and `MARK_RENDER_PX` for the intrinsic box) — no optimizer involvement, no warning.
- **Committed in:** `ec49150`

**8. [Rule 2 - Critical] The retired tokens' assertions left with them**
- **Found during:** Task 1, clause 2
- **Issue:** the plan requires that a token is never retired without its assertion, and that `NODE_FOCUS` survives only with a consumer.
- **Fix:** `--timeline-rail-left`, `--timeline-rail-top`, `--timeline-entry-inset`, `--timeline-entry-gap`, `--experience-columns-gap`, `--timeline-node-focus-scale`, `--timeline-node-focus-duration` and `--timeline-company-shift` are gone, and clause 1's `NODE_FOCUS` deep-equal, clause 1's `NODE_FOCUS_COMPANY_SHIFT_PX` scalar, clause 2's three mirror comparisons and clause 2's entry-variable existence loop went with them. `--timeline-rail-inset` was added and is consumed.
- **Committed in:** `ec49150`, `2de0dd4`

**9. [Rule 2 - Critical] The TDD task's RED evidence was taken by mutation**
- **Found during:** Task 2
- **Issue:** Task 1 already shipped the behaviour this probe asserts, so a natural RED was unavailable.
- **Fix:** the expected title was mutated, the compiled probe was run alone, and the recorded failure (`row 0, field title: …`) was reverted before the commit.
- **Committed in:** `1aa1f91`

**10. [Process] Commits landed on `main`**
- **Issue:** `workflow.use_worktrees` is `false` and the dispatch instructed normal commits on the main working tree; this repo's whole history is on `main`.
- **Fix:** per-task commits on `main`, with hooks running (`next lint` + type check) on every commit.

---

**Total deviations:** 9 auto-fixed (3 Rule 1, 5 Rule 2, 2 Rule 3 counted across items 6–7) plus one process note.
**Impact on plan:** every deviation preserved the fact its clause measures; none deleted a clause, none widened a ceiling, and `src/lib/motion/tokens.ts` stayed byte-identical.

## Issues Encountered

- **The plan ledger was stale.** `$(git rev-parse --git-dir)/gsd-plan-head-before-03-01` already existed with a pre-rewrite base (`911f475`), so `git rev-list --count` reported 314. The true pre-plan head is `46de502` (`plan_head_before`), and the three commits are `ec49150`, `1aa1f91`, `2de0dd4` (`plan_head_after` = `2de0dd4`).
- **`mockup-spec.json` line-ending mismatch.** A first patch script assumed `\n` and failed against the CRLF working copy; the edits were made with exact-string replacements instead, and the file parses.

## Known Stubs

None. No component renders placeholder data, no test is skipped, and no `<verify>` was left unrun; the one behaviour without an automated verification is D5, which is plan 04's rendered read by design.

## Threat Flags

None beyond the plan's register. All three `mitigate` dispositions are implemented: the mark passes the payload's literal through as a prop (T-03-01), the effect returns before creating a trigger on a zero overflow or a zero-height viewport (T-03-02), and the stage is a layout box with no pointer capture, a clipped viewport, and no focusable card (T-03-03).

## Next Phase Readiness

- Plans 03-02 (card anatomy) and 03-03 (the a11y clauses as positive statements about the new shape) build on this slice; 03-03 must not re-point a clause this plan already re-expressed.
- The rendered read (D5) belongs to plan 04's `03-RENDERED-EVIDENCE.md`: card widths, the translate at two scroll positions, both directions, the painted grammar and the seam.
- One recorded limit for plan 04: at 1280 × 900 the travel is ≈2.25 viewport heights, below the proposal's 2.4–2.8 band, because the band is stated at 1440 where the formula gives 2.5.

---

*Phase: 03-horizontal-experiencia*
*Completed: 2026-10-20*

## Self-Check: PASSED

- FOUND: `src/components/experience/experience-stage.tsx`
- FOUND: `src/components/experience/experience-card.tsx`
- FOUND: `src/components/experience/experience-rail.tsx`
- FOUND: `src/components/experience/experience-list.tsx`
- FOUND: `src/components/experience/experience-mark.tsx`
- FOUND: `scripts/probe/phase-03-experience.ts`
- FOUND: `ec49150` (Task 1)
- FOUND: `1aa1f91` (Task 2)
- FOUND: `2de0dd4` (Task 3)
- DELETED: `src/components/experience/timeline.tsx`
- DELETED: `src/components/experience/timeline-entry.tsx`
- DELETED: `src/components/experience/timeline-node.tsx`
