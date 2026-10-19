---
phase: 07-header-i18n-metadata
plan: 05
subsystem: verification
tags:
  [
    rendered-evidence,
    coverage-ledger,
    phase-gate,
    budget-baseline,
    windows-ledger,
    probes,
  ]

# Dependency graph
requires:
  - phase: 07-header-i18n-metadata
    provides: the one shared header node and the always-mounted dock (07-01); the six-observer detector, the `data-dock-state` writer and the progress setter (07-02); the message sweep, the labelled toggle and the per-locale metadata surface (07-03); the spec-geometry nav, the two-part-gated indicator and the sibling-mounted CV affordance (07-04)
  - phase: 03-motion-scaffold-reveal-primitives
    provides: the budget probe's byte line and the `07-budget-baseline.txt` convention
provides:
  - "`07-RENDERED-EVIDENCE.md` as the phase's complete verification surface: R-1…R-8 with one command, one observed value and its limits each"
  - the UI-consideration coverage ledger — all 46 UI-SPEC rows named with a carrier plan-and-truth or a restated dismissal reason
  - the C1–C15 evidence table with each row's observed line and its source
  - the canonical gate record with the byte line against its baseline
  - "`WINDOWS.md` reconciled: entry 16 `fixed` (07-01 named), entry 4 `open` with its escalation named, counts matching the rows, no new entry"
affects: [08]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
actuals:
  tokens: 16404
  tasks: 2
  commits: 2
  plan_head_before: 96d54913271a568083389051752b713a883262d0
  plan_head_after: 5ed56e49a585ca0ddea5e987a51ef2147d2d8860

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "A read split into a synchronous and a settled half when a later native navigation clears the observable it was written to show"
    - "A read scoped to the surface that actually carries the truncation, because the top state's label fits and proves nothing"
    - "A falsified-expectations section as a first-class artifact: a value that did not hold is recorded beside the one that did"
    - "A blocked read recorded with its exact command and its HTTP status rather than as a pass"

key-files:
  created: []
  modified:
    - .planning/phases/07-header-i18n-metadata/07-RENDERED-EVIDENCE.md
    - .planning/WINDOWS.md

key-decisions:
  - "The R-7 no-JS expectations are falsified by the shipped design, and the claim that holds is named beside them: `data-dock-state` is a static server value and the dock's four contents are always mounted (D-01), so the state stays `top` and the contents compute `visibility: hidden` / `opacity: 0` — unmounting them without JS would break the invariant the phase exists to hold"
  - "R-5's focus move is recorded as two facts rather than one: the mandated synchronous move runs (the heading's own `focus` event is in the log) and the observable end state is `BODY`, because the native fragment navigation that follows resets it — the branch's own limitation, reproducing 07-01's R-4/reduce exactly"
  - "R-2's and R-6's `min-height: 44px` claims are recorded with both numbers: at `md+` the computed `min-height` is `0px` and the 44px is the box `height`, while below `md` and on the dock icon the carrier differs — the read says which is which instead of asserting the one form that does not hold"
  - "The R-6 truncation read is taken at Experiência, not at the top state: the hero's `Home` label measures `scrollWidth === clientWidth === 76`, so a truncation read there would have shown nothing and proved nothing"
  - "The theme is read twice over (the attribute and the computed `background-color`), and the read states that green and cream resolve to the SAME pill pair because the two `DOCK_THEMES` rows are identical strings — so the attribute, not the colour, is what distinguishes them"
  - "The byte line is recorded BASELINE-RELATIVE: 61378 against the 61355 baseline is a +23 byte delta, all of it 07-01 Task 2's charged `anchors` amendment, and `git diff --stat` over the six charged paths lists exactly one file"
  - "`WINDOWS.md` was edited with the scoped `Edit` tool rather than the `windows append` verb, because neither `gsd_run` nor `gsd-tools` is on `PATH` in this environment — stated in the ledger's own reason column so a reader knows why the mechanism differs"
  - "The coverage ledger counts BOTH dismissal levels rather than collapsing them: rows 1–42 carry 37 explicit + 1 backstop + 4 dismissed, and rows 43–46 are four further element-level dismissals — 46 rows named, none dropped"

