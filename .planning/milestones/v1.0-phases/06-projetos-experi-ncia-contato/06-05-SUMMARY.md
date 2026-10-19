---
phase: 06-projetos-experi-ncia-contato
plan: "05"
subsystem: verification
tags:
  - probes
  - accessibility
  - rendered-evidence
  - playwright
  - sticky-stack
  - scroll-scrub
  - reduced-motion

# Dependency graph
requires:
  - phase: 06-projetos-experi-ncia-contato
    provides: the four sections' content (06-01…06-04), the §3a `globals.css` block, the four
      English chrome namespaces, `phase-06-a11y.ts`'s five plan-06-01 shell-shape groups, and the
      phase-local budget baseline `.planning/phases/06-projetos-experi-ncia-contato/06-budget-baseline.txt`
      (`phase-03-budget total 61355 ceiling 61440 headroom 85`)
  - phase: 05-skills-physics-section
    provides: `05-RENDERED-EVIDENCE.md`'s harness header shape (the `process_hazard`, the four
      binding rules, the one-command-plus-one-observed-value form) and the falsified-expectation
      precedent
  - phase: 04-hero-v2-sobre
    provides: the `04-05` discarded-read precedent (a concurrent `next dev` rewrites `.next/` and a
      production server then hydrates with no JavaScript at all) and the `held out` recording form

provides:
  - "`scripts/probe/phase-06-a11y.ts`'s five appended cross-section clause groups: the ordered list's
    shape, the rail's ancestor chain excluding the `<h2>`, the decorative `aria-hidden` set, the
    unfocusable node with the zero-`ring-tertiary` walk, and the colour-token prohibitions with their
    four positive controls — every plan-06-01 group byte-unchanged"
  - "`bareOccurrences` (the trailing-boundary count), `sourceFiles` (the recursive `.ts`/`.tsx` walk)
    and `tagOffset` (the exact-tag boundary check) — the three readers the new clauses share"
  - "`.planning/phases/06-projetos-experi-ncia-contato/06-RENDERED-EVIDENCE.md` — R-1, R-1b, R-2,
    R-3, R-3b, R-4, R-5, R-6, R-7 and R-8, each as one command plus one observed value, each naming
    its port, its build mode and its limits; the harness rules with the `process_hazard`; the
    deferred section; the baseline-relative budget record; and the must-not-touch `git diff --stat`"
  - "the recorded baseline-versus-observed byte pair: `total` 61355 = 61355 (0 bytes moved), ceiling
    the spec-derived 61440"

affects:
  - 06-verification (`/gsd-verify-work 6` reads `06-RENDERED-EVIDENCE.md` as the phase's rendered
    surface rather than trusting this SUMMARY)
  - phase 7 (the three deferred Phase 8 effects are named in the evidence file's deferred section, so
    nothing is silently lost; the `#top` note keeps `WINDOWS.md` entry 16 unambiguous)
  - phase 8 (the same deferred section names `transitions[3]`, `transitions[4]` and `transitions[5]`
    with their spec keys)

actuals:
  tokens: 14570
  tasks: 2
  commits: 2
  # MEASURED from the plan ledger at SUMMARY-write time (#3968). The plan-metadata commit that
  # follows is deliberately separate.
  plan_head_before: 728efb4f175a73ed5690f0a1023f770a105aa6cd
  plan_head_after: 4076cfe6ebd950c8bf39bfbedfa1c38600b3e396

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "A probe clause that names the surface, not the directory: the cream/green colour prohibitions
      follow the panel a file renders on, so the footer's back-to-top leaf keeps the token the
      UI-SPEC mandates at 7.63:1 while the green tree is held to zero"
    - "A rendered read that derives its own scroll window from the source constants (`start: 'top 82%'`
      / `end: 'bottom 20%'`) instead of guessing sample offsets, and reports every sample so the
      reader sees the trace rather than a verdict"
    - "A sticky-travel derivation read out of the measurement itself (`containerHeight − cardHeight −
      the card's own offset`), which turns 'the card is pinned' into a number that can be zero"
    - "A Lenis instance detected by Lenis's own `lenis` class on `documentElement`, because the
      provider exposes no global handle — the discrimination a zero-instance negative needs"

