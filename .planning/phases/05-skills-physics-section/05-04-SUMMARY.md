---
phase: 05-skills-physics-section
plan: "04"
subsystem: physics
tags:
  - matter-js
  - physics-engine
  - intersection-observer
  - gsap-ticker
  - lifecycle
  - fallback
  - probes

requires:
  - phase: 05-skills-physics-section
    provides: 05-01's box, world layer, 27 tile nodes, the one `scale(k)` write and the ticker/observer seams; 05-02's pills, dim and hint; 05-03's `createEngine` handle, `SKILLS_ENGINE_CONFIG` and the hand-built `PileMouse`
  - phase: 03-motion-scaffold-reveal-primitives
    provides: the provider's one `gsap.ticker` loop and `usePrefersReducedMotion()`, the probe runner, the tree-wide `requestAnimationFrame(` ban, the budget probe's charged paths, the registry module
  - phase: 01-foundations-design-system
    provides: the semantic tokens, `--touch-target`, the shell contract and the 768px boundary

provides:
  - "the guarded engine load in `src/components/skills/gravity-box.tsx`: one `shouldLoadEngine` predicate, one `import('@/lib/physics/pile-engine')` call site inside its braces, one `IntersectionObserver` at 200px"
  - "the fixed-delta accumulator on the provider's ticker (`step`), the frame-0 handover and the staggered drop (`teleportBody`, `advanceDrop`)"
  - "the pause/resume/destroy lifecycle (`startLoop`/`stopLoop`/`destroy`) with `setPhysicsBodyCount(27 | 0)` and the seeded-style restore (`restoreTile`)"
  - "the pointer interaction: four paired listeners over the leaf-owned mouse, `clampReleaseVelocities(THROW_VELOCITY_CAP_MATTER_UNITS)`, the hover lift and the `TILE_Z.dragged`/`TILE_Z.rest` stacking writes"
  - "the once-per-session exit impulse (`fireExitImpulse`) with its read → apply → write guard order"
  - "`scripts/probe/phase-05-fallback.ts` (eleven clause groups) and the `phase-05-pile` clause 13"
  - "the appended `PROBES` entry in `scripts/probe/run.cjs` (19 → 20)"

affects:
  - 05-05 (the rendered reads: M-3's zero engine requests per axis, M-9's 45fps figure — the engine now actually loads, drops, drags and destroys)
  - phases 6-8 (any later phase touching the motion budget, the skills shell or the handoff trigger)

actuals:
  tokens: 13393
  tasks: 3
  commits: 3
  # MEASURED from the plan ledger at SUMMARY-write time (#3968): the three per-task commits
  # (`d8b7c97`, `c825fda`, `d092f2a`). The plan-metadata commit that follows is deliberately separate.
  # `tokens` is chars/4 over the realized diff (52,307 added + 1,264 removed chars = 53,571).
  plan_head_before: 2dbe11587b9c90690d7315cbecbd2f4e6a322273
  plan_head_after: d092f2ac6b23d5f5f03a2b7687a8c323ab346862

tech-stack:
  added: []
  patterns:
    - "A structurally-provable lazy boundary: one pure predicate, one dynamic-import call site, and the call site asserted by character offset between the guard's braces"
    - "A fixed-delta accumulator that reproduces `Matter.Runner.tick`'s semantics without `Matter.Runner`, driven from the host's existing ticker"
    - "A jump-free static→live handover: the frame-0 transform writes and the static-offset clears in one synchronous block, so no intermediate state can paint"
    - "A per-frame write budget of exactly one `transform` per tile, with the hover lift composed into that same string rather than a second tween"
    - "A lifecycle whose every subscription is a declared `attach*`/`detach*` pair, and whose destroy path restores the server-rendered state"

key-files:
  created:
    - scripts/probe/phase-05-fallback.ts
  modified:
    - src/components/skills/gravity-box.tsx
    - scripts/probe/phase-05-pile.ts
    - scripts/probe/run.cjs

key-decisions:
  - "The engine handle exposes no position setter and `pile-engine.ts` is outside this plan's file set, so the drop's teleport is a transcription of `Body.setPosition` + `Body.setAngle` in the leaf (`teleportBody`) — read from `matter-js@0.20.0` `src/body/Body.js:484-544`, with a single narrow narrowing for the `positionPrev`/`anglePrev` fields `@types/matter-js` omits. The alternative (a second `import('matter-js')` from the section) was rejected: it would put the solver in the leaf's bundle and give the phase two lazy boundaries."
  - "The observer stays **connected** after the load and drives the pause/resume/impulse signal — the *load* fires once behind a `loaded` guard. This is the reconciliation of the UI-SPEC's 'firing once' with its own next row ('the same observer's `ratio === 0`'), and it is why `observer.disconnect()` appears once, in the destroy path, rather than in the callback."
  - "`startLoop` requires a live `engineApi`: a paused-or-not-yet-loaded engine must not report `BODY_COUNT` through the registry. This is what makes the `?debug=1` readout's `bodies 27` true only while the pile is actually running (a paused engine is not a live engine)."
  - "The impulse landed in Task 2, not Task 3: Task 2's own `<verify>` runs `phase-05-fallback`, which asserts the impulse's guard order, so the impulse had to exist by Task 2's commit. Task 3 contributed the drag/hover/liveness/stacking clauses."
  - "`MAX_FRAME_DELTA_MS` (1000/30, the phase's own declared constant) is the accumulator's frame clamp — `Matter.Runner` uses 1000/15, but that value is not declared here and inventing it would coin a second constant. The constant therefore left the 'declared and unread' list."
  - "The five paired `attach*`/`detach*` closures are four pointer pairs plus **one** viewport pair (`visibilitychange` + `resize`), so both document/window subscriptions have a declared pair without adding a sixth."
  - "Destroying below 768px is **one-way**: `destroy()` disconnects the observer, so growing the viewport back leaves the static pile rather than resurrecting the engine. That is `dragSystem.lifecycle[2]`'s own reading ('destroy the engine below 768px') and keeps the lifecycle free of a reload path."

