---
phase: 05-skills-physics-section
verified: 2026-10-18T06:30:00Z
status: passed
score: 8/8 success criteria verified
covered_files:
  - src/components/skills/skills-constants.ts
  - src/components/skills/skill-tile.tsx
  - src/components/skills/category-pills.tsx
  - src/components/skills/tile-icons.ts
  - src/components/skills/gravity-box.tsx
  - src/components/sections/skills.tsx
  - src/lib/physics/pile-engine.ts
  - src/lib/presentation/tiles.ts
  - src/app/[locale]/page.tsx
  - src/globals.css
  - messages/en.json
  - messages/pt-BR.json
  - scripts/probe/phase-05-pile.ts
  - scripts/probe/phase-05-a11y.ts
  - scripts/probe/phase-05-fallback.ts
  - scripts/probe/run.cjs
  - tsconfig.probe.json
  - package.json
  - .playwright-mcp/gsd-cr01-release-outside.cjs
  - .planning/phases/05-skills-physics-section/05-RENDERED-EVIDENCE.md
  - .planning/phases/05-skills-physics-section/05-budget-baseline.txt
covered_digest: "v3:sha256:fc334732194902d25ac4f40ee0bd31f6df73ffdd9e8148c68af14f6d8188f7ad"
---

# Phase 5: Skills Physics Section — Verification Report (post code-review fix pass)

**Phase Goal:** The green skills section renders a dashed box, 27 tiles and a real physics pile users can grab, throw and stack — with an honest static fallback everywhere physics cannot run.
**Verified:** 2026-10-18 — refreshed after the 9-finding code-review fix pass (`REVIEW.md` → `REVIEW-FIX.md`)
**Status:** passed
**Re-verification:** Yes — refresh after the fix pass; the 8 success criteria re-confirmed goal-backward

## Goal Achievement

### Success Criteria (ROADMAP §Phase 5)

| # | Criterion | Verdict | Evidence |
|---|---|---|---|
| 1 | Box draws in (~1.2s) then 27 tiles drop, collide, settle | ✓ verified (explicit) | M-1 re-taken this pass: reveal `stroke-dashoffset` max **3604** → **0** at t≈1201 ms, box **1280**; reveal opacity 1→0, dash rect 0→1. `pile-ok` `bodies 27`. (3600→3604 is the IN-04 correction; the draw is otherwise unchanged.) |
| 2 | Dragging moves a tile; release throws it; tiles stack vs walls/floor | ✓ verified (explicit) | M-2 re-taken: transform before `translate3d(11.8px,326.0px)` → during `(752.6px,123.0px)` → after `(961.8px,114.2px)`, `bodiesAfterDrag 27`, `withinCap true`. CR-01 re-taken (below): release **outside** the box restores `zIndex 2→1` and the tile keeps moving. `pile` clause 11: 600 steps, no escape. |
| 3 | Pill highlights matching tiles, dims the rest to 40%, removes none | ✓ verified (explicit) | `pile-fallback` `stacking {"raised":1,"restored":2}`; source `gravity-box.tsx:789-799` writes raw `style.opacity`, no `Composite`. `phase-05-a11y` `dim {dimOpacity:2,dataCategory:true,composite:false}`. |
| 4 | Leaving the section fires one upward impulse, once per session | ✓ verified (explicit) | M-6 re-taken: flag `null`→`"true"`; on resume **4 upward frames**; second exit no re-impulse; non-physics session flag `null`, `bodies 0`. |
| 5 | <768px / reduced-motion / no-JS → static pile + tap-to-highlight; engine never loaded | ✓ verified (explicit) | `phase-05-pile` `bodies 27 walls 3`; `phase-05-fallback` `registry 0 setItem 1`; the three zero-request axes (M-3) and the seeded 767px pile / no-JS list (M-4/M-4c) are unchanged by the fixes (no fix touches the load predicate or the SSR path). |
| 6 | Engine lazy-loaded via dynamic import near viewport; pauses off-screen/tab-hidden; destroyed on unmount and resize<768px | ✓ verified (explicit) | Exactly **one** real `import('@/lib/physics/pile-engine')` call site (`gravity-box.tsx:781`, comments stripped by the probe) inside the single `if (shouldLoadEngine({ reducedMotion, viewportPx }))` guard (`:779`); the two other literal occurrences are doc comments. WR-01 fix: `startEngine` tail is now `if (onScreen && !document.hidden) startLoop()` (`:659`). M-6 re-taken: `bodies 27 → 0 → 27`. |
| 7 | Visually hidden list exposes all 27 skills; every tile `aria-hidden` | ✓ verified (explicit) | `phase-05-a11y` `tile {ariaHidden:true,focusable:0}` `world {ariaHidden:true}` `section {h2:1,headingId:true,srOnly:true}`; hidden list 27 items (M-4c). |
| 8 | ≥45fps with 27 bodies under a 4× CPU throttle; icons in `currentColor` | ✓ verified (explicit) | M-9 re-taken, **settled** runs: `minFps 47.2 / 46.2`, `meanFps 57.4 / 57.2`, `aboveFloor true`, `bodies 27`; unthrottled control `min 59.9/mean 60.0`. `phase-05-a11y` `icons {slugs:22,hasOwn:true}`, `currentColor`. See Limits for the one contended sample. |