patterns-established:
  - "A rendered read that distinguishes 'the mandated code ran' from 'the end state is observable', using an event log as the instrument"
  - "A coverage ledger that names a carrier for every row, so a row with neither a carrier nor a reason cannot be written"

requirements-completed: [HEADER-01, HEADER-02, HEADER-03, HEADER-04, I18N-01, I18N-02, I18N-03, SEO-01]

coverage:
  - id: D1
    description: "R-2: the indicator slides to each item (translateX/width 0/92, 92/88, 180/108, 288/138) and returns to item 0; it does not exist in the DOM at 320px; the four items are real `<a>` with non-empty names and box widths 92/88/108/138; the `md+` pill measures 438px"
    requirement: HEADER-01
    verification:
      - kind: e2e
        ref: "node .playwright-mcp/gsd-07-r2r8.cjs — R2 block, port 3801, production build"
        status: pass
    human_judgment: false
  - id: D2
    description: "R-3: three surfaces with three themes (green/dark/cream), the label carrying its index and separator, exactly one `data-active=\"true\"` of six, and `aria-valuenow` changing (0.5 → 0.759) and equal to the visual `scaleX` at every sample"
    requirement: HEADER-03
    verification:
      - kind: e2e
        ref: "node .playwright-mcp/gsd-07-r2r8.cjs — R3 block; gsd-07-r2r8b.cjs — R3pt block"
        status: pass
    human_judgment: false
  - id: D3
    description: "R-5: `reducedMotion: 'reduce'` as a top-level context option; `transition-duration: 0s`; `location.hash === '#skills'`; no `lenis` class; the dock's CV icon outside the magnet wrapper; `data-dock-theme` equal across two reads 50 ms apart at two positions"
    requirement: HEADER-04
    verification:
      - kind: e2e
        ref: "node .playwright-mcp/gsd-07-r2r8.cjs — R5 block; gsd-07-r2r8b.cjs — R5b block"
        status: pass
    human_judgment: false
  - id: D4
    description: "R-6: `scrollWidth` 320, `overflow-x: visible` on both `html` and `body`, four anchors and zero indicators, the dock label truncated (141 > 76) while `textContent` is the full string, and every named target at 44px"
    requirement: HEADER-01
    verification:
      - kind: e2e
        ref: "node .playwright-mcp/gsd-07-r2r8.cjs — R6 block; gsd-07-r2r8b.cjs — R6b block"
        status: pass
    human_judgment: false
  - id: D5
    description: "R-7: four real anchors with `#` hrefs and zero indicators with no JS; the CV href resolving to a 104663-byte `%PDF-` under `public/cv/`; the toggle rendered and inert; the documented limitation stated rather than invented"
    requirement: I18N-03
    verification:
      - kind: e2e
        ref: "node .playwright-mcp/gsd-07-r2r8.cjs — R7 block; gsd-07-r2r8b.cjs — R7b block"
        status: pass
    human_judgment: false
  - id: D6
    description: "R-8: both documents' `<html lang>`, title, canonical and full `hreflang` set including `x-default`; `/` redirecting 307 to `/pt-BR`; no pt-BR string in `/en`'s chrome. The 1200 × 630 PNG read is BLOCKED by `WINDOWS.md` entry 19 and recorded with its exact command and its 500s"
    requirement: SEO-01
    verification:
      - kind: e2e
        ref: "node .playwright-mcp/gsd-07-r2r8.cjs — R8 block; the OG routes answer 500 on this Windows host"
        status: blocked
    human_judgment: true
    rationale: "The rendered share-preview image cannot be produced on this host — `next@15.2.4`'s compiled `@vercel/og` builds an invalid `file:` URL for its bundled font. The document half of R-8 holds; the dimension half is owed to a posix host or a Next patch."
  - id: D7
    description: "R-1 re-taken: the crossing now fires (top at 40/80, docked at 120 with the nav at 320px and the items hidden, back to top at 40) and the `md+` pill measures 438px where 07-01 measured 563.016px"
    requirement: HEADER-02
    verification:
      - kind: e2e
        ref: "node .playwright-mcp/gsd-07-r2r8.cjs — R1 block, port 3801, production build"
        status: pass
    human_judgment: false
  - id: D8
    description: "R-4 re-taken: the click lands at scrollY 2018 with the heading rect top at 170.4, focus on `skills-heading`, `tabindex` −1 and a 1311 ms settle — i.e. the −56 offset now actually applies, where 07-01 measured effective offset 0"
    requirement: HEADER-04
    verification:
      - kind: e2e
        ref: "node .playwright-mcp/gsd-07-r2r8b.cjs — R4 block"
        status: pass
    human_judgment: false
  - id: D9
    description: "The UI-consideration coverage ledger names all 46 UI-SPEC rows — 37 explicit, 1 backstop lifted verbatim with `verification: backstop`, and 8 dismissals with their reasons restated — and the C1–C15 evidence table carries each row's observed line and its source"
    requirement: HEADER-01
    verification:
      - kind: automated_ui
        ref: "the plan's Task 2 ledger clause: 54 numbered rows (46 consideration rows + the two read tables) and 15 C-rows named"
        status: pass
    human_judgment: false
  - id: D10
    description: "The canonical chain is green at 28 probes with the byte line recorded against its baseline: `total 61378 ceiling 61440 headroom 62` vs `61355 / 61440 / 85`, a +23 byte delta attributable entirely to 07-01 Task 2's charged `anchors` amendment"
    requirement: HEADER-04
    verification:
      - kind: automated_ui
        ref: "rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe → '✓ all 28 probes passed'"
        status: pass
    human_judgment: false
  - id: D11
    description: "`WINDOWS.md` shows the one entry this phase resolves and the one it deliberately leaves open: entry 16 `fixed` with 07-01 Task 2 and the commit `386e426` named, entry 4 `open` with the `NextIntlClientProvider` escalation named, and the frontmatter counts matching the table's rows. No new entry is opened"
    requirement: HEADER-04
    verification:
      - kind: automated_ui
        ref: "the plan's Task 2 `WINDOWS.md` clause — 6 open / 1 waived / 12 fixed / 19 total, all matching the rows"
        status: pass
    human_judgment: false
  - id: D12
    description: "The visual quality of the morph, and the 320px aggregate backstop (UI-Consideration row 42), are held out as judgement rather than asserted"
    verification: []
    human_judgment: true
    rationale: "A rendered read is evidence, not an assertion. The morph's visual quality is a judgement, and row 42 is a held-out visual UI-state check; both travel as `human_judgment: true` / `verification: backstop` on this wave's coverage block, the same shape 07-01's D8/D9 and 07-04's D10 use."