key-files:
  created:
    - .planning/phases/06-projetos-experi-ncia-contato/06-RENDERED-EVIDENCE.md
  modified:
    - scripts/probe/phase-06-a11y.ts

key-decisions:
  - "The `text-muted-foreground` prohibition is surface-scoped, not tree-scoped. The plan's group (e)
    names `back-to-top.tsx` inside the prohibition, but that leaf renders the footer's third line on
    `--background`, where `06-UI-SPEC.md:327` and §3c mandate the token at 7.63:1 — and A14's own
    wording scopes the prohibition to 'the Experiência and Contato trees'. The clause therefore holds
    the cream tree and the green tree to zero and leaves the back-to-top leaf out of that one
    prohibition, while still holding it to the `text-muted-on-cream` ban. Recorded as deviation 1."
  - "R-1's 'card 04 is pinned' is falsified by measurement: card 04's sticky travel is **0px**, because
    the container's 2240px flow height is exactly `4 × 560` so the card's natural position at the
    container's end is already its declared `top: 390px`. The composition 0/130/260/390 is reached at
    exactly one scroll offset (4740) and card 04 reads 340 at the container's end-of-view (4790). No
    code was changed: the 2240px container is the value the spec names and the phase's own probe
    asserts. Recorded verbatim in the evidence file."
  - "R-2's 'each node flips active → past' holds for five of six nodes. Node 01's rail offset is 0 and
    the runtime rule is `p * railHeight >= offsets[i]`, so `0 >= 0` makes node 01 permanently `past`
    once the runtime runs — while the static path renders it `active` from the payload's own `node`
    field (confirmed by R-7's `[active ×4, past ×2]`). Recorded verbatim; the two sites are distinct
    by design (C10) and no file was changed."
  - "R-3b's 'the arrow's colour change survives at 120ms' is half-true: the colour change survives, but
    the reduce override sets only `[data-project-card]`'s `transition-duration`, so the arrow's own
    computed duration stays 0.25s. Recorded verbatim rather than corrected in a plan whose only
    writable file is the evidence document."
  - "The evidence file records three falsified expectations rather than rewriting the clauses that
    produced them. The plan's `<fails_when>` for the evidence clause is structural, so nothing was
    loosened; the honesty is the point (T-6-27)."

patterns-established:
  - "A rendered read that cannot distinguish 'the guard held' from 'the input was empty' says so in its
    limits and names the source clause that does distinguish them (R-8's zero `next/image` mounts
    paired with `phase-06-projects`'s guard-order clause)."
  - "A read that finds an out-of-scope artifact (R-6's Phase 4 `hero-pointer-overlay` layer painting to
    x=520) records it so the scan is not read as a clean sweep, without touching the file."

requirements-completed:
  - PROJ-01
  - PROJ-02
  - PROJ-03
  - PROJ-04
  - EXP-01
  - EXP-02
  - EXP-03
  - CONTACT-01
  - CONTACT-02
  - CONTACT-03

coverage:
  - id: E1
    description: "The phase's accessibility contract is enforced by one committed probe that grew
      rather than replaced its earlier groups: one heading per headed shell with the eyebrow never a
      heading, the ordered list with its nested conditional sub-role, the rail's parentage excluding
      the `<h2>`, the five decorative layers `aria-hidden`, the node unfocusable, zero `ring-tertiary`
      across 16 walked files, and the colour prohibitions with their four positive controls"
    requirement: PROJ-01
    verification:
      - kind: unit
        ref: "npm run probe#phase-06-a11y (the ten clause groups, all green)"
        status: pass
    human_judgment: false
  - id: E2
    description: "The sticky stack's container flow height is a read number, not an assumption: 2240px
      computed, `overflow: visible` on the shell and the container, the four offsets 0/130/260/390
      resolving at one scroll offset, and the 950px assembled footprint inside the declared 960px"
    requirement: PROJ-02
    verification:
      - kind: manual_procedural
        ref: "06-RENDERED-EVIDENCE.md R-1 (port 3611, production build)"
        status: pass
      - kind: unit
        ref: "npm run probe#phase-06-projects (the flow-height source clause)"
        status: pass
    human_judgment: true
    rationale: "`position: sticky` has no layout in an in-process harness; the computed container
      height is the trap's only honest detector and only a browser can produce it."
  - id: E3
    description: "The rail's fill reverses on scroll-up and the rail's ancestor chain carries no `<h2>`:
      `scaleY` 0 → 0.66 growing monotonically downward and decreasing on the way back, five of six
      nodes flipping `active` → `past` as the fill passes them, ancestors DIV → SECTION → BODY"
    requirement: EXP-03
    verification:
      - kind: manual_procedural
        ref: "06-RENDERED-EVIDENCE.md R-2 (port 3611, production build)"
        status: pass
      - kind: unit
        ref: "npm run probe#phase-06-timeline (the scaleY and single-trigger clauses)"
        status: pass
    human_judgment: true
    rationale: "A frame-by-frame scrubbed transform and its reversal are runtime facts; criterion 4 is
      explicitly about scroll-up."
  - id: E4
    description: "The card hover resolves to a −6px lift, an ink arrow with a 4px icon shift and a 1.04
      image scale over 250ms, with the pills staggering in per card group; under reduce only the arrow's
      colour change survives while the three transforms stay `none`"
    requirement: PROJ-04
    verification:
      - kind: manual_procedural
        ref: "06-RENDERED-EVIDENCE.md R-3 and R-3b (port 3611, production build)"
        status: pass
      - kind: unit
        ref: "npm run probe#phase-06-projects (the hover values, the capability gate, PILL_STAGGER)"
        status: pass
    human_judgment: true
    rationale: "`:hover` requires a pointer; `(hover: hover) and (pointer: fine)` cannot be evaluated in
      process."
  - id: E5
    description: "The email underline thickens 3px → 5px over 150ms (120ms under reduce) and the
      back-to-top lands at `window.scrollY` 0 on all three engine axes — a Lenis glide with the engine
      present, and the browser's own `#top` jump under reduce and with JavaScript disabled"
    requirement: CONTACT-02
    verification:
      - kind: manual_procedural
        ref: "06-RENDERED-EVIDENCE.md R-4 and R-5 (three axes)"
        status: pass
      - kind: unit
        ref: "npm run probe#phase-06-contact (the email-hover rule and the back-to-top ordering clause)"
        status: pass
    human_judgment: true
    rationale: "Computed style transitions and the engine's existence are runtime facts."
  - id: E6
    description: "At 320px the page does not overflow: `documentElement.scrollWidth` 320 with computed
      `overflow-x: visible` on `html` and `body`, the 28-character address breaking under
      `overflow-wrap: anywhere` at `scrollWidth` 280 ≤ `clientWidth` 280, the card body a single column
      and both rows wrapping"
    requirement: PROJ-02
    verification:
      - kind: manual_procedural
        ref: "06-RENDERED-EVIDENCE.md R-6 (port 3611, production build)"
        status: pass
    human_judgment: true
    rationale: "This is the UI-SPEC's declared `verification: backstop` — a held-out visual UI-state
      check, never a unit test."
  - id: E7
    description: "With JavaScript disabled the server output is the visible state: 4 cards, 6 `<li>` plus
      1 nested, 4 tinted placeholders, 0 `next/image` mounts, the fill at its natural full height and
      the payload's static 4/2 node split — and **no hydration signal is possible on that axis**"
    requirement: EXP-02
    verification:
      - kind: manual_procedural
        ref: "06-RENDERED-EVIDENCE.md R-7 (port 3611, production build)"
        status: pass
    human_judgment: true
    rationale: "There is no JavaScript to hydrate, so the limitation is stated rather than invented
      around."
  - id: E8
    description: "The clean-build phase gate is green at 24 probes with the byte line unmoved from the
      phase-start baseline, and every must-not-touch path is byte-untouched against `ba535cf`"
    requirement: CONTACT-03
    verification:
      - kind: integration
        ref: "rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe → ✓ all 24 probes passed"
        status: pass
      - kind: integration
        ref: "git diff --stat ba535cf..HEAD over the eight must-not-touch path groups and the seven HOLD probes → empty"
        status: pass
    human_judgment: false

# Metrics
duration: 21min
completed: 2026-10-18
status: complete
---

# Phase 6 Plan 05: The cross-section a11y clauses and the eight rendered reads Summary

**The phase's enforcement surface completed and its rendered evidence recorded: five cross-section
clause groups appended to `phase-06-a11y.ts` (the ordered list's shape, the rail's parentage, the
decorative `aria-hidden` set, the unfocusable node with the zero-`ring-tertiary` walk, and the
colour-token prohibitions with four positive controls), and `06-RENDERED-EVIDENCE.md` carrying R-1
through R-8 — the 2240px container that is the stack trap's only honest detector, the rail fill
reversing on scroll-up, the hover's three transforms and their reduced-motion override, the email's
3px → 5px underline, the back-to-top landing at 0 on three engine axes, the 320px aggregate backstop,
the no-JS axis and the zero `next/image` mounts — with the clean-build gate green at 24 probes and the
byte line unmoved at `total 61355`.**

## Performance

- **Duration:** 21 min
- **Started:** 2026-10-18T22:31:20Z
- **Completed:** 2026-10-18T22:52:00Z
- **Tasks:** 2
- **Files modified:** 2 (1 created, 1 edited)

## Accomplishments

- **The a11y probe grew rather than replaced.** `phase-06-a11y.ts` went from five clause groups to ten:
  every plan-06-01 group survives byte-unchanged, and the five plan-06-05 groups assert all nine
  required surfaces — `data-timeline-entry`, `data-timeline-rail`, `aria-hidden`, `tabIndex`,
  `ring-tertiary`, `text-muted-foreground`, `text-muted-on-cream`, `text-tertiary-foreground` and
  `dangerouslySetInnerHTML` — with `stripComments` before every count and a trailing-boundary match for
  the bare tokens.
- **The negative clauses are not vacuous.** Each colour prohibition is paired with the permitted pair
  it could be confused with: `text-muted-on-cream` reads 5 in `timeline-entry.tsx` and 2 in
  `experience.tsx`, `text-tertiary-foreground` reads 4 in `contact.tsx`, and `text-muted-foreground`
  reads 2 in `footer.tsx`. A scope that silently read nothing would fail on its own control.
- **The rail's parentage is asserted structurally.** `experience.tsx` places its `<h2>` at offset 1041
  and its `<Timeline>` mount at 1721, the mount's region carries no `<h2>`, `timeline.tsx` carries zero
  headings, and its `data-timeline-rail` marker reads exactly 1 — so the heading lives in a file with no
  rail and the rail lives in a file with no heading (A15, criterion 7).
- **The stack's structural trap is a measured number.** R-1 reads the container's computed height as
  **2240px** with `overflow: visible` on both the shell and the container, and derives each card's
  sticky travel out of that measurement — which is how the plan's expectation for card 04 was falsified
  rather than assumed.
- **The rail's reversal is read, not inferred.** R-2 samples the fill's computed matrix across the
  trigger's own derived window in both directions: `scaleY` climbs 0 → 0.11 → 0.2198 → 0.33 → 0.4396 →
  0.5499 → 0.66 downward and falls 0.5502 → 0.4399 → 0.3302 → 0.2201 → 0.1103 → 0.0002 back up.
- **Every engine axis of the back-to-top is read.** R-5 shows the Lenis glide (5816 → 2821 → 1050 →
  110 → 7 → 0 over ≈2s, `html.lenis` present) against the native jump under reduce (5815 → 0, no
  `lenis` class) and with JavaScript disabled (5815 → 0, no debug overlay, `sessionStorage` `null`).
- **The 320px backstop is read with its own counter-example.** `documentElement.scrollWidth` is **320**
  with `overflow-x: visible` on both `html` and `body`, and the read names the one Phase 4 decorative
  layer that paints to x=520 while contributing nothing to the scroll width — so the scan is not
  mistaken for a clean sweep.
- **The gate is green and the byte line is unmoved.** The canonical chain (`rm -rf .next && npx tsc
  --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe`) prints
  `✓ all 24 probes passed` and `phase-03-budget total 61355 ceiling 61440 headroom 85` — `total` equal
  to `06-budget-baseline.txt`, `ceiling` the spec-derived 61440.
- **Every must-not-touch path is byte-untouched against `ba535cf`.** The `git diff --stat` over
  `src/lib/motion`, `src/components/ui` (57 files), `docs/CONVENTIONS.md`, `package.json`,
  `pnpm-lock.yaml`, `src/hooks/use-cv-download.ts`, `src/components/download-cv-button.tsx` and
  `.planning/WINDOWS.md` is empty, as is the diff over the four HOLD probes and the three Phase 5 probes.

## Task Commits

Each task was committed atomically:

1. **Task 1: The a11y probe's cross-section clauses** — `28c9984` (test)
2. **Task 2: The eight rendered reads and the clean-build phase gate** — `4076cfe` (docs)

**Plan metadata:** the `docs(06-05)` commit that follows this file.

## Files Created/Modified

- `.planning/phases/06-projetos-experi-ncia-contato/06-RENDERED-EVIDENCE.md` — the phase's rendered
  surface: the `process_hazard` frontmatter, the four binding harness rules, the ten-read table, one
  section per read with its command and observed value as fenced blocks, three `### Falsified
  expectation` subsections, the deferred section, the baseline-relative budget record and the
  must-not-touch `git diff --stat` (630 lines)
- `scripts/probe/phase-06-a11y.ts` — five appended clause groups (6–10), the three shared readers
  (`bareOccurrences`, `sourceFiles`, `tagOffset`), the eight new file/directory constants, the header
  comment extended to enumerate all ten groups, and the summary line extended to print the new measured
  counts (357 insertions, 5 deletions — every plan-06-01 group byte-unchanged)

## Decisions Made

- **The `text-muted-foreground` prohibition is surface-scoped, not tree-scoped** (deviation 1). The
  plan's group (e) names `back-to-top.tsx` inside the prohibition, but the leaf renders the footer's
  third line on `--background` where `06-UI-SPEC.md:327` and §3c mandate the token at 7.63:1, and A14's
  own wording scopes the ban to "the Experiência and Contato trees". The clause holds the cream and
  green trees to zero, leaves the back-to-top leaf out of that one prohibition, and still holds it to
  the `text-muted-on-cream` ban — the same resolution 06-04's probe took.
- **Three falsified expectations are recorded rather than corrected.** R-1's card 04 (zero sticky
  travel), R-2's node 01 (permanently `past` on the runtime path) and R-3b's arrow duration (250ms, not
  120ms) each contradict part of the plan's expectation. No source file was changed: the values the
  phase claims are all reached, and this plan's only writable file is the evidence document.
