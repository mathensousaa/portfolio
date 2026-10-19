---
phase: 04-hero-v2-sobre
plan: 07
subsystem: docs
tags:
  [
    gap-closure,
    g2,
    lenis-anchors,
    deferral-record,
    windows-ledger,
    rendered-evidence,
    decision-hygiene,
  ]

# Dependency graph
requires:
  - phase: 04-hero-v2-sobre
    plan: 04
    provides: the `Ver experiência` CTA (`about-cta.tsx`) reading `LENIS_ANCHOR_OFFSET` / `LENIS_ANCHOR_DURATION` with `preventDefault()` only in the engine branch
  - phase: 04-hero-v2-sobre
    plan: 05
    provides: `04-VERIFICATION.md`'s G2 finding, read N (the effective-offset-0 measurement) and read L (the native fallthrough), plus `04-RENDERED-EVIDENCE.md` M1–M9
  - phase: 04-hero-v2-sobre
    plan: 06
    provides: the G1 closure precedent — an additive evidence section beside the original, and a ledger entry reconciled across both representations
provides:
  - "`WINDOWS.md` entry 16 — the inert `−56px` `LENIS_ANCHOR_OFFSET` recorded as a deliberate Phase 7 (HEADER-04) deferral (`kind: deviation`, `status: open`), with the measurement (read N) and the in-phase citation named"
  - "`04-RENDERED-EVIDENCE.md`'s additive `## Deferred — the CTA's anchor offset (G2)` section, so criterion 8's evidence carries the inert offset instead of passing silently"
  - "the D-16 silence closed by a record rather than by a code change that would contradict locked D-02"
affects: [07-header-rework, gsd-verify-work-4]

# Actuals (#2632) — pairs with the plan's `estimate` (30000 tokens, confidence low).
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
# MEASURED over `git diff -U0 <ledger>..HEAD`: 7257 chars -> 1814 tokens, and 0 chars outside `.planning/`.
# The miss is large and in the same direction 04-05 and 04-06 recorded: this plan ships two planning
# documents and no source bytes, so its real cost was the canonical chain re-run, not shipped code.
actuals:
  tokens: 1814
  tasks: 2
  commits: 2
  plan_head_before: 61f263c457c2f8ca84ac1940e2f0890e331fda8c
  plan_head_after: 1a22d01aabb77b75e00aae5220ff022406f1ede0

tech-stack:
  added: []
  patterns:
    - "A measured divergence from an intended value is disposed of by recording it with its owner, not by reconciling it on a path the plan does not own — `kind: deviation` plus `status: open` plus a named owning phase is the shape"
    - "A deferral that must not be silent is recorded in three places that cite each other: the verifier's verdict (read, never rewritten), the cross-phase ledger, and the phase's own evidence file"
    - "An additive evidence section is inserted immediately before the file's closing `does not prove` section, so the record grows without renumbering or editing any existing read"

key-files:
  created: []
  modified:
    - .planning/WINDOWS.md
    - .planning/phases/04-hero-v2-sobre/04-RENDERED-EVIDENCE.md

key-decisions:
  - "G2 is recorded, not fixed. D-02 locks `LENIS_CONFIG` as the spec's `scrollEngine.config` verbatim; `tokens.ts:26-32` names Phase 7 (HEADER-04) as the owner of the `anchors: true` reconciliation; and `src/lib/motion/` is a charged path against 82 B of headroom. D-16's requirement was that Phase 4 must not *silently* pick the plain-anchor path — so the silence, not the behaviour, was the gap, and a ledger entry plus an evidence section closes it."
  - "The ledger entry is `kind: deviation` with `status: open`, in the same class as entries 2, 3, 4 and 15: nothing is fixed here and nothing is waived, because Phase 7 has real work to do."
  - "The entry is written into both representations by hand and the frontmatter counts are reconciled (`open_count` 4 → 5, `total_count` 15 → 16) because `gsd-tools` is absent in this environment; an escape-aware consistency check then proves the table, the JSON block and the frontmatter agree."
  - "`04-VERIFICATION.md` is not edited. It is the verifier's point-in-time verdict, and the repo's gap-closure precedent (`02-07-PLAN.md`) reads it but never rewrites it; its criterion-8 row already cites the inert token, so the chain reads: verdict → ledger entry 16 → the evidence section."
  - "Task 2's second automated clause is vacuous as written and is recorded rather than worked around: its regex is unscoped, so it matched the pre-existing `WINDOWS.md entry 14` citation in M1-re-take and reported 14. The clause exits 0 as the plan requires, so no code was changed to satisfy it; the intent was verified separately with a section-scoped form."

