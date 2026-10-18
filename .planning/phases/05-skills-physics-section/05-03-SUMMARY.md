---
phase: 05-skills-physics-section
plan: "03"
subsystem: physics
tags:
  - matter-js
  - physics-engine
  - nextjs
  - probes
  - dependency-install

requires:
  - phase: 05-skills-physics-section
    provides: 05-01's section shell, the client leaf's ticker/observer seams, and `skills-constants.ts` (every engine number declared but unread)
  - phase: 03-motion-scaffold-reveal-primitives
    provides: the probe runner, the tree-wide `requestAnimationFrame(` ban, the budget probe's three charged paths and closed import allowlist, the module-contract precedent (`physics-registry.ts`)

provides:
  - "`matter-js` ^0.20.0 (runtime dependency) and `@types/matter-js` ^0.20.2 (devDependency), installed behind the recorded OK package-legitimacy audit"
  - "`src/lib/physics/pile-engine.ts` — a pure, config-injected, DOM-free engine (exports `createEngine`, `EngineConfig`, `BodySeed`, `WorldBounds`, `EngineMaterial`, `PileEngine`, `PileMouse`)"
  - "`ENABLE_SLEEPING` and `SKILLS_ENGINE_CONFIG` in `src/components/skills/skills-constants.ts` — the one injected config, 27 seeds derived from `TILE_PRESENTATION`"
  - "`src/lib/physics/pile-engine.ts` appended to `tsconfig.probe.json`'s `include`"
  - "the engine clauses in `scripts/probe/phase-05-pile.ts` (clauses 9–12)"

affects:
  - 05-04 (the guarded dynamic import, the observer, the ticker, the impulse — reads `createEngine`, `SKILLS_ENGINE_CONFIG`, the mouse object and the four step/setBounds/impulse/clamp handle methods)
  - 05-05 (the rendered reads: the drop, the pile, the 45fps figure)
  - phases 6-8 (any later phase touching the motion budget or the skills shell)

actuals:
  tokens: 6424
  tasks: 2
  commits: 2
  # MEASURED from the plan ledger at SUMMARY-write time (#3968): the two per-task commits
  # (`0e24375`, `8d45f91`). The plan-metadata commit that follows is deliberately separate.
  plan_head_before: a59954bb926093f415f9c2ad632de1a2d57c3517
  plan_head_after: 8d45f91e9242689d2520d7c941af9a91942d5c57

tech-stack:
  added:
    - "matter-js ^0.20.0 — the 2D rigid-body solver (runtime dependency)"
    - "@types/matter-js ^0.20.2 — the type definitions (devDependency)"
  patterns:
    - "A pure engine module that owns no number: its whole configuration arrives as one injected `EngineConfig`, so the dependency arrow points components → lib and the module is require-able in process"
    - "A hand-built mouse-shaped object the leaf owns, instead of `Mouse.create(element)` — the two listeners `Mouse.create` install call `preventDefault()` and would freeze Lenis and native touch scrolling"
    - "A behaviourally-proven wall set: no body escapes the floor or walls over 600 steps, and an above-box seed falls — proving the absence of a ceiling rather than counting `isStatic`"
    - "A per-task commit that lands the `tsconfig.probe.json` include in the same commit as the module it compiles"

key-files:
  created:
    - src/lib/physics/pile-engine.ts
  modified:
    - package.json
    - pnpm-lock.yaml
    - tsconfig.probe.json
    - src/components/skills/skills-constants.ts
    - scripts/probe/phase-05-pile.ts