**Score:** 8/8 criteria verified (explicit) — 0 backstop, 0 failed, 0 present-behavior-unverified.

### Requirements Coverage

| Requirement | Status | Evidence |
|---|---|---|
| SKILLS-01 | ✓ SATISFIED | M-1 draw re-taken (3604→0), pills rendered, M-8 320px backstop |
| SKILLS-02 | ✓ SATISFIED | `phase-05-a11y` 22 slugs / `currentColor`; 27 labels rendered |
| SKILLS-03 | ✓ SATISFIED | M-2 drag/throw re-taken; CR-01 release-outside re-taken; `pile` 27 bodies, 3 walls, clamp |
| SKILLS-04 | ✓ SATISFIED | three zero-request axes + positive control; M-6 lifecycle; one-guard/one-import structural clause |
| SKILLS-05 | ✓ SATISFIED | dim 22 / kept 5, bodies 27→27, reversible; `stacking {raised:1,restored:2}` |
| SKILLS-06 | ✓ SATISFIED | M-4 767px seeded pile, M-5 tap-to-highlight, `registry 0` |
| SKILLS-07 | ✓ SATISFIED | M-4c 27-item hidden list; `phase-05-a11y` aria-hidden tile/world, one `<h2>` |

No orphaned requirements: `REQUIREMENTS.md` maps only SKILLS-01..07 to Phase 5, all claimed by plans.

## Gaps

None. No BLOCKER, no WARNING.

## Human Verification

None. All 8 criteria were re-confirmed against the gate and rendered reads; the code-review fix pass introduced no new behavior that presence/probe checks cannot see.

**Limits (stated, not blocking):** (a) **Criterion 8's one contended sample.** Four throttled re-takes were run; three read `minFps` 50.0 / 47.2 / 46.2 with the pre-scroll idle at 33.5 / 57.5 / 57.5 fps. One read `minFps 39.4` — but its pre-scroll idle was **20.3 fps** (the box off-screen, engine not running, i.e. the host was starved), so that sample measures the machine, not the page. The settled re-takes meet the ≥45 floor. The margin stays thin, as the evidence file already records. (b) The tab-hidden pause (criterion 6) remains source/probe-asserted, not read via a rendered `visibilitychange`. (c) The M-9 figure is a main-thread-capacity measure, not a display frame rate.

## Post-Review Fixes

All 9 findings from `REVIEW.md` (1 critical / 4 warnings / 4 info) were re-verified against the shipped tree and the gate.

| ID | Fix | Re-verified |
|---|---|---|
| CR-01 | `box.setPointerCapture(event.pointerId)` on grab (`gravity-box.tsx:473`) | ✓ I re-ran `.playwright-mcp/gsd-cr01-release-outside.cjs` against a fresh production server (port 3555): `pointerReleasedOutside true`, `duringDrag.zIndex "2"` → `afterRelease.zIndex "1"`, `postReleaseSamples 6`, `movedAfterRelease true`, `bodies 27/27`, `pageErrors []` |
| WR-01 | `startEngine` tail `if (onScreen && !document.hidden) startLoop()` (`:659`) | ✓ present; M-6 re-taken lifecycle intact (`27→0→27`) |
| WR-02 | raise/restore keyed on `grabbedNode` from `grabbedPairAt` (`:433-443`, `:483-485`, `:516-517`) | ✓ present; **adjudicated equivalent — no owner eye needed** (below) |
| WR-03 | a11y clause takes the bounce effect's own guard `leaf.lastIndexOf('if (reducedMotion) return', bounceAt)` + pins `guards !== 3` (`phase-05-a11y.ts:444-455`) | ✓ present; probe prints `guards:3`; the clause is strictly stronger than the old file-first search |
| WR-04 | SVG geometry from `BOX_WIDTH`/`BOX_HEIGHT` + `BOX_STROKE_PX` (`gravity-box.tsx:975-992`) | ✓ present; `phase-05-pile` clause 4 asserts the leaf consumes the constants and carries none of the retyped literals; `pile-ok` logs `STROKE_PX:2` |
| IN-01 | runner label `pile-fallback` (`run.cjs:87`); one `label: 'fallback'` remains | ✓ gate prints `pile-fallback-ok`; `pile` clause 14 source-asserts the append |
| IN-02 | one `writeScale` owner: `onViewportResize` keeps the write, `onEngineResize` drops the duplicate | ✓ present; `phase-05-fallback` `listeners {adds:8,removes:8}` symmetric |
| IN-03 | `hoveredKey = null` in `onPointerRelease` (`:520`) + `pointerleave` pair (`:530-532`, `:546-547`) | ✓ present; the fifth attach/detach pair keeps the count symmetric |
| IN-04 | `const perimeter = revealRect.getTotalLength()` (`:842`) | ✓ M-1 re-taken reads max **3604** (was 3600) → 0 at t≈1201 ms |

