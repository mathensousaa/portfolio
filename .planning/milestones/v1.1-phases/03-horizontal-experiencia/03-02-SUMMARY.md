---
phase: 03-horizontal-experiencia
plan: 02
subsystem: ui
tags: [experience, mark, card, css-attributes, scrolltrigger, probe, spec-row-36]

# Dependency graph
requires:
  - phase: 03-horizontal-experiencia
    plan: 01
    provides: "the stage, the seven-card track, the rail, the list and the phase probe at 36 probes"
  - phase: 01-experience-data-model-logo-assets
    provides: "flattenExperienceRoles, formatRolePeriod/formatRoleDuration and the six local logos"
provides:
  - "the borderless mark: one component, two attribute-scoped rule sets chosen by the payload value, at 46/12 on the card and 18/4 on the chip"
  - "the typographic card with no chrome, one composed time line and a state-driven dim"
  - "the two-per-viewport geometry expressed from the declared gutter and per-view count"
  - "the row-22 entrance split across two owners, creating no second trigger"
  - "six probe clause groups, 455 lines, holding every one of those facts"
affects: [03-horizontal-experiencia]

# Actuals (#2632) — chars/4 over the realized diff, same scale as the plan's estimate.
actuals:
  tokens: 13032
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "a payload-chosen branch is an attribute (`data-kind`) with two attribute-scoped rule sets, never a conditional class list"
    - "geometry lives twice on purpose — a TS constant and a CSS custom property — and a probe asserts each pair equal"
    - "one animated property, one owner: the entrance owns `y`, the state attribute owns `opacity`"
    - "the entrance hangs off the existing trigger's `onEnter` behind a played flag, so the trigger budget stays exactly one"

key-files:
  created: []
  modified:
    - src/components/experience/experience-mark.tsx
    - src/components/experience/experience-card.tsx
    - src/components/experience/experience-rail.tsx
    - src/components/experience/experience-list.tsx
    - src/components/experience/experience-stage.tsx
    - src/components/experience/experience-constants.ts
    - src/globals.css
    - scripts/probe/phase-03-experience.ts
    - scripts/probe/phase-03-props.ts

key-decisions:
  - "The mark's kind and size are two closed attributes on one root, and the branches live in globals.css against those attributes, so a future company with a null logo needs no stylesheet edit (D-06, T-03-06)."
  - "The card's gap is one gutter, not the shipped 48px, because the width formula `(V − (n+1)g)/n` only closes with `gap = gutter` (spec row 7)."
  - "The entrance writes `y` and only `y`; opacity has exactly one owner, the state attribute, because a scrubbed track re-derives the current card every frame (row 22, D-05)."
  - "`onEnter` was added to phase-03-props' declared config-key set: a trigger's own lifecycle callbacks are as non-property as a tween's, and the plan mandates the `onEnter` start."

requirements-completed: [V2-EXP-02, V2-EXP-03, V2-EXP-04]