patterns-established:
  - "A third-party library's own source is the authority on its internals: the accumulator's three bounds, the velocity unit, the `Mouse.create` listener pair, `Runner`'s frame source and the two transforms a teleport needs were each read from `matter-js@0.20.0`, not recalled"
  - "A once-per-session side effect is written as read → apply → write, so the guard order is greppable and a non-physics session never consumes the flag"
  - "A component that owns a third-party engine owns its whole teardown: every subscription is a declared pair and the destroy path restores the server-rendered state"

requirements-completed:
  - SKILLS-03
  - SKILLS-04
  - SKILLS-06

coverage:
  - id: D1
    description: "One `shouldLoadEngine({ reducedMotion, viewportPx })` predicate reads the provider's `usePrefersReducedMotion()` and `PHYSICS_MIN_VIEWPORT_PX`, and the single `import('@/lib/physics/pile-engine')` call site sits syntactically inside that guard's braces — asserted by character offset, with zero occurrences of the literal anywhere else under `src/`"
    requirement: SKILLS-04
    verification:
      - kind: unit
        ref: "scripts/probe/phase-05-pile.ts — clause 13 (one call site, zero elsewhere, one guard, the offset between the braces, the predicate's single `!reducedMotion &&` conjunction)"
        status: pass
      - kind: unit
        ref: "the plan's lifecycle inline clause — `one guarded import inside the predicate, one observer at 200px, one ticker pair, the accumulator, the staggered drop cursor, and no second frame source`"
        status: pass
    human_judgment: false
  - id: D2
    description: "The engine steps from the provider's existing `gsap.ticker` through a fixed-delta accumulator; `Matter.Runner` and `requestAnimationFrame(` are absent tree-wide and the provider-scoped ticker count is untouched"
    requirement: SKILLS-04
    verification:
      - kind: unit
        ref: "scripts/probe/phase-05-fallback.ts — clause 6 (zero `requestAnimationFrame(` / `Matter.Runner` / `Runner.create` across all of `src/`)"
        status: pass
      - kind: unit
        ref: "scripts/probe/phase-03-raf.ts — the provider's one-loop counts and the tree-wide frame-source ban stay green"
        status: pass
    human_judgment: false
  - id: D3
    description: "The handover is one-way, idempotent and jump-free: all 27 transforms from the bodies' seeded rest positions and the static `left`/`bottom` zeroed in one synchronous block, then the drop lifts each tile above the box `FIRST_DROP_STAGGER_MS` apart from the same step loop"
    requirement: SKILLS-03
    verification:
      - kind: unit
        ref: "the teleport validation (scratch, deleted): 27 bodies, position/vertices/bounds in sync, no velocity added, repeatable, falls and settles inside the box, and the 27-tile staggered drop ends with every body inside the box"
        status: pass
      - kind: unit
        ref: "scripts/probe/phase-05-pile.ts — clause 10/11 (the engine builds 27 bodies, `setBounds` keeps 27, the walls hold over 600 steps)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Pause on the observer's `ratio === 0` and on `document.visibilitychange` → hidden; resume on the reverse; destroy on a resize below 768px and on unmount, with the full symmetric teardown and every tile's seeded inline styles restored"
    requirement: SKILLS-04
    verification:
      - kind: unit
        ref: "the plan's teardown inline clause — `pause/resume on visibility and ratio, resize recomputes bounds without re-dropping, and every subscription has a symmetric removal` (addEventListener 7 / removeEventListener 7)"
        status: pass
      - kind: unit
        ref: "scripts/probe/phase-05-fallback.ts — clause 3 (`getPhysicsBodyCount()` reads 0 with the registry seeded from the declared constant)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Drag and throw through matter-js's own `MouseConstraint` driven by a mouse object the leaf owns: world-unit coordinates, `button`/`sourceEvents`, one release clamp in matter units, no `Mouse.create(` and no manual `MouseConstraint.update(`"
    requirement: SKILLS-03
    verification:
      - kind: unit
        ref: "scripts/probe/phase-05-fallback.ts — clause 8 (five paired closures, equal add/remove counts, `mouse.position` from a `getBoundingClientRect()` origin divided by `k`, one `clampReleaseVelocities(` site, `Mouse.create(`/`MouseConstraint.update(` absent)"
        status: pass
      - kind: unit
        ref: "the plan's drag/impulse inline clause — `drag/throw through the leaf-owned mouse, the clamp in matter units, the hover lift inside the per-frame write, and the impulse applied before its flag is written`"
        status: pass
    human_judgment: false
  - id: D6
    description: "The once-per-session impulse fires on the exit transition only when the engine is live (the effect-local `engineApi` handle) and only when the box left the viewport upward, applies `IMPULSE_FORCE_Y`, and writes its flag only then — from one `setItem` site, after the `impulse(` call"
    requirement: SKILLS-04
    verification:
      - kind: unit
        ref: "scripts/probe/phase-05-fallback.ts — clauses 4 and 10 (one `setItem`, `getItem` before it, `impulse(` between them, `count('shouldLoadEngine(') === 1`)"
        status: pass
    human_judgment: false
  - id: D7
    description: "Under reduced motion, below 768px and with no JS the engine is never loaded and the static pile renders: the leaf opens no `matchMedia`, the SSR path writes the seeded inline positions with no tile opacity, and `getPhysicsBodyCount()` reads 0"
    requirement: SKILLS-06
    verification:
      - kind: unit
        ref: "scripts/probe/phase-05-fallback.ts — clauses 2, 3 and 7 (the SSR static layer, the registry's 0, no leaf-owned `matchMedia`)"
        status: pass
      - kind: unit
        ref: "scripts/probe/phase-05-fallback.ts — clauses 1 and 5 (the `dragSystem` row verbatim, the import-free declaration surface, `TILE_PRESENTATION` ≡ `TILE_ORDER` with `LLMs` at `x 330 / y 372 / rotation −14`)"
        status: pass
    human_judgment: false
  - id: D8
    description: "The rendered half of every axis: zero engine-chunk requests at 767px, under `reducedMotion: 'reduce'` and with `javaScriptEnabled: false`; the settled pile; a real drag and throw; the ≥45fps figure under a 4× CPU throttle"
    requirement: SKILLS-04
    verification: []
    human_judgment: true
    rationale: "These are rendered-browser observations and belong to plan 05-05's `05-RENDERED-EVIDENCE.md` (M-3, M-4, M-7, M-9). This plan proves the *structure* — one guarded call site, the observer's margin, the pointer wiring — and the built-output half: the solver lands in a separate 83,145 B async chunk (`.next/static/chunks/32dee7a6.5a1c0ead2a7e1718.js`) that is absent from the route's initial chunk list."

