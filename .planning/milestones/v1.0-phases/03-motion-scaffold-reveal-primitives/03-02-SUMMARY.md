---
phase: 03-motion-scaffold-reveal-primitives
plan: 02
subsystem: tooling
tags: [probe, verification, gsap, lenis, scrolltrigger, budget, ease-registry, animated-properties, gzip]

requires:
  - phase: 03-motion-scaffold-reveal-primitives
    plan: 01
    provides: the provider (`src/providers/motion-provider.tsx`), the closed ease registry, the token module, and the five declared artifact paths the budget probe sums
provides:
  - "`scripts/probe/phase-03-raf.ts` — the one-loop counts, the positional destroy-on-reduced-motion assertion, the two listener pairs, the two-name plugin allowlist, the single trigger-defaults application, the src-wide zero counts, and the closed five-name ease registry (ROADMAP criterion 4)"
  - "`scripts/probe/phase-03-budget.ts` — the ≤60 KB artifact-sum assertion against a ceiling read from the spec, paired with the seven-entry import allowlist"
  - "`scripts/probe/phase-03-props.ts` — the animated-property allowlist with its closed, reason-bearing two-entry exception list"
  - "the three appended `run.cjs` PROBES entries (label `raf`, `budget`, `props`), after the seven inherited Phase 2 entries"
affects: [03-03, 03-04, 03-05, 04, 05, 06, 07, 08]

tech-stack:
  added: []
  patterns:
    - "A text-only probe: counts taken on comment-stripped text, a balanced-delimiter parser over call arguments and object literals, and expectations read from `docs/mockup-spec.json` at run time rather than transcribed"
    - "A byte budget measured from declared artifacts with a fixed gzip level, paired with an import-allowlist subset clause so the number means 'the motion layer's bytes' (CONVENTIONS (f))"
    - "An animated-property rule expressed as a positive allowlist of properties plus a declared non-property config-key set, with the tree-wide violating-file set compared by set equality to a closed exception list"

key-files:
  created:
    - scripts/probe/phase-03-raf.ts
    - scripts/probe/phase-03-budget.ts
    - scripts/probe/phase-03-props.ts
  modified:
    - scripts/probe/run.cjs

key-decisions:
  - "The `raf` probe reads the spec as data (`node:fs` + `JSON.parse`) rather than importing it as a module, so its import surface is literally only `node:fs` and `node:path` — the task's own acceptance criterion — while still reading the ease table at run time, never transcribing it."
  - "The `props` probe's 'the walk found all three motion-layer paths' is implemented as: the declared path set is exactly three; a declared path that exists on disk must yield at least one file; and a path not yet created is reported in the probe output rather than silently dropped. `src/components/motion/` is created by Plan 03 (wave 3) and is legitimately absent at wave 2, so the literal disk-existence reading would have been red on a correct tree. The clause hardens automatically the moment the directory lands (the mutant evidence below exercises exactly that hardening)."
  - "The animated-property exception list is exactly two pre-existing entries — `src/components/ui/text-fill.tsx` (its tween drives an SVG clip-rectangle height) and `src/components/ui/number-ticker.tsx` (its tween target is a local numeric proxy object) — declared as debt and deliberately not 'fixed'."
  - "The `props` extraction is a documented parser over the balanced call arguments (gsap.to/from/fromTo/set/timeline heads, plus a timeline variable's own method calls bound from `gsap.timeline(` in the same file, so `Array.from(` can never be mistaken for a tween), never a regular expression over whole files."
  - "Two RED captures beyond the plan's two mandated mutants (Task 2's and Task 3's) were taken — one for the `raf` one-loop count and the sixth-ease closure, and one for the `props` tree-wide set equality from outside the motion layer — so that every new probe is shown load-bearing rather than only the two the plan named."

requirements-completed: [MOTION-01, MOTION-07]

duration: 18 min
completed: 2026-10-17
status: complete

actuals:
  tokens: 12050
  tasks: 3
  commits: 3