coverage:
  - id: D1
    description: "Every mark is borderless at 46/12 on the card and 18/4 on the rail, with a bordered monogram avatar for a null value and no stylesheet edit needed"
    requirement: V2-EXP-04
    verification:
      - kind: unit
        ref: "npm run probe — phase-03-experience group 7: both attribute-scoped branches, the cover fit, the absent border/inset on the logo branch, the present hairline/inset/surface on the avatar, and constants = CSS = spec row 36"
        status: pass
      - kind: build
        ref: ".next/static/css/*.css — `[data-kind=logo]{overflow:hidden}`, `[data-kind=logo] img{object-fit:cover}`, `[data-kind=avatar]{border:var(--experience-avatar-border) … padding:var(--experience-avatar-inset)}`"
        status: pass
  - id: D2
    description: "Each card states its own period and derived duration on one line; the open role states its period alone"
    requirement: V2-EXP-03
    verification:
      - kind: unit
        ref: "npm run probe — phase-03-experience group 8: the composition for all seven roles in both locales, no trailing separator on the open role, and no typed year or month in the card"
        status: pass
      - kind: integration
        ref: ".next/server/app/{pt-BR,en}.html — `set 2024 – set 2025 · 1 ano 1 mês` / `Sep 2024 – Sep 2025 · 1 yr 1 mo`, and `jun 2026 – atual` with no duration half"
        status: pass
  - id: D3
    description: "No card draws a box, and the dim contract has one writer"
    verification:
      - kind: unit
        ref: "npm run probe — phase-03-experience groups 9 and 10: zero drawing utilities in the comment-stripped card, the four state rules, and zero `opacity` in the card and the stage"
        status: pass
      - kind: unit
        ref: "the plan's own node one-liner prints `card chrome ok`"
        status: pass
  - id: D4
    description: "Two cards are fully visible at rest from the declared tokens"
    verification:
      - kind: unit
        ref: "npm run probe — phase-03-experience group 13: the width expression reads `100cqw`, the gutter and the per-view token; the per-view token equals the spec's `entriesPerView`; the gap is one gutter; `n·w + (n+1)·g === V` and `n·w + (n−1)·g < V` at 1440/72"
        status: pass
      - kind: build
        ref: ".next/static/css/*.css — `--experience-card-width:calc((100cqw - (var(--experience-entries-per-view) + 1)*var(--gutter))/var(--experience-entries-per-view))`"
        status: pass
  - id: D5
    description: "The painted two-per-viewport read at 1440 and the entrance's motion"
    verification: []
    human_judgment: true
    rationale: "This plan ships source truth and an algebra check; no browser read was taken. The rendered widths, the transport at two scroll positions and the entrance's painted rise belong to plan 04's 03-RENDERED-EVIDENCE.md."

# Metrics
duration: ~35min
completed: 2026-10-20
status: complete
plan_head_before: 42174a1
plan_head_after: d855648
---

# Phase 3 Plan 02: Horizontal Experiência (card anatomy) Summary

**The six official marks drawn borderless at 46/12 on the cards and 18/4 on the rail, and the card
reduced to a typographic block whose one time line reads `set 2024 – set 2025 · 1 ano 1 mês`.**

## Performance

- **Duration:** ≈35 min across two commits (`a6c4d65`, `d855648`).
- **Tasks:** 2 / 2
- **Files:** 9 changed — 0 created, 9 modified. 691 insertions, 80 deletions.
- **Requirement ids:** V2-EXP-02, V2-EXP-03, V2-EXP-04

## Accomplishments

- **The mark.** `experience-mark.tsx` now carries `data-kind` (`logo` / `avatar`, derived from
  whether `companyLogoUrl` is a non-empty string), `data-size` (`card` / `chip`) and `aria-hidden`,
  with the empty `alt` it already had. Both treatments are **attribute-scoped rules in
  `globals.css`**, so the payload picks the branch and no caller can. The logo branch is borderless:
  the tile's hidden overflow applies the radius, the image fills it with `object-fit: cover`, and no
  border, inset, ring, filter or recolour exists anywhere. The avatar branch is the null-value
  fallback — a 1px hairline on `--primary-foreground`, the `color-mix(#fff 70%, --primary)` surface
  and a 6px inset — and it is unreachable in practice, because all six companies carry a logo.
- **The card.** One `<p>` carries the whole time line, composed from `formatRolePeriod`, the
  declared `CARD_TIME_SEPARATOR` (` · `) and `formatRoleDuration`, with the duration half conditional
  so `CI&T` states its period alone. Every drawing utility is gone; the card is a flex column on
  cream separated by space and the rail, with no zero-value reset because there is no box to reset.
- **The dim contract.** Four attribute-scoped rules: the card in view at `1`, a past card at
  `--experience-dim-opacity` (`0.65`), the chip in view at `1`, a past chip at
  `--experience-chip-dim-opacity` (`0.5`). Neither the card nor the stage writes `opacity` at all —
  the probe asserts both.
- **The entrance.** `gsap.from(cards, cardFrom)` writes `y: CARD_ENTRANCE.yPx` (16) over
  `CARD_ENTRANCE.duration` (0.5) on `EASES['ui'].gsap`, staggered, and is started from the existing
  trigger's `onEnter` behind an `entrancePlayed` flag. It creates no second trigger: the phase's
  budget remains exactly one `scrollTrigger:` and zero `ScrollTrigger.create(`.
