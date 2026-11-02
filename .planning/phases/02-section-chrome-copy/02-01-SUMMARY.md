---
phase: 02-section-chrome-copy
plan: "01"
subsystem: ui
tags: [copy, i18n, next-intl, probes, spec-drift]

# Dependency graph
requires:
  - phase: 01-boot-on-every-visit
    provides: the green 38-probe suite and the byte baseline 61378 / 62 this phase had to leave unmoved
provides:
  - the eyebrow line removed from all five sections, with its per-file separator constant and its section index
  - five retired `*.eyebrow` message keys per locale, asserted absent by COVER → EXCLUDED
  - the pt-BR Projects heading reading Projetos then selecionados
  - a 39th probe (`phase-02-chrome`) pinning the whole-tree absence, the six headings, the surviving spec indices and the heading order
  - the two locales' served documents read and recorded in `02-RENDERED-EVIDENCE.md`
affects: [03-nav-collapse, 04-pointer-light, 05-folder-cards]

actuals:
  tokens: 15400
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Retiring copy: delete the key from both trees and move it from phase-07-i18n's COVER to EXCLUDED — absence becomes an assertion instead of a silent green"
    - "Retiring a per-file constant: re-express its clause at zero in the same commit, and add one whole-tree probe for the facts no single section owns"

key-files:
  created:
    - scripts/probe/phase-02-chrome.ts
    - scripts/probe/read-chrome.cjs
    - .planning/phases/02-section-chrome-copy/02-RENDERED-EVIDENCE.md
  modified:
    - src/components/sections/about.tsx
    - src/components/sections/skills.tsx
    - src/components/sections/projects.tsx
    - src/components/sections/experience.tsx
    - src/components/sections/contact.tsx
    - src/components/sections/footer.tsx
    - messages/en.json
    - messages/pt-BR.json
    - docs/mockup-spec.json
    - scripts/probe/phase-04-about.ts
    - scripts/probe/phase-05-a11y.ts
    - scripts/probe/phase-06-a11y.ts
    - scripts/probe/phase-07-i18n.ts
    - scripts/probe/run.cjs

key-decisions:
  - "D-01: all five sections lose the eyebrow, Sobre included — ROADMAP's 'Sobre carries none' is a mis-statement of the shipped tree, and success criterion 1 governs"
  - "D-02: each removal takes its own EYEBROW_SEPARATOR and experience.tsx's SECTION_INDEX with it; the index survives as data in the spec and in DOCK_SECTIONS"
  - "D-03: the text-eyebrow type role survives with its eleven card/pill/nav/tile consumers"
  - "D-10 (amended): the spec's eyebrow rows go, except interactionArchitecture.textSystem.primitives[eyebrow.reveal], which is a SplitReveal variant mirror over charged files"
  - "D-12: the rendered read is the two prerendered documents, because the eyebrow had no client renderer"

patterns-established:
  - "A whole-tree probe for facts that cross files: `phase-02-chrome` walks `src/`, both message trees and the spec"
  - "Absence assertions read comment-stripped source, so prose naming a retired constant does not red the suite and code that declares it does"

requirements-completed: [V12-COPY-01, V12-COPY-02, V12-COPY-03]

coverage:
  - id: D1
    description: "No section renders the NN — name eyebrow line in either locale, and no EYEBROW_SEPARATOR or t('eyebrow') survives under src/"
    requirement: V12-COPY-01
    verification:
      - kind: other
        ref: "npm run probe — phase-02-chrome (separatorSites 0, copySites 0, messageKeys 0) + phase-04-about + phase-05-a11y + phase-06-a11y + phase-07-i18n (excluded 14)"
        status: pass
      - kind: manual_procedural
        ref: "node scripts/probe/read-chrome.cjs — nn-dash-name-matches 0 in both documents"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every section keeps exactly one <h2> and its shipped id, so the nav's anchor focus still lands"
    requirement: V12-COPY-02
    verification:
      - kind: other
        ref: "npm run probe — phase-02-chrome headings {sobre,skills,projetos,experiencia,contato} + five mounts in page.tsx; phase-06-a11y headings 1/1/1/0"
        status: pass
      - kind: manual_procedural
        ref: "read-chrome.cjs — section-heading-ids 5/5 in both documents"
        status: pass
    human_judgment: false
  - id: D3
    description: "The pt-BR Projects heading renders Projetos before selecionados; English keeps Selected + Projects"
    requirement: V12-COPY-03
    verification:
      - kind: other
        ref: "npm run probe — phase-02-chrome projects {en: Selected/Projects, pt-BR: Projetos/selecionados} + the render order inside projetos-heading"
        status: pass
      - kind: manual_procedural
        ref: "read-chrome.cjs — pt-BR 'Projetos selecionados', en 'Selected Projects'"
        status: pass
    human_judgment: false
  - id: D4
    description: "docs/mockup-spec.json matches the shipped rows, with sections[].index and the type role kept"
    requirement: V12-COPY-02
    verification:
      - kind: other
        ref: "npm run probe — phase-02-chrome indices {sobre:01 … contato:05}, no sections[].eyebrow; phase-05-a11y/phase-07-dock/phase-07-glass still read the column"
        status: pass
    human_judgment: false
  - id: D5
    description: "The canonical gate is green with the byte line unmoved"
    verification:
      - kind: integration
        ref: "rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe — exit 0, ✓ all 39 probes passed, 61378 / 61440 / 62"
        status: pass
    human_judgment: false

