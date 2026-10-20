---
phase: 03-horizontal-experiencia
verified: 2026-10-20T12:45:10Z
status: passed
score: 8/8 must-haves verified
behavior_unverified: 0
overrides_applied: 0
covered_files:
  - src/components/experience/experience-stage.tsx
  - src/components/experience/experience-card.tsx
  - src/components/experience/experience-mark.tsx
  - src/components/experience/experience-rail.tsx
  - src/components/experience/experience-list.tsx
  - src/components/experience/experience-constants.ts
  - src/components/sections/experience.tsx
  - src/globals.css
  - scripts/probe/phase-03-experience.ts
  - scripts/probe/phase-03-budget.ts
  - messages/en.json
  - messages/pt-BR.json
gaps: []
covered_digest: "v3:sha256:1e297fec0234ef22ef81b0cb0d7675255368951c60fe087ee9a9bcfaff8ecba4"
---

# Phase 3: Horizontal Experiência Verification Report

**Phase Goal:** The experience timeline becomes a pinned horizontal track — seven role cards travelling
sideways under normal vertical scroll, with the dates living on the timeline itself.
**Verified:** 2026-10-20T12:45:10Z
**Status:** passed
**Re-verification:** No — initial verification

This verification re-ran the canonical chain and **re-took every rendered read** on its own production
server (`next start` on port 4123, the build this chain produced, headless Chromium via the project's
own Playwright). No value below is transcribed from `03-RENDERED-EVIDENCE.md`; the numbers reproduced
independently, which is itself a finding.

## Goal Achievement

### Observable Truths (the eight roadmap success criteria)

| # | Truth | Status | Evidence (re-measured) |
|---|-------|--------|------------------------|
| 1 | Vertical scroll translates the track horizontally, bidirectionally, heading staying put | ✓ VERIFIED | Track `translateX` `0 → −2188.22 → −2916` down and `−2916 → −2188.22 → 0` up; heading rect top `200.72` at all four samples (delta `0`) |
| 2 | Exactly two cards fully visible at 1440, other five reachable | ✓ VERIFIED | 7 cards; at rest exactly 2 wholly inside `0…1440` (card 3 begins at `1296`, peeks `144px`); at travel end cards 6+7 are the two fully visible and card 5 peeks — the whole track is reachable |
| 3 | Seven rail dates read `MMM YYYY – MMM YYYY`, `ATUAL` on the open end | ✓ VERIFIED | Seven painted labels `FEV 2023 – MAR 2023` … `JUN 2026 – ATUAL`; `textContent` is lowercase and `text-transform: uppercase` paints them; `en` renders `JUN 2026 – PRESENT` |
| 4 | Every card carries its company's real logo, borderless, with its derived duration | ✓ VERIFIED | Seven 46×46 marks at `border-width: 0px`, six distinct files, every `naturalWidth` 100; each card's one time line carries its duration (see note on the open role below) |
| 5 | Oldest → newest, ending on the current role, the two ABDOU roles adjacent with the same mark | ✓ VERIFIED | Card order Industrial Service → IFSP → ABDOU intern → ABDOU full-stack → Vello → 8 Figure → CI&T; cards 3 and 4 both `ABDOU \| Retail Design` / `abdou.jpg`; last card `jun 2026 – atual` and holds `data-state="active"` at end |
| 6 | Under reduced motion and below `md`, a real vertical list with the same dates and durations | ✓ VERIFIED | `reducedMotion: 'reduce'` @1440 and `390×844`: list visible, 7 `<li>`, all seven periods **and** durations painted, pinned layer `display: none`, `data-experience-mode` absent, heading visible |
| 7 | The `<ol>` stays the accessible content; the page never scrolls horizontally | ✓ VERIFIED | Rail, chips, dots, track and counter all `aria-hidden="true"`; `<ol aria-label="Experiência profissional…">` with 7 items is the reading path; `scrollWidth === innerWidth` at 1440 and at 390; `#experiencia-heading` visible with `tabindex="-1"` and takes focus |
| 8 | No jump from Experiência to Contato before the section is scrolled through | ✓ VERIFIED | Travel ends at scroll `6794`; the sticky stage first moves at `6795`; the handoff row 5 (`experiencia → contato`, `start: 'bottom bottom'`) opens at `6994.125` = sectionBottom `7894.125 − 900`; wrapper bottom sits exactly `200px` above the section's |