- **The probe's summary line prints values, not a verdict.** `list`, `rail`, `decorative`, `focus` and
  `colours` are serialized whole, so a later reader sees the measured counts (and the four positive
  controls) rather than only `a11y-ok`.
- **The rendered reads name their own scroll windows.** R-1 derives its sample plan from the measured
  stack geometry and the declared offsets, and R-2 derives its window from `RAIL_FILL.start`/`end`
  (`top 82%` / `bottom 20%`) — so a re-take reads the same positions without a hand-tuned list.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The plan's `text-muted-foreground` prohibition was RED on the code the plan itself mandates**
- **Found during:** Task 1 (group (e), the first `phase-06-a11y` run)
- **Issue:** The plan's action asserts `text-muted-foreground` appears **zero** times across
  `src/components/sections/back-to-top.tsx`. That leaf carries the token on its only element
  (`className="inline-flex min-h-[var(--touch-target)] items-center text-mono-tiny text-muted-foreground"`),
  and the plan's own `must_haves` require it there: `06-UI-SPEC.md:327` and §3c name "Footer copyright,
  domain, **back-to-top**" for `--muted-foreground` / `--background` at 7.63:1, and UI-SPEC A14's own
  wording scopes the prohibition to "the Experiência and Contato trees". The mandated clause would have
  been RED on correct code and would have contradicted the UI-SPEC.