duration: 24 min
completed: 2026-10-18
status: complete
---

# Phase 5 Plan 04: Skills Physics Section Summary

**The pile became real: one guarded dynamic import loads the engine at 200px on a `≥768px` non-reduced-motion viewport, it steps from the provider's existing ticker through a fixed-delta accumulator, it takes the static pile over without a visible jump and drops the 27 tiles 30ms apart, it can be grabbed, thrown and hovered, it pauses off-screen and when the tab hides, it destroys cleanly and restores the server-rendered state, and the once-per-session exit impulse fires only when the engine was live — with the byte line unmoved and the suite green at 20 probes.**

## Performance

- **Duration:** 24 min
- **Started:** 2026-10-18T02:19Z
- **Completed:** 2026-10-18T02:44Z
- **Tasks:** 3 (all `auto`)
- **Files modified:** 4 (1 created, 3 modified)

## Accomplishments

- **"The engine is never loaded" is now a structure, not a claim.** One module-level `shouldLoadEngine({ reducedMotion, viewportPx })` returns `!reducedMotion && viewportPx >= PHYSICS_MIN_VIEWPORT_PX`, and the tree's only `import('@/lib/physics/pile-engine')` sits syntactically inside its braces — asserted by **character offset** between the guard's opening brace and its matching brace (`matchingDelimiter`, `phase-03-raf.ts:200-231`), with the literal counted **zero** times in every other file under `src/`. The built output confirms it: the solver is a separate 83,145 B async chunk absent from the route's initial chunk list.
- **The engine is stepped, never self-driven.** `Matter.Runner` is banned (its `_onNextFrame` *is* a raw `requestAnimationFrame`, banned tree-wide) and `requestAnimationFrame(` is asserted absent across all of `src/`. The leaf subscribes `step` to the provider's **existing** `gsap.ticker` and reproduces `Runner.tick`'s semantics by hand: the frame delta clamped to `MAX_FRAME_DELTA_MS`, the time buffer to `deltaMs + MATTER_BASE_DELTA_MS * TIME_BUFFER_MARGIN`, and at most `MAX_UPDATES_PER_FRAME` fixed `MATTER_BASE_DELTA_MS` steps per frame — so `Engine.update` never sees more than `Engine._deltaMax`.
- **The handover cannot paint an intermediate state.** In one synchronous block the leaf writes all 27 `transform`s from the bodies' seeded rest positions **and** zeroes the static `left`/`bottom`, so frame 0 is pixel-identical to the server-rendered pile (Pitfall P5). The drop then lifts each tile to `y = -BODY_SIZE_PX` at its seeded centre and rotation, `FIRST_DROP_STAGGER_MS` apart, from a cursor advanced by the same step loop's delta — never 27 `gsap.delayedCall`s (27 ticker entries to tear down, and a drop that would ignore pause).
- **Every per-frame write is one `transform` and nothing else.** `translate3d(x − 48, y − 48, 0) rotate(angle rad)` — with the hover lift composed into that same string, because the engine rewrites every transform each frame. The `k` scale stays **one** `transform: scale(k)` on the world layer (hoisted to a module-level `writeScale` so the mount effect and the engine's resize path share one write site rather than two). The only non-`transform` write the drag path performs is the grabbed tile's `zIndex`.
- **Drag and throw are matter-js's own `MouseConstraint`.** The leaf attaches four pointer listeners to the **box** (never a tile, and never below 768px — so no tile carries a handler on any fallback axis) and writes world-space coordinates `(clientX − rect.left) / k` into a mouse object it owns. `Mouse.create(element)` is never called: its `wheel` and `touchmove` listeners both `preventDefault()` and would freeze Lenis and native touch scrolling. Release clamps to `THROW_VELOCITY_CAP_MATTER_UNITS` (20 matter units — `Body.getSpeed` is px per `1000/60` ms, so the spec's `1200px/s` is 20), direction preserved.
- **The lifecycle is symmetric and honest.** The same observer's `ratio === 0` and `document.visibilitychange` pause; the reverse resumes; a resize below 768px and the effect cleanup destroy. `destroy()` runs the whole teardown in one place — ticker entry, four pointer pairs, the `document`/`window` pair, `observer.disconnect()`, `engineApi.destroy()` (matter-js's own `Composite.remove`/`Composite.clear`/`Engine.clear`), `setPhysicsBodyCount(0)`, `will-change` dropped, and every tile's seeded inline `left`/`bottom`/`rotate()`/`zIndex` restored from `TILE_PRESENTATION`.
- **The impulse fires exactly once per session, and only when the engine was live.** The exit transition is the observer's ratio-0 **while the box's `getBoundingClientRect().top < 0`** (scrolled past), gated on the effect-local `engineApi` handle — never a second call to the load predicate, which is pinned to exactly one occurrence. The guard order is read → apply → write, so a non-physics session never consumes the flag and a throwing `sessionStorage` can never replay it.
- **The budget did not move.** Every file this plan touched is outside the three charged motion-layer paths, `src/lib/motion/tokens.ts` and `src/lib/motion/physics-registry.ts` are byte-untouched, and the step subscription lives in the leaf rather than the provider (the provider-scoped ticker count stays 1).