duration: 34 min
completed: 2026-10-19
status: complete
---

# Phase 7 Plan 05: The Six Remaining Rendered Reads, the Coverage Ledger and the Phase Gate Summary

**The phase closed the way 04/05/06 closed: six rendered reads taken on one production server (the indicator slide and its absence below `md`, the dock across three surfaces, the focus move under reduced motion, the 320px contract, the no-JS axis and both locales' share preview), R-1 and R-4 re-taken with every moved value recorded verbatim, all 46 UI-consideration rows and all 15 C-rows named with a carrier, the canonical chain green at 28 probes with the byte line +23 bytes against its baseline, and `WINDOWS.md` showing the one entry this phase resolves and the one it deliberately leaves open**

## Performance

- **Duration:** 34 min
- **Started:** 2026-10-19T02:29Z
- **Completed:** 2026-10-19T03:03Z
- **Tasks:** 2
- **Files modified:** 2 planning documents — **no source file was touched**, so the byte line is identical to 07-04's end state

## Accomplishments

- **Six rendered reads taken on ONE production server** (port **3801**, started after a clean `rm -rf .next && npm run build` of the tree at `96d5491`, terminated by PID). Every read is one command plus one observed value with its limits stated, and **two of the six are recorded as blocked or falsified rather than as passes**.
- **R-2 holds.** The indicator's inline `translateX`/`width` follow the hovered item exactly — `0px`/`92px`, `92px`/`88px`, `180px`/`108px`, `288px`/`138px` — and `mouseleave` returns it to item 0 byte-identically. It is **absent from the DOM** at 320px (count 0). The four items are real `<a>` at `#top`/`#skills`/`#projetos`/`#experiencia` with non-empty accessible names. **The `md+` pill measures 438px** — the spec's own number, and the read 07-01 could not take at 563.016px.
- **R-3 holds.** Three surfaces, three themes: Skills `green` (`02 · Skills`), Projetos `dark` (`03 · Projetos`), Experiência `cream` (`04 · Experiência`). Exactly **one** section carries `data-active="true"` of the six observed, at every sample. `aria-valuenow` **changes** between two positions inside Skills (`0.5` → `0.759`) and **equals** the fill's computed `scaleX` at every sample.
- **R-5 holds, with its asymmetry respected.** `reducedMotion: 'reduce'` as a **top-level context option**; the nav's `transition-duration` is `0s`; `location.hash` is `#skills`; **no `lenis` class** on `<html>`; the dock's CV icon is **not** inside the magnet wrapper; `data-dock-theme` is equal across two reads 50 ms apart at two positions. The header's wrapper is **present** under reduce — the read does **not** assert `data-cv-top` absent.
- **R-6 holds.** `documentElement.scrollWidth` **320**, computed `overflow-x` **`visible`** on both `html` and `body`, four anchors and zero indicators, and the dock's label **truncated while its `textContent` is the full string** (`04 · Experiência`: 141 > 76 at 16 characters). The four nav links, the two toggle buttons and the CV affordance each compute `min-height: 44px`.
- **R-7 holds on its real axis.** Four real `<a>` with `#` hrefs and zero indicators with no JS; the CV affordance's `href` resolves to **`200` / `application/pdf` / 104663 bytes / `%PDF-`** under `public/cv/`; the toggle renders and does nothing, recorded as the documented limitation.
- **R-8 holds on its document half, and its image half is BLOCKED.** Both documents carry the right `<html lang>`, title, canonical and the full `hreflang` set **including `x-default`**; `/` answers **307** → `/pt-BR`; `/en`'s chrome carries **no pt-BR string**. The 1200 × 630 read **could not be taken** — both OG routes answer **500** on this host (`WINDOWS.md` entry 19) — and is recorded with its exact `curl` and its status rather than as a pass.
- **R-1 and R-4 were re-taken, and every moved value is recorded with its cause.** The crossing now actually fires (`top` at 40/80, `docked` at 120, back to `top` at 40) — 07-01's samples all read `top` because the writer had not landed. The pill moved **563.016px → 438px** (07-04's CV-mount move). R-4's landing moved **scrollY 2073 → 2018** and the heading's rect top **115.4 → 170.4**, while the heading's **absolute** document position is unchanged at **2188.4** — which is 07-01 Task 2's `anchors` amendment made visible: **the −56 offset now applies**, where 07-01 measured effective offset 0.
- **The coverage ledger names all 46 UI-SPEC rows** — 37 `explicit` with a carrier plan-and-truth, **1 `backstop`** lifted verbatim with `verification: backstop`, and **8 `dismissed`** with their reasons restated (rows 2/3/5/12 inside the pair table and rows 43–46 at the element level). **No row is silently dropped.**
- **The C1–C15 evidence table** carries each row's observed line **and its source** — the probe that printed it or the command that produced it — including the `git diff --stat` for C9 (exactly one `src/components/ui/` file, `logo.tsx`, of 57), the `registerPlugin` count of 0 for C5, and the two-entry props-probe line for C6.
- **The canonical chain is green.** `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` exits **0** with **`✓ all 28 probes passed`** and `phase-03-budget total 61378 ceiling 61440 headroom 62` against the `61355 / 61440 / 85` baseline — a **+23 byte** delta, all of it 07-01 Task 2's charged `anchors` amendment.
- **`WINDOWS.md` is reconciled.** Entry **16** is `fixed` with 07-01 Task 2, the commit `386e426` and the 61355 → 61378 pair named plus this plan's rendered re-confirmation; entry **4** stays `open` with the disposition and the `NextIntlClientProvider` escalation named; the frontmatter counts (6 open / 1 waived / 12 fixed / 19 total) match the table's rows. **No new entry is opened.**