duration: 2h 10min
completed: 2026-11-02
status: complete
---

# Phase 2: Section Chrome & Copy Summary

**The `NN — name` eyebrow is gone from all five sections with its constants, keys and spec rows, and
pt-BR now reads "Projetos selecionados" while English keeps "Selected Projects" — green at 39 probes
with the byte line unmoved.**

## Performance

- **Duration:** ~2h 10m (including the plan, the four probe re-expressions and two gate runs)
- **Started:** 2026-11-02T16:10Z
- **Completed:** 2026-11-02T18:20Z
- **Tasks:** 3
- **Files modified:** 18 (14 tracked edits, 3 created)

## Accomplishments

- **The eyebrow left every section, not four of five.** `about.tsx` still rendered `01 — sobre`, so
  ROADMAP's "(Sobre carries none)" was false; criterion 1 and `V12-COPY-01`'s observable both say "no
  section", so all five nodes went together with their `EYEBROW_SEPARATOR` constants and
  `experience.tsx`'s `SECTION_INDEX`.
- **Nothing was left without a consumer.** The five separators, `SECTION_INDEX`, ten message keys and
  eight spec rows left in the same change; the `text-eyebrow` type role stayed because eleven
  card/pill/nav/tile consumers still read it, and the spec's `sections[].index` column stayed because
  three probes read it as data.
- **Two retired-copy surfaces became assertions.** `phase-07-i18n` moved the five `*.eyebrow` paths
  from `COVER` to `EXCLUDED`, so the exhaustive walk now fails the moment one returns, and every
  clause that pinned the eyebrow line was re-expressed at zero with a comment naming what replaced it.
- **The heading inversion was only in the messages.** `projects.tsx` already rendered the display half
  before the serif accent; the two pt-BR values were swapped. The probe pins both halves of both
  locales *and* the JSX order, so a future reorder fails even with the copy right.

## Task Commits

1. **Task 1: Remove the eyebrow from all five sections, with its keys, constants and spec rows** —
   `6cf1df9` (feat)
2. **Task 2: Swap the pt-BR Projects heading pair and pin its order** — `bf1f920` (feat)
3. **Task 3: Read the served documents in both locales and record the evidence** — `9ea2c34` (test)

**Plan metadata:** the plan is `5751463`, the context `59e10d1`, the state record `fb655ea`.

## Files Created/Modified

- `scripts/probe/phase-02-chrome.ts` — the 39th probe: whole-tree absence, the six headings with
  their ids, the surviving spec indices and the heading pair with its render order.
- `scripts/probe/read-chrome.cjs` — the one-pass reader over both prerendered documents.
- `.planning/phases/02-section-chrome-copy/02-RENDERED-EVIDENCE.md` — 19 numbered facts from the
  served text of both locales, with the commands and the limits of the read.
- The five section files — eyebrow node, separator constant and (in `experience.tsx`) `SECTION_INDEX`
  deleted; every `<h2>` and its `id` byte-identical.
- `src/components/sections/footer.tsx` — the comment that named the retired constant now describes the
  footer itself, so no `src/` file names a constant that no longer exists.
- `messages/en.json`, `messages/pt-BR.json` — ten keys deleted; `projects.heading` /
  `headingAccent` inverted in pt-BR only.
- `docs/mockup-spec.json` — 3 insertions, 29 deletions across eight eyebrow rows.
- `scripts/probe/phase-04-about.ts`, `phase-05-a11y.ts`, `phase-06-a11y.ts`, `phase-07-i18n.ts`,
  `run.cjs` — the four re-expressed clauses, the COVER → EXCLUDED move and the new entry.