## Task Commits

Each task was committed atomically:

1. **Task 1: One guarded import, one observer, one ticker step, and a jump-free handover** - `d8b7c97` (feat)
2. **Task 2: Pause, resume, resize, the symmetric teardown and the fallback probe** - `c825fda` (feat)
3. **Task 3: Drag, throw, the hover lift and the grabbed tile's stacking value** - `d092f2a` (feat)

**Plan metadata:** (this SUMMARY + STATE.md + ROADMAP.md — the following docs commit)

## Files Created/Modified

- `src/components/skills/gravity-box.tsx` — **modified (+627/-18 lines, 39,987 B).** The guarded load (`shouldLoadEngine`, the one `IntersectionObserver` at `ENGINE_LOAD_MARGIN_PX`), the fixed-delta `step`, the handover and the staggered drop (`startEngine`, `advanceDrop`, `teleportBody`), the lifecycle (`startLoop`/`stopLoop`/`destroy`/`attachViewport`/`onVisibilityChange`/`onResize`), the pointer interaction (`onPointerDown`/`onPointerMove`/`onPointerRelease`, `tileKeyAt`, `slotFor`, `writeMousePosition`, four attach/detach pairs), the hover lift, the stacking writes, the once-per-session `fireExitImpulse`, the module-level `readScale`/`writeScale`/`restoreTile`, and `data-tile-slot` on the 27 tile slots.
- `scripts/probe/phase-05-fallback.ts` — **new (17,957 B, 382 lines).** Eleven clause groups: the `dragSystem` row verbatim against the spec, the import-free declaration surface, the SSR static layer, the registry's `0`, the impulse's guard order, `TILE_PRESENTATION`'s identity, the tree-wide frame-source bans, the drag wiring, the hover lift, the liveness clause and the stacking clause.
- `scripts/probe/phase-05-pile.ts` — **modified (+98 lines).** Clause 13: one engine import call site and zero elsewhere, the guard's brace range, the predicate's shape, one observer at `ENGINE_LOAD_MARGIN_PX`, one `observer.disconnect()`, exactly one ticker add/remove pair, `setPhysicsBodyCount(BODY_COUNT)`, no leaf-owned `matchMedia`, and the re-asserted tree-wide `requestAnimationFrame(` clause.
- `scripts/probe/run.cjs` — **modified (+4 lines).** One appended `PROBES` entry (`phase-05-fallback.ts`, label `fallback`, `react-server`); 19 → 20, nothing replaced.