commits: 3
plan_head_before: 52f8515ea2cc47b4e016c0caac3fd861afc1a1c3
plan_head_after: cfda6e8e9de5ea4bf970a4eea8f20c1cfc8cd889
---

# Phase 3 Plan 02: Motion Enforcement Surface Summary

**Three text-only probes turn the phase's prohibitions into falsifiable assertions — the one-loop wiring and the closed five-name ease registry, the ≤60 KB artifact-sum budget with its seven-entry import allowlist, and the animated-property allowlist with a closed two-entry exception list — and every new probe is shown RED against a mutant before it is trusted.**

## Performance

- **Duration:** 18 min
- **Tasks:** 3
- **Files modified:** 4 (3 created, 1 modified)
- **Commits:** 3

## Accomplishments

- `scripts/probe/phase-03-raf.ts` asserts, on comment-stripped text, exactly one engine construction, one ticker subscription, one lag-smoothing **disable** call, one frame-step handoff, one scroll-event subscription to the scroll-trigger update, one fonts-resolved subscription and one trigger-recompute refresh call — plus the positional destroy-on-reduced-motion clause, the two listener pairs, the two-name plugin allowlist, the single trigger-defaults application against the named constant, the src-wide zero counts, and the closed ease registry read against the spec.
- `scripts/probe/phase-03-budget.ts` reads the budget sentence from `docs/mockup-spec.json` at run time, sums gzip-9 of the five declared artifacts plus the comment-stripped concatenation of the three motion-layer paths, prints the third-party subtotal, the normalised and raw own-module figures, the total, the ceiling and the headroom, and bounds the number with a subset assertion over the motion layer's own external import set.
- `scripts/probe/phase-03-props.ts` declares the animated-property allowlist, the non-property config-key set and the closed two-entry exception list, walks tween-config object literals across `src/`, and asserts the tree-wide violating-file set equals the exception list by set equality.
- `scripts/probe/run.cjs` gains exactly three entries appended after the seven Phase 2 entries, with the (inert) resolution condition recorded once.
- `npm run probe` ends green with all ten probes: the seven inherited Phase 2 labels plus `raf`, `budget` and `props`.

## Task Commits

Each task was committed atomically:

1. **Task 1: `phase-03-raf`** — `1d7e321` (test)
2. **Task 2: `phase-03-budget`** — `9e41475` (test)
3. **Task 3: `phase-03-props`** — `cfda6e8` (test)

**Plan metadata:** _(the docs commit that carries this SUMMARY, STATE.md and ROADMAP.md)_

## Files Created/Modified

- `scripts/probe/phase-03-raf.ts` — created; directive-free, imports only `node:fs`/`node:path`, exports `run`
- `scripts/probe/phase-03-budget.ts` — created; directive-free, imports `node:fs`/`node:path`/`node:zlib`, exports `run`
- `scripts/probe/phase-03-props.ts` — created; directive-free, imports only `node:fs`/`node:path`, exports `run`
- `scripts/probe/run.cjs` — modified; +6 lines (three appended entries with one shared comment block); the seven Phase 2 entries are byte-unchanged

## Verification Evidence