patterns-established:
  - "When a plan's own automated clause is green for the wrong reason, record the clause defect and verify the intent with a corrected, section-scoped form — never change correct code, and never edit the plan's record to make a clause look right"
  - "A ledger entry and its in-phase citation are cross-checked by id in both directions, so the evidence and the ledger cannot disagree about which entry records the deferral"

requirements-completed: [ABOUT-04]

coverage:
  - id: D1
    description: "`WINDOWS.md` carries a new `open` entry (id 16, `kind: deviation`) recording the inert `−56px` `LENIS_ANCHOR_OFFSET`, naming Phase 7 (HEADER-04) as the owner per `tokens.ts:26-32` and read N as the measurement; the table, the JSON block and the frontmatter counts agree; `src/lib/motion/tokens.ts` is byte-untouched"
    requirement: ABOUT-04
    verification:
      - kind: unit
        ref: "node -e '…JSON mirror parse, entry 16…' → `entry16 open, owner named` (exit 0)"
        status: pass
      - kind: unit
        ref: "`git status --porcelain -- src/lib/motion/tokens.ts | wc -l` → `0`"
        status: pass
      - kind: unit
        ref: "escape-aware consistency check → `table rows 16 | json entries 16`, frontmatter `open/waived/fixed/total 5 1 10 16`, json and table counts identical, every row 10 columns, row 14's escaped pipe intact, `problems 0`"
        status: pass
    human_judgment: false
  - id: D2
    description: "`04-RENDERED-EVIDENCE.md` gains an additive `## Deferred — the CTA's anchor offset (G2)` section citing the effective offset 0, read N, Phase 7 (HEADER-04) and `WINDOWS.md` entry 16, with M1–M9, the `does not prove` section and the per-read verdict table untouched, and `04-VERIFICATION.md` unmodified"
    requirement: ABOUT-04
    verification:
      - kind: unit
        ref: "node -e '…Deferred section regex…' → `Deferred section cites the deferral, its owner and read N` (exit 0)"
        status: pass
      - kind: unit
        ref: "corrected, section-scoped clause → `Deferred section cites ledger entry 16 (open, src/lib/motion/tokens.ts)` (exit 0); shown RED when the citation is stripped in memory"
        status: pass
      - kind: unit
        ref: "`grep -c '^## M[1-9] —'` → `9`; `grep -c 'hash: \"#experiencia\"' 04-VERIFICATION.md` → `1`; `git diff --numstat` → `37 0` (37 insertions, 0 deletions)"
        status: pass
      - kind: unit
        ref: "`rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` → every stage exit 0, `✓ all 17 probes passed`, budget `total 61358 ceiling 61440 headroom 82`"
        status: pass
    human_judgment: false

# Metrics
duration: 4min
completed: 2026-10-17
status: complete
---

# Phase 4 Plan 07: G2 — the inert anchor offset recorded as a Phase 7 deferral Summary

**The `Ver experiência` CTA's `−56px` anchor offset is inert at runtime, and that is now legible rather than silent — recorded as `WINDOWS.md` entry 16 with Phase 7 (HEADER-04) named as the owner, and cited by an additive `Deferred` section in the phase's own rendered evidence, with no source file touched.**

## Performance