## The engine-not-loaded proof

| Axis | What makes it true |
|---|---|
| **Structural** | `count(leaf, "import('@/lib/physics/pile-engine')") === 1`, the literal is **0** in every other file under `src/`, `if (shouldLoadEngine({ reducedMotion, viewportPx }))` appears exactly once, and the import's offset lies between that guard's braces (`phase-05-pile` clause 13) |
| **Predicate** | `shouldLoadEngine` = `!reducedMotion && viewportPx >= PHYSICS_MIN_VIEWPORT_PX` (768), reading the provider's `usePrefersReducedMotion()` — the leaf opens **no** `matchMedia` |
| **Reduced motion** | the effect returns **before** the observer is created, so there is no observer, no request and no engine; the server's static pile is the state |
| **Below 768px** | the same predicate's width clause; the observer is created but the guard never passes, so no request is made |
| **No JS** | structural by construction — no script, no request |
| **Built output** | the solver compiles to a separate async chunk (`.next/static/chunks/32dee7a6.5a1c0ead2a7e1718.js`, 83,145 B) that is **absent** from the route's initial chunk list |

The rendered counterpart (zero engine-chunk requests per axis, measured over the network) is plan 05-05's M-3.

## Baseline vs observed budget

| | Line |
|---|---|
| **Baseline** (`.planning/phases/05-skills-physics-section/05-budget-baseline.txt`, captured in 05-01) | `phase-03-budget total 61355 ceiling 61440 headroom 85` |
| **Observed at each task's gate and at the final clean-build chain** | `phase-03-budget total 61355 ceiling 61440 headroom 85` |

**Unmoved.** Every file this plan touched is outside the three charged paths, `src/lib/motion/tokens.ts` and `src/lib/motion/physics-registry.ts` are byte-untouched, and the engine's step subscription lives in the leaf rather than the provider. The `total` is asserted **relative to the phase-local baseline** (the probe's gzip output is zlib-version-sensitive), never against an absolute literal; the `ceiling` is the spec-derived constant (`60KB` × 1024).

## Decisions Made

- **The observer reconciliation.** The `IntersectionObserver` is created once with `rootMargin: ${ENGINE_LOAD_MARGIN_PX}px` and fires the **load** once behind a `loaded` guard; it then **stays connected** and the same instance drives the pause/resume signal and the exit impulse. This is the reconciliation of the UI-SPEC's "firing once" with its own next row ("the same observer's `ratio === 0`") and with `must_haves`' explicit "the observer stays connected". The consequence is that `observer.disconnect()` appears **once**, in the destroy path — a callback-side disconnect would have killed pause/resume.
- **The pause → registry-0 clarification.** A paused engine is **not** a live engine, so `stopLoop` writes `setPhysicsBodyCount(0)` and only `startLoop` writes `BODY_COUNT`. That is what makes `05-RESEARCH.md` §The 45 fps claim's recorded observable true — `bodies 27` while the box is in view and `0` after it leaves — and it is why `startLoop` also requires `engineApi !== null`: without that guard a first observer callback arriving before the chunk resolves would have reported 27 bodies with no engine.
- **The handover choreography (research A1/A3 — the recommended default, not a locked contract).** Frame 0 is a single synchronous block (all 27 transforms from the seeded rest positions **and** the static offsets zeroed); the drop then lifts each tile above the box from a cursor advanced by the step loop's own delta. A1's alternative readings (a visible drop from rest, or 27 `delayedCall`s) would either break "no visible jump" or add 27 ticker entries that ignore pause.
- **The `Mouse.setScale` substitution (recorded in 05-03, written here).** The UI-SPEC prescribes `Mouse.setScale(mouse, { x: 1/k, y: 1/k })`, which assumes `Mouse.create`'s element-relative coordinate capture. With a hand-built mouse the leaf computes world coordinates itself (`(clientX − rect.left) / k`) — the same mapping, applied once at the listener instead of inside matter-js. The **intent** ("a grab lands where the visitor pressed at every width") is preserved.
- **The teleport transcription.** The engine handle exposes no position setter and `pile-engine.ts` is outside this plan's file set, so `teleportBody` transcribes `Body.setPosition` + `Body.setAngle` from `matter-js@0.20.0` `src/body/Body.js:484-544`: `positionPrev` shifted by the delta (so the teleport adds no velocity), each part's `position`/`vertices` translated, each part's `axes` rotated, and each part's AABB rebuilt. A `Bodies.rectangle` body is a single part, so `setAngle`'s `i > 0` compound branch has no subject and is not transcribed. It was validated in process before committing: position/vertices/bounds stay in sync, no velocity is added, a repeat teleport is a no-op, the body falls and settles inside the box, and the 27-tile staggered drop ends with every body inside the box.
- **`MAX_FRAME_DELTA_MS` is the accumulator's clamp.** `Matter.Runner` uses `_maxFrameDelta = 1000/15`; this phase declared `1000/30` as "the largest frame delta the accumulator will consume", so that declared constant is what the clamp reads rather than coining a second one. It therefore left the "declared and read by nothing" list.
- **Five paired closures = four pointer pairs + one viewport pair.** `attachViewport`/`detachViewport` cover both `document`'s `visibilitychange` and `window`'s `resize`, so both subscriptions have a declared pair without a sixth pair; the leaf's `addEventListener(` / `removeEventListener(` counts are **7 / 7**.
- **Destroy-below-768 is one-way.** `destroy()` disconnects the observer, so growing the viewport back leaves the static pile rather than resurrecting the engine. That is `dragSystem.lifecycle[2]`'s own reading and keeps the lifecycle free of a reload path (T-5-27's "a resize loop" mitigation).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The engine handle exposes no position setter, and the engine module is outside this plan's file set**
- **Found during:** Task 1 (the mandated drop)
- **Issue:** `must_haves` requires the drop to "lift each tile to a spawn point above the box" and the plan's action text mandates a "`Body.setPosition`-equivalent". The handle exposes `step` / `setBounds` / `impulse` / `clampReleaseVelocities` / `getBodies` / `getBodyCount` / `destroy` / `mouse` and **no** position setter, `pile-engine.ts` is not in `files_modified`, and `Body.setPosition` is not reachable from an instance. A direct `body.position` write is not an equivalent: `Body.update` translates vertices by **velocity**, not by the position delta, so the body and its vertices desync permanently.
- **Fix:** `teleportBody` transcribes the two writes matter-js itself performs (see Decisions Made), reading the package's own source rather than recalling it. The two alternatives were rejected: a second `import('matter-js')` from the section would put the solver in the leaf's bundle and give the phase two lazy boundaries (contradicting D-01/D-09), and a `Body.setPosition` call is simply not available. The single narrowing (`BodyHistory` for `positionPrev`/`anglePrev`, which `@types/matter-js` omits) is the file's only cast and names exactly two properties.
- **Files modified:** `src/components/skills/gravity-box.tsx`
- **Verification:** a scratch in-process validation (deleted after the run) — position/vertices/bounds in sync before and after the teleport, no velocity added, a repeat teleport a no-op, the body falls and settles inside the box, and the 27-tile staggered drop leaves every body inside the box with the floor still holding.
- **Committed in:** `d8b7c97` (Task 1 commit)

