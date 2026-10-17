# Phase 5: Skills Physics Section - Context

**Gathered:** 2026-10-17
**Status:** Ready for planning
**Mode:** Smart discuss (autonomous) — all four grey areas accepted as recommended.
The user was unavailable for the acceptance pause; the orchestrator accepted every
recommended answer on the user's behalf and recorded that acceptance here.

<domain>
## Purpose

The green skills section renders a dashed box, 27 tiles and a real physics pile users can
grab, throw and stack — with an honest static fallback everywhere physics cannot run.

This is the mockup's signature interaction and the only place in the milestone that needs a
physics engine, so it carries its own lifecycle, performance and accessibility obligations.
It is also the first phase where the Phase 2 data layer drives something genuinely
interactive: the 27 tiles come from `src/lib/presentation/tiles.ts`
(`mergeSkillsWithPresentation`, the seeded x/y/rotation/fill), and the Phase 3 physics-count
registry stub (`getPhysicsBodyCount()` → 0) is the hook this phase populates.

In scope: new `src/components/sections/skills.tsx`, `src/components/skills/gravity-box.tsx`,
the pile engine module, the 6 category pills, 27 monochrome tile icons, a visually hidden
skills list, the static fallback, and the once-per-session upward impulse on leaving.

Out of scope: the remaining section handoffs and `use-section-handoff.ts` (Phase 8 /
MOTION-02), the global custom cursor (Phase 8), the nav/dock rework (Phase 7), and the
sections after Skills (Phase 6).
</domain>

<decisions>
## Implementation Decisions

### The Engine Dependency & the Budget Charge
- **D-01:** The pile engine module lives **outside** the charged motion layer — under
  `src/components/skills/` (or `src/lib/physics/`), NOT the roadmap's literal
  `src/lib/motion/pile-engine.ts`. `scripts/probe/phase-03-budget.ts:65-69` sums three
  motion-layer paths and `:76-84` closes a 7-entry import allowlist that does not contain
  `matter-js`, so the engine there would fail the import clause by name *and* charge its
  source bytes against 82 B. This is the same routing Phase 4 D-05/D-06 used to keep hero
  code in uncharged `sections/`.
- **D-02:** `matter-js` is **not charged** against the motion budget, and that is the honest
  reading: the probe measures *declared artifacts + motion-layer source bytes*, never
  installed packages. `DECLARED_ARTIFACTS` is a fixed 5-path list
  (`phase-03-budget.ts:56-62`) and the probe header calls its number "a bounded measurement
  of the motion layer's declared inputs, never the shipped bundle size". `matter-js` is
  recorded as an **unmeasured dependency** with its real cost named in prose — never added to
  `DECLARED_ARTIFACTS` (which would blow the ceiling by an order of magnitude) and never
  claimed to be inside the 60 KB.
- **D-03:** Install **`matter-js` + `@types/matter-js`**. The spec's
  `dragSystem.engine.recommended` is `matter-js` with "real collisions and stable stacking
  are the whole point", and PROJECT.md locks it as a Key Decision. `@types/matter-js` keeps
  QUALITY-03 (no `any`) satisfiable. The install runs the Phase 3 package-legitimacy
  checkpoint (the `lenis` precedent, `03-01-SUMMARY.md:160-186`).
- **D-04:** Keep every new file out of the three charged paths and assert the budget probe's
  byte line is unchanged after each task. `src/lib/motion/tokens.ts` gains nothing (its own
  header warns it is charged); the engine/bodies constants live in a section-local
  `skills-constants.ts` (the `hero-constants.ts` precedent).

### The Plugin Set & the Dashed-Box Draw
- **D-05:** Do **not** register `DrawSVGPlugin`; draw the box plugin-free. `phase-03-raf.ts`
  asserts the provider's registered plugin set is exactly `{ScrollTrigger, SplitText}` by set
  equality, and `DrawSVGPlugin.min.js` measures **2210 B gz** — added to the probe's 55998 B
  third-party subtotal it lands `63568 > 61440` (over by 2128 B). Phase 4 set the precedent:
  04-01 refused `MotionPathPlugin` (9690 B vs 338 B) and kept the effect a plain tween.
- **D-06:** Author the draw tween's property keys in a **section-local constant**, not inline.
  `strokeDashoffset` / `strokeDasharray` / `attr` are in neither
  `ANIMATED_PROPERTY_ALLOWLIST` (`phase-03-props.ts:65-103`) nor `NON_PROPERTY_CONFIG_KEYS`
  (`:110-165`), and the tree-wide violating-file set is set-equality locked to exactly two
  pre-existing entries — so an inline literal is a tree-wide violation. This is the
  `NAV_STAGGER_TO` precedent from 04-06.
- **D-07:** "DrawSVG, ~1.2s" in success criterion 1 means the **visual draw-in at the spec's
  duration**, not the plugin by name: `animations[skills.pile.physics].gsapPresentation[0]`
  is a *presentation* description ("DrawSVG the dashed box on first view (1.2s)"). A
  plugin-free stroke-dashoffset reveal at 1200 ms satisfies the observable; the substitution
  is recorded in the SUMMARY.
