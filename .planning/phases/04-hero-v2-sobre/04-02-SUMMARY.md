---
phase: 04-hero-v2-sobre
plan: 02
subsystem: ui
tags:
  [
    react-server-components,
    dom-attribute-contract,
    gsap,
    probe-harness,
    contract-reconciliation,
    motion-budget,
  ]

# Dependency graph
requires:
  - phase: 04-hero-v2-sobre
    plan: 01
    provides: the entrance leaf's `NAV_STAGGER_SELECTOR` read + descendant filter, the `z-85` curtain, the pre-paint `data-entrance` gate, the uncharged `hero-constants.ts` and the 15-probe harness
  - phase: 03-motion-scaffold-reveal-primitives
    provides: the probe module contract (`run()`/`fail()`/`stripComments`), the budget probe and the closed import allowlist
provides:
  - "`data-nav-item` on the header's six top-level chrome items across six files (attribute only) — real targets for the entrance's nav-stagger step"
  - "`scripts/probe/phase-04-entrance.ts` — the entrance surface pinned by six clauses (one timeline, one flag write, six spec-derived positions, the selector read, the `z-85` layer, the gate pair)"
  - "the `entrance` label appended to `run.cjs` PROBES (16, nothing replaced)"
  - "the reconciled `04-UI-SPEC.md` — F1–F5 closed in the contract itself"
affects: [04-03, 04-04, 04-05, 07-header-rework, 08-section-handoff]

# Actuals (#2632) — pairs with the plan's `estimate` (92000 tokens, confidence low).
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 11640
  tasks: 3
  commits: 3
  plan_head_before: beb7fe7c1b78e08dc28381578d0c0d89f60cab31
  plan_head_after: e6496ba1b566b9d7f7a45b9cbe69e89f9e3142d9

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "An attribute-only DOM contract: the entrance reads its nav targets through one exported selector constant, and each carrier gains a bare value-less attribute with no class/size/weight change, so Phase 7's rework can change classes while the hook survives"
    - "A probe clause reads its expectations out of the approved spec at run time (`entranceSequence.steps[].at` / `.what`) rather than transcribing them, so the assertion cannot drift from the spec"
    - "A built-output clause is paired with its source clause and prints its skip state rather than passing silently when no build is present (CONVENTIONS (f))"
    - "A design contract is reconciled in the contract itself — figures corrected, a supersession recorded at every mention, and unbound fallback-matrix cells bound as contract rows"

key-files:
  created:
    - scripts/probe/phase-04-entrance.ts
  modified:
    - src/components/ui/logo.tsx
    - src/components/sections/navbar.tsx
    - src/components/sections/navbar-link.tsx
    - src/components/language-switcher.tsx
    - src/components/download-cv-button.tsx
    - src/components/sections/header.tsx
    - scripts/probe/run.cjs
    - .planning/phases/04-hero-v2-sobre/04-UI-SPEC.md

key-decisions:
  - "The entrance's nav-stagger step is driven against an attribute-only contract (`data-nav-item`) — six carriers, one per file, no restyle (D-11)"
  - "The probe's built-css clause walks `.next/static/css` recursively, because the emitted stylesheet nests under `app/[locale]/` — a top-level-only read would have been RED on a correct build"
  - "The budget figure is retained and labelled the Phase-3 baseline with a forward note rather than overwritten — the live line (61102/338) legitimately drifted after 04-01"
  - "D-08's `MotionPathPlugin` supersession is recorded at every mention with both blockers (9203 B over on the artifact alone; 9792 B over with the token block; phase-03-raf's set-equality plugin assertion)"
  - "`src/lib/motion/fallback-matrix.ts` is deliberately untouched — both `entranceSequence` cells already exist, so the two unbound axes are UI-SPEC contract rows, not matrix edits"

patterns-established:
  - "Six additive carriers across six files, each placed before the props spread so a caller prop cannot clobber it"
  - "A probe whose negative clauses were shown RED against a deliberate mutant (`z-85` → `z-84`) before being trusted"

requirements-completed: [MOTION-03]