## Task Commits

Each task was committed atomically:

1. **Task 1: The six remaining rendered reads — R-2, R-3, R-5, R-6, R-7, R-8, and the re-confirmation of R-1 and R-4** - `daaa40f` (docs)
2. **Task 2: The coverage ledger, the C-row evidence table and the canonical phase gate** - `5ed56e4` (docs)

**Plan metadata:** `(this commit)` (docs: complete plan)

## Files Created/Modified

- `.planning/phases/07-header-i18n-metadata/07-RENDERED-EVIDENCE.md` — the six read sections, the R-1/R-4 re-confirmation with the moved-value table, the `## Falsified expectations` section, the `## Deferred — the anchor easing substitution` section, the UI-consideration coverage ledger (46 rows), the C1–C15 evidence table and the canonical gate record
- `.planning/WINDOWS.md` — entry 16's reason extended with the commit and this plan's rendered re-confirmation; entry 4's reason written (the disposition and the `NextIntlClientProvider` escalation); `last_updated` moved

## Decisions Made

- **R-7's two expectations are falsified by the shipped design, and the claim that holds is named beside them.** `data-dock-state` is a **static server value** (`DOCK_STATE_TOP`) that 07-01 ships deliberately, and the dock's four contents are **always mounted** (D-01's invariant — the morph is a CSS transition on one node, so nothing unmounts). The no-JS document therefore carries `[data-dock-state]` count **1** (value `top`) and each of the dock's seven elements **once**. The claim §Reduced-Motion actually makes holds: the state **stays `top`** and the contents compute `visibility: hidden` / `opacity: 0`. The alternative reading — unmounting the dock without JS — would break the invariant the phase exists to hold.
- **R-5's focus move is recorded as two facts, not one.** The mandated synchronous move **runs** — proven by instrumenting the heading's own `focus` event before the click (`focusLog: ["skills-heading", "focusin:skills-heading"]`) — and the **observable end state is `BODY`**, because the native fragment navigation that follows resets it. That is the branch's own limitation (it reproduces 07-01's R-4/reduce reading exactly), and A7's criterion, the hash, holds.
- **The 44px claims are recorded with both numbers.** At `md+` each nav item's computed `min-height` is **`0px`** (the `md:min-h-0` branch) and its box `height` is 44px; below `md` the `min-height` form is the carrier; the dock's CV icon computes `min-height: auto` and carries its 44px as a `size-[…]` **box**. The read says which carrier is which rather than asserting the one form that does not hold.
- **The R-6 truncation read is taken at Experiência, not at the top state.** The hero's `Home` label measures `scrollWidth === clientWidth === 76` — it fits — so a truncation read at the top state would have shown no truncation and proved nothing.
- **The theme is read twice over, and the read admits what it cannot distinguish.** The attribute *and* the computed `background-color` are read; the `DOCK_THEMES` `green` and `cream` rows are **identical class strings** (C11's premise), so both resolve the pill to the same ink pair and only `data-dock-theme` distinguishes them.
- **The byte line is recorded baseline-relative, with the delta attributed.** `61378` against `61355` is **+23 bytes**, all of it 07-01 Task 2's charged `anchors` amendment; `git diff --stat 2a0bfd1` over the six charged paths lists exactly one file, `src/lib/motion/tokens.ts` (+29/−15).
- **`WINDOWS.md` was edited with the scoped `Edit` tool, not the `windows append` verb.** Neither `gsd_run` nor `gsd-tools` is on `PATH` in this environment, so the ledger was edited directly — and that reason is stated in the ledger's own reason column so a reader knows why the mechanism differs. The frontmatter counts were re-checked against the table's rows after the edit (6 open / 1 waived / 12 fixed / 19 total).
- **The ledger counts BOTH dismissal levels rather than collapsing them.** Rows 1–42 carry 37 `explicit` + 1 `backstop` + 4 `dismissed`; rows 43–46 are four further element-level dismissals. The plan's prose counts only the first group; the ledger names all **46** rows so neither group can hide a drop.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The plan's Task 1 clause required eight `## R-N` sections, and the first draft produced seven**
- **Found during:** Task 1's own verify run
- **Issue:** the second clause filters sections with `/^R-\d/` and requires **at least 8**. R-1 and R-4 were first written as one section (`## R-1 and R-4 — re-taken…`), which counts once — so the file carried **7** R-sections and the clause would have been RED on a file that in fact recorded both reads.
- **Fix:** the two reads were split into `## R-1 — re-taken on the final tree…` and `## R-4 — the anchor landing and the focus move, re-taken`, each with its own command block and its own limits line.
- **Files modified:** `.planning/phases/07-header-i18n-metadata/07-RENDERED-EVIDENCE.md`
- **Verification:** both Task 1 clauses green (`every R- section carries a command or table and states its limits`).
- **Committed in:** `daaa40f`

**2. [Rule 2 - Missing Critical] The first R-6 truncation read measured the wrong surface and would have proved nothing**
- **Found during:** Task 1's R-6 read at `scrollY = 200`
- **Issue:** the plan asks for the dock label's box to be **narrower than its text**. At `scrollY = 200` the active section is the hero, whose label is `Home` — `scrollWidth` **76** = `clientWidth` **76**, i.e. **no truncation**. The read as written would have been a vacuous pass.
- **Fix:** a second 320px read (`.playwright-mcp/gsd-07-r2r8b.cjs`, the `R6b` block) was taken at the **longest** shipped label — Experiência, `04 · Experiência`, 16 characters, `scrollWidth` **141** > `clientWidth` **76** — and the plan's `02 · sk…` example is recorded as the same mechanism at Skills (97 > 76).
- **Files modified:** `.planning/phases/07-header-i18n-metadata/07-RENDERED-EVIDENCE.md`
- **Verification:** the R-6 section records both surfaces and states why the top-state read proves nothing.
- **Committed in:** `daaa40f`

**3. [Rule 3 - Blocking] The toggle and the CV affordance could not be read by `[role="group"]` or `a[download]` alone**
- **Found during:** Task 1's first R-6/R-7 pass
- **Issue:** `[role="group"] button` matched **9** buttons (the Skills category filter is also a `role="group"`), and `document.querySelector('a[download]')` matched the **dock's** CV icon (it is inside `<nav>`) rather than the top-state affordance — so `cvInsideMagnet` read `false` for the wrong element.
- **Fix:** the addendum script scopes both reads — the toggle group by its **accessible name** (`Language` / `Idioma`) and the CV affordance through the `[data-cv-top]` wrapper — and both scoped numbers are what the evidence file records (2 toggle buttons; `cvInsideMagnet: true`).
- **Files modified:** `.playwright-mcp/gsd-07-r2r8b.cjs` (gitignored) and the recorded values in the evidence file
- **Verification:** the R-6 and R-7 sections carry the scoped counts and name the scoping.
- **Committed in:** `daaa40f`

### Recorded, not smoothed

**Five of the plan's expected values did not hold**, and each is recorded in a first-class
`## Falsified expectations` section rather than adjusted in place: R-7's "zero dock elements / no
`[data-dock-state]`" (the attribute is a static server value and the dock is always mounted); R-5's
`activeElement.id === 'skills-heading'` under reduce (the move runs, the native jump then clears it);
R-2's and R-6's `min-height: 44px` forms (the `md+` carrier is box `height`, and the dock icon's is a
`size-[…]` box); and R-3's expected label strings (`02 · skills` / `04 · experiência` are the pt-BR
content forms — the shipped strings are `02 · Skills` / `04 · Experience` in `/en`). **And one read
could not be taken at all:** R-8's 1200 × 630 measurement is **blocked** by `WINDOWS.md` entry 19, with
its exact `curl` and its two 500s recorded.