## Decisions Made

- **D-01 read the tree over the prose.** Five removals, not four.
- **D-02 kept the section number as data, not as code.** The spec's `sections[].index` and
  `DOCK_SECTIONS[].index` are the surviving readers.
- **D-03 kept the type role.** `text-eyebrow` is not the eyebrow line; it is the label role eleven
  components still use.
- **D-09 left the spec's Projetos heading row alone.** It matches the English document, which this
  phase does not change.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 — Blocking] The spec's `eyebrow.reveal` row could not leave**
- **Found during:** Task 1 (the spec edit), by `phase-03-primitives` going RED
- **Issue:** the plan had `interactionArchitecture.textSystem.primitives[eyebrow.reveal]` removed with
  the other eyebrow rows. That row is not the section line's row — it mirrors the `SplitReveal`
  `eyebrow` variant, and `phase-03-primitives.ts` compares the variant map's value set to the spec
  rows by **set equality**, so deleting it failed on correct code. Retiring the variant itself would
  edit `src/components/motion/split-reveal.tsx` and `src/lib/motion/tokens.ts` — charged paths — and
  move the pinned `61378` byte total, which the phase's hard constraint forbids.
- **Fix:** the row stays; D-10 in `02-CONTEXT.md` carries the correction and this SUMMARY records it.
  The three other "eyebrows" mentions (`codebaseMap` note, SplitText `for`, mono usage) still left,
  because they describe *uses* and the eyebrow line was the only one.
- **Verification:** `✓ all 39 probes passed`, `phase-03-budget total 61378 … headroom 62`.
- **Committed in:** `6cf1df9` (task 1), with the context amendment.

**2. [Rule 1 — Bug] A careless edit deleted `toProjectVariant` from `projects.tsx`**
- **Found during:** Task 1, immediately after the edit
- **Issue:** an `edit` that removed the separator constant swallowed the doc comment and body of the
  narrowing helper between it and `export function Projects`.
- **Fix:** the function and its comment were restored verbatim from the file's own earlier state
  before any verification ran.
- **Verification:** `npx tsc --noEmit` exit 0; the restored body is byte-equal to `bf1f920`'s.
- **Committed in:** `6cf1df9` (never committed broken).

**3. [Rule 3 — Blocking] The heading clause could not ship in task 1's commit**
- **Found during:** Task 1's first probe run
- **Issue:** the new probe's heading-order group fails while pt-BR still reads `Selecionados`, so
  task 1 could not close green with it in place.
- **Fix:** the group was written with task 2 (the commit that flips the value), and the task-1 probe
  carries groups 1-5 only. No clause was weakened — the group exists, and it fails on the inverted
  pair (observed: `CHROME-FAIL messages/pt-BR.json's projects.heading is "Selecionados", expected
  "Projetos"`).
- **Verification:** both commits green at 39 probes.
- **Committed in:** `bf1f920` (task 2).

---

**Total deviations:** 3 auto-fixed (1 blocking ×2, 1 bug)
**Impact on plan:** the spec's row count is eight rather than nine, the probe file landed across two
commits, and one careless edit was caught and repaired before it could reach a commit. No scope creep.

## Issues Encountered

- **`docs/mockup-spec.json` is CRLF and every other source file here is LF.** The first scripted spec
  edit matched `\n` and silently no-opped, then wrote an unparseable file; `git checkout` restored it
  and every later regex used `\r?\n`. The final diff is 3 / 29 with both line-ending counts preserved
  (3026 CR, 3026 LF) — worth knowing for any future scripted spec edit.
- **A `next start` server was listening on :3000 throughout.** `rm -rf .next` and the rebuild both
  completed without touching it; it was never stopped. It is now serving the phase's build.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- **Phase 3 (Nav Collapse & Expand) starts from a tree whose sections are four lines shorter.** The
  header pill measures its own geometry, so the eyebrow's removal changes no width, but the dock's
  `row.index` read and the capsule's section mapping still depend on the spec column this phase kept.
- **The `text-eyebrow` role is deliberately still in `src/globals.css`.** A future type-scale pass may
  retire it; this phase leaves it with eleven live consumers.
- **The residual spacing observation is recorded, not acted on.** Removing one line shortens each
  section's top matter; the padding tokens are shipped and probe-read, and the owner has not asked for
  a rhythm pass.

---
*Phase: 02-section-chrome-copy*
*Completed: 2026-11-02*