**Score:** 8/8 truths verified (0 present-but-behavior-unverified).

**Note on criterion 4 and the open role.** The CI&T card states `jun 2026 – atual` with no duration,
because the role is open and `formatRoleDuration` returns `null` — a duration cannot be derived from a
null end. This is the declared contract (D-04, spec row 31), not a missing value; the other six cards
state `2 meses`, `9 meses`, `1 ano 3 meses`, `1 ano 1 mês`, `2 meses`, `9 meses`.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/components/experience/experience-stage.tsx` | the sticky stage, the track, the one scrubbed trigger | ✓ VERIFIED | Writes the mode attribute *before* measuring (the fix), one `scrollTrigger:` config, both tweens carry `duration: 1` |
| `src/components/experience/experience-card.tsx` | one typographic card per role, no chrome | ✓ VERIFIED | Rendered `border-width: 0px`, `box-shadow: none`, transparent background; one time line from `CARD_TIME_SEPARATOR` |
| `src/components/experience/experience-mark.tsx` | borderless logo / monogram avatar | ✓ VERIFIED | `data-kind` chosen by the payload; all seven render `kind: logo`, 0 border, 12px radius |
| `src/components/experience/experience-rail.tsx` | static rail, seven dots + labels + chips, `aria-hidden` | ✓ VERIFIED | 7 dots, 7 chips, 7 labels, root `aria-hidden="true"` |
| `src/components/experience/experience-list.tsx` | the `<ol>` reading path | ✓ VERIFIED | 7 `<li>`, one item template, same two date helpers as the card |
| `src/globals.css` | the mode-scoped pinned/list rules + mark branches | ✓ VERIFIED | `[data-experience-pinned]{display:none}` at rest; pinned override `display:block`; list slot clipped, never `display:none` |
| `src/components/sections/experience.tsx` | heading, span, counter, one order source | ✓ VERIFIED | `flattenExperienceRoles` called once and feeds cards + rail + list; mounted from `src/app/[locale]/page.tsx` |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `experience.tsx` (page) | `Experience` section | import + `<Experience experiences={experiences} />` | ✓ WIRED | section 5 of 7 |
| `sections/experience.tsx` | stage / rail / list / cards | props of one `ExperienceStage` | ✓ WIRED | one flatten call feeds all three |
| stage | `ScrollTrigger` | one `gsap.timeline({ scrollTrigger: … })` | ✓ WIRED | runtime: track moves, page keeps 8 live triggers total (not owned by the stage) |
| stage | CSS mode attribute | `root.setAttribute(data-experience-mode, 'pinned')` | ✓ WIRED | runtime `mode: "pinned"`, pinned layer `display: block`, travel property `2099.52px` |
| rail labels | Phase 1 date helper | `formatRolePeriod(entry.role, locale)` | ✓ WIRED | en and pt-BR both derive; no typed month/year in any component |
| handoff row 5 | `HANDOFF_SHELL_IDS.experiencia` | `start: 'bottom bottom'` | ✓ WIRED | handoff start `6994.125` > travel end `6794` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| card time line | `role.startDate` / `endDate` | `getResume()` → `flattenExperienceRoles` → `dates.ts` | yes — seven distinct real periods, en/pt-BR | ✓ FLOWING |
| card mark | `company.companyLogoUrl` | payload → `next/image` | yes — six distinct `/logos/*.jpg`, all decode (`naturalWidth 100`) | ✓ FLOWING |
| rail labels | `formatRolePeriod(role, locale)` | same array | yes | ✓ FLOWING |
| counter | `tl.progress()` | the timeline's own playhead | yes — `01 / 07` at start, `07 / 07` at end | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| canonical chain | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` | `GATE_EXIT=0`, `✓ all 36 probes passed` | ✓ PASS |
| budget unmoved | probe line | `total 61378 ceiling 61440 headroom 62 (own files 8)` | ✓ PASS |
| plugin set | probe line | `plugins ["ScrollTrigger","SplitText"] sites 1` | ✓ PASS |
| track pins + translates | `next start` + Playwright, 1440×900 | `mode: pinned`, pinned `display: block`, wrapper `2099.52px`, track `0 → −2188.22 → −2916 → 0` | ✓ PASS |
| stage un-sticks after travel | same | stage top `0` through travel, `−0.875` at `end+1`, `−199.875` at `end+200` | ✓ PASS |
| fallback | `reducedMotion: 'reduce'` and `390×844` | list 7 items, pinned `none`, `mode` null, no page errors | ✓ PASS |

**On the new probe's non-vacuity.** Plan 03-04 added *clauses*, not an entry: the suite stayed at 36.
Clause 3 parses the provider's single `gsap.registerPlugin(...)` argument list, compares it by set
equality to `['ScrollTrigger','SplitText']`, and scans every other `src/` file for a second
registration site. Clause 4 compares the computed byte total to `PINNED_TOTAL_BYTES = 61378` — an
equality, not a `<= ceiling` — so a charged path that grows by one byte fails. Both are fail-closed
and both print in the record.

**What the probe does *not* prove, stated plainly.** `phase-03-experience.ts`'s `triggers 1` is a
**source count** (`count(source, 'scrollTrigger:')`), not a runtime observation. The probe would pass
on a stage that never pinned. That is exactly why this verification re-took the reads rather than
citing the probe: the pinning and the translate are proven by the browser samples above, not by the
suite.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| V2-EXP-01 | 03-01, 03-03 | Pinned horizontal track driven by vertical scroll, bidirectional | ✓ SATISFIED | criterion 1 — moves and returns, heading fixed |
| V2-EXP-02 | 03-01, 03-02 | Seven cards, two fully visible, chronological, no chrome | ✓ SATISFIED | criteria 2 and 5 |
| V2-EXP-03 | 03-01, 03-02 | Seven rail dates in one grammar, derived duration per card | ✓ SATISFIED | criteria 3 and 4 |
| V2-EXP-04 | 03-02 | Borderless official logos on cards and rail; ABDOU adjacent with the same mark | ✓ SATISFIED | `border-width: 0px`, six files, `abdou.jpg` twice |
| V2-EXP-05 | 03-03 | Real vertical list under reduced motion and below `md`; `<ol>` accessible; no horizontal page scroll | ✓ SATISFIED | criterion 6 and 7, at 1440-reduce and 390 |

No orphaned requirements: `REQUIREMENTS.md` maps exactly V2-EXP-01…05 to Phase 3 and every plan's
frontmatter claimed its share.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` across `src/components/experience/`, `src/lib/experience/`, `src/components/sections/experience.tsx` | none | zero matches (grep exit 1) |
| — | — | empty implementations / hardcoded-empty data in the card, rail, list | none | none — every rendered value traces to the payload |

`src/lib/motion/tokens.ts` appears in **none** of the phase's commits — D-12's "gains nothing" holds,
which is also what the unmoved 61378-byte total independently confirms.

### Human Verification Required

None. All eight criteria were measured behaviourally against the production build rather than inferred
from source presence, including the runtime state transitions (pin → travel → un-stick → handoff) that
a probe could not see.

## Gaps

None.

## Deferred

The executor's five falsified expectations, re-measured and adjudicated. All five are *planning
artifacts being wrong*, not the page being wrong; none blocks a success criterion.

| # | Falsified expectation | Measured here | Adjudication |
|---|-----------------------|---------------|--------------|
| 1 | Card is `540px`, not the `612px` plan 01-01's arithmetic printed | `540 × 7` card, track `4212`, overflow `2916` | **Accept — 540 is the correct value.** The formula divides `100cqw`, the padded container (`1296`), so `(1296 − 3×72)/2 = 540`. A `612` card is the value that *breaks* D-02: `2×612 + 3×72 = 1440` exactly, so the third card would start flush at the viewport edge with **no** peek. 540 is the only width that satisfies both halves of D-02 ("two fully visible **and the third peeks**"). Two cards per viewport holds. |
| 2 | Travel is `2.33` viewport heights (`2099.52`), below the proposal's `2.4–2.8` band | `2099.52 / 900 = 2.3328` | **Accept — the roadmap names no number.** Criterion 1 asks only that vertical scroll translates the track bidirectionally; that holds over the whole `1199px` of scroll. The `2.4–2.8` band in `03-CONTEXT.md` §Specifics was an estimate *predicated on the 612px card*, which expectation 1 shows was itself wrong; recomputing it against the real card gives 2.33 by the same `max(2 × 900, 0.72 × 2916)` rule. Recorded so a future reader does not mistake 2.33 for a regression. |
| 3 | The first build's stage never entered pinned mode (`clientWidth 0`, `x 0` at every scroll) | **Re-measured: pinned and travelling.** `mode: pinned`, pinned layer `display: block`, viewport `1296×354`, track `4212`, `x 0 → −2188.22 → −2916 → 0` | **Fix is real, not probe-shaped.** The staging defect (attribute written after the zero-width measurement) is gone: the attribute is now written *before* the first `offsetWidth` read and removed again only if the measurement finds nothing. This is the claim the executor most needed checked, and it holds under an independent server, an independent script, and a fresh build. |
| 4 | The track reached full travel at the halfway scroll (`−2916` by `6195`) | Midpoint now `−2188.22` = `0.750` of `−2916`; the `1199px` scroll range maps linearly | **Fixed.** `trackTo` now states `duration: 1`, matching the fill's declared `1`, so the two tweens share the timeline's whole span instead of the track taking GSAP's `0.5` default. The midpoint fraction (`0.75`) is what a linear `0.5` scrub position between `0` and `−2916` must produce; the old value saturated. |
| 5 | Heading moved `0.87px` at the rounded end scroll | `headingTop` `200.72` at floor (`6794`); stage top `−0.875` at `6795` | **Not a defect.** The wrapper's true height is `2099.52`, so the exact un-stick boundary is `6794.13`; sampling `6795` moves the sticky stage by the difference. The heading's rect is identical at every unrounded sample. |

One further observation, not a criterion: the felt quality of the scrub (whether 2.33 viewports of
travel reads as too brisk at 1440) is a design judgement this verification cannot make. The geometry
is right; the taste is the owner's.

## Evidence

- **Chain**: `GATE_EXIT=0` on a removed `.next`; `✔ No ESLint warnings or errors`, `✓ Compiled
  successfully`, `✓ Generating static pages (8/8)`, `✓ all 36 probes passed`.
- **Pinned lines**: `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)`;
  `phase-03-budget plugins ["ScrollTrigger","SplitText"] sites 1`;
  `phase-03-experience roles 7 first 1 last 7 triggers 1`.
- **Server**: `npx next start -p 4123` on the build that chain produced; killed by PID after the reads.
  `0` page errors across all three contexts.
- **Geometry re-measured**: wrapper top `5594.61`, height `2099.52`, viewport `1296×354`, track
  `4212`, card `540`, start/mid/end scroll `5595 / 6195 / 6794`.
- **Reads written to** `%TEMP%/opencode/verify-03-reads.json` (this verifier's own file, not the
  phase's `03-RENDERED-READS.json`), plus a second pass for the travel end and the `en` locale.
- **Files inspected**: the four plans and summaries, `03-GATE-EVIDENCE.md`, `03-RENDERED-EVIDENCE.md`,
  `03-RENDERED-READS.json`, `03-CONTEXT.md`, the six files under `src/components/experience/`,
  `src/components/sections/experience.tsx`, `src/lib/experience/dates.ts`,
  `src/components/sections/handoff-constants.ts`, `src/globals.css` (the phase's blocks),
  `scripts/probe/phase-03-experience.ts`, `scripts/probe/phase-03-budget.ts`, `scripts/probe/run.cjs`.
- **Git**: the phase's commits are `ec49150 … ad45aef`; `src/lib/motion/tokens.ts` is untouched.

## VERIFICATION COMPLETE