- **The geometry.** `--experience-card-width` is
  `calc((100cqw - (var(--experience-entries-per-view) + 1) * var(--gutter)) / var(--experience-entries-per-view))`
  and `--experience-card-gap` is `var(--gutter)`. Both tokens are declared in the constants module,
  mirrored in the stylesheet, and compared to the spec's `entriesPerView` at run time.

## Rendered strings (both locales, from the prerendered documents)

| Card | pt-BR | en |
|---|---|---|
| ABDOU intern | `jul 2023 – set 2024 · 1 ano 3 meses` | `Jul 2023 – Sep 2024 · 1 yr 3 mos` |
| ABDOU full-stack | `set 2024 – set 2025 · 1 ano 1 mês` | `Sep 2024 – Sep 2025 · 1 yr 1 mo` |
| Vello | `set 2025 – out 2025 · 2 meses` | `Sep 2025 – Oct 2025 · 2 mos` |
| CI&T (open) | `jun 2026 – atual` | `Jun 2026 – Present` |

The two ABDOU cards are adjacent, carry the same company name and the same `companyLogoUrl`, and
neither the card, the rail nor the list carries a badge, a bracket or a promotion word — in either
locale, asserted by the probe on the sources and on `messages/*.json`'s `experience` subtree.

## Mark sizes

| Surface | Size | Radius | Frame |
|---|---|---|---|
| Card tile (7 track + 7 list) | 46px | 12px | none — `overflow: hidden` applies the radius |
| Rail chip (7) | 18px | 4px | none |
| Avatar fallback | 46px / 18px | pill | 1px hairline + 6px inset |

`data-size` counts in the prerendered pt-BR document: 14 `card` (7 track + 7 list), 7 `chip`.

## Task Commits

1. **Task 1 — the mark's two borderless branches** — `a6c4d65` (feat), 6 files, +349/−55
2. **Task 2 — the card as a typographic block** — `d855648` (feat), 5 files, +342/−25

## Verification

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build \
  && npx tsc -p tsconfig.probe.json && npm run probe
```

- `npx tsc --noEmit` — exit 0
- `npm run lint` — `✔ No ESLint warnings or errors`
- `npm run build` — compiled, `/en` and `/pt-BR` prerendered (8/8 pages)
- `npm run probe` — **`✓ all 36 probes passed`**
- `phase-03-experience roles 7 first 1 last 7 triggers 1`
- `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)` — **unchanged**;
  `src/lib/motion/tokens.ts` untouched
- the plan's two node one-liners — `card chrome ok`, `mark source ok`

## Decisions Made

- **The gap became one gutter.** `--experience-card-gap` moved from `48px` to `var(--gutter)` because
  spec row 7 states `row gap = gutter`, and because the width formula only closes with it. At 1440
  that is 72px, so the shipped 612px card and a 72px gap measure 1296px inside the 1440 viewport.
- **The chip's dim moved out of Tailwind.** `data-[state=past]:opacity-[…]` on the rail's chip span
  became the two attribute-scoped rules, so the chip and the card obey the same mechanism and
  `phase-06-timeline` clause 5's "zero `data-state=` in the card/rail/list" stays green.
- **The two constants landed with Task 1.** `CARD_TIME_SEPARATOR` and `EXPERIENCE_ENTRIES_PER_VIEW`
  were declared in the same commit as the mark geometry; each has its consumer by the end of the
  plan and neither is read anywhere else.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The probe read the superseded spec cell**
- **Found during:** Task 1, first suite run — `EXPERIENCE-03-FAIL row 36's card tile reads 40 px`
- **Issue:** row 36 is `| # | path | superseded value | approved value |`, so the first `N px tile,
  N px radius` match is the retired 40px/12px treatment, not the approved 46/12.
- **Fix:** the clause reads the row's **last non-empty cell** and matches there.
- **Committed in:** `a6c4d65`

**2. [Rule 1 - Bug] The plan's "third card begins at the right edge" cannot follow from its own width**
- **Found during:** Task 2, writing the geometry clause
- **Issue:** `(V − (n+1)g)/n` with `gap = g` gives `n·w + (n−1)·g = V − 2g`, so two cards and their
  gap fill the viewport **minus two gutters**, not the viewport. The same row states both facts, and
  they cannot both be exact. The section shell already applies one gutter each side, so the third
  card begins one gutter inside the container — it peeks, which is D-02's own wording.