- **Fix:** The prohibition scope is the cream tree (`experience.tsx` + `src/components/experience/**`)
  and the green tree (`contact.tsx`, `contact-cv-action.tsx`, the two constants modules), with a
  whole-line comment on `GREEN_TREE` recording why the back-to-top leaf is outside that one prohibition.
  The leaf is still held to the `text-muted-on-cream` ban, and `footer.tsx` keeps its positive control.
  No source file was changed.
- **Files modified:** `scripts/probe/phase-06-a11y.ts`
- **Verification:** the probe prints its summary line and `a11y-ok`; `colours.mutedForegroundCream` and
  `colours.mutedForegroundGreen` both read 0 with all four controls ≥ 1.
- **Committed in:** `28c9984`

**2. [Rule 1 - Bug] My own probe's outer-`<li>` delimiter walk counted `<TimelineEntry` as a nested tag**
- **Found during:** Task 1 (group (b), the first `phase-06-a11y` run)
- **Issue:** A naive `balancedRegion('<Timeline', '</Timeline>')` matched `<TimelineEntry` as a second
  opening tag (it starts with `<Timeline`), so the depth counter never returned to zero and the walk
  failed with `the <Timeline at offset … is never closed` on a correct `experience.tsx`.
- **Fix:** Added `tagOffset(source, tag)`, which requires the character after the tag name to end it —
  a boundary check rather than an assumption about formatting — and replaced the balanced walk in group
  (b) with a `tagOffset` + `indexOf('</Timeline>')` slice. The balanced walk is kept where it is needed
  (group (a)'s nested `<ul>` inside the entry's own `<li>`, where the nested tag genuinely is a `<li`).