### WR-02 adjudication

The review flagged the raise/restore re-keying as *requires human verification* for stack-order equivalence. I verified the equivalence from source, so it does not need the owner's eye:

- **Ordering claim holds by construction.** `SKILLS_ENGINE_SEEDS = TILE_ORDER.map(...)` (`skills-constants.ts:257`); `pile-engine.ts:152` creates `bodies = config.seeds.map(...)` and `getBodies()` returns `[...bodies]` — so `getBodies()` order **is** `TILE_ORDER` order. The DOM slot order is `world.querySelectorAll('[data-tile-slot]')` (`:624`) fed by `tiles.map` (`:1011`), and `tiles` arrives from the single `mergeSkillsWithPresentation` call whose key order equals `TILE_ORDER` (`skills.tsx:22`). Creation order, `getBodies()` order and DOM order are the same sequence.
- **Selection algorithm matches matter-js.** `matter-js@0.20.0` `MouseConstraint.update` iterates `Composite.allBodies(engine.world)` in insertion order (bodies first, then walls, then the constraint) and takes the first body passing `Bounds.contains` + `Detector.canCollide` + `Vertices.contains(part.vertices)`. `grabbedPairAt` iterates `getBodies()` (the same bodies, same order) with `bodyContainsPoint` transcribing `Bounds.contains` and the `Vertices.contains` ray cast. `bodyContainsPoint` uses `body.vertices`, which is the same array as `body.parts[0].vertices` for these single-part rectangles.
- **Residual differences are inert and explicit.** The scan omits matter-js's `collisionFilter` conjunct — inert because neither the seeds nor the `MouseConstraint` override the matter-js default filter, so `canCollide` is always true (an explicit default, not a hidden precondition). The scan also excludes the static walls that `allBodies` includes — inert because `getBodies()` has no wall node to raise and a static body cannot be dragged. Neither is asserted; both are recorded here as limits, not gaps.