- **D-08:** The box is an **SVG `<rect>` for the stroke**, with the CSS spec values preserved
  as its attributes. The spec's `physicsBox.border` is `2px dashed rgb(0 0 0 / 38%)`,
  `border-top: none`, `borderRadius: 0 0 32px 32px`, `floorInset: 2px` — a CSS border cannot
  be dashoffset-tweened, so the drawable stroke must be SVG. The `deep`/`green` surfaces stay
  semantic tokens (CONVENTIONS (b)).

### Lifecycle, Fallback & the "Engine Never Loaded" Proof
- **D-09:** "The engine is never loaded" is **structurally provable**: one
  `shouldLoadEngine({ reducedMotion, viewportPx })` predicate reading the provider's
  `usePrefersReducedMotion()` and a `768` constant wraps the **single**
  `import('…pile-engine')` call site. A probe asserts exactly one dynamic-import call site and
  that it sits inside the guard, paired with a rendered network read (Playwright at 767px,
  under `reducedMotion:'reduce'`, and with `javaScriptEnabled:false` → zero requests for the
  engine chunk). The no-JS axis is structural by construction: no JS, no request.
- **D-10:** The lazy load is triggered by an **`IntersectionObserver` at the spec's 200px**,
  not the section's ScrollTrigger. `dragSystem.lifecycle[0]` is "dynamic import the engine
  when the section is 200px from the viewport" and `performanceBudget.rules` repeats it. An
  observer keeps the load independent of the Phase 8 handoff trigger and fires once.
- **D-11:** The pause/resume/destroy lifecycle lives in `gravity-box.tsx`'s client leaf,
  driven by visibility and `resize` — `dragSystem.lifecycle[1-3]`: pause off-screen and on
  `visibilitychange`; destroy below 768px and on unmount; on resize recompute bounds but do
  NOT re-drop the tiles. Bounds derive from the box's **inner rect minus the spec's
  `floorInset: 2px`**. Not a module-level singleton engine (that leaks across Strict Mode —
  the `LenisContext` reasoning, `motion-provider.tsx:96-108`).
- **D-12:** The static fallback is the **SSR'd pile from `TILE_PRESENTATION` as inline
  styles**, with the engine taking over on load: `dragSystem.matter.firstDrop.then` is "the
  mockup rest state is used for SSR / static render", and `mergeSkillsWithPresentation`
  (`tiles.ts:134`) is the one merge. LLMs keeps its seeded `x: 330, y: 372, rotation: -14`
  (the spec's `skills.tile.fall` mid-air tile) in static mode.

### Interaction, Highlight & Accessibility
- **D-13:** Drag and throw use **matter-js's own `MouseConstraint`**, not GSAP
  `Draggable`+`InertiaPlugin`. The spec's `dragSystem.matter` block (27 bodies, `bodySize`
  96, `edgeResistance 0.65`, `throwVelocityCap 1200px/s`) is written around the engine;
  `Draggable`+`InertiaPlugin` are a separate registration (+13421 B / +3240 B gz) and the
  spec's own `engine.alternative` admits "tiles never truly stack".
- **D-14:** Pill highlight writes **DOM opacity per tile** (dim others to 0.4) and **never
  removes a body**. SKILLS-05 requires that no tile is ever removed from the pile; the match
  is `Skill.categoryId` ↔ the 6 `SkillCategory` ids (1–6). Bodies stay in the world so the
  pile keeps colliding.