- **Duration:** ~4 min
- **Started:** 2026-10-17T21:38:19Z
- **Completed:** 2026-10-17T21:42:12Z
- **Tasks:** 2 / 2
- **Files modified:** 2 (0 created, 2 modified)
- **Commits:** 2 (measured — `git rev-list --count 61f263c..HEAD`)

## Accomplishments

- **The deferral is recorded, not hidden.** `WINDOWS.md` gains entry 16 — `kind: deviation`, `status: open`, `file: src/lib/motion/tokens.ts` — stating that the CTA's `LENIS_ANCHOR_OFFSET` (`−56`) never reaches the scroll because `LENIS_CONFIG.anchors: true` (`tokens.ts:21`) installs Lenis's own document-level anchor interception at offset 0 whose handler runs after React's, and that `lenis.mjs:752-787` adds the offset to a target built from `rect.top + animatedScroll - scrollMargin - scrollPadding` (no `scroll-margin`/`scroll-padding` exists in the tree), so only offset 0 yields the measured landing. The measurement is `04-VERIFICATION.md` **read N** (`scrollY 3393` = the section's own `offsetTop`, rect top `0`, `hash: ""`); criterion 8 itself still holds (read N's smooth convergence plus read L's native fallthrough under reduced motion); the owner is **Phase 7 (HEADER-04)** per `tokens.ts:26-32`.
- **Both ledger representations and the frontmatter agree.** The markdown table row and the JSON mirror were written by hand (no `gsd-tools` on `PATH`), and an escape-aware check confirms `table rows 16 | json entries 16`, frontmatter `open/waived/fixed/total = 5/1/10/16`, identical status counts across both representations, every row at 10 columns, and row 14's escaped `PT-BR\|EN` pipe intact.
- **The phase's own evidence carries it.** `04-RENDERED-EVIDENCE.md` gains `## Deferred — the CTA's anchor offset (G2)` immediately before `## What this file does not prove`, stating the inert token, the effective offset 0, read N, criterion 8's continued hold, the Phase 7 (HEADER-04) ownership and the `WINDOWS.md` entry 16 id — so the chain reads: verdict criterion-8 row + read N → ledger entry 16 → the evidence section.
- **Nothing in `src/` moved, and the budget byte-line proves it.** `src/lib/motion/tokens.ts`, `LENIS_CONFIG.anchors`, `about-cta.tsx`, every probe file and `04-VERIFICATION.md` are byte-untouched; the canonical chain re-measured `total 61358 / ceiling 61440 / headroom 82` — identical to the pre-plan figure — with `✓ all 17 probes passed`.

## Task Commits

Each task was committed atomically:

1. **Task 1: Record the G2 deferral as a new ledger entry** — `534c5d3` (docs)
2. **Task 2: Record the deferral in the phase's evidence file so criterion 8's evidence carries it** — `1a22d01` (docs)

**Plan metadata:** this summary's own docs commit (`docs(04-07): complete …`)

## Files Created/Modified

- `.planning/WINDOWS.md` — **modified**: entry 16 added to both the markdown table and the JSON mirror; frontmatter `open_count` 4 → 5, `total_count` 15 → 16, `last_updated` set to the run's timestamp.
- `.planning/phases/04-hero-v2-sobre/04-RENDERED-EVIDENCE.md` — **modified**: the additive `## Deferred — the CTA's anchor offset (G2)` section (37 insertions, 0 deletions). M1–M9, `## What this file does not prove` and the per-read verdict table are untouched, and the file's frontmatter is unchanged.

## Decisions Made