- **Files modified:** `scripts/probe/phase-06-a11y.ts`
- **Verification:** the probe prints `rail {"headingOffset":1041,"timelineOffset":1721,…}` and
  `a11y-ok`.
- **Committed in:** `28c9984`

**3. [Rule 3 - Blocking] The plan's second and fourth `<automated>` clauses could not be run through a shell script**
- **Found during:** Task 1 (running the plan's inline `node -e` clause verbatim)
- **Issue:** Both clauses embed a literal ` ``` ` inside their JavaScript (`/```/g`), so writing the
  plan's `<automated>` text to a shell script and running it with `bash` made the shell treat the
  backticks as command substitution — `unexpected EOF while looking for matching \`` and exit 2. The
  clause's own logic was never the problem.
- **Fix:** Unwrapped the `node -e "…"` payload into `.playwright-mcp/verify-evidence.cjs` and ran it
  with `node` directly, so no shell parses the backticks. The clause text is unchanged; only the
  invocation path differs. (The Task 1 clauses 1–3 and the Task 2 build clause have no backticks and ran
  through `bash` verbatim.)
- **Files modified:** none (harness-only)
- **Verification:** `node .playwright-mcp/verify-evidence.cjs` → *"the evidence file carries R-1..R-8
  plus the two sub-reads, each with a command, an observed value and its limits, the harness rules, the
  deferred section, the baseline-relative budget record and the must-not-touch check"*, exit 0.