coverage:
  - id: D1
    description: "The header's six top-level chrome items each carry the additive `data-nav-item` attribute, with no class/size/weight/tracking change, so the entrance's nav-stagger step has real, declared targets"
    requirement: MOTION-03
    verification:
      - kind: unit
        ref: "node carrier-count clause → six data-nav-item carriers declared, one per file; class-intact clause → every class string intact"
        status: pass
      - kind: unit
        ref: "npm run probe → phase-04-entrance carriers 6"
        status: pass
    human_judgment: false
  - id: D2
    description: "The entrance's whole surface — one `useGSAP` timeline, one session-flag write, the six spec-derived positions, the `NAV_STAGGER_SELECTOR` read, the `z-85` curtain layer, the five removed violations, and the `data-entrance` gate as a source + built-output pair — is pinned by a committed probe that is green and was shown RED against a mutant"
    requirement: MOTION-03
    verification:
      - kind: unit
        ref: "npx tsc -p tsconfig.probe.json && node --conditions=react-server …run.cjs --run-probe <abs>/phase-04-entrance.js entrance → entrance-ok"
        status: pass
      - kind: unit
        ref: "npm run probe → ✓ all 16 probes passed, no -FAIL line"
        status: pass
      - kind: unit
        ref: "z-85 → z-84 mutant → ENTRANCE-FAIL 'must carry the declared curtain layer z-85 exactly once, measured 0' (RED captured, then restored)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The design contract names no figure, plugin or unbound axis that contradicts what the phase ships"
    requirement: MOTION-03
    verification:
      - kind: unit
        ref: "the 17-assertion contract clause → contract reconciled (baseline framed with a forward note, no MotionPath/Reworked row, no residual /35 alpha, token names match, both axes bound, 26-row accounting)"
        status: pass
      - kind: unit
        ref: "the fallback-matrix clause → both cells intact, still import-free; git diff shows only 04-UI-SPEC.md"
        status: pass
    human_judgment: false

# Metrics
duration: 9min
completed: 2026-10-17
status: complete
---

# Phase 4 Plan 02: Hero v2 & Sobre — the nav contract, the entrance probe and the reconciled contract Summary

**The entrance's nav-stagger step now has six declared attribute-only targets, the whole entrance surface is pinned by a committed probe shown RED against a mutant, and the design contract is reconciled so no row contradicts what the phase ships.**

## Performance

- **Duration:** ~9 min
- **Started:** 2026-10-17T19:14:26Z
- **Completed:** 2026-10-17T19:23:00Z
- **Tasks:** 3 / 3
- **Files modified:** 8 (1 created, 7 modified)

## Accomplishments

- The header's six top-level chrome items (logo span, nav pill root, nav-link `<li>`, language switcher root, CV button, header root) each carry a bare additive `data-nav-item` — **attribute only**, so the entrance's nav-stagger step has real targets and Phase 7's nav rework keeps the same hook (D-11).
- `scripts/probe/phase-04-entrance.ts` pins the entrance structurally: one `useGSAP` context, one `gsap.timeline(`, no self-started frame source, one session-flag write invoked from the timeline callback, the six `ENTRANCE.*AtS` positions + `curtainMs` read out of `docs/mockup-spec.json` at run time, the `NAV_STAGGER_SELECTOR` read and the constant's single-quoted literal, `z-85` once with `bg-background`/`data-curtain` and zero removed violations, and the `data-entrance` gate as a source + built-output pair.
- The harness grew from 15 to **16** probes with nothing replaced; the suite is `✓ all 16 probes passed`.
- The design contract is reconciled in the contract itself: the budget figure is labelled the **Phase-3 baseline** with a forward note, D-08's `MotionPathPlugin` supersession is recorded at every mention, the `fallbackMatrix` axes are bound as rows, and the UI-considerations accounting is corrected.

## Task Commits

Each task was committed atomically:

1. **Task 1: The six nav carriers — one additive attribute, no restyle** — `55fac04` (feat)
2. **Task 2: The entrance probe — pin the timeline, the gate, and the curtain layer** — `ad67c31` (feat)
3. **Task 3: Reconcile the design contract with what the phase ships** — `e6496ba` (docs)

**Plan metadata:** this summary's own docs commit (`docs(04-02): complete … plan`)

## Files Created/Modified

- `scripts/probe/phase-04-entrance.ts` — **created**: the six-clause entrance probe (text-only reads, spec-derived positions, a recursive built-css walk, a one-line house-style summary)
- `src/components/ui/logo.tsx`, `src/components/sections/navbar.tsx`, `src/components/sections/navbar-link.tsx`, `src/components/language-switcher.tsx`, `src/components/download-cv-button.tsx`, `src/components/sections/header.tsx` — the six additive `data-nav-item` carriers, each before the props spread
- `scripts/probe/run.cjs` — one appended `entrance` entry after the two Phase 4 entries
- `.planning/phases/04-hero-v2-sobre/04-UI-SPEC.md` — the F1–F5 reconciliation

## Decisions Made