key-decisions:
  - "`enableSleeping: true` (the A2 assumption-delta decision): `Engine.create` defaults the flag to `false` and `Sleeping.update` is `sleepThreshold`'s only reader, so the spec's declared `sleepThreshold: 60` would be a value no code reads — the failure class `phase-03-primitives.ts` clause 12 exists to catch. The flag also lets the D-16 impulse wake a settled pile."
  - "The release cap is `THROW_VELOCITY_CAP_MATTER_UNITS` (=== 20), not the spec's literal `1200`: `Body.getSpeed` is px per `Body._baseDelta` (`1000/60` ms), so `1200 × (1000/60) / 1000` = 20 is the value the clamp compares against, and `Body.setSpeed` preserves direction."
  - "`Mouse.setScale` is not used — the leaf computes world coordinates itself (`(clientX − rect.left) / k`). This is a recorded substitution of the UI-SPEC's *mechanism*, not its intent ('a grab lands where the visitor pressed at every width'), which the hand-built mouse preserves."
  - "The walls are **three** static bodies (left / right / floor) with **no ceiling**, derived from the box's inner rect minus `FLOOR_INSET_PX` — a ceiling would trap the tiles the drop spawns above the box."
  - "`Matter.Runner` is banned and `Matter.Render`/`<canvas`/`devicePixelRatio` are absent: the engine exposes `step(deltaMs)` and is *called* by the leaf's own ticker, so `DPR_CAP` keeps having no rendering subject."
  - "The engine's mouse is typed `PileMouse` (a structural type with `sourceEvents`/`wheelDelta`, which `@types/matter-js`'s `Mouse` does not declare) and cast once at the `MouseConstraint.create` call — never `any`."

patterns-established:
  - "A third-party solver is wrapped behind a config-injected module with a symmetric `destroy()`, so the section's leaf owns every DOM write and the engine owns none"
  - "A package's own source is the authority on its units and defaults: the velocity unit, the `enableSleeping` gate, the `Mouse.create` listener pair and the `Runner` frame source were each read from `matter-js@0.20.0`, not recalled"

requirements-completed:
  - SKILLS-03

coverage:
  - id: D1
    description: "`matter-js` ^0.20.0 is a runtime dependency and `@types/matter-js` ^0.20.2 a devDependency, behind the recorded OK legitimacy audit and with no blocking checkpoint"
    requirement: SKILLS-03
    verification:
      - kind: unit
        ref: "the package-split clause: matter-js under dependencies, @types/matter-js under devDependencies, both resolved from the lockfile"
        status: pass
      - kind: manual_procedural
        ref: "the four registry checks recorded below (exact names, repository links, stable versions, hasInstallScript false)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The pile engine is a pure, config-injected, DOM-free module outside every charged path, importing matter-js and types only"
    requirement: SKILLS-03
    verification:
      - kind: unit
        ref: "the engine purity clause: matter-js only, three static walls, a hand-built mouse, zero Runner/Render/canvas/Mouse.create/@-motion imports"
        status: pass
      - kind: unit
        ref: "scripts/probe/phase-05-pile.ts — clause 12 (the engine's own source by text)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The engine builds 27 bodies and exactly three static walls, owns a hand-built mouse constraint, steps only when called, and tears down symmetrically"
    requirement: SKILLS-03
    verification:
      - kind: unit
        ref: "scripts/probe/phase-05-pile.ts — clause 10 (getBodyCount 27, setBounds keeps 27, impulse leaves a non-zero force.y, destroy runs) and clause 11 (the walls hold over 600 steps, no ceiling)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The injected `EngineConfig` lives in the constants module, type-imported only, with no runtime dependency; the byte line is unmoved"
    requirement: SKILLS-03
    verification:
      - kind: unit
        ref: "the engine-config clause: every §3b engine constant present, config types type-imported, no bare package specifier"
        status: pass
      - kind: unit
        ref: "scripts/probe/phase-03-budget.ts — `total 61355 / ceiling 61440 / headroom 85`, equal to the phase-start baseline"
        status: pass
    human_judgment: false

duration: 13 min
completed: 2026-10-18
status: complete
---

# Phase 5 Plan 03: Skills Physics Section Summary

**The milestone's one new runtime dependency landed and the pile engine was built as a pure, config-injected, DOM-free module: `matter-js` 0.20.0 solves 27 bodies inside three static walls with a hand-built mouse and no frame source of its own, the committed probe constructs a real engine in process and reports `bodies 27`, and the motion-layer byte line did not move.**

## Performance

- **Duration:** 13 min
- **Started:** 2026-10-18T02:02:46Z
- **Completed:** 2026-10-18T02:15:28Z
- **Tasks:** 2 (both `auto`)
- **Files modified:** 6 (1 created, 5 modified)