---

**Total deviations:** 3 auto-fixed (1 Rule 1 bug, 1 Rule 2 missing-critical, 1 Rule 3 blocking) plus one block of five falsified expectations recorded verbatim.
**Impact on plan:** Every fix was necessary for the file to be *evidence* rather than an assertion — two of them (the R-6 surface and the scoped selectors) would have produced vacuous passes, and the third would have made the plan's own clause RED on a file that recorded both reads. No scope creep: **no source file was touched**, `package.json` and the lockfile are byte-untouched, and the only writes are the evidence file and the scoped `WINDOWS.md` edit.

## Issues Encountered

- **The OG route 500s on this host** (`WINDOWS.md` entry 19), so R-8's image half is blocked. Confirmed twice: the build output carries no `opengraph-image.png` (Next 15.2 emits a static metadata route handler instead), and both `/en/opengraph-image` and `/pt-BR/opengraph-image` answer HTTP 500. This is a toolchain defect, not a source defect, and no repair was attempted — patching `node_modules` or downgrading Next would be an architectural change.
- **The reduced-motion focus move's end state cannot be observed.** The mandated branch runs synchronously and the native fragment navigation that follows clears focus to `<body>` before any read can see it. The read was instrumented with a `focus` listener on the heading so the two facts could be separated rather than one of them being guessed.
- **The `data-dock-state` attribute and the always-mounted dock are present in the no-JS document by design.** The plan's R-7 expectations read as a DOM-count claim; the shipped design is the opposite (a static server value plus an always-mounted node). Recorded as a falsified expectation with the claim that holds named beside it.
- **`gsd_run` / `gsd-tools` are absent from `PATH`.** `WINDOWS.md` was therefore edited with the scoped `Edit` tool and its counts re-checked against the rows by hand; the reason is stated in the ledger's own reason column. The same absence is why no `windows append` verb ran.