- **Record, don't reconcile.** D-02 locks `LENIS_CONFIG` as the spec's `scrollEngine.config` verbatim; `tokens.ts:26-32` says the reconciliation is Phase 7's and adds "do not silently pick one here"; `src/lib/motion/` is charged against 82 B of headroom. D-16's actual requirement was that Phase 4 must not *silently* pick the plain-anchor path, so the gap was the silence — and a ledger entry plus an evidence section closes it without contradicting a locked decision.
- **`status: open`, `kind: deviation`.** Not `waived` (Phase 7 has real work to do) and not `fixed` (nothing was fixed). This puts entry 16 in the same class as entries 2, 3, 4 and 15.
- **`reason` stays empty.** The ledger's own convention is that an `open` entry carries an empty `reason` (the waiver/resolution note column). Putting text there in the JSON but not the table would have made the two representations disagree — the thing the task's own verification forbids — so the whole statement lives in `description`.
- **`total_count` had to move too.** The plan named only `open_count` (4 → 5) and `last_updated`, but the ledger's invariant is that the three status counts sum to `total_count`; leaving `total_count: 15` would have left the frontmatter internally inconsistent with its own 16 rows.
- **`04-VERIFICATION.md` untouched.** The verifier's verdict is a point-in-time record; the repo's gap-closure precedent (`02-07-PLAN.md`) reads it but never rewrites it, and its criterion-8 row already cites the inert token.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Task 2's second `<automated>` clause is vacuous as written (green for the wrong reason)**

- **Found during:** Task 2 verification
- **Issue:** the clause reads `ev.match(/WINDOWS\.md`? entry (\d+)/)` over the **whole** evidence file. The file already contains "`WINDOWS.md` entry 14" in the pre-existing M1-re-take section, which appears before the new `Deferred` section, so the regex matched **entry 14** and printed `evidence cites ledger entry 14`. The clause therefore exits 0 even if the `Deferred` section cites no id at all — its own `<fails_when>` ("the Deferred section cites no entry id, or cites an id the ledger does not carry") is not actually enforced.
- **Fix:** the clause exits 0 as the plan's `critical_notes` 6 requires, so **no code and no plan text was changed to satisfy it** — the implementation is correct. The clause's intent was verified separately with a section-scoped form (`sec.match(/WINDOWS\.md`? entry (\d+)/)` over the extracted `## Deferred — the CTA…` block, plus an `open` status and `tokens.ts` file assertion): green, reporting `entry 16 (open, src/lib/motion/tokens.ts)`. Non-vacuity was shown by stripping the citation in memory, which turns the corrected form RED as intended.
- **Files modified:** none (verification instrument only)
- **Verification:** corrected clause exit 0; in-memory mutant exit 1 (`RED as intended`)
- **Committed in:** n/a

**2. [Rule 3 - Blocking] My own first consistency check produced a false positive on row 14's escaped pipe**