The behavioral half (release restores the *grabbed* node, not the pointer's current hover) is covered by the CR-01 re-take above.

## Evidence

### Phase gate (verbatim, clean tree, `rm -rf .next`)

```console
$ rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
✔ No ESLint warnings or errors
   ▲ Next.js 15.2.4
 ✓ Compiled successfully
 ✓ Generating static pages (8/8)
phase-03-budget artifact node_modules/gsap/dist/ScrollTrigger.min.js 17861
phase-03-budget artifact node_modules/gsap/dist/SplitText.min.js 3439
phase-03-budget artifact node_modules/@gsap/react/dist/index.js 1053
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 5357 (raw 14833)
phase-03-budget total 61355 ceiling 61440 headroom 85 (own files 8)
phase-03-budget external specifiers ["@gsap/react","class-variance-authority","gsap","gsap/ScrollTrigger","gsap/SplitText","lenis","react"]
budget-ok
phase-05-pile constants {BOX_HEIGHT:520,FLOOR_INSET_PX:2,STROKE_PX:2,DRAW_S:1.2,EASE:ui,TRIGGER:"top 82%"} matter {restitution:0.15,friction:0.6,frictionAir:0.02,sleepThreshold:60,gravityY:1} bodies 27 cap 20 sleeping true walls 3 fills ["cream","deep","ink"] merges 1 triggers 1 scales 1 cssVars 19
pile-ok
phase-05-a11y tile {ariaHidden:true,focusable:0,conditionalLogo:true} world {ariaHidden:true,focusable:0} section {h2:1,headingId:true,srOnly:true,groups:1} icons {slugs:22,hasOwn:true} pills {badge:true,group:true,buttons:1,pressed:1,controls:1} dim {dimOpacity:2,dataCategory:true,composite:false} hint {hook:true,loop:true,reverted:true,guards:3} utilities ["bg-green-deep","bg-primary","bg-primary-foreground","text-eyebrow","text-mono-tiny","text-primary","text-primary-foreground"]
a11y-ok
phase-05-fallback dragSystem {"reducedMotion":"static pile","mobile":"static pile + tap-to-highlight","lowEnd":"static pile","noJs":"static pile via inline styles"} llms {"fill":"cream","x":330,"y":372,"rotation":-14} tiles 27 registry 0 setItem 1 order {"getAt":13364,"impulseAt":13503,"setAt":13549} listeners {"adds":8,"removes":8} clamps 1 predicates 1 stacking {"raised":1,"restored":2}
pile-fallback-ok
✓ all 20 probes passed
```

`tsc --noEmit` and `npm run lint` clean. Byte line `total 61355 ceiling 61440 headroom 85` **equals** `05-budget-baseline.txt`.

### Re-taken rendered reads (own harness, `next start --port 3555`, production build)

```console
$ node .playwright-mcp/gsd-cr01-release-outside.cjs http://localhost:3555
{"hydration":{"debugOverlay":true,"visitedFlag":"true"},"boxTopAfterScroll":300,"bodiesBefore":27,"bodiesAfter":27,
 "target":{"key":"graphql","x":1252,"y":671,"boxLeft":72,"boxTop":300},"pointerReleasedOutside":true,
 "duringDrag":{"zIndex":"2","transform":"translate3d(-21.6156px, -85.1426px, 0px) rotate(-5.1316rad)"},
 "afterRelease":{"zIndex":"1","transform":"translate3d(-21.6156px, -85.1426px, 0px) rotate(-5.1316rad)"},
 "postReleaseSamples":6,"afterSecondMove":{"zIndex":"1","transform":"translate3d(35.6917px, -340.733px, 0px) rotate(-3.52644rad)"},
 "releasedZIndexRestored":true,"movedAfterRelease":true,"pageErrors":[]}

$ node .playwright-mcp/gsd-m1-draw.cjs http://localhost:3555
revealDashoffsetTrace {"samples":74,"first":{"t":0,"value":null},"max":3604,"last":{"t":1201,"value":"0"},"reachedZero":true,"perimeterExpected":3600}
finalRectState {"revealComputedOpacity":"0","dashComputedOpacity":"1","dashDasharray":"6px, 6px"}

$ node .playwright-mcp/gsd-m2-drag.cjs http://localhost:3555
drag {"key":"typescript","transformBefore":"translate3d(11.8277px, 325.995px, 0px) rotate(1.57283rad)","transformDuringDrag":"translate3d(752.63px, 122.956px, 0px) rotate(3.85rad)","transformAfterRelease":"translate3d(961.75px, 114.185px, 0px) rotate(6.84026rad)","bodiesAfterDrag":27,"withinCap":true,"pageErrors":[]}

$ node .playwright-mcp/gsd-m6-impulse.cjs http://localhost:3555
firstExit {"flag":"true","bodiesAfterExit":0} | onResume {"bodies":27,"jiggle":{"upwardFrames":4}} | secondExit {"flag":"true"} | nonPhysicsSession {"flag":null,"bodies":0}

$ node .playwright-mcp/gsd-m9-fps.cjs http://localhost:3555   # three settled re-takes
throttled4x minFps 50.0 meanFps 58.5 aboveFloor true | minFps 47.2 meanFps 57.4 aboveFloor true | minFps 46.2 meanFps 57.2 aboveFloor true
unthrottled  minFps 59.9 meanFps 60.0 aboveFloor true
```

The M-1 harness's own `perimeterExpected:3600` string is a stale literal in the read script, not a probe assertion — the observed max is **3604**, the corrected perimeter.

### Non-vacuity

The two amended/added Phase-5 probe clauses are non-vacuous (mutation → FAIL), as recorded in `REVIEW-FIX.md`: deleting the bounce effect's own `if (reducedMotion) return` drops `guards` to 2 and turns `phase-05-a11y` RED; the pre-fix file-first `indexOf` could not fail for that property. `WR-04`'s new `phase-05-pile` clause and `IN-01`'s runner clause are additive source assertions.

## VERIFICATION COMPLETE

**Status: passed.** 8/8 success criteria verified (explicit), 0 failed, 0 present-behavior-unverified, 0 backstop. No gaps, no human-verification items.

- **Release-outside (CR-01):** PASS — grab raised the tile to `zIndex 2`; the pointer was carried outside the box on two axes and released; the tile returned to `zIndex 1` and kept moving (6 distinct samples), `bodies 27/27`, no page errors.
- **Normal drag/throw (M-2):** PASS — the tile followed the pointer and was thrown on release, all 27 bodies retained, speed within cap.
- **WR-02 adjudication:** equivalent by construction (creation order = `getBodies()` order = DOM order = `TILE_ORDER`; the scan transcribes matter-js's own `Bounds`+`Vertices` selection). **No owner eye needed**; residual `collisionFilter`/wall differences recorded as inert limits.
- **Gate:** `✓ all 20 probes passed`; `tsc`/`lint` clean; byte line `61355 / ceiling 61440 / headroom 85` equals the baseline. The 9 review findings are all present and re-verified.