- **D-15:** Accessibility is **one visually-hidden list of all 27 labels plus every tile
  `aria-hidden`**, and tap-to-highlight below 768px. SKILLS-07 and the spec's
  `dragSystem.a11y` ("tiles are aria-hidden; a visually-hidden plain list carries the same
  skills"); `01-UI-SPEC.md:671` (decorative layers `aria-hidden`) and `:166,672`
  (`--touch-target: 44px`). `dragSystem.fallback.mobile` is "static pile + tap-to-highlight".
- **D-16:** The **once-per-session upward impulse on leaving fires here**, as the section's
  own `applyForce`. `sectionHandoff.transitions[2].extra` is "on handoff start the pile takes
  one upward impulse … (fires once per session)" and roadmap criterion 4 lists it under
  Phase 5; the once-per-session flag reuses the `sessionStorage` pattern
  (`entrance-screen.tsx`). Phase 8 generalizes the handoff, not this impulse.

### the agent's Discretion
- The exact module split under `src/components/skills/`, the tile-icon SVG set, the
  `skills-constants.ts` contents, the observer's options, and the leaf's internal
  effect structure are at the agent's discretion, subject to CONVENTIONS (a)/(c)/(e)/(f) and
  the ROADMAP success criteria.
</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/presentation/tiles.ts` — `TILE_PRESENTATION` (27 seeded entries with
  `fill`/`x`/`y`/`rotation`), `TileFill`, `TilePresentation`,
  `mergeSkillsWithPresentation`, `BOX_WIDTH`, `TILE_ORDER`. The one merge; the approved rest
  state.
- `src/lib/motion/physics-registry.ts` — `getPhysicsBodyCount()` seeded from
  `PHASE_3_PHYSICS_BODY_COUNT = 0`; `setPhysicsBodyCount` names Phase 5 as its caller.
  `tsconfig.probe.json:20-23` includes only this motion-layer file, so a probe requiring the
  engine must move that include line.
- `src/lib/motion/tokens.ts` — the charged constant module: eases, durations, thresholds,
  `REVEAL_DEFAULTS`, `MS_PER_SECOND`, `PERCENT_BASE`, `BLUR_CAP_PX`, `LENIS_ANCHOR_*`.
- `src/components/motion/{reveal,split-reveal}.tsx` — the reveal primitives.
- `src/providers/motion-provider.tsx` — one Lenis engine on one `gsap.ticker` loop, the
  reduced-motion context, the plugin registration site (exactly two plugins).
- `src/components/sections/section.tsx` — the shell primitive (`data-bg` union, −56px
  pull-up, 56px top radius, z 1..7).
- `src/components/sections/hero-constants.ts` — the section-local constant-module precedent.
- `scripts/probe/run.cjs` — the probe runner (17 probes today, `npm run probe`).
- `docs/mockup-spec.json` `interactionArchitecture.dragSystem` — the engine, matter config,
  lifecycle, fallback, and a11y blocks.

### Established Patterns
- Strict TypeScript, no `any`, no magic numbers (QUALITY-03).
- One component/concern per file; sections compose and never fetch (QUALITY-02).
- `cva` for every closed set (CONVENTIONS (a)); the z-index set is closed
  (`{z-85, z-90}` today — CONVENTIONS (e)).
- Decorative layers `aria-hidden`; one real heading per section (QUALITY-04).
- A built-output assertion must travel with a source assertion (CONVENTIONS (f)).
- 320px is a binding width (QUALITY-05).
- Section code stays in uncharged `sections/` rather than widening the motion ceiling
  (Phase 4 D-05/D-06); a plugin the budget cannot afford is not registered (Phase 4 D-08).

### Integration Points
- `src/components/sections/skills.tsx` — the Phase 1 placeholder being reworked.
- `src/app/[locale]/page.tsx` — the Server Component that awaits the aggregate; the pile's
  tile data arrives as props (the Phase 4 D-01 pattern).
- `src/components/motion/debug-overlay.tsx:80` — reads `getPhysicsBodyCount()`; the probe
  asserts it (`phase-03-debug.ts:231`). Populating the registry makes that readout non-zero.
- `docs/CONVENTIONS.md` — (e) the z-index list; (f) assertion pairing.
- `package.json` — `matter-js` and `@types/matter-js` are absent (verified on disk);
  `gsap ^3.12.7` resolves to 3.13.0; `playwright ^1.64.1` is installed (rendered reads are
  available).
</code_context>

<specifics>
## Specific Ideas

- Physics numbers verbatim: 27 bodies, `bodySize` 96px, `restitution 0.15`, `friction 0.6`,
  `frictionAir 0.02`, `sleepThreshold 60`, `gravityY 1`, bounds = left wall / right wall /
  floor with a **2px inset**; `firstDrop.stagger` 30ms; `throwVelocityCap` 1200px/s;
  `edgeResistance` 0.65.
- Box geometry: height `520px`, margin `40px clamp(20px, 5vw, 80px) 0`, border
  `2px dashed rgb(0 0 0 / 38%)` with `border-top: none`, radius `0 0 32px 32px`,
  `floorInset 2px`, `floorShadow` ellipse 34px. `data.skillTiles`: `boxWidth 1280`,
  `tileSize 96`, 27 tiles.
- Tile contract: 96px, radius 16px, padding 6px, 40px logo with `fill currentColor`, label
  JetBrains Mono 10px/500/0.04em/opacity .72; concept tiles 15px/700 with no logo. Pills:
  999px, `8px 14px`, JetBrains Mono 13px, `1px solid currentColor`.
- `01-UI-SPEC.md` locks `--radius-tile` 16px (`:474`), `--shadow-tile`/`--shadow-tile-hard`
  (`:486-487`), `--green-deep oklch(36% 0.07 157.6)` for the `deep` fill (`:317`),
  `--touch-target: 44px` (`:166,672`), and 768px as "no physics, no blur, no custom cursor"
  (`:646`).
- Performance: the pile holds ≥45fps with 27 bodies under a 4× CPU throttle; DPR capped at 2;
  `performanceBudget.rules` repeats "27 bodies max".
</specifics>

<deferred>
## Deferred Ideas

- The remaining section handoffs and `src/lib/motion/use-section-handoff.ts` — Phase 8
  (MOTION-02).
- The global custom cursor — Phase 8 (CURSOR-01).
- The nav/dock rework and the Lenis `anchors` reconciliation — Phase 7 (HEADER-01 / HEADER-04;
  the latter is `WINDOWS.md` entry 16).
- The 16 micro-interactions sweep — Phase 8 (MOTION-05).
- Projetos / Experiência / Contato — Phase 6.
</deferred>
