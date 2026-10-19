---
phase: 08-custom-cursor-cross-section-motion-hardening
plan: 06
subsystem: hardening / fallback-matrix / coverage-ledger / phase-gate
tags: [32-cell-ledger, four-axis-read, no-cell-changed, ui-considerations-ledger, pin-amendment-record, requirement-closure, canonical-gate, cursor-none-nojs-fix]
requires:
  - 08-05 (the 33-probe suite, the byte-line baseline and the M-6/M-8/R1–R7 harness)
  - 03-06 (the FALLBACK_MATRIX declaration and phase-03-fallback.ts's full-text comparison)
  - 08-01 (the A1–A6 amendment of phase-04-hero.ts, commit 6918c93)
  - 08-04 (the B1/B2 amendment of phase-07-header.ts, commit ebe2c8b)
provides:
  - scripts/probe/phase-08-fallback.ts (the suite's 34th probe)
  - 08-RENDERED-EVIDENCE.md (the 32-cell ledger, M-7, the UI Considerations ledger, the Pin amendments record)
  - the `cursorSystem.noJs` cell made true (the `scripting` condition on the capability block)
affects:
  - MOTION-06's closure as a per-cell ledger
  - the milestone's completeness statement (50 pairs + 1 backstop + C1–C12)
tech-stack:
  added: []
  patterns:
    - "the ledger is the assertion: 32 rows in a markdown table are parsed at run time, so a missing or misquoted cell reds the suite BY NAME rather than passing as prose"
    - "an audit that edits no cell: the charged declaration stays byte-untouched and the earlier verbatim comparison gains no clause, so the phase adds an observation without changing a promise"
    - "region-scoped row scans: a ledger parser reads only its own `##` section, because a file-wide scan is satisfied by any other table carrying a matching row"
    - "the identity form of a computed style: `none` IS `scaleY(1)` / `inset(0)` / `scale(1)`, so asserting the literal matrix form is RED on the correct tree"
    - "a mount decision observed by forcing the sample: a synchronous main-thread block starves the shared ticker past its window, and the read is recorded as forced rather than natural"
    - "a distinct probe label is a real requirement: `phase-05-pile.ts` pins the bare `fallback` label to one occurrence so a failure prints an unambiguous name"
key-files:
  created:
    - scripts/probe/phase-08-fallback.ts
  modified:
    - scripts/probe/run.cjs
    - .planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md
    - src/globals.css
  deleted: []
decisions:
  - "The plan's probe label `fallback` was changed to `fallback-ledger`: `phase-05-pile.ts`'s clause 14 pins `count(run.cjs, \"label: 'fallback'\") === 1` because two entries sharing a label make a failure print an ambiguous name. The plan's own `fallback-ok` check is still satisfied by the Phase-3 probe's line, so the verify is unchanged in effect."
  - "The plan's `system:` needle in the fallback-matrix shape clause does not exist in the byte-untouched declaration (the file keys rows BY SYSTEM rather than carrying a `system` field, and `FallbackRow` is a bare `Record<FallbackAxis, string>`). The needle was changed to `FallbackSystem` — the same class of fix as 08-05's deviation 7 — because the declaration may not be edited."
  - "The plan's `clip-path: inset(0)` / `matrix(1, 0, 0, 1, 0, 0)` forms are not what a computed style returns on the correct tree: an element the script never touched computes `none` in both axes, which IS the identity. The clause asserts the identity form (`none`, or a matrix whose two scale factors are 1) and the observed values are recorded verbatim as falsified expectations."
  - "The `cursorSystem.noJs` cell was FALSE on the inherited tree and the cause was a real defect, not a measurement nuance: `cursor: none` was applied by unconditional CSS, so a JS-disabled desktop visitor had no pointer at all. Fixed with the purpose-built `(scripting: enabled)` media feature; recorded as a Rule 2 deviation."
  - "The evidence file's four-axis read is a machine-readable `M7-*` block parsed by the probe, mirroring the perf probe's `R1`–`R7` shape, so a recorded value that contradicts its cell reds the suite."
metrics:
  duration: "~35 min"
  completed: 2026-10-19
  tasks: 2
  files: 4
status: complete
actuals:
  tokens: 18058
  tasks: 2
  commits: 2
plan_head_before: 88828a854f160bb3ac99def2a9087e1261379bf1
plan_head_after: 86a726afb71019ce326cdd2004a38a0df64e750a
requirements-completed: [MOTION-06]
---

# Phase 8 Plan 06: The 32-Cell Fallback Ledger and the Phase Gate Summary

MOTION-06 closed as a **ledger rather than an adjective**: 32 named observations in
`08-RENDERED-EVIDENCE.md` — one per cell of the existing 8 systems × 4 axes fallback matrix, each
carrying the axis, the spec's cell text **verbatim** and the behaviour observed on the finished page —
asserted by `phase-08-fallback.ts` with **no cell changed** and the charged declaration
**byte-untouched**. The four axes were read on a production build in four contexts (reduce, 390px
coarse pointer, a forced-slow pass and `javaScriptEnabled: false`), the UI-SPEC's §UI Considerations
ledger was lifted whole (50 pairs + the backstop aggregate + twelve `C1`–`C12` considerations), both
pin amendments were recorded at clause level, and the canonical gate went green at **34 probes** with
the byte line **unmoved** from `08-budget-baseline.txt`.

## What was built

### Task 1 — the 32-cell ledger probe and the four-axis reduced-motion read (commit `b264b8d`)

**`scripts/probe/phase-08-fallback.ts`** — six clause groups: (1) the declaration is untouched
(`FallbackRow` / `FallbackAxis` present, all eight system rows) and the comparison is unamended
(`phase-03-fallback.ts` carries **zero** `phase-08` occurrence; `run.cjs` still carries exactly one
`phase-03-fallback.ts` entry); (2) the eight systems and four axes are named as literals, the cross
product asserted at **32**, and the names asserted against the spec's `fallbackMatrix` and the
declaration's `FALLBACK_AXES` read at run time; (3) the 32 named observations are present, complete,
**verbatim** against the spec and exactly 32 in number — a missing pair fails by name, a misquoted
cell fails with both strings, and **no skip route exists**; (4) the four axes' recorded reads are
asserted; (5) `src/` is walked and **zero** `.tsx` files import `@/lib/motion/fallback-matrix`; (6) the
runner check. Registered in `run.cjs` (**33 → 34**) with the label `fallback-ledger`.

**`08-RENDERED-EVIDENCE.md` — the 32-cell ledger and the M-7 read.** The ledger is a 32-row table
grouped by system; the four axes are recorded as a machine-readable `M7-*` block plus a per-axis
table; the scoped `zIndex` exclusion is recorded with the excluded count beside the scoped one; and
three falsified expectations are recorded verbatim.

**`src/globals.css` (Rule 2)** — the capability block gained `and (scripting: enabled)`. See
deviation 1.

### Task 2 — the UI Considerations ledger, the pin-amendment record and the canonical gate (commit `86a726a`)

**`08-RENDERED-EVIDENCE.md` — the `## UI Considerations ledger`.** All **50** `(element × category)`
pairs numbered 1–50, each with its element, category, status and carrier named by plan and read id;
the aggregate **row 51** lifted as the flat scalar `{ statement, verification: backstop }`; all twelve
**`C1`–`C12`** considerations with their verification form and observed evidence; and the **`E12`**
stateless record with the zero-applicable guard's non-firing named.

**`## Pin amendments`.** `scripts/probe/phase-04-hero.ts`'s **six** clause groups **A1–A6** with their
post-amendment line ranges and commit `6918c93` (A4 retired, A5 **split, not deleted**), and
`scripts/probe/phase-07-header.ts`'s **B1** and **B2** with commit `ebe2c8b` and **B3 recorded
untouched** — plus the statement that amending only the guessed-at clauses would have left the suite
RED on a correct tree.

**`## Requirement closure`** — the MOTION-06 row now names `phase-08-fallback.ts` and **M-7** outright;
all nine requirement ids are present, with MOTION-05 at 15 built/asserted + 1 deferred.

**The canonical gate:** `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build &&
npx tsc -p tsconfig.probe.json && npm run probe` exits **0** with `✓ all 34 probes passed` and the
`phase-03-budget` line equal to the phase-start baseline.

## Verification

Every `<verify>` block was run for real, in order.

| Command | Result |
|---|---|
| `rm -rf .next && npx tsc --noEmit && npm run lint && npx tsc -p tsconfig.probe.json` (Task 1) | exit 0 |
| the source-shape `node -e` (Task 1, **plan's form**) | **RED on one clause** — `fallback-matrix.ts lost its system: shape`; see deviation 2 |
| the source-shape `node -e` (Task 1, corrected needle) | green |
| `npm run probe` (Task 1, with `npm run build` first — deviation 5) | `✓ all 34 probes passed`; byte line `61378 / 61440 / 62` |
| the evidence-file `node -e` (Task 1) | green — all 32 cells, the four axes, the `zIndex` exclusion, the forced `lowEnd` observation, `M-7` |
| the canonical gate (Task 2) | exit 0 — `✓ all 34 probes passed`, byte line equal to the baseline |
| the evidence-file `node -e` (Task 2) | green after the region-scoping fix (deviation 6) — 50 pairs, the backstop, `C1`–`C12`, `A1`–`A6`/`B1`–`B3`, nine requirement ids |

**The mutants — every new clause was shown RED before it was trusted.**

| Mutant | Observed message |
|---|---|
| one ledger row removed (`sectionHandoff`/`reducedMotion`) | `FALLBACK-LEDGER-FAIL the ledger carries no observation for sectionHandoff/reducedMotion — every one of the 32 cells carries a named observation` |
| one row's cell text altered (`scrollEngine`/`reducedMotion`) | `FALLBACK-LEDGER-FAIL the ledger's cell text does not match the spec's own wording: scrollEngine.reducedMotion: expected "destroy Lenis, native scroll", measured "destroy Lenis, native scrolling"` |
| a display component imports the declaration (`contact.tsx`) | `FALLBACK-LEDGER-FAIL src/components/sections/contact.tsx import(s) @/lib/motion/fallback-matrix — the declaration is a probe-and-audit surface and reaches no layout (UI-Consideration row 32)` |
| restored | `fallback-ledger-ok` |

### The 32-cell result — asserted with NO cell changed

**32 of 32 cells carry a named observation, and every cell text matched the spec verbatim.** The
declaration is **byte-untouched**: `git diff 88828a8..HEAD -- src/lib/motion/fallback-matrix.ts` is
**empty**, `phase-03-fallback.ts` carries **zero** `phase-08` occurrence, and the probe's own audit
block reads `{declaresRowShape:true, declaresAxisUnion:true, declaredRowKeys:8, phase3Phase8Clauses:0,
runnerPhase3Entries:1}`.

The four axes, as read:

| Axis | Key observations |
|---|---|
| `reducedMotion` | `[data-slot^="cursor-"]` **0**; document `cursor` **`auto`** (no `cursor: none` survives); inline `opacity: 0` count **0**; scoped inline `position`/`top`/`transform` **0** against **6** motion-on; inline `zIndex` **7** on both passes (**excluded**); rail fill identity (**`scaleY(1)`**); slot clip path identity (`inset(0)`); `[data-handoff-darken]` **0** against **5**; sticky shells **0** against **5**; `triggers` **0** against **19** as absolutes |
| `mobile` (390px, coarse pointer) | cursor **0**; a card hover leaves `transform` unchanged (`changed: false`); outgoing `filter: none` with the scrim at `opacity: 0.2562`; a tap paints **5** highlighted tiles; **0** engine requests |
| `lowEnd` — **FORCED** | cursor **5 → 0** across a 1300ms main-thread block (the sample was forced, never presented as natural); outgoing `filter: none` with the scrim at `opacity: 0.256`; static pile |
| `noJs` | **7** shells, all **7** computing `position: relative`, **0** sticky, **0** darken children; rail identity; slots unmasked; document `cursor` **`auto`** (native cursor present); debug overlay absent |

### The ledger counts

- **32** named observations (8 systems × 4 axes), **0** skipped, **0** cell texts mismatched.
- **50** `(element × category)` pairs numbered 1–50, plus the aggregate **row 51** as `backstop`, plus
  **12** `C1`–`C12` considerations.
- **6** `phase-04-hero.ts` clause groups (A1–A6) and **3** `phase-07-header.ts` clause names (B1, B2,
  B3-untouched).
- **9** phase requirements with a named probe and a rendered read.

### Baseline vs observed byte line — identical

`08-budget-baseline.txt` holds `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)`
and the **same line** prints after task 1 and at the gate. The one `src/` change this plan makes
(`src/globals.css`) is **outside** the three charged motion-layer paths (`src/lib/motion`,
`src/components/motion`, `src/providers/motion-provider.tsx`), so it charges nothing.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 — Missing critical functionality] The `cursorSystem.noJs` cell was not honoured: a JS-disabled visitor had no pointer at all**

- **Found during:** Task 1's `noJs` axis read
- **Issue:** `getComputedStyle(document.documentElement).cursor` read **`none`** with
  `[data-slot^="cursor-"]` count **0** — i.e. a visitor with JavaScript disabled on a fine-pointer
  device got **no pointer**, the opposite of the declared `fallbackMatrix.cursorSystem.noJs` cell
  ("native cursor") and of the belt's own stated reasoning. The cause is that
  `@media (hover: hover) and (pointer: fine) { html { cursor: none } }` is pure CSS: it hides the
  native pointer whether or not the layer that replaces it can mount, and the reduced-motion belt's
  `cursor: auto !important` neutralises it only under reduce.
- **Fix:** the capability block gains `and (scripting: enabled)` — the purpose-built media feature, true
  exactly when scripting is enabled for the document, so the rule matches only where the layer can
  mount. Verified: `(scripting: enabled)` reads `true`/`false` correctly under Playwright's
  `javaScriptEnabled`, and the noJs read now returns `auto`. A browser without `scripting` support
  treats the query as invalid and keeps the native cursor visible — the safe direction.
- **Files modified:** `src/globals.css`
- **Commit:** `b264b8d`

**2. [Rule 1 — Bug] The plan's `system:` needle is absent from the byte-untouched declaration**

- **Found during:** Task 1's source-shape verify
- **Issue:** the verify requires the literal `system:` in `src/lib/motion/fallback-matrix.ts`, but the
  file keys its rows **by system** rather than carrying a `system` field, and `FallbackRow` is a bare
  `Record<FallbackAxis, string>` — the shape the plan's `read_first` describes
  (`Record<FallbackAxis, string> & { system: FallbackSystem }`) is not the shipped one. The clause is
  therefore RED on the correct tree, and the declaration may not be edited (D-15).
- **Fix:** the needle is `FallbackSystem` — a shape the file does carry — and the rest of the clause is
  unchanged. The same class of fix as 08-05's deviation 7 (the verify command's form only).
- **Files modified:** none (the verify command's form only)

**3. [Rule 1 — Bug] The plan's probe label `fallback` collides with an existing runner pin**

- **Found during:** Task 1's `npm run probe`
- **Issue:** `phase-05-pile.ts`'s clause 14 pins `count(run.cjs, "label: 'fallback'") === 1` — the
  Phase-3 fallback entry owns the bare label — so a second bare `fallback` made the probe fail with
  `PILE-FAIL … carries 2 'fallback' labels, expected exactly 1` and my own clause 1 fail with
  `FALLBACK-FAIL … carries 2 phase-03-fallback.ts entr(ies)`. The pin exists because a failure must
  print an unambiguous name (the `pile-fallback` precedent).
- **Fix:** the label is `fallback-ledger`. The plan's own `fallback-ok` check is still satisfied by the
  Phase-3 probe's line, so the verify passes unchanged in effect.
- **Files modified:** `scripts/probe/run.cjs` (and the comment explaining the choice)
- **Commit:** `b264b8d`

**4. [Rule 1 — Bug] The plan's literal `inset(0)` / `matrix(1, 0, 0, 1, 0, 0)` forms are unreachable**

- **Found during:** Task 1's reduce read
- **Issue:** the plan's clause (4) asks for the slots at `clip-path: inset(0)` and the rail at
  `scaleY(1)`, but the computed values are **`none`** in both cases — the tween never runs under
  reduce, so the element keeps its untouched computed style. `none` **is** the identity for both
  properties, so the cell's promise holds; the literal form is not reachable.
- **Fix:** the clause asserts the **identity form** (`none`, or a matrix whose two scale factors are 1)
  and the observed values are recorded verbatim in the falsified expectations.
- **Files modified:** `scripts/probe/phase-08-fallback.ts`, `08-RENDERED-EVIDENCE.md`
- **Commit:** `b264b8d`

**5. [Rule 3 — Blocking] The plan's Task 1 verify omitted the build the probe needs**

- **Found during:** Task 1's `npm run probe`
- **Issue:** `phase-07-header.ts` reads `.next/server/app/en.html`, which `npm run build` writes; the
  plan's Task 1 verify removes `.next` and then runs the probe with no build.
- **Fix:** `npm run build` was run between the clean and the probe — the canonical chain's own ordering
  (the 08-05 deviation-4 precedent).
- **Files modified:** none (the command form only)

**6. [Rule 1 — Bug] The evidence file's region scoping was broken twice by my own additions**

- **Found during:** Task 2's evidence-file verify
- **Issue:** the UI-considerations verify region-scopes to `\n## `, which is a **prefix** of `\n### ` —
  so the `### (a)`/`### (b)`/`### (c)` subheadings I first used ended the region **before** the 50-row
  table (reported as `names 0 of the 50 pairs`). Separately, the phrase "UI Considerations ledger"
  already appeared in prose at line 521, so `indexOf` found the **earlier** mention and the region
  began in the wrong section.
- **Fix:** the three subheadings became bold paragraphs, and the earlier prose mention now reads
  "§UI Considerations row 25". The region now spans the whole section.
- **Files modified:** `08-RENDERED-EVIDENCE.md`
- **Commit:** `86a726a`

### Out-of-scope discoveries

None. Nothing was added to `deferred-items.md`. The `noJs` defect found by the read was **fixed**
(deviation 1) rather than deferred, so it is **not** an open `WINDOWS.md` entry and the ledger is left
at its post-08-05 counts (5 open / 1 waived / 20 fixed / 26 total).

### Checkpoint decisions (autonomous)

1. **The `cursorSystem.noJs` defect was fixed rather than recorded as an unmet cell.** The cell is a
   declared promise and the plan's own `must_haves` state "the native cursor is present" as a truth, so
   recording the violation and shipping it would have left MOTION-06's *honored* half unmet. The fix is
   one media-feature condition on an existing block, touches no probe-asserted string, and charges no
   byte. The alternative (an attribute written by the client leaf) was rejected as a larger,
   flash-producing architectural change to a locked contract.
2. **The plan's `fallback` label was changed rather than the Phase-5 pin.** Amending
   `phase-05-pile.ts`'s clause 14 would have inverted the pin's stated purpose (label distinctness);
   renaming the new entry keeps every existing pin intact and still satisfies the plan's
   `fallback-ok` check through the Phase-3 entry.
3. **The `lowEnd` observation is recorded as forced.** The gate is a mount decision sampled from the
   shared ticker; a slow machine cannot be waited for on this host, so the sample was starved by a
   synchronous main-thread block and the read says so in the ledger, in the evidence file and in the
   probe's own clause.

## Auth gates

None — no authentication surface was touched and no CLI required a login. No package was installed:
`package.json` and `pnpm-lock.yaml` are byte-untouched, and the one transient tool (Playwright) is an
existing devDependency invoked through a gitignored scratch script.

## Known Stubs

None. No placeholder, TODO, FIXME, hardcoded-empty value or unwired component was introduced. Six
ledger rows state a **source** fact rather than a rendered read and say so plainly in the row itself
(`entranceSequence`'s mobile/lowEnd, `textSystem`'s mobile/lowEnd, `dockMorph`'s mobile/lowEnd): those
axes' states are not distinguishable after the sequence has completed on a fast host. That is a
recorded **limit**, not a stub — the row is still non-empty and still names what was observed.

## Threat Flags

None. Every file this plan touched was already in the plan's `<threat_model>` register: the ledger is
parsed with a region-scoped, verbatim-comparing reader and carries **no** skip route, with the
missing-row and altered-cell-text mutants shown RED (T-08-30); the charged declaration is
byte-untouched with `phase-03-fallback.ts` gaining no clause and the byte line asserted unchanged at
every task and at the gate (T-08-31); the probe walks `src/` and asserts zero rendering components
import the declaration, with the temporary-import mutant shown RED (T-08-32); the coverage ledger
fails by name on every missing pair, `C`-row, clause name and requirement id (T-08-33); and no
dependency was added or changed (T-08-SC). The one `src/` change (`globals.css`) narrows a
capability-gated rule rather than widening one — it makes the native pointer **visible** on the path
where the custom layer cannot mount, so it removes an accessibility hazard and introduces no new
surface.

## Files

**Created (1)** — `scripts/probe/phase-08-fallback.ts`

**Modified (3)** — `scripts/probe/run.cjs`, `src/globals.css`,
`.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md`

**Byte-untouched, asserted** — `src/lib/motion/fallback-matrix.ts`, `src/lib/motion/tokens.ts`,
`docs/CONVENTIONS.md`, `src/components/ui/`, `package.json`, `pnpm-lock.yaml`, `docs/mockup-spec.json`,
`scripts/probe/phase-03-fallback.ts` (zero `phase-08` occurrence), and every HOLD probe
(`phase-03-raf.ts`'s belt clause green unamended at a head count of 1; `phase-03-props.ts` reporting
exactly its two declared entries; `phase-03-primitives.ts` and `phase-04-about.ts` green).

## Self-Check: PASSED

Every created/modified file was found on disk and both task commits are ancestors of `HEAD`:

- FOUND: `scripts/probe/phase-08-fallback.ts`
- FOUND: `scripts/probe/run.cjs`
- FOUND: `src/globals.css`
- FOUND: `.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md`
- FOUND: `b264b8d` (Task 1)
- FOUND: `86a726a` (Task 2)

Re-run at self-check time: `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build &&
npx tsc -p tsconfig.probe.json && npm run probe` → `✓ all 34 probes passed`, byte line
`phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)`, unchanged from the phase-start
baseline.