- **Attribute-only carriers, six across six files.** Each `data-nav-item` is placed before `{...props}` where the file spreads props, so a caller-supplied prop cannot clobber it. No class, size, weight, tracking or prop-order change (the class strings are byte-intact — asserted).
- **The probe's built-css clause walks `.next/static/css` recursively.** The emitted stylesheet nests under `app/[locale]/layout.css`, so a top-level-only `readdirSync` found zero `.css` files and would have been RED on a correct build. The recursive walk is the faithful reading of "at least one emitted `.css` file contains `data-entrance`".
- **The budget figure is retained, not overwritten.** `60953 / 487` stays as the labelled **Phase-3 baseline** with a forward note naming the post-edit landing (low 61100s; 04-01's live line `61102 / 338`), because 04-02 runs after 04-01 and the live figure legitimately drifted.
- **`fallback-matrix.ts` is untouched.** Both `entranceSequence.lowEnd` ("skip curtain") and `entranceSequence.noJs` ("content visible immediately") cells already exist; the two previously unbound axes are UI-SPEC contract rows, and the file stays import-free.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The Task 2 quick-command clause invoked the probe runner with an unresolvable relative path**

- **Found during:** Task 2 (the entrance probe)
- **Issue:** the plan's first `<automated>` clause runs `node … scripts/probe/run.cjs --run-probe .next/gsd-probe/scripts/probe/phase-04-entrance.js entrance`. Node treats `.next/…` as a **bare specifier** (neither absolute nor `./`-prefixed), so it searches `node_modules` and the child fails to resolve the module. `run.cjs`'s own `main()` never hits this because it passes an absolute `path.join(PROBE_DIR, …)`. This is the same clause-form defect 04-01 recorded as its deviation 1.
- **Fix:** invoked the same child with an absolute path (`"$(pwd)/.next/gsd-probe/scripts/probe/phase-04-entrance.js"`), the invocation form `run.cjs` itself uses. The probe logic was untouched — a clause bug, not an implementation bug (critical_notes 8).
- **Files modified:** none (verification-only change)
- **Verification:** `entrance-ok` with the printed summary; `npm run probe` → `✓ all 16 probes passed`
- **Committed in:** n/a (no source change)

---

**Total deviations:** 1 auto-fixed (blocking, verification-form)
**Impact on plan:** No scope creep. The plan executed as written; the single deviation is a verification-form repair to the plan's own quick-command clause, identical in kind to 04-01's.

## Issues Encountered

- **The probe's first draft read the curtain duration out of the wrong spec field.** `entranceSequence.steps[0].at` is `"0.0s"`; the `700ms` lives in `steps[0].what`. The first run failed with `ENTRANCE-FAIL could not read … curtain duration out of the spec's own string "0.0s"` — the probe's own bug, fixed before the first green. The spec is still read as data at run time; only the field was wrong.
- **The built-css clause's first draft did not recurse.** `.next/static/css` held only a nested `app/[locale]/layout.css`, so a flat read found no `.css` files and threw. Fixed with a recursive walk (see Decisions).
- **`z-85 → z-84` RED capture.** The mandated mutant confirmed the curtain-layer clause is load-bearing: `ENTRANCE-FAIL … must carry the declared curtain layer z-85 exactly once, measured 0`, then restored. Recorded as the negative clause's proof.

## Known Stubs

None. This plan introduces no stub, no placeholder and no unwired data path — it adds a DOM attribute, a probe and contract prose. The `phase-04-entrance` probe's built-css half prints a skip state (never a silent pass) only when no build is present, which is the documented per-task path, not a stub.

## Verification Evidence

**Canonical clean-build chain** (order matters — `next build` wipes `.next/`, which holds the probe output):

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
```

- `npx tsc --noEmit` — clean
- `npm run lint` — `✔ No ESLint warnings or errors`
- `npm run build` — `✓ Compiled successfully`; both `/[locale]` entries prerendered (`/pt-BR`, `/en`), 12.6 kB
- `npm run probe` — **`✓ all 16 probes passed`**, no `-FAIL` line

**Budget (D-06):**

```
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 5104 (raw 13936)
phase-03-budget total 61102 ceiling 61440 headroom 338 (own files 8)
```

**Entrance probe line:**

```
phase-04-entrance positions [0,0.5,0.7,1.1,1.3,1.6] carriers 6 layer z-85 built-css 3 file(s) carry the gate
```

## Next Phase Readiness

- The entrance's nav-stagger step is now assertable and survives Phase 7's nav rework unchanged: the six carriers are attribute-only and the leaf reads one exported constant.
- The entrance surface is structurally pinned, so a regression in the timeline shape, the flag write, the six positions, the selector, the `z-85` layer or the `data-entrance` gate turns the suite RED.
- **Carried forward, both still open in `.planning/WINDOWS.md`:** entry 12 (`--dash-photo` tree-shaken for its raw-SVG consumer — 04-04) and entry 13 (the `[data-hero-cue]` element the 1.6s step targets — lands with the pointer/breath expansion, 04-03). This plan did not touch either; it corrected the contract's placeholder row to name the SVG mechanism and `--border-width-hairline`, which is what 04-04 must now implement.

---

*Phase: 04-hero-v2-sobre*
*Completed: 2026-10-17*

## Self-Check: PASSED

- FOUND: `scripts/probe/phase-04-entrance.ts`
- FOUND: `scripts/probe/run.cjs` (entrance entry appended)
- FOUND: `.planning/phases/04-hero-v2-sobre/04-UI-SPEC.md` (reconciled)
- FOUND: `55fac04` (Task 1 commit, ancestor of HEAD)
- FOUND: `ad67c31` (Task 2 commit, ancestor of HEAD)
- FOUND: `e6496ba` (Task 3 commit, ancestor of HEAD)
- MEASURED: `commits: 3` via `git rev-list --count beb7fe7..HEAD` (ledger base `plan_head_before: beb7fe7`)