- **Committed in:** n/a (harness-only)

**4. [Rule 1 - Bug] My own R-1 script assumed card 04 pins like cards 01–03**
- **Found during:** Task 2 (the first R-1 read)
- **Issue:** The first draft sampled five scroll fractions and reported the "best" match; it read
  `card01StillPinnedWhileCard04Pinned: false` because card 04 reads 340, not 390, at the container's
  end-of-view. The score-based end-state picker had also masked *why*.
- **Fix:** The script now derives the exact scroll offsets at which each card's `top` is first reached
  (`naturalTopAbs_i − offset_i`) and adds them to the sample plan, and it computes each card's
  `stickyTravelPx = containerHeight − cardHeight − itsOwnOffset` from the geometry it measured. That
  turns the surprise into a number: card 04's travel is **0**. The finding is recorded in the evidence
  file's `### Falsified expectation` subsection rather than hidden by a looser picker.
- **Files modified:** `.playwright-mcp/gsd-r1-stack.cjs` (harness-only; gitignored)
- **Verification:** the re-taken read prints `endState {"y":4740,"tops":[0,130,260,390],"score":0}` and
  `stickyTravel` with card 04 at 0.
- **Committed in:** n/a (harness-only)

---

**Total deviations:** 4 auto-fixed (3 bugs, 1 blocking) — 1 in the plan's own clause text, 2 in my
first-draft probe/harness code, 1 harness-invocation workaround.
**Impact on plan:** No scope creep and no loosened contract. Deviation 1 corrected a clause that was RED
on the code the plan itself mandates (and against the UI-SPEC); deviations 2 and 4 were my own
first-draft defects; deviation 3 was an invocation-path workaround that changed no clause text. Every
acceptance criterion and every mandated behaviour is unchanged, and no source file outside this plan's
`files_modified` was touched.

## Issues Encountered