### The plan-level gate

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npm run probe
```

- `npx tsc --noEmit` → exit 0, no output. ✓
- `npm run lint` → `✔ No ESLint warnings or errors`. ✓
- `npm run build` → `✓ Compiled successfully`. ✓
- `npm run probe` → `✓ all 10 probes passed` (`tracer`, `career`, `presentation`, `content`, `criteria`, `failure`, `boundary`, `raf`, `budget`, `props`). ✓

Run three times (once per task, after clearing `.next`), green each time.

### Task 1 — `phase-03-raf` measured counts

```
phase-03-raf counts {"new Lenis(":1,"gsap.ticker.add(":1,"lagSmoothing(0)":1,"lenis.raf(":1,
"lenis.on('scroll', ScrollTrigger.update)":1,"document.fonts.ready":1,"ScrollTrigger.refresh()":1,
"addEventListener('change'":1,"removeEventListener('change'":1,"addEventListener('load'":1,
"removeEventListener('load'":1}
phase-03-raf plugins ["ScrollTrigger","SplitText"]
phase-03-raf eases {"registry":["entrance","ui","handoff","magnetic","soft"],
"spec":["entrance","ui","handoff","magnetic","soft"],"withCss":["entrance","ui"]}
```

The `lagSmoothing(0)` clause counts the disable form only; the cleanup's restore is
`lagSmoothing(LAG_SMOOTHING_MS, LAG_SMOOTHING_FRAMES)` — a differently-shaped second call the clause
deliberately does not count. The destroy clause is positional: the provider's reduced-motion branch
contains `lenisRef.current?.destroy()`, returns early, and adds no ticker entry.

### Task 2 — `phase-03-budget` measured numbers

```
phase-03-budget artifact node_modules/lenis/dist/lenis.min.js 5413
phase-03-budget artifact node_modules/gsap/dist/gsap.min.js 28232
phase-03-budget artifact node_modules/gsap/dist/ScrollTrigger.min.js 17861
phase-03-budget artifact node_modules/gsap/dist/SplitText.min.js 3439
phase-03-budget artifact node_modules/@gsap/react/dist/index.js 1053
phase-03-budget spec sentence "motion layer <= 60KB gz total (Lenis 3KB + GSAP core + tree-shaken plugins)"
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 1536 (raw 3728)
phase-03-budget total 57534 ceiling 61440 headroom 3906 (own files 3)
phase-03-budget external specifiers ["gsap","gsap/ScrollTrigger","gsap/SplitText","lenis","react"]
```

| Figure | Bytes |
|---|---|
| Third-party subtotal (five declared artifacts) | **55,998** |
| Own-module total, comment-stripped (the requirement) | **1,536** |
| Own-module total, raw (diagnostic) | 3,728 |
| Total | **57,534** |
| Ceiling (60 KB × 1024, parsed from the spec) | 61,440 |
| Headroom | **3,906** |

**Headroom is 3,906 bytes — 6.36% of the ceiling, so above the five-percent line.** The three own
files currently measured are `src/lib/motion/eases.ts`, `src/lib/motion/tokens.ts` and
`src/providers/motion-provider.tsx`; the reveal primitives and the debug overlay are not yet written,
so the residual will shrink as Plans 03 and 04 land. If it ever falls under five percent, the first
thing to reduce is the two constant modules' prose: `tokens.ts`'s header already says it is kept
prose-lean on purpose because the budget probe charges its comment-stripped bytes. The third-party
subtotal is fixed (the pinned artifacts), so the only lever is the phase's own modules — and the
comment-stripping normalisation already excludes the cheapest-to-cut bytes, which means the next lever
is a smaller provider, not more comments.

### Task 3 — `phase-03-props` declared exception list and measured result

```
phase-03-props declared motion-layer path not yet created (Plan 03, wave 3): src/components/motion
phase-03-props motion-layer files ["src/lib/motion/eases.ts","src/lib/motion/tokens.ts",
"src/providers/motion-provider.tsx"] — zero violating keys
phase-03-props tree-wide violating files [{"file":"src/components/ui/number-ticker.tsx","keys":["val"]},
{"file":"src/components/ui/text-fill.tsx","keys":["height","height"]}]
```

The declared exception list — exactly two entries, each with a reason:

| Path | Offending key(s) | Reason |
|---|---|---|
| `src/components/ui/text-fill.tsx` | `height` | the SVG clip-rectangle fill component: its tween drives a clip rectangle height (an SVG clip geometry animation, not a box layout animation), pre-dating this phase and owned by the entrance-sequence rework in the next phase |
| `src/components/ui/number-ticker.tsx` | `val` | the counter component: its tween target is a local numeric proxy object feeding a text formatter, not a DOM element geometry |

Both are declared debt and were deliberately **not** modified. The tree-wide violating-file set
equals the declared exception list exactly (set equality, not containment).

### RED-mutant captures (five, all with a clean re-run after the revert)

**1. `raf` — a sixth ease added to the registry (ROADMAP criterion 4):**

```
RAF-FAIL the ease registry key set vs the spec ease table: expected exactly {entrance, handoff,
magnetic, soft, ui}, measured {entrance, handoff, magnetic, scrub, soft, ui} — unexpected scrub
✗ 1/8 probe(s) failed: raf
```

**2. `raf` — a second ticker subscription (the double-tick criterion 1 forbids):**

```
RAF-FAIL the ticker subscription: expected 1 occurrence of "gsap.ticker.add(" on comment-stripped
text, measured 2
✗ 1/8 probe(s) failed: raf
```

**3. `budget` — an out-of-allowlist specifier in a motion-layer file (`import { z } from 'zod'` in
`src/providers/motion-provider.tsx`):**

```
BUDGET-FAIL the motion layer declares module specifiers outside the allowlist: zod — allowlist
{lenis, gsap, gsap/ScrollTrigger, gsap/SplitText, @gsap/react, react, class-variance-authority}
✗ 1/9 probe(s) failed: budget
```

**4. `props` — a geometry key in a throwaway module under the motion-layer components path
(`src/components/motion/__probe-mutant.tsx` with `gsap.to(el, { width: '50%', duration: 1 })`):**

```
PROPS-FAIL the motion layer animates a property outside the allowlist:
src/components/motion/__probe-mutant.tsx (width)
✗ 1/10 probe(s) failed: props
```

**5. `props` — a geometry key outside the motion layer (`src/components/sections/__probe-mutant.tsx`
with `gsap.to(el, { marginTop: 10, duration: 1 })`), proving the tree-wide set-equality clause and
that the exception list cannot swallow a new violation:**

```
PROPS-FAIL the violating-file set vs the declared exception list: expected exactly
{src/components/ui/number-ticker.tsx, src/components/ui/text-fill.tsx}, measured
{src/components/sections/__probe-mutant.tsx, src/components/ui/number-ticker.tsx,
src/components/ui/text-fill.tsx} — unexpected src/components/sections/__probe-mutant.tsx
✗ 1/10 probe(s) failed: props
```

Clean re-run after each revert: `✓ all 10 probes passed`. Capture 5 also uses `marginTop`, which is
outside the four named geometry words — direct evidence that the allowlist form is total rather than a
four-word search.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The `props` "all three motion-layer paths found" clause cannot be a literal disk-existence check at wave 2**

- **Found during:** Task 3
- **Issue:** the plan's Task 3 asserts "the walk found all three" motion-layer paths, and its
  `<fails_when>` includes "the three declared motion-layer paths are not all found". But
  `src/components/motion/` is created by Plan 03, which is **wave 3** (`depends_on: [03-01, 03-02]`),
  and this plan is wave 2 — so at Task 3 execution the directory legitimately does not exist. The
  literal reading is therefore red on a correct tree, and would fail every task verify in the plan.
  The plan itself acknowledges the clause "hardens as Plans 03–05 land files".
- **Fix:** the probe asserts (a) the declared path set is exactly three; (b) a declared path that
  **exists on disk** must yield at least one file, so a walker bug that silently empties an existing
  path is caught; and (c) a path not yet created is printed as `declared motion-layer path not yet
  created (Plan 03, wave 3)` rather than silently dropped. This preserves the stated intent (a
  silently empty path cannot make the motion-layer clause vacuous) and hardens automatically once
  Plan 03 lands the directory — mutant capture 4 exercises exactly that hardening, because it plants
  a module there and the motion-layer clause fires on it.
- **Files modified:** `scripts/probe/phase-03-props.ts`
- **Verification:** `npm run probe` green; mutant capture 4 shows the motion-layer clause firing on a
  file under `src/components/motion/`.
- **Committed in:** `cfda6e8`

### Design choices (recorded, not defects)

**2. The `raf` probe reads the spec as data rather than importing it**

- **Found during:** Task 1
- **Issue:** Task 1's acceptance criterion says the probe "imports only `node:fs`/`node:path`", while
  the Phase 2 precedent (`phase-02-content.ts`) imports `../../docs/mockup-spec.json` as a module.
  The two cannot both hold literally.
- **Fix:** the spec is read with `readFileSync` + `JSON.parse` from `process.cwd()`, so the probe's
  import surface is literally only `node:fs` and `node:path` while the ease table is still read at run
  time and never transcribed. Documented in the probe header.
- **Files modified:** `scripts/probe/phase-03-raf.ts`
- **Verification:** `npx tsc -p tsconfig.probe.json` and `npx tsc --noEmit` green; the ease-registry
  set equality passes against the spec read at run time.
- **Committed in:** `1d7e321`

**3. Three extra RED captures beyond the plan's two mandated mutants**

- **Found during:** Tasks 1–3
- **Issue:** the plan mandates failure evidence for Task 2's and Task 3's assertions only. The
  executor brief additionally requires each new probe to be shown RED before its assertion is trusted.
- **Fix:** capture 1 (sixth ease) and capture 2 (second ticker subscription) cover `raf`; capture 5
  (a geometry key outside the motion layer) covers the `props` tree-wide set-equality clause, which
  the plan's own mutant (capture 4, under the motion-layer path) does not reach because the
  motion-layer clause fires first.
- **Files modified:** none (throwaway mutants, created and removed)
- **Verification:** each capture's RED output is recorded above, each followed by a green re-run.
- **Committed in:** n/a

---

**Total deviations:** 1 auto-fixed (blocking) + 2 recorded design choices.
**Impact on plan:** None on scope. Deviation 1 is forced by a wave-ordering defect in the plan's own
text; it preserves the clause's intent and hardens automatically. Deviations 2 and 3 are
evidence-quality improvements with no shipped-artefact effect beyond the probe files themselves.

## Known Stubs

None. Every probe reads live source and live artifacts; no placeholder, no hardcoded empty value, and
no unwired data source. `src/components/motion/` being absent is a **declared forward dependency**
(Plan 03, wave 3), not a stub — the `props` probe prints it as such and hardens the moment it exists.

## Threat Flags

None. No new network endpoint, auth path, file-access pattern or schema change. The probes read
`src/**` as text and `node_modules` artifacts from disk; they never evaluate or load the motion layer
(T-3-05 mitigated by design), and the budget's bounded artifact set plus the import allowlist are the
T-3-06 mitigation the plan named.

## Issues Encountered

- The `raf` and `props` probes read `docs/mockup-spec.json` and the whole of `src/` through
  `process.cwd()`, which `scripts/probe/run.cjs` sets to the repository root for every child process
  — confirmed working under all ten probes.
- The mutant runs required no `next build`, because `run.cjs` compiles only `scripts/probe/**/*.ts`
  (`tsconfig.probe.json`) and the probes read `src/` as text; a mutant planted under `src/` is never
  type-checked by the probe compile.

---

*Phase: 03-motion-scaffold-reveal-primitives*
*Completed: 2026-10-17*

## Self-Check: PASSED

- Created files on disk: `scripts/probe/phase-03-raf.ts`, `scripts/probe/phase-03-budget.ts`,
  `scripts/probe/phase-03-props.ts`, `.planning/phases/03-motion-scaffold-reveal-primitives/03-02-SUMMARY.md`
  — all FOUND.
- Modified file on disk: `scripts/probe/run.cjs` — FOUND.
- Task commits reachable from HEAD: `1d7e321`, `9e41475`, `cfda6e8` — all FOUND.
- `run.cjs` diff over the plan window: 6 added lines, **0 removals** — the seven Phase 2 entries are
  byte-unchanged.
- Measured commit count for this plan: `git rev-list --count 52f8515..HEAD` → **3** — the three task
  commits inside the recorded window `plan_head_before..plan_head_after`. This SUMMARY's own metadata
  commit lands **after** that window by design.
- Plan-level gate re-run after the last commit: `npx tsc --noEmit`, `npm run lint`, `npm run build`,
  `npm run probe` → all green, `✓ all 10 probes passed`.