**2. [Rule 1 - Bug] `startLoop` reported 27 bodies with no engine**
- **Found during:** Task 2 (the pause/resume path)
- **Issue:** Task 1's `startLoop` guarded only on `running`. The observer's first callback fires asynchronously, before the chunk resolves, so a box already in view would have subscribed the ticker and written `setPhysicsBodyCount(BODY_COUNT)` with no engine — making the `?debug=1` readout's third figure a lie and turning `phase-05-fallback`'s "the registry reads 0 on a non-engine axis" into a coincidence.
- **Fix:** `startLoop` now returns early when `engineApi === null` — a paused-or-not-yet-loaded engine is not a live engine.
- **Files modified:** `src/components/skills/gravity-box.tsx`
- **Verification:** `phase-05-fallback` clause 3 reads `registry 0`; `npm run probe` green at 20.
- **Committed in:** `c825fda` (Task 2 commit)

**3. [Rule 1 - Bug] `typeof import('@/lib/physics/pile-engine')` was a second occurrence of the pinned literal**
- **Found during:** Task 1's first `phase-05-pile` run
- **Issue:** typing `startEngine`'s argument as `EngineModule = typeof import('@/lib/physics/pile-engine')` made the plan's own clause read `2` engine import call sites — the type-level `typeof import(...)` contains the same text. The clause is on the text, so a correct leaf could not have used the idiomatic module type.
- **Fix:** `EngineModule` is typed **structurally** (`{ createEngine: (config: EngineConfig) => PileEngine }`) with a type-only import, so the dynamic-import literal occurs exactly once.
- **Files modified:** `src/components/skills/gravity-box.tsx`
- **Verification:** `phase-05-pile` logs `pile-ok`; the clause prints one call site.
- **Committed in:** `d8b7c97` (Task 1 commit)