- **The plan's group (e) named a file the UI-SPEC exempts** (deviation 1). Diagnosed by reading the
  leaf, then `06-UI-SPEC.md:327`/§3c and A14's own scope wording — never by relaxing a count.
- **`gsd_run` is not on `PATH` in this environment.** The `gsd` Code Mode surface exposes
  `gsd_invoke_command` / `gsd_read_state` / `gsd_write_state` but not the `query` verb family the
  executor protocol names, so the branch-safety assertion fell back to its five-name heuristic
  (`main` → protected) and `windows append` is unavailable. The orchestrator's `<sequential_execution>`
  block mandates normal commits on the main working tree in this mode — the same path 06-01 … 06-04 took
  — so both task commits and the metadata commit land on `main`. `WINDOWS.md` was **not** appended to
  (the verb is unavailable) and was **not** edited; no new defect was deferred, so no entry is owed, and
  the evidence file records that `WINDOWS.md` is read, never edited.
- **Port 3000 was occupied** (PID 48844), so the phase used **3611**; the server was terminated by PID
  read from the `netstat` entry for that port, and `next dev` was never started.

## Verification (run for real, in this environment)

- **Task 1's three automated clauses, each run verbatim from the plan:**
  `npx tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs --run-probe "$(pwd)/.next/gsd-probe/scripts/probe/phase-06-a11y.js" a11y` → the probe's ten-group summary line
  + `a11y-ok`; the inline structural clause → *"the a11y probe now asserts the list shape, the rail
  parentage, the decorative set, the unfocusable node, the ring token and the colour prohibitions with
  their positive controls"*; the baseline clause → *"24 probes green; the total equals the phase-start
  baseline and the ceiling is the spec-derived 61440: phase-03-budget total 61355 ceiling 61440 headroom
  85"*.
- **Task 2's two automated clauses:** the build + budget gate → the build printed `/en` and `/pt-BR`
  prerendered and the clause printed *"the phase gate is green: build ok, 24 probes passed, the total
  equals the phase-start baseline and the ceiling is the spec-derived 61440: phase-03-budget total 61355
  ceiling 61440 headroom 85"*; the evidence clause → *"the evidence file carries R-1..R-8 plus the two
  sub-reads, each with a command, an observed value and its limits, the harness rules, the deferred
  section, the baseline-relative budget record and the must-not-touch check"*.
- **The canonical clean-build chain, in order:** `rm -rf .next && npx tsc --noEmit && npm run lint &&
  npm run build && npx tsc -p tsconfig.probe.json && npm run probe` → `tsc` clean, `✔ No ESLint warnings
  or errors`, build green, **`✓ all 24 probes passed`**.
- **The eight reads, all taken** (none held out): R-1 (2240px / 950px / 0-130-260-390), R-1b (four cards
  in flow, `z-index: auto`), R-2 (monotonic `scaleY` and its reversal, no `<h2>` ancestor), R-3 (−6px,
  ink arrow, 4px icon, 1.04 image, the pill stagger trace), R-3b (0.12s, three transforms `none`, the
  colour change surviving), R-4 (3px → 5px, 0.15s / 0.12s), R-5 (three axes, all landing at 0), R-6
  (320 / `visible` / `anywhere` / 280 ≤ 280), R-7 (4 cards, 6 + 1 `<li>`, 4 placeholders, 0 `img`, no
  hydration signal possible) and R-8 (4 placeholders, 0 `next/image` mounts).
- **The final budget line:** `phase-03-budget total 61355 ceiling 61440 headroom 85` — **equal to the
  phase-start baseline** in `06-budget-baseline.txt` (`total 61355 ceiling 61440 headroom 85`). This
  plan touched no charged path; the only files it changed are `scripts/probe/phase-06-a11y.ts` and one
  `.planning/` document.
- **The must-not-touch check:** `git diff --stat ba535cf..HEAD` is empty over `src/lib/motion`,
  `src/components/ui`, `docs/CONVENTIONS.md`, `package.json`, `pnpm-lock.yaml`,
  `src/hooks/use-cv-download.ts`, `src/components/download-cv-button.tsx`, `.planning/WINDOWS.md` and the
  seven HOLD probes.