## Accomplishments

- **The install is recorded, not paused.** `matter-js` 0.20.0 (runtime) and `@types/matter-js` 0.20.2 (dev) are installed behind the seam's `OK` verdict for both — so no `checkpoint:human-verify` was inserted (the `lenis` precedent's checkpoint existed only because `lenis` returned `SUS` and forced a mitigation choice). The four registry checks are recorded below.
- **The engine is pure and number-free.** `src/lib/physics/pile-engine.ts` imports `matter-js` (named) and types only — never `@/lib/motion`, never `@/components/`, never React, never a frame source. Its whole configuration arrives as one injected `EngineConfig` assembled in `skills-constants.ts`, so the dependency arrow points components → lib and the module is require-able in the probe process.
- **Four matter-js findings changed what the module contains, each read from the package's own source rather than recalled.** `Matter.Runner` is banned (its `_onNextFrame` *is* a raw `requestAnimationFrame`); the velocity unit is px per `1000/60` ms, so the spec's `1200px/s` cap is **20** matter units; `enableSleeping` is set `true` because it is the only thing that gives the declared `sleepThreshold: 60` a reader; and the mouse is a plain object the leaf owns, because `Mouse.create(element)` adds `wheel`/`touchmove` listeners that both `preventDefault()` and would freeze Lenis and native touch scrolling.
- **The walls are proven behaviourally, not counted.** A second synthetic engine starts one seed **above** the box, steps 600 times, and asserts no body's `position.y` exceeds the box height or its `position.x` leaves `[0, width]` — while the above-box seed's `position.y` *increased*, proving there is no ceiling and the drop can fall.
- **The budget did not move.** Every new file landed outside the three charged motion-layer paths, `src/lib/motion/tokens.ts` gained nothing, and `matter-js` was never added to `DECLARED_ARTIFACTS` or the closed import allowlist.

## Task Commits

Each task was committed atomically:

1. **Task 1: The install, its recorded legitimacy evidence, and the pure engine module** - `0e24375` (feat)
2. **Task 2: The injected engine configuration, and the probe clauses that prove the engine in process** - `8d45f91` (feat)

**Plan metadata:** (this SUMMARY + STATE.md + ROADMAP.md — the following docs commit)

## Files Created/Modified

- `src/lib/physics/pile-engine.ts` — **new (243 lines).** The pure engine: `createEngine(config)` returning `step` / `setBounds` / `impulse` / `clampReleaseVelocities` / `getBodies` / `getBodyCount` / `destroy` / `mouse`. Three static walls from the box inner rect minus `floorInsetPx`, no ceiling; a hand-built `PileMouse` with `sourceEvents`/`wheelDelta`; the full symmetric teardown matter-js does not provide.
- `src/components/skills/skills-constants.ts` — **modified (+56 lines).** `ENABLE_SLEEPING` (true), the 27 `BodySeed`s derived from `TILE_PRESENTATION` in `TILE_ORDER` order (angle converted once to radians), and `SKILLS_ENGINE_CONFIG` — the one injected `EngineConfig`. The engine types are `import type` only; the module keeps its zero-runtime-dependency surface.
- `scripts/probe/phase-05-pile.ts` — **modified (+195 lines).** Clauses 9–12: the engine constants' values, the engine constructed and exercised in process (`getBodyCount` 27, the four non-throwing calls, the impulse's non-zero `force.y`), the walls-hold/no-ceiling behaviour, and the engine's own source by text. The log line now reports `bodies 27` and `walls 3`.
- `tsconfig.probe.json` — **modified (additive).** `src/lib/physics/pile-engine.ts` appended to `include` in the same commit as the module.
- `package.json`, `pnpm-lock.yaml` — **modified.** `matter-js` in `dependencies`; `@types/matter-js` in `devDependencies`.

## The install — recorded legitimacy evidence

The seam returned **`OK` for both packages** (`05-RESEARCH.md` §Package Legitimacy Audit), so no blocking checkpoint was inserted. The four registry checks, re-run and recorded:

| Check | `matter-js` | `@types/matter-js` |
|---|---|---|
| **Exact name** (no Python/Rust homonym) | `matter-js` | `@types/matter-js` |
| **Version** (`latest` dist-tag, not a pre-release) | `0.20.0` | `0.20.2` |
| **Repository** | `git+https://github.com/liabru/matter-js.git` | `https://github.com/DefinitelyTyped/DefinitelyTyped.git` |
| **Install-script field** | `hasInstallScript: false` (absent) | `hasInstallScript: false` (absent) |

**Measured cost (an unmeasured dependency):** `node_modules/matter-js/build/matter.min.js` = **83,476 B raw / 25,919 B gzip -9**. It is **never** added to `DECLARED_ARTIFACTS` (a fixed 5-path list) nor to `IMPORT_ALLOWLIST`; the probe's header calls its number "a bounded measurement of the motion layer's declared inputs, never the shipped bundle size" (D-02). For context: 25,919 B gz is roughly 316× the phase-start 85 B of motion-layer headroom and ~42 % of the 60 KB motion ceiling on its own.

## Baseline vs observed budget

| | Line |
|---|---|
| **Baseline** (`.planning/phases/05-skills-physics-section/05-budget-baseline.txt`, captured in 05-01) | `phase-03-budget total 61355 ceiling 61440 headroom 85` |
| **Observed at each task's gate** (final `npm run probe`) | `phase-03-budget total 61355 ceiling 61440 headroom 85` |