- **Found during:** Task 1 verification
- **Issue:** a naive `line.split('|')` column count reported `column count 13 in row | 14 |` and a spurious `fixed` count of 9, because row 14's description legitimately contains an escaped `PT-BR\|EN` pipe. The ledger is correct; the instrument was not.
- **Fix:** re-ran with an escape-aware cell splitter (split on `|` not preceded by `\`), which reports `problems 0` and confirms row 14's escaped pipe is intact — the same property 04-06's own check asserted.
- **Files modified:** none (verification instrument only)
- **Verification:** `table rows 16 | json entries 16`, counts agree, `problems 0`
- **Committed in:** n/a

### Environment notes (not deviations from the plan's intent)

- **`gsd-tools` is absent** (`command -v gsd-tools` → empty), which the plan anticipates: the hand edit is the expected path, and the two representations were reconciled and cross-checked manually.
- **Commits land on `main`.** This is a sequential executor on the main working tree (`workflow.use_worktrees: false`), as the orchestrator directed, and matches 04-01…04-06's history. Hooks ran normally; no `--no-verify` was used.
- **Two working-tree modifications predate this plan** and were deliberately left uncommitted, as 04-04, 04-05 and 04-06 all recorded: `.planning/phases/03-motion-scaffold-reveal-primitives/03-VERIFICATION.md` and `.planning/phases/04-hero-v2-sobre/04-VERIFICATION.md` (each carries only a `covered_digest` line changed by the verifier's own re-runs). `git add` was scoped to the two plan files by name.

**Total deviations:** 2 auto-fixed (2 blocking, both verification-instrument defects on correct code, neither touching a shipped artifact).
**Impact on plan:** No scope creep. The plan's own `<verification>` section says no build is required (this plan changes no code); the canonical chain was re-run anyway per the orchestrator's budget instruction, and it confirms the byte line is unchanged.

## Issues Encountered

- **The clause family keeps recurring.** 04-03 hit a count clause that counted literals rather than the event name, 04-04 hit a phantom animated property in `phase-03-props.ts`, 04-06 hit an allowlist that omitted `clearProps`, and 04-07 hits an unscoped regex. The common shape: a plan's `<automated>` clause can be **green for the wrong reason**. The established discipline is to keep the mandated exit-0 result, verify the intent with a corrected instrument, and record the clause defect — never to change correct code, and never to loosen a probe.
- **The `reason` column's convention is a real constraint.** Because the table row and the JSON mirror must agree, a long `reason` on an `open` entry would have had to be duplicated into the table's `reason` cell. Keeping it empty and putting the full statement in `description` is the only shape that satisfies both the ledger's convention and the task's two-representation agreement requirement.

## Known Stubs

None introduced. No stub, skipped test or unrun verify was created by this plan. `WINDOWS.md` entry 16 is a **new open defect entry**, deliberately recorded rather than fixed — it is a tracked deferral with a named owner, not a stub introduced silently.

## Verification Evidence

**Task 1 — entry 16 and the two representations:**

```console
$ node -e '…JSON mirror parse, entry 16…'
entry16 open, owner named                                  # exit 0

$ git status --porcelain -- src/lib/motion/tokens.ts | wc -l
0

$ node -e '…escape-aware consistency check…'
table rows 16 | json entries 16
frontmatter open/waived/fixed/total 5 1 10 16
json {"open":5,"waived":1,"fixed":10} | table {"open":5,"waived":1,"fixed":10}
row16 kind deviation | file src/lib/motion/tokens.ts | status open | recorded_at 2026-10-17T21:38:19.000Z | resolved_at ""
row14 escaped pipe intact: true
problems 0 []
```

**Task 2 — the additive section and its citations:**

```console
$ node -e '…Deferred section regex…'
Deferred section cites the deferral, its owner and read N    # exit 0

$ node -e '…CORRECTED, section-scoped clause…'
Deferred section cites ledger entry 16 (open, src/lib/motion/tokens.ts)   # exit 0

$ node -e '…in-memory mutant: strip the citation…'
RED as intended: the corrected clause fails when the section cites no entry id   # exit 1

$ grep -c '^## M[1-9] —' .planning/phases/04-hero-v2-sobre/04-RENDERED-EVIDENCE.md
9
$ grep -c 'hash: "#experiencia"' .planning/phases/04-hero-v2-sobre/04-VERIFICATION.md
1

$ git diff --numstat -- .planning/phases/04-hero-v2-sobre/04-RENDERED-EVIDENCE.md
37      0       .planning/phases/04-hero-v2-sobre/04-RENDERED-EVIDENCE.md   # additive only
```

**The canonical clean-build chain** (re-run per the orchestrator's budget instruction; the plan's own `<verification>` says no build is required because no code changes):

```console
$ rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
===TSC OK===
✔ No ESLint warnings or errors
===BUILD OK===
===PROBETSC OK===
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 5360 (raw 14837)
phase-03-budget total 61358 ceiling 61440 headroom 82 (own files 8)
budget-ok
phase-03-props tree-wide violating files [{"file":"src/components/ui/number-ticker.tsx","keys":["val"]},{"file":"src/components/ui/text-fill.tsx","keys":["height","height"]}]
props-ok
phase-04-entrance positions [0,0.5,0.7,1.1,1.3,1.6] carriers 6 layer z-85 built-css 2 file(s) carry the gate
entrance-ok
phase-04-about about {h2:1,reveals:4} portrait {image:1,placeholder:3} cta {href:#experiencia}
phase-04-about seam {triggers:1,scrub:"SEAM.scrubS",refresh:0,pin:0} carriers 4 blurCap true darken 0.35 pageSurface 5/4/1/0
about-ok
✓ all 17 probes passed
```

**Final `phase-03-budget` line (unchanged from the pre-plan measurement, as required):**

```console
phase-03-budget total 61358 ceiling 61440 headroom 82 (own files 8)
```

**Ledger row count before / after:** 15 rows → **16 rows** (JSON entries likewise 15 → 16); frontmatter `open_count` 4 → 5, `total_count` 15 → 16.

**Held-untouched check:** `git diff --name-only` lists exactly `.planning/WINDOWS.md` and `.planning/phases/04-hero-v2-sobre/04-RENDERED-EVIDENCE.md` — no source file, no probe, and in particular not `src/lib/motion/tokens.ts` and not `04-VERIFICATION.md`.

## The criterion this concerns

| # | Criterion | Carrier | Verdict |
|---|---|---|---|
| 8 | Sobre's paragraphs and photo reveal on scroll, and the `Ver experiência` CTA jumps to `#experiencia` | read N + read L + `phase-04-about` | **Status unchanged — still VERIFIED (WARNING).** The CTA jumps to `#experiencia`, smoothly, and falls through to the native anchor under reduced motion. The `−56px` offset is inert at runtime (effective offset 0) and is now recorded as `WINDOWS.md` entry 16 with Phase 7 (HEADER-04) as the owner, cited by the additive `Deferred` section in `04-RENDERED-EVIDENCE.md`. The deferral concerns the offset only, not the jump. |

`WINDOWS.md` entry 15 (the counter's `letter-spacing`) remains open and is untouched by this plan. Entry 16 is the fifth open entry.

## Next Phase Readiness

- **`/gsd-verify-work 4` can re-run with both gaps disposed of.** G1 is closed by 04-06 with a mechanism shown RED against two mutants and a re-taken production read; G2 is disposed of by 04-07 as an explicit, owned deferral rather than a silent one. Criterion 8's status is unchanged and its evidence now carries the offset warning.
- **Phase 7 (HEADER-04) inherits one named obligation:** reconcile `LENIS_CONFIG.anchors: true` with `LENIS_ANCHOR_OFFSET` (switch the constant to the object form, or own the interception) so the `−56px` token becomes effective — or record why it should not. `tokens.ts:26-32` and `WINDOWS.md` entry 16 both point there.
- **The budget is still the tightest it has been: 82 B.** This plan spent none of it (no charged path was touched), but Phases 5-8 remain constrained.
- **Open ledger entries: 2, 3, 4 (phase 2), 15 and 16 (phase 4).** Entries 14 and 12/13 are fixed.

---

*Phase: 04-hero-v2-sobre*
*Completed: 2026-10-17*

## Self-Check: PASSED

- FOUND: `.planning/WINDOWS.md` (entry 16, `open`, `deviation`, Phase 7 / HEADER-04 named)
- FOUND: `.planning/phases/04-hero-v2-sobre/04-RENDERED-EVIDENCE.md` (the additive `Deferred — the CTA's anchor offset (G2)` section)
- FOUND: `.planning/phases/04-hero-v2-sobre/04-07-SUMMARY.md` (this file)
- FOUND: `534c5d3` (Task 1 commit, ancestor of HEAD)
- FOUND: `1a22d01` (Task 2 commit, ancestor of HEAD)
- MEASURED: `commits: 2` via `git rev-list --count 61f263c..HEAD` (ledger base `plan_head_before: 61f263c`)
- VERIFIED: `git status --porcelain -- src/lib/motion/tokens.ts` prints nothing (0 lines)
- VERIFIED: `npm run probe` → `✓ all 17 probes passed`; budget `total 61358 ceiling 61440 headroom 82`