## Known Stubs

| Stub | File | Why it is intentional |
|---|---|---|
| The per-locale OG image's rendered PNG is not emitted on this Windows host | `src/app/[locale]/opengraph-image.tsx` | `next@15.2.4`'s compiled `@vercel/og` builds an invalid `file:` URL for its bundled font (`WINDOWS.md` entry 19). R-8's document half holds; the 1200 × 630 measurement is owed to a posix host or a Next patch, and is recorded as **blocked** with its exact command. |
| The dock's CV icon carries its 44px as a `size-[…]` box rather than a `min-height` | `src/components/sections/dock.tsx` | R-6 measures `min-height: auto` on it while its box is 44 × 44. The UI-SPEC's A9 wording is "every interactive element this phase adds", which the box satisfies; recorded with both numbers rather than smoothed. |
| The morph's visual quality, and UI-Consideration row 42's 320px aggregate, are judgements rather than measurements | `.planning/phases/07-header-i18n-metadata/07-RENDERED-EVIDENCE.md` | Both travel as `human_judgment: true` / `verification: backstop` on this wave's coverage block, the shape 07-01's D8/D9 and 07-04's D10 already use. |

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **Phase 7 is plan-complete.** `07-RENDERED-EVIDENCE.md` is the phase's verification surface — every criterion's rendered half is a recorded measurement with its port, build mode and limits, and `/gsd-verify-work 7` reads this file rather than this SUMMARY.
- **The byte line sits at `61378` with `62` bytes of headroom** (ceiling `61440`), against the phase-start baseline of `61355 / 61440 / 85`. The `+23` bytes are 07-01 Task 2's charged `anchors` amendment; **Phase 8 inherits 62 bytes of charged headroom** and this plan spent none of it.
- **`WINDOWS.md` carries 6 open entries.** Entry **16** is closed by this phase; entry **4** stays open deliberately with its `NextIntlClientProvider` escalation named; entry **19** (the OG render) is the phase's one unrenderable surface, owed to a posix host or a Next patch. **No new entry was opened** — every divergence this phase found was resolved and recorded in its own plan.
- **Two hand-offs for Phase 8.** (1) `WINDOWS.md` entry 19 blocks any OG-image read on Windows. (2) The theme tween's cross-fade endpoints are equal on this tree (07-02's recorded stub) and the toggle's label cross-fade is declared with equal endpoints (07-03's), so a real cross-fade needs either a literal colour key (banned by the props probe) or a two-phase class application — a contract-level choice, not an executor one.

---

*Phase: 07-header-i18n-metadata*
*Completed: 2026-10-19*

## Self-Check: PASSED

- Every file named in the frontmatter exists on disk: `07-RENDERED-EVIDENCE.md`, `.planning/WINDOWS.md`.
- All three commits in the plan's window are ancestors of HEAD: `daaa40f` (Task 1), `5ed56e4` (Task 2), `2bfabd5` (the plan metadata). **`commits: 2` is MEASURED** from the persisted ledger — `git rev-list --count 96d5491..5ed56e4` — and the window is the two **task** commits, with the plan-metadata commit outside it, exactly as 07-01…07-04 recorded it.
- The plan-level chain re-ran green on the final tree: `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` → **28 probes passed**, `phase-03-budget total 61378 ceiling 61440 headroom 62` (baseline `61355 / 61440 / 85`).
- All three of Task 2's automated clauses are green, including the `WINDOWS.md` count reconciliation (6 open / 1 waived / 12 fixed / 19 total) and the ledger clause (54 numbered rows, 15 C-rows).
- No source file was modified by this plan: `git diff --stat 96d5491..HEAD` lists exactly six files, all under `.planning/`.
