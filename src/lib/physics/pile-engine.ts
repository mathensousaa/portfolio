/**
 * The pile engine — a pure, config-injected, DOM-free module (D-01).
 *
 * This is the solver and nothing else: no DOM, no canvas, no frame source, no React, no
 * `@/lib/motion`, no `@/components/`. It lives under `src/lib/physics/`, **outside** the three
 * motion-layer paths `scripts/probe/phase-03-budget.ts:65-69` charges and outside that probe's
 * closed seven-entry import allowlist — so `matter-js` is never charged against the 60 KB motion
 * budget (D-02) and the module stays out of the allowlist's reach (D-01).
 *
 * It owns **no number**: the whole configuration arrives as one injected `EngineConfig` object,
 * assembled in `src/components/skills/skills-constants.ts`. The dependency arrow therefore points
 * components → lib, never lib → motion (the UI-SPEC §3e.2 contract). That is what makes the module
 * require-able in process by the committed probe harness.
 *
 * Four facts about `matter-js` 0.20.0's own source shape this module, each read from the package
 * rather than recalled (`05-RESEARCH.md` §matter-js integration):
 *
 *   1. **`Matter.Runner` is banned.** `Runner._onNextFrame` is literally
 *      `window.requestAnimationFrame(callback)` (`src/core/Runner.js:230-235`), and
 *      `scripts/probe/phase-03-raf.ts:114-119` asserts that literal is absent across all of `src/`.
 *      The engine therefore exposes `step(deltaMs)` and is *called*; it never invents a frame
 *      source. The fixed-delta accumulator that drives `step` is the leaf's (plan 05-04).
 *   2. **`enableSleeping` is set true** because `Engine.create` defaults the flag to `false` and
 *      `Sleeping.update` is `sleepThreshold`'s only reader (`src/core/Engine.js:45`, `:139-141`) —
 *      without the flag the declared spec value is read by nothing. The flag also lets the D-16
 *      impulse wake a settled pile (`Sleeping.update` wakes any body whose `force` is non-zero).
 *   3. **`Mouse.create(element)` is never called.** Its `wheel` and `touchmove` listeners both call
 *      `event.preventDefault()` (`src/core/Mouse.js:81-131`), which would freeze Lenis and native
 *      touch scrolling over the box and contradict `dragSystem.gsap.allowNativeTouchScrolling`. The
 *      mouse is a plain object the leaf owns and drives; `MouseConstraint._triggerEvents` reads
 *      `mouse.sourceEvents.*` and calls `Mouse.clearSourceEvents` (`src/constraint/MouseConstraint.js:139-156`),
 *      so the object carries `sourceEvents` and `wheelDelta` to keep that path from throwing.
 *   4. **The velocity unit is per fixed step.** `Body.getSpeed` is px per `Body._baseDelta`
 *      (`1000/60` ms), so the spec's `1200px/s` cap is 20 matter units — the clamp compares against
 *      the derived value, not a literal.
 */
import { Bodies, Body, Composite, Engine, MouseConstraint, Sleeping } from 'matter-js'
import type { Mouse } from 'matter-js'

/** The world's inner rectangle, in world units (the spec's `data.skillTiles` box, 1280 × 520). */
export type WorldBounds = { width: number; height: number }

/**
 * One body's seed: where it starts and how it is rotated.
 *
 * `angleRadians` arrives **already converted** — the degrees→radians conversion is the config
 * builder's (`skills-constants.ts`), not the engine's, so the engine holds no conversion factor.
 */
export type BodySeed = {
  key: string
  centreX: number
  centreY: number
  angleRadians: number
}

/** The matter-js material and solver options, injected verbatim from the spec's `dragSystem.matter`. */
export type EngineMaterial = {
  restitution: number
  friction: number
  frictionAir: number
  sleepThreshold: number
  gravityY: number
}

/** The engine's whole configuration, built once in `skills-constants.ts` (D-04). */
export type EngineConfig = {
  bodySize: number
  bodyCount: number
  material: EngineMaterial
  bounds: WorldBounds
  floorInsetPx: number
  mouseStiffness: number
  enableSleeping: boolean
  seeds: BodySeed[]
}

/**
 * A mouse-shaped object the leaf owns and writes in world coordinates.
 *
 * It is deliberately **not** a `Matter.Mouse`: it has no `element`, so it can never acquire the
 * `wheel` / `touchmove` `preventDefault` listeners `Mouse.create` installs. It carries
 * `sourceEvents` and `wheelDelta` because `MouseConstraint._triggerEvents` reads them.
 */
export type PileMouse = {
  position: { x: number; y: number }
  absolute: { x: number; y: number }
  mousedownPosition: { x: number; y: number }
  mouseupPosition: { x: number; y: number }
  offset: { x: number; y: number }
  scale: { x: number; y: number }
  button: number
  wheelDelta: number
  sourceEvents: {
    mousemove: unknown
    mousedown: unknown
    mouseup: unknown
    mousewheel: unknown
  }
}