**4. [Rule 1 - Bug] `closest<HTMLElement>(...)` broke the plan's mandated call form**
- **Found during:** Task 3 (the probe's hover clause)
- **Issue:** the plan mandates that the pointer resolves the tile "through `event.target.closest('[data-tile-key]')`", but a type argument (`closest<HTMLElement>(`) means the literal `closest(` never appears — so `phase-05-fallback`'s clause was RED on a correct leaf.
- **Fix:** the mandated form is kept verbatim and the `Element` → `HTMLElement` narrowing is done with `instanceof HTMLElement` (no cast, no `any`).
- **Files modified:** `src/components/skills/gravity-box.tsx`
- **Verification:** `phase-05-fallback` logs `fallback-ok`.
- **Committed in:** `d092f2a` (Task 3 commit)

**5. [Rule 3 - Blocking] The plan's task boundary was self-inconsistent about the impulse**
- **Found during:** Task 2 (writing the probe)
- **Issue:** Task 2's action text makes `phase-05-fallback` assert the impulse's guard order ("`count(stripComments(leaf), 'sessionStorage.setItem(') === 1` … `impulse(` appears between them") and Task 2's `<verify>` runs that probe — but Task 3's action text is where the impulse is added to the leaf. Task 2's verify could not have been green with the impulse still absent.
- **Fix:** the impulse (`fireExitImpulse`, its observer call site and its constants) landed in **Task 2**, where the lifecycle that owns the exit transition already is. Task 3 contributed the drag, hover, liveness and stacking clauses and the pointer wiring. No assertion was loosened and nothing was skipped.
- **Files modified:** `src/components/skills/gravity-box.tsx`, `scripts/probe/phase-05-fallback.ts`
- **Verification:** both tasks' `<verify>` chains are green; the impulse clause passes in both commits.
- **Committed in:** `c825fda` (Task 2 commit) and re-asserted in `d092f2a` (Task 3 commit)

**6. [Rule 3 - Blocking] `gsd_run` is not on this shell's PATH; state handlers reached through the SDK tool**
- **Found during:** setup (state load) and again at SUMMARY time.
- **Issue:** every `gsd_run query …` invocation in the plan's and executor's contracts returns nothing in this environment (`command -v gsd_run` → not found), so the named state verbs could not be run as written, and the `windows append` ledger verb is unavailable for the same reason.
- **Fix:** the equivalent `tools.gsd.gsd_invoke_command` route for the state/roadmap handlers, and plain `git` for the commits the SDK's `commit` verb would have made. No file content was affected. Identical to 05-01's, 05-02's and 05-03's third deviation.
- **Verification:** `gsd_run`-free, the same handlers reported the phase's state and roadmap as present.
- **Committed in:** n/a (process only)

---

**Total deviations:** 6 (4 auto-fixed by Rule 1/3, 2 blocking by Rule 3)
**Impact on plan:** Two are correctness fixes found while building on earlier code; three are the plan's own literal forms colliding with an idiomatic-but-different implementation (a type argument, a module type, an unexposed engine method); one is the plan's task boundary being self-inconsistent. None changed the plan's architecture, its file set, or a locked decision, and no assertion was loosened.

### Recorded, not a deviation

- **`MAX_FRAME_DELTA_MS` left the "declared and read by nothing" list** (see Decisions Made); `FIRST_DROP_STAGGER_MS`, `ENGINE_LOAD_MARGIN_PX`, `PHYSICS_MIN_VIEWPORT_PX`, `BODY_COUNT`, `BODY_SIZE_PX`, `MATTER_CONFIG`, `MOUSE_STIFFNESS`, `TILE_HOVER_LIFT_PX`, `TILE_Z`, `THROW_VELOCITY_CAP_MATTER_UNITS`, `IMPULSE_FORCE_Y`, `IMPULSE_SESSION_KEY`, `MATTER_BASE_DELTA_MS`, `MAX_UPDATES_PER_FRAME` and `TIME_BUFFER_MARGIN` all gained their consumers in this plan.
- **The mouse object's `absolute` / `mousedownPosition` / `mouseupPosition` / `offset` / `scale` fields are never written.** They are part of the shape `MouseConstraint` reads (`sourceEvents`, `wheelDelta`) or carries; `MouseConstraint.update` reads only `position` and `button`, and `_triggerEvents` reads only `sourceEvents.*`. Writing them would be values nothing reads — the failure class `phase-03-primitives.ts` clause 12 exists to catch. Recorded so a later phase does not "fix" the omission.
- **Two probes now share the label `fallback`** (`phase-03-fallback` and `phase-05-fallback`). The plan mandates `label: 'fallback'` for the appended entry and "append, never replace", so the runner prints `fallback-ok` twice. The label is only a message prefix in `run.cjs`; the entry count is what the phase's gates read (19 → 20).
- **The `resize` handler exists twice, deliberately.** The mount effect owns the `k` write (`writeScale`) and the engine effect re-applies the bounds and re-runs `writeScale`; both are removed symmetrically. The plan's "recompute `k` … and re-apply `setBounds`" is satisfied by the engine effect's handler, and the mount effect's is the one that keeps `k` correct before the engine ever loads.
- **Prettier reformatted the staged files.** `lint-staged`'s `prettier --write` ran in all three pre-commit hooks (LF → CRLF on Windows). Formatting only; every probe-visible count was re-verified after each commit and is unchanged.

## Known Stubs

| Stub | File | Reason |
|---|---|---|
| `FPS_FLOOR` remains declared and read by nothing | `src/components/skills/skills-constants.ts` | Plan-authorized: the ≥45fps figure is a **rendered** read (ROADMAP criterion 8 / QUALITY-06) and belongs to 05-05's M-9. Declaring it here is §3b's "one home now" rule; asserting it from source would be a false assertion. |
| `DPR_CAP` remains declared and deliberately not applied | `src/components/skills/skills-constants.ts` | UI-SPEC conflict #10: this implementation renders DOM elements moved by `transform`, never a canvas, so the cap has no rendering subject. `phase-05-pile` clause 8 proves the absence of the rendering surface (`Matter.Render` / `Render.create` / `<canvas` under the two skills paths). |
| `SKILL_ICON_SLUGS` remains read by nothing | `src/components/skills/skills-constants.ts` | 05-02's recorded note: `tile-icons.ts` is the runtime home of the same set; the plan asks for no derivation edge between them. |
| The mouse object's five unused fields (see Recorded, not a deviation) | `src/lib/physics/pile-engine.ts` | A declared shape, not a stub: `MouseConstraint` reads a subset. |

**No stub in this plan prevents its goal from being achieved.** The engine loads, steps, drops, drags, throws, hovers, pauses, resumes and destroys; the three stubs are forward-declared values whose consumers are a later plan or a deliberate non-application.

## Threat Flags

| Flag | File | Description |
|------|------|-------------|
| threat_flag: none-new | — | No security-relevant surface beyond the plan's `<threat_model>` was introduced. T-5-21 is discharged by clause 13's brace-offset proof plus the zero-elsewhere count; T-5-22 by the paired-subscription clauses (7 adds / 7 removes) and `setPhysicsBodyCount(0)` on pause and destroy; T-5-23 by the effect-local engine with `[reducedMotion]` as its only dependency; T-5-24 by the two fixed `String(TILE_Z.*)` literals and the numeric-only style writes (the pointer can influence only the engine's world coordinates, and no payload string reaches a style attribute); T-5-25 by the `try/catch` read defaulting to "already fired" and the write occurring only after the impulse fired; T-5-26 by the leaf naming no composite (a drag cannot create or remove a body); T-5-27 by the resize path never re-dropping the tiles and the `k` write being one clamped `Math.min`; T-5-28 by the overlay reading a single number and nothing from this plan wiring a label or a position into it. T-5-SC is `accept` with no artifact: this plan installs nothing. |

## User Setup Required

None — no external service configuration required. This plan installs nothing: `package.json` and the lockfile are untouched (the phase's one install, `matter-js` + `@types/matter-js`, is plan 05-03's and carries the recorded package-legitimacy audit).

## Traceability note (read before trusting the requirement checkboxes)

`requirements.mark-complete` marks **SKILLS-03**, **SKILLS-04** and **SKILLS-06** complete because this plan's frontmatter declares them.

- **SKILLS-03** (drag, throw, stack with real collisions) is delivered **and** proven structurally: the engine builds 27 bodies inside three walls, the pointer path drives matter-js's own `MouseConstraint`, the release clamp is in matter units, and the grabbed tile's stacking value has a reader. Its *rendered* half — a visitor actually grabbing and throwing a tile — is 05-05's M-4/D8.
- **SKILLS-04** (the engine never loads on a fallback axis; the lifecycle is complete) is delivered as a **structure** with the built-output confirmation of the separate chunk. The measured network read (zero engine requests per axis) is 05-05's M-3.
- **SKILLS-06**'s tap-to-highlight half is 05-02's 44px pills; this plan delivers its *no-physics-below-768px* half (no tile handler, no engine) and the rendered 767/768/320px read remains 05-05's M-4/M-5.

If the project prefers a stricter reading, re-open SKILLS-04 and SKILLS-06 until 05-05 lands.

## Next Phase Readiness

- **Ready for 05-05** (the rendered reads): the engine now loads, drops, settles, drags, throws, hovers, pauses, resumes and destroys; the `?debug=1` overlay's third figure is a real measurement; the solver is a separate async chunk so M-3's per-axis request count has an observable. `05-RESEARCH.md` §The 45 fps claim gives M-9's exact command and its honest fallback.
- **Owed to 05-05:** M-3 (zero engine requests at 767px, under `reducedMotion: 'reduce'` and with `javaScriptEnabled: false`), M-4/M-4c (the static pile and the hint bounce at 767px; the hidden list with no JS), M-5 (tap-to-highlight is the pills), M-7 (every reduced-motion surface), M-9 (the ≥45fps figure under a 4× CPU throttle, framed as main-thread capacity).
- **No blockers.**

---

*Phase: 05-skills-physics-section*
*Completed: 2026-10-18*

## Self-Check: PASSED

- `src/components/skills/gravity-box.tsx` — FOUND
- `scripts/probe/phase-05-pile.ts` — FOUND
- `scripts/probe/phase-05-fallback.ts` — FOUND
- `scripts/probe/run.cjs` — FOUND
- commit `d8b7c97` — FOUND (ancestor of HEAD)
- commit `c825fda` — FOUND (ancestor of HEAD)
- commit `d092f2a` — FOUND (ancestor of HEAD)