- **Fix:** the probe asserts what the formula actually means — `n·w + (n+1)·g === V` (n cards, their
  n−1 gaps and the two outer gutters fill the container) and `n·w + (n−1)·g < V` (the second card
  ends before the right edge) — instead of an equality the width formula cannot produce. The painted
  read stays plan 04's.
- **Committed in:** `d855648`

**3. [Rule 2 - Critical] `onEnter` was outside phase-03-props' declared config-key set**
- **Found during:** Task 2, `npx tsc`/suite run after the entrance split
- **Issue:** the probe parses every `gsap.*(` argument's object-literal keys against a declared
  allowlist; `onEnter` is a ScrollTrigger callback, not an animated property, and it was absent.
- **Fix:** the ScrollTrigger callback family (`onEnter`, `onEnterBack`, `onLeave`, `onLeaveBack`,
  `onToggle`, `onRefresh`, `onRefreshInit`, `onScrubComplete`, `onSnapComplete`, `onAfterInit`,
  `onKill`) joined the non-property key list, with the reason in that list's doc comment.
- **Committed in:** `d855648`

**4. [Process] Commits landed on `main`**
- **Issue:** `workflow.use_worktrees` is `false` and the dispatch instructs sequential commits on the
  main working tree; this repo's whole history is on `main`.
- **Fix:** per-task commits on `main` with the husky hook running (`next lint` + type check).

---

**Total deviations:** 3 auto-fixed (2 Rule 1, 1 Rule 2) plus one process note.
**Impact on plan:** no clause was deleted or widened; the one written claim that could not hold
arithmetically was re-expressed to the fact the formula does establish, and the painted read remains
plan 04's.

## Issues Encountered

- **The plan ledger was stale again.** `$(git rev-parse --git-dir)/gsd-plan-head-before-03-02`
  already existed with a pre-rewrite base (`52f8515`), so `git rev-list --count` reported **314**.
  The true pre-plan head is `42174a1` and the two commits are `a6c4d65`, `d855648` — the count in
  the frontmatter is measured from `42174a1`.
- **One flaky build after `rm -rf .next`.** The first clean-chain build died at `Collecting page
  data` with `PageNotFoundError: Cannot find module for page: /_document`; the identical command run
  again against a fresh `.next` exited 0 and prerendered 8/8 pages. Not a source defect — the retry
  is the recorded evidence.

## Known Stubs

None. Every mark resolves its payload value to a local file that exists, the avatar branch is a real
(if unreachable) fallback rather than a placeholder, and no `<verify>` was left unrun. D5 is a
rendered read by design and belongs to plan 04.

## Threat Flags

None beyond the plan's register. T-03-05 holds: the mark passes the payload's literal as a prop —
the probe asserts no `innerHTML`/`dangerouslySetInnerHTML`, no `url(`, no `style={`, and every value
starts with `/logos/` and names a file on disk. T-03-06 holds: the branch is chosen by the value, so
a null cannot render an unframed image and a non-empty value cannot render the placeholder frame.
No dependency was added; the motion-layer import allowlist is unchanged.

## Next Phase Readiness

- Plan 03-03 (the a11y clauses as positive statements) must not re-point a clause this plan already
  made true; the card carries no tab stop and the mark stays `aria-hidden` with an empty `alt`.
- Plan 04's `03-RENDERED-EVIDENCE.md` owes the painted read: the two-per-viewport widths at 1440 and
  1280, the travel at two scroll positions, the entrance's rise, and the seam.

---

*Phase: 03-horizontal-experiencia*
*Completed: 2026-10-20*

## Self-Check: PASSED

- FOUND: `src/components/experience/experience-mark.tsx`
- FOUND: `src/components/experience/experience-card.tsx`
- FOUND: `src/components/experience/experience-constants.ts`
- FOUND: `src/globals.css`
- FOUND: `scripts/probe/phase-03-experience.ts`
- FOUND: `a6c4d65` (Task 1)
- FOUND: `d855648` (Task 2)