/** The handle `createEngine` returns — the whole surface the leaf drives. */
export type PileEngine = {
  /** Advance the solver by one frame's delta. Never called with more than `Engine._deltaMax`. */
  step(deltaMs: number): void
  /** Recompute the three walls from new bounds. Does **not** touch the bodies (no re-drop). */
  setBounds(bounds: WorldBounds): void
  /** Apply one upward force to every body, waking a settled pile first (D-16). */
  impulse(forceY: number): void
  /** Clamp every body's speed to a cap in matter units, preserving each body's direction. */
  clampReleaseVelocities(capMatterUnits: number): void
  getBodies(): Body[]
  getBodyCount(): number
  /** Symmetric teardown: matter-js offers no `Mouse` teardown, so this is the whole of it. */
  destroy(): void
  mouse: PileMouse
}

/**
 * The three static bounds — a left wall, a right wall and a floor — derived from the box's inner
 * rect minus `floorInsetPx`, each `bodySize` thick and extending outward from that inner rect so
 * no body can tunnel at ~20 units/step. **There is no ceiling**: the tiles spawn above the box, so
 * a ceiling would trap them (the spec names exactly three bounds).
 */
function buildWalls(bounds: WorldBounds, thickness: number, floorInsetPx: number): Body[] {
  const innerLeft = floorInsetPx
  const innerRight = bounds.width - floorInsetPx
  const innerFloor = bounds.height - floorInsetPx
  return [
    Bodies.rectangle(innerLeft - thickness / 2, bounds.height / 2, thickness, bounds.height * 2, {
      isStatic: true,
    }),
    Bodies.rectangle(innerRight + thickness / 2, bounds.height / 2, thickness, bounds.height * 2, {
      isStatic: true,
    }),
    Bodies.rectangle(bounds.width / 2, innerFloor + thickness / 2, bounds.width * 2, thickness, {
      isStatic: true,
    }),
  ]
}

/** Build a pile engine from an injected configuration and return the handle the leaf drives. */
export function createEngine(config: EngineConfig): PileEngine {
  // `Common.extend` deep-merges, so `Engine.create`'s own `gravity.scale` (0.001) survives this
  // partial object. `enableSleeping` is set explicitly: `Engine.create` defaults it to `false` and
  // `Sleeping.update` is `sleepThreshold`'s only reader, so leaving it unset would make the
  // declared spec value inert (the failure class `phase-03-primitives.ts` clause 12 catches).
  const engine = Engine.create({
    enableSleeping: config.enableSleeping,
    gravity: { y: config.material.gravityY },
  })

  const bodies: Body[] = config.seeds.map((seed) =>
    Bodies.rectangle(seed.centreX, seed.centreY, config.bodySize, config.bodySize, {
      restitution: config.material.restitution,
      friction: config.material.friction,
      frictionAir: config.material.frictionAir,
      sleepThreshold: config.material.sleepThreshold,
      angle: seed.angleRadians,
      label: seed.key,
    }),
  )

  let walls: Body[] = buildWalls(config.bounds, config.bodySize, config.floorInsetPx)

  // A mouse the leaf owns. Never `Mouse.create(element)` — that adds a `wheel` listener and a
  // `touchmove` listener that both call `preventDefault()`, freezing Lenis and native touch
  // scrolling over the box. `sourceEvents` / `wheelDelta` keep `MouseConstraint._triggerEvents`
  // (which reads `mouse.sourceEvents.*`) from throwing.
  const mouse: PileMouse = {
    position: { x: 0, y: 0 },
    absolute: { x: 0, y: 0 },
    mousedownPosition: { x: 0, y: 0 },
    mouseupPosition: { x: 0, y: 0 },
    offset: { x: 0, y: 0 },
    scale: { x: 1, y: 1 },
    button: -1,
    wheelDelta: 0,
    sourceEvents: { mousemove: null, mousedown: null, mouseup: null, mousewheel: null },
  }

  const mouseConstraint = MouseConstraint.create(engine, {
    mouse: mouse as unknown as Mouse,
    constraint: { stiffness: config.mouseStiffness },
  })

  Composite.add(engine.world, [...bodies, ...walls, mouseConstraint])

  function step(deltaMs: number): void {
    // `Engine.update` and nothing else: the accumulator is the leaf's, so the engine never
    // invents a frame source (and never reaches for `Matter.Runner`).
    Engine.update(engine, deltaMs)
  }

  function setBounds(bounds: WorldBounds): void {
    Composite.remove(engine.world, walls)
    walls = buildWalls(bounds, config.bodySize, config.floorInsetPx)
    Composite.add(engine.world, walls)
  }

  function impulse(forceY: number): void {
    for (const body of bodies) {
      // A settled pile is asleep; a force alone wakes it only at the next `Sleeping.update`, so
      // wake each body first. `body.position` as the force origin yields zero torque, so the pile
      // jiggles upward without spinning.
      Sleeping.set(body, false)
      Body.applyForce(body, body.position, { x: 0, y: forceY })
    }
  }

  function clampReleaseVelocities(capMatterUnits: number): void {
    for (const body of bodies) {
      // `setSpeed` preserves direction; a per-axis clamp would change the throw's angle.
      if (Body.getSpeed(body) > capMatterUnits) {
        Body.setSpeed(body, capMatterUnits)
      }
    }
  }

  function getBodies(): Body[] {
    return [...bodies]
  }

  function getBodyCount(): number {
    return bodies.length
  }

  function destroy(): void {
    Composite.remove(engine.world, mouseConstraint)
    Composite.clear(engine.world, false, true)
    Engine.clear(engine)
  }

  return {
    step,
    setBounds,
    impulse,
    clampReleaseVelocities,
    getBodies,
    getBodyCount,
    destroy,
    mouse,
  }
}