- **Final `npm run probe` line:** `✓ all 24 probes passed`, with `phase-03-raf` green (its belt
  media-query head still exactly 1), `phase-03-props` reporting exactly its two declared exception
  entries, and `phase-04-data` / `phase-03-primitives` / `phase-04-about` green at `0/0/0/0`.

## Known Stubs

None. The only file this plan created is a planning document, and the probe change adds assertions rather
than values. The three falsified expectations are recorded limits of the shipped tree, not stubs: the
phase's claims are all reached (the 2240px container, the four offsets, the fill's reversal, the hover's
transforms, the underline's 5px hover, the three-axis landing, the 320px fit, the zero mounts), and
nothing in the tree renders a placeholder or reads a value nothing writes.

## Threat Flags

None. The threats this plan's surface carries are the ones the plan's `<threat_model>` already names and
mitigates — T-6-27 (every rendered claim is a recorded measurement with its port, its build mode and its
limits, and three falsified expectations are recorded verbatim rather than smoothed), T-6-28 (the
must-not-touch `git diff --stat` result is stated rather than assumed, and the budget clause asserts the
same fact from the other direction), T-6-29 (R-1 reads the container's computed 2240px flow height, the
stack trap's only honest detector), T-6-30 (the harness header records the `process_hazard` and R-7
states that no hydration signal is possible on its axis) and T-6-31 (the three Phase 8 handoff effects
are named with their spec keys and the `#top` note is one sentence). T-6-SC holds: **this plan installed
nothing** and `package.json` / `pnpm-lock.yaml` are byte-untouched. No new network endpoint, auth path,
file-access pattern or schema change was introduced — the probe reads files as text and the reads are
observations, never inputs.

## Next Phase Readiness

- **The phase is plan-complete.** All five plans executed; the clean-build chain is green at **24**
  probes with the byte line unmoved, and the phase's rendered behaviours are recorded as
  `06-RENDERED-EVIDENCE.md` R-1 … R-8 rather than asserted.
- **`/gsd-verify-work 6` reads the evidence file**, not this SUMMARY. The eight reads, their commands,
  their observed values and their stated limits are all there, together with the three falsified
  expectations and the two `git diff --stat` records.
- **`06-VALIDATION.md` is seeded `nyquist_compliant: false`** and remains the honest value: every
  requirement has a green automated assertion for its structural half, and PROJ-02/03/04, EXP-02/03,
  CONTACT-02/03 and criterion 7 each have a rendered half no in-process harness can reach. `validate-phase`
  re-keys the per-task map to the five shipped plans.
- **Phase 7 inherits:** the footer's three chrome keys; the nav's own `download-cv-button.tsx`,
  untouched; the `#experiencia` CTA's `LENIS_ANCHOR_OFFSET` reconciliation (`WINDOWS.md` entry 16); and
  the `eyebrow` variant, now consumer-less but still declared with its `SPLIT_CONFIG_BY_VARIANT` entry.
- **Phase 8 inherits:** `transitions[3]`'s darken 0.6 + `clip-path inset` unmask + the last card's
  `+15%` pin extension (which R-1's zero-travel finding makes legible), `transitions[4]`'s rail
  `62% → 100%` continuation + the last node's `1 → 1.3 → 1` pulse, and `transitions[5]`'s footer-line
  stagger `0.06` — all three named in the evidence file's deferred section rather than silently lost.
- **No blocker.** The page's editorial arc is complete: all seven shells render their content, the suite
  is green at 24 probes, and the byte line is unmoved at `total 61355 / ceiling 61440 / headroom 85`.

---

## Self-Check: PASSED

- **Files exist:** `.planning/phases/06-projetos-experi-ncia-contato/06-RENDERED-EVIDENCE.md` present
  (630 lines, committed) and `scripts/probe/phase-06-a11y.ts` modified as listed (357 insertions, 5
  deletions).
- **Commits exist:** `28c9984` (Task 1) and `4076cfe` (Task 2), both ancestors of `HEAD`; the plan ledger
  `728efb4` counts exactly 2 commits to `4076cfe`.
- **Deletions:** `git show --first-parent --diff-filter=D --name-only` prints nothing for either commit.
- **Verify clauses:** all five `<automated>` blocks of the plan were run for real and exited 0.

---

*Phase: 06-projetos-experi-ncia-contato*
*Completed: 2026-10-18*