**Unmoved.** The install added no source bytes to a charged path, `src/lib/motion/tokens.ts` gained nothing, and `matter-js` is not measured by the probe at all. The `total` is asserted **relative to the phase-local baseline** (the probe's gzip output is zlib-version-sensitive), never against an absolute literal; the `ceiling` is the spec-derived constant (`60KB` × 1024).

## Decisions Made

- **`enableSleeping: true` — the A2 assumption-delta decision (derived → chosen).** The spec declares `sleepThreshold: 60`; `Engine.create` defaults `enableSleeping` to `false` and `Sleeping.update` is the threshold's only reader, so without the flag the declared value is read by nothing. The choice makes the spec value live; it is recorded in the module header at the `Engine.create` call site and asserted by `phase-05-pile` (`ENABLE_SLEEPING === true` and the literal `enableSleeping` in the engine's create options). The orchestrator accepted this on the user's behalf (A2).
- **The matter-unit conversion.** `THROW_VELOCITY_CAP_MATTER_UNITS` (=== 20) is the value the clamp compares against, because `body.speed` is px per `1000/60` ms. A literal `1200` would cap nothing (the pile's release speeds are single digits). `Body.getSpeed`/`Body.setSpeed` preserve direction, so the throw's angle is unchanged.
- **The `Mouse.setScale` → leaf world-space substitution (recorded).** The UI-SPEC §The world layer prescribes `Mouse.setScale(mouse, { x: 1/k, y: 1/k })`, which assumes `Mouse.create`'s element-relative coordinate capture. With a hand-built mouse the leaf computes world coordinates itself (`(clientX − rect.left) / k`). This substitutes the *mechanism* and preserves the *intent* ("a grab lands where the visitor pressed at every width"); it is 05-04's write site.
- **The engine's mouse is a structural type, not `Matter.Mouse`.** `@types/matter-js`'s `Mouse` requires an `element` and does not declare `sourceEvents`; the engine's `PileMouse` declares `sourceEvents`/`wheelDelta` (which `MouseConstraint._triggerEvents` reads) and is cast once at the `MouseConstraint.create` call — never `any`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The repo is pnpm-managed; npm's arborist crashes on its `node_modules` layout**
- **Found during:** Task 1 (the install), the plan's first `<verify>` step
- **Issue:** The plan's verify and `files_modified` assume npm (`npm install matter-js`, `package-lock.json`). This repo is **pnpm-managed**: it carries `pnpm-lock.yaml`, a `.pnpm` store layout and a `.npmrc` with `public-hoist-pattern`. `npm install matter-js` exited non-zero with an arborist crash — `TypeError: Cannot read properties of null (reading 'matches')` at `Link.matches` / `PlaceDep.pruneDedupable` — because npm cannot reconcile the pnpm-symlinked tree. No `node_modules/matter-js` and no `package-lock.json` were produced. This is a **tool mismatch, not a package problem**: `npm view matter-js` and `npm view @types/matter-js` both resolved the correct packages, and the legitimacy audit had already returned `OK` for both.
- **Fix:** Installed with the repo's actual package manager: `pnpm add matter-js` (→ `dependencies`) and `pnpm add -D @types/matter-js` (→ `devDependencies`). The same legitimate packages were installed from the same registry — **no alternative or differently-named package** was substituted. The plan's verify *intent* (matter-js under `dependencies`, `@types/matter-js` under `devDependencies`) is satisfied and the package-split clause passes; only the tool changed. `package-lock.json` in the plan's file list is `pnpm-lock.yaml` in fact.
- **Files modified:** `package.json`, `pnpm-lock.yaml`
- **Verification:** the package-split clause prints `matter-js ^0.20.0 installed; @types/matter-js ^0.20.2 installed as a devDependency`; `require('matter-js')` resolves in Node; `npx tsc --noEmit`, `npm run lint`, `npm run build` and all 19 probes green.
- **Committed in:** `0e24375` (Task 1 commit)

**2. [Rule 3 - Blocking] `gsd_run` is not on this shell's PATH; state handlers reached through the SDK tool**
- **Found during:** setup (state load) and again at SUMMARY time.
- **Issue:** Every `gsd_run query …` invocation in the plan's and executor's contracts returns nothing in this environment (`command -v gsd_run` → not found), so the named state verbs could not be run as written. The `windows append` ledger verb is unavailable for the same reason.
- **Fix:** Used the equivalent `tools.gsd.gsd_invoke_command` route for the state/roadmap handlers, and plain `git` for the commits the SDK's `commit` verb would have made. No file content was affected. Identical to 05-01's and 05-02's third deviation.
- **Verification:** `gsd_run`-free, the same handlers reported the phase's state/roadmap as present.
- **Committed in:** n/a (process only)

---

**Total deviations:** 2 (both blocking by Rule 3)
**Impact on plan:** One is a package-manager mismatch (npm → pnpm) with no effect on the installed artifacts; one is environmental. Neither changed the plan's architecture, its file set, or a locked decision. No scope creep — the guarded dynamic import, the observer, the ticker, the drag wiring and the impulse remain 05-04's work.

### Recorded, not a deviation

- **The engine's `bodyCount` config field is declared but not read by the engine's logic.** `createEngine` builds exactly `config.seeds.length` bodies (the plan's own mandate), so `bodyCount` is the declared ceiling rather than a driver; the type carries it and `SKILLS_ENGINE_CONFIG` sets it to `BODY_COUNT` (27). It is asserted as a value by `phase-05-pile`, so it is not a stub.
- **The probe's synthetic seeds use a 9×3 grid, not the real `TILE_PRESENTATION`.** The probe builds its own 27-seed config (the plan's "27 seeds on a grid") and reads only the real `MATTER_CONFIG` / `BODY_SIZE_PX` / `FLOOR_INSET_PX` values from the constants module; the real seeds are exercised indirectly through `SKILLS_ENGINE_CONFIG`'s `seeds.length === 27` assertion. The drop choreography (real seeds → spawn points) is 05-04's.
- **Prettier reformatted the staged files.** `lint-staged`'s `prettier --write` ran in both pre-commit hooks (LF → CRLF on Windows). Formatting only; the suite was re-run after each commit and every probe-visible count is unchanged.

## Issues Encountered

- **Commits land on `main`, by design.** `workflow.use_worktrees: false` and every prior phase's task commit (04-01 … 05-02) is on `main`; the orchestrator dispatched this plan as a sequential executor on the main working tree. The worktree-only protected-branch assertion does not apply — no worktree exists and the project's own history establishes `main` as the sequential target.
- **Two pre-existing modified files were left untouched.** `.planning/phases/03-…/03-VERIFICATION.md` and `.planning/phases/04-…/04-VERIFICATION.md` were already dirty in the working tree before this plan started; they are outside this plan's scope and were deliberately not staged (scope boundary), exactly as in 05-01 and 05-02.
- **The probe suite's coupling to the engine's types is real.** Including `pile-engine.ts` in `tsconfig.probe.json` makes the whole suite depend on its types (`run.cjs` aborts on a non-zero `tsc`), which is why the engine's own `npx tsc --noEmit` is the primary gate. T-5-20 accepts this coupling with that basis.

## Known Stubs

| Stub | File | Reason |
|---|---|---|
| `FIRST_DROP_STAGGER_MS`, `FPS_FLOOR`, `DPR_CAP`, `TILE_HOVER_LIFT_PX`, `IMPULSE_SESSION_KEY`, `SKILL_ICON_SLUGS` remain declared and read by nothing at this boundary | `src/components/skills/skills-constants.ts` | Deliberate and plan-authorized: §3b requires every number and key the phase introduces to have **one home** now, so 05-04 (the drop stagger, the impulse flag, the lifecycle) and 05-05 (the fps read) read them rather than re-declaring them. `ENABLE_SLEEPING` **left this list** in this plan — it now has both a consumer (`SKILLS_ENGINE_CONFIG`) and an assertion. |

**No stub in this plan prevents its goal from being achieved.** The engine is fully wired and proven in process; the table above lists only the leaf-side configuration that is 05-04/05-05's work by design.

## Threat Flags

| Flag | File | Description |
|------|------|-------------|
| threat_flag: none-new | — | No security-relevant surface beyond the plan's `<threat_model>` was introduced. T-5-14 is discharged by the recorded `OK` audit and the four registry checks; T-5-15 by the engine purity clause (matter-js + types only); T-5-16 by the synthetic-config `getBodyCount() === 27` clause; T-5-17 by the engine's `Matter.Runner`/`requestAnimationFrame(` absence and the re-asserted tree-wide clause; T-5-18 by the `Mouse.create(` absence and the hand-built mouse; T-5-19 by the engine carrying no secret, URL, environment read or logging. |

## User Setup Required

None — no external service configuration required. This plan's one install (`matter-js` + `@types/matter-js`) is behind the recorded `OK` legitimacy audit and carries no blocking checkpoint.

## Traceability note (read before trusting the requirement checkbox)

`requirements.mark-complete` marks **SKILLS-03** complete because this plan's frontmatter declares it. Read literally that is accurate for the engine's *construction* — the pure module, the 27 bodies, the three walls, the hand-built mouse, the release clamp and the symmetric teardown all exist and are proven in process. It does **not** yet mean the pile is interactive: the guarded dynamic import, the `IntersectionObserver` load trigger, the fixed-delta accumulator on the shared ticker, the pointer→world wiring, the once-per-session impulse and the leaf's `transform` writes are **plan 05-04's** work. SKILLS-03's *rendered* half (a visitor actually grabbing and throwing a tile) is 05-05's read.

## Next Phase Readiness

- **Ready for 05-04** (the guarded dynamic import, the lifecycle, the drag, the impulse): `createEngine`, `EngineConfig`, `SKILLS_ENGINE_CONFIG`, the `PileMouse` object and the four handle methods exist and are proven; `src/lib/physics/` is outside every charged path; `phase-05-pile` already proves the engine builds 27 bodies and tears down cleanly in process. The leaf's ticker and observer seams are intact.
- **Owed to 05-05:** the rendered reads — the drop, the settled pile, a drag and throw, and the ≥45 fps-under-4×-CPU-throttle figure (`FPS_FLOOR` is declared and unverified; `05-RESEARCH.md` §The 45 fps claim gives the exact command and the honest fallback).
- **No blockers.**

---

*Phase: 05-skills-physics-section*
*Completed: 2026-10-18*

## Self-Check: PASSED

- `src/lib/physics/pile-engine.ts` — FOUND
- `src/components/skills/skills-constants.ts` — FOUND
- `scripts/probe/phase-05-pile.ts` — FOUND
- `tsconfig.probe.json` — FOUND
- commit `0e24375` — FOUND (ancestor of HEAD)
- commit `8d45f91` — FOUND (ancestor of HEAD)
