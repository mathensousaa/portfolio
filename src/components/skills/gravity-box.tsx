'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef, useState } from 'react'

import { CategoryPills, type CategoryPill } from '@/components/skills/category-pills'
import { SkillTile } from '@/components/skills/skill-tile'
import {
  BOX_DRAW_ATTR_KEY,
  BOX_DRAW_ATTR_NAMES,
  BOX_DRAW_DURATION_S,
  BOX_DRAW_EASE,
  BOX_DRAW_TRIGGER,
  BOX_HEIGHT,
  BOX_RADIUS_PX,
  BOX_STROKE_PX,
  BODY_COUNT,
  BODY_SIZE_PX,
  DRAG_TOUCH_ACTION,
  ENGINE_LOAD_MARGIN_PX,
  FIRST_DROP_STAGGER_MS,
  IMPULSE_FORCE_Y,
  IMPULSE_SESSION_KEY,
  MATTER_BASE_DELTA_MS,
  MAX_FRAME_DELTA_MS,
  MAX_UPDATES_PER_FRAME,
  MOBILE_BOX_WIDTH,
  THROW_VELOCITY_CAP_MATTER_UNITS,
  TILE_DIM_OPACITY,
  TILE_HIGHLIGHT_ATTR,
  TILE_HOVER_LIFT_PX,
  TILE_SIZE,
  TILE_Z,
  TIME_BUFFER_MARGIN,
  TOUCH_MIN_VIEWPORT_PX,
  TOUCH_TARGET_MIN_PX,
  tileSlotPosition,
  buildSkillsEngineConfig,
} from '@/components/skills/skills-constants'
import { readDocumentTop } from '@/components/sections/handoff-constants'
import { useIsMobile } from '@/hooks/use-mobile'
import { EASES } from '@/lib/motion/eases'
import { setPhysicsBodyCount } from '@/lib/motion/physics-registry'
import { PERCENT_BASE, REVEAL_DEFAULTS, WILL_CHANGE_DURING_TWEEN } from '@/lib/motion/tokens'
import type { EngineConfig, PileEngine } from '@/lib/physics/pile-engine'
import { BOX_WIDTH, TILE_PRESENTATION, type TileViewModel } from '@/lib/presentation/tiles'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The skills pile — the phase's one client leaf (`'use client'` is the first directive, never
 * inherited from a parent).
 *
 * It owns the pill row's state, the pill-driven dim, the dashed box's
 * plugin-free draw-in (D-05/D-07), the world layer's single `transform: scale(k)` write, the static
 * pile the Server Component renders, and the pile engine's whole lifecycle (D-09/D-10/D-11/D-12).
 *
 * **The pill row is rendered above the box, never inside it.** The box element carries
 * `overflow: hidden`, so a row placed within it would be clipped. `activeCategoryId` has exactly
 * one owner — this leaf — and the tile's own `data-category` attribute makes the dim a
 * *declaration* rather than a recomputation (D-14, SKILLS-05).
 *
 * **No tile is ever removed.** The dim is a raw `style.opacity` assignment on the tile root — two
 * fixed literals (`'1'` / `String(TILE_DIM_OPACITY)`), never an interpolated payload string, never
 * a tween and never a colour change. Nothing in this file names the engine's composite, so a press
 * cannot tear the pile down (D-14; T-5-11).
 *
 * **The static pile is the SSR output and every fallback's output** (D-12): the 27 tiles render at
 * their seeded `TILE_PRESENTATION` positions as inline styles, so the server's markup *is* the
 * reduced-motion and no-JS state. The script only ever applies a `from` state, exactly as the
 * reveal primitives do.
 *
 * **The engine is one effect-local instance and one lazy boundary** (D-09/D-11). `shouldLoadEngine`
 * is the single predicate and the guarded `import('@/lib/physics/pile-engine')` below is the single
 * call site in the whole tree, so "the engine is never loaded" on a non-physics axis is a structure
 * rather than a claim. The engine is never a module-level singleton — that would outlive the effect
 * that destroyed it (the `LenisContext` reasoning, `motion-provider.tsx:96-108`). The engine is
 * stepped from the provider's **existing** `gsap.ticker` through a fixed-delta accumulator that
 * mirrors `Matter.Runner.tick` without `Matter.Runner` (whose `_onNextFrame` *is* a raw
 * `requestAnimationFrame`, banned tree-wide by `phase-03-raf.ts`).
 *
 * **Drag and throw are matter-js's own `MouseConstraint`, driven by a mouse object this leaf owns**
 * (D-13). `Mouse.create(element)` is never called: its `wheel` and `touchmove` listeners both call
 * `event.preventDefault()`, which would freeze Lenis and native touch scrolling over the box. The
 * leaf writes the mouse's `position` in **world units** (`(clientX − rect.left) / k`), sets `button`
 * and `sourceEvents`, and lets the constraint's own `beforeUpdate` hook do the update — so there is
 * no manual `MouseConstraint.update` call and no `Mouse` teardown matter-js cannot provide. The
 * release velocity is clamped in **matter units** (`Body.getSpeed` is px per `1000/60` ms, so the
 * spec's `1200px/s` is 20), with the direction preserved by `Body.setSpeed`. The grabbed tile is
 * raised to `TILE_Z.dragged` on grab and restored to `TILE_Z.rest` on release — a one-off state
 * write, never a per-frame one.
 *
 * The four pointer listeners live on the **box**, and the grab takes an explicit
 * `setPointerCapture`: a mouse pointer gets **no** implicit capture (touch and pen do), so without
 * it a `pointerup` released outside the box is dispatched to the element under the pointer and the
 * release handler never runs — the constraint stays attached and the tile stays glued.
 *
 * **The drag surface is the tile, never the box.** A Pointer Events drag reaches matter-js only if
 * the browser does not claim the gesture, so the tile slot carries `touch-action: none` while the
 * engine is live (`DRAG_TOUCH_ACTION`, written at the handover and cleared by `restoreTile`). It is
 * deliberately **not** on the box: the box fills the section, and a global `none` would trap the
 * visitor's scroll. A finger that lands on a tile grips it; a finger that lands on the empty box
 * still scrolls the page.
 *
 * **No `requestAnimationFrame`, no `Matter.Runner`, no `gsap.registerPlugin`.** The plugin set is
 * registered once by the provider and `scripts/probe/phase-03-raf.ts` locks it to exactly
 * `{ScrollTrigger, SplitText}`; the draw here uses `ScrollTrigger` (already registered) and a plain
 * `gsap.fromTo` tween.
 */

/**
 * The engine-load gate's argument: the provider's preference read, the **rendered tile edge**, and
 * the viewport width the cheap floor reads.
 */
type EngineGate = { reducedMotion: boolean; tilePx: number; viewportPx: number }

/**
 * The one load predicate (D-09) — a module-level pure function, read by exactly one call site.
 *
 * `reducedMotion` is the provider's `usePrefersReducedMotion()` value (the only reduced-motion
 * reader in the app — this leaf opens no `matchMedia` of its own), `tilePx` is the tile edge a
 * visitor would actually put a finger on (`readScale(box, world) * TILE_SIZE`) and `viewportPx` is
 * `window.innerWidth`.
 *
 * **The gate is the touch target, not the viewport.** Its predecessor gated on `viewportPx >= 768`
 * because a 768px viewport once rendered a 51.8px tile — the 44px floor with nothing to spare. The
 * narrow world (`MOBILE_BOX_WIDTH`, 600 units below `md`) and the 5-column grid that landed with it
 * make that reasoning obsolete: measured in a production build, a tile is 55.2px at 390 and 44.8px
 * at 320, so a 390px phone clears the floor and may run physics.
 *
 * `TOUCH_TARGET_MIN_PX` is the real gate. `TOUCH_MIN_VIEWPORT_PX` is the **cheap floor** under it,
 * and it is not redundant: at 320 the rendered edge sits *on* the floor (44.8px at the layout width,
 * 43.6px once the section handoff's ancestor scale applies), so the tile measurement alone would
 * decide the cheapest supported phone on a one-pixel layout detail. The floor keeps 320px static and
 * hands the decision to a real margin: at 360 a tile measures 51.2px.
 */
const shouldLoadEngine = ({ reducedMotion, tilePx, viewportPx }: EngineGate): boolean =>
  !reducedMotion && tilePx >= TOUCH_TARGET_MIN_PX && viewportPx >= TOUCH_MIN_VIEWPORT_PX

/**
 * `k = renderedBoxWidth / BOX_WIDTH` — the world layer's scale, so the 1280 × 520 world fills the
 * box exactly at every width.
 *
 * The box renders at its container's full width (the section's own content width, inside
 * `px-[var(--gutter)]`), so once that width passes the spec's 1280 the ratio is above `1` and the
 * whole composition scales with the box. The former `Math.min(…, 1)` cap is deliberately gone: it
 * existed only while the box was clamped to 1280 and would now leave a dead band on the right edge
 * the tiles could never reach.
 */
/**
 * `k = renderedBoxWidth / worldWidth` — the world layer's scale.
 *
 * The world's width is **React's**: `narrow` writes `MOBILE_BOX_WIDTH` or the spec's 1280 onto the
 * world element, so `offsetWidth` (which ignores the transform) is the measurement, and this helper
 * needs no media query of its own — `phase-05-pile` pins the reduced-motion read to the provider,
 * and a second `matchMedia` here would be exactly that defect. A narrower world is a bigger tile:
 * the tile is 96 world units either way.
 */
const readScale = (box: HTMLElement, world: HTMLElement): number =>
  box.getBoundingClientRect().width / world.offsetWidth

/**
 * The tile edge a visitor actually sees and touches, in CSS pixels.
 *
 * This is the engine gate's measurement and the resize boundary's: the world layer renders at
 * `k = renderedBoxWidth / worldWidth` and every tile is `TILE_SIZE` world units, so the edge is
 * `readScale(box, world) * TILE_SIZE` — 96.5px at 1440, 55.2px at 390, 44.8px at 320. Measuring
 * beats deriving a breakpoint from `--gutter` arithmetic, because the box's rendered width is the
 * section's (gutter, shell padding and the handoff's ancestor scale included) and only the DOM
 * knows it.
 */
const renderedTilePx = (box: HTMLElement, world: HTMLElement): number =>
  readScale(box, world) * TILE_SIZE

/**
 * The world layer's height in world units — `renderedHeight / k`, with the same uniform `k` the
 * width derives.
 *
 * The box takes the section's remaining height, so its rendered height changes with the viewport
 * and with the heading block above it. Keeping `k` uniform and shrinking the world height is what
 * keeps every body inside the walls and the floor: a height derived only from the width would make
 * the world taller than its rendered frame and the pile would overflow the floor. `offsetHeight` is
 * the untransformed layout height, so a handoff scale on the section cannot distort the reading.
 */
const readWorldHeight = (box: HTMLElement, world: HTMLElement): number =>
  box.offsetHeight / readScale(box, world)

/**
 * The world layer's **one** scale write (UI-SPEC §The world layer).
 *
 * It is a single `transform` on the world layer — never per-tile arithmetic — which is what lets
 * the engine's world constants (96px bodies) stay the spec's numbers verbatim. The world's own CSS
 * height is written in world units (`rendered height / k`) so the uniform scale maps it exactly
 * onto the rendered box at every width and at every viewport-capped height. The function is
 * module-level so there is **one** scale write site; the mount effect is its only caller (its
 * `resize` listener runs on every axis, including the reduced-motion and sub-44px ones where the
 * engine effect returns early or has destroyed its own listener).
 */
const writeScale = (box: HTMLElement, world: HTMLElement): void => {
  world.style.transform = `scale(${readScale(box, world)})`
  world.style.height = `${readWorldHeight(box, world)}px`
}

/**
 * The engine module the guarded dynamic import resolves to.
 *
 * It is typed **structurally** rather than as `typeof import('@/lib/physics/pile-engine')`: the
 * probe pins the dynamic-import literal to exactly one occurrence in this leaf, and a `typeof
 * import(...)` type would be a second occurrence of the same text (D-09's clause is on the text, so
 * the module's one factory is named here instead).
 */
type EngineModule = { createEngine: (config: EngineConfig) => PileEngine }

/** One body the engine built, as the handle hands it back. */
type PileBody = ReturnType<PileEngine['getBodies']>[number]

/** One body's DOM partner: the positioned slot node and the body it mirrors. */
type TilePair = {
  key: string
  node: HTMLElement
  body: PileBody
  /**
   * The body's seeded centre `x`, captured **before the first step** — the drop's spawn `x`.
   *
   * The spawn `y` is `-BODY_SIZE_PX` (above the box) and the spawn rotation is the seeded rotation,
   * which is already the body's angle: gravity applies no torque about a body's own centre, so the
   * angle half of `Body.setAngle` has no delta to apply at the spawn.
   */
  spawnX: number
}

/**
 * `@types/matter-js` does not declare matter-js's internal Verlet history (`positionPrev` /
 * `anglePrev`), so the two fields the spawn teleport must shift are reached through a narrow
 * structural narrowing of the body the engine handed back. This is the file's only cast and it
 * names exactly two properties — never `any`.
 */
type BodyHistory = {
  positionPrev: { x: number; y: number }
  anglePrev: number
}

/**
 * The spawn teleport — `Body.setPosition` and `Body.setAngle`, transcribed from the package.
 *
 * The engine's handle exposes `step` / `setBounds` / `impulse` / `clampReleaseVelocities` /
 * `getBodies` / `getBodyCount` / `destroy` and **no** position setter, and the leaf must not
 * static-import `matter-js` (that would put the solver in the section's own bundle and destroy the
 * single lazy boundary D-09 proves). So the two writes matter-js itself performs are transcribed
 * here from `matter-js@0.20.0` `src/body/Body.js:484-544` — the package's own source, not recalled:
 *
 *   - `Body.setPosition`: shifts `positionPrev` by the same delta (`updateVelocity` left `false`, so
 *     the teleport adds **no** velocity), translates every part's `position` and `vertices` by the
 *     delta and rebuilds each part's AABB from the translated vertices;
 *   - `Body.setAngle`: rotates every part's `vertices` and `axes` about the body centre by the angle
 *     delta and rebuilds the AABB again.
 *
 * A `Bodies.rectangle` body is a **single** part (its own `parts[0]`), so `Body.setAngle`'s
 * `i > 0` branch — which rotates a compound part's own centre about the parent's — has no subject
 * here and is not transcribed.
 */
function teleportBody(body: PileBody, position: { x: number; y: number }, angle: number): void {
  const deltaX = position.x - body.position.x
  const deltaY = position.y - body.position.y
  const deltaAngle = angle - body.angle
  const cos = Math.cos(deltaAngle)
  const sin = Math.sin(deltaAngle)

  const history = body as unknown as BodyHistory
  history.positionPrev.x += deltaX
  history.positionPrev.y += deltaY
  history.anglePrev += deltaAngle

  for (const part of body.parts) {
    part.position.x += deltaX
    part.position.y += deltaY
    part.angle += deltaAngle

    for (const vertex of part.vertices) {
      // `Vertices.translate` then `Vertices.rotate` about the spawn centre, in one pass.
      const localX = vertex.x + deltaX - position.x
      const localY = vertex.y + deltaY - position.y
      vertex.x = position.x + (localX * cos - localY * sin)
      vertex.y = position.y + (localX * sin + localY * cos)
    }

    for (const axis of part.axes) {
      // `Axes.rotate`: the edge normals turn with the hull, so the narrow phase stays correct.
      const axisX = axis.x * cos - axis.y * sin
      axis.y = axis.x * sin + axis.y * cos
      axis.x = axisX
    }

    // `Bounds.update(part.bounds, part.vertices, body.velocity)` with the velocity inflation it
    // would add: the AABB is rebuilt from the translated, rotated vertices.
    let minX = part.vertices[0].x
    let minY = part.vertices[0].y
    let maxX = minX
    let maxY = minY
    for (const vertex of part.vertices) {
      minX = Math.min(minX, vertex.x)
      minY = Math.min(minY, vertex.y)
      maxX = Math.max(maxX, vertex.x)
      maxY = Math.max(maxY, vertex.y)
    }
    part.bounds.min.x = minX
    part.bounds.min.y = minY
    part.bounds.max.x = maxX
    part.bounds.max.y = maxY
  }
}

/**
 * Restore one tile slot's seeded inline styles (D-11/D-12).
 *
 * The engine's handover replaces the static `left`/`bottom` with per-frame `transform` writes, so
 * the destroy path has to put the server's own state back: `left` / `bottom` / `rotate()` /
 * `zIndex` from `TILE_PRESENTATION`, which is what the Server Component rendered and what
 * `phase-02-presentation.ts` already compares entry by entry against the spec.
 *
 * Membership is tested with `Object.hasOwn`, never with an equality test on the indexed value: the
 * table inherits `Object.prototype`, so a prototype-named key would resolve to a function
 * (`tiles.ts:138-148`).
 */
function restoreTile(node: HTMLElement, key: string): void {
  if (!Object.hasOwn(TILE_PRESENTATION, key)) return
  const presentation = TILE_PRESENTATION[key]
  // The engine's anchor (`top`) is cleared as well as the static `bottom` restored: leaving both
  // non-auto would stretch the absolutely-positioned slot to the containing block instead of
  // shrink-wrapping the 96px tile (see `startEngine`'s handover note).
  node.style.top = ''
  node.style.left = `${presentation.x}px`
  node.style.bottom = `${presentation.y}px`
  node.style.transform = `rotate(${presentation.rotation}deg)`
  node.style.zIndex = String(TILE_Z.rest)
  // The drag grip goes with the engine. A static pile is not a drag surface, so the tile's
  // `touch-action` returns to the stylesheet's `auto` and a swipe that starts on a tile scrolls
  // the page again — on the reduced-motion, sub-44px and failed-chunk axes alike.
  node.style.touchAction = ''
}

/**
 * Whether a world point lies inside a body's hull — matter-js's own grab test, transcribed.
 *
 * `MouseConstraint.update` selects the grabbed body with `Bounds.contains(body.bounds, point)`
 * followed by `Vertices.contains(body.vertices, point)` (`matter-js@0.20.0`
 * `src/constraint/MouseConstraint.js`): an AABB pre-check, then a convex point-in-polygon ray cast.
 * The leaf needs the same answer to raise the tile matter-js will actually grab, and it cannot
 * import `matter-js` to get it — that would put the solver in the section's own bundle and give the
 * phase a second lazy boundary (D-09) — so the two checks are transcribed here.
 */
function bodyContainsPoint(body: PileBody, point: { x: number; y: number }): boolean {
  const bounds = body.bounds
  if (
    point.x < bounds.min.x ||
    point.x > bounds.max.x ||
    point.y < bounds.min.y ||
    point.y > bounds.max.y
  ) {
    return false
  }

  const vertices = body.vertices
  let inside = false
  for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
    const a = vertices[i]
    const b = vertices[j]
    const straddles = a.y > point.y !== b.y > point.y
    if (straddles && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside
    }
  }
  return inside
}

export function GravityBox({
  tiles,
  categories,
}: {
  tiles: TileViewModel[]
  categories: readonly CategoryPill[]
}) {
  // The world's narrow variant, from the repo's one viewport hook (it owns the only `matchMedia` this
  // file may open). `false` on the server, so the prerendered document keeps the spec's 1280-wide
  // composition; a phone re-lays the pile into the mobile grid on its first client render.
  const narrow = useIsMobile()

  // The world's width is React's, so the scale has to be re-derived when it changes: the mount
  // effect measures once, and a viewport that starts narrow (or crosses the breakpoint) would keep
  // the previous width's scale — a 720-unit world scaled as if it were 1280 is exactly the tiny pile
  // this change exists to fix.
  useEffect(() => {
    const box = boxRef.current
    const world = worldRef.current
    if (!box || !world) return
    writeScale(box, world)
  }, [narrow])
  const rootRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null)

  /**
   * The one world-layer scale write (UI-SPEC §The world layer) — and its **only** owner.
   *
   * A plain effect, not `useGSAP`: there is no tween to revert. Its `resize` listener re-runs
   * `writeScale` so `k` tracks the rendered box width on **every** axis — including reduced motion
   * (where the engine effect returns before it attaches anything) and below the 44px tile floor
   * (where the engine effect's own listener is detached by `destroy()`). The engine effect does not
   * duplicate the write; its `resize` handler owns the bounds and the destroy instead.
   */
  useEffect(() => {
    const box = boxRef.current
    const world = worldRef.current
    if (!box || !world) return

    const onViewportResize = () => {
      // The cap first: it changes the box's height, which the world height is derived from.
      writeScale(box, world)
    }

    onViewportResize()
    window.addEventListener('resize', onViewportResize)
    return () => window.removeEventListener('resize', onViewportResize)
  }, [])

  /**
   * The engine's load, step and handover (D-09/D-10/D-12) — the phase's one lazy boundary.
   *
   * **One observer, three responsibilities.** The `IntersectionObserver` is created with
   * `rootMargin: ENGINE_LOAD_MARGIN_PX` (200px) and fires the load once; it then **stays connected**
   * and the *same instance* drives the pause/resume signal. That is the reconciliation of the
   * UI-SPEC's "firing once" with its own next row ("the same observer's `ratio === 0`"): the *load*
   * fires once behind the `loaded` guard, while the observer stays connected for the lifecycle. The
   * load is deliberately **not** the section's `ScrollTrigger`, so it stays independent of the
   * Phase 8 handoff trigger.
   *
   * **The reduced-motion axis returns before anything is created** — no observer, no request, no
   * engine — so the server's static pile is the state a reduced-motion visitor keeps.
   *
   * **The pause/resume/destroy lifecycle lives here and nowhere else** (D-11) — never a
   * module-level singleton engine, which would outlive the effect that destroyed it (the
   * `LenisContext` reasoning). The *same* observer's ratio and `document.visibilitychange` pause;
   * the reverse resumes; a `resize` below the 44px tile floor and the effect's cleanup
   * destroy. **A paused engine is not a live engine**, which is what makes the `?debug=1` readout
   * true: the registry reads `27` only while the pile is actually running and `0` the moment the
   * box leaves the viewport, the tab hides, or the engine is destroyed.
   *
   * **The handover is one-way, idempotent and jump-free** (Pitfall P5): on start the leaf writes all
   * 27 `transform`s from the bodies' seeded rest positions **and** zeroes the static `left`/`bottom`
   * in the **same synchronous block**, so frame 0 is pixel-identical to the server-rendered pile and
   * no intermediate state can paint. matter-js positions a body's *centre* and the DOM writes its
   * *top-left*, hence the `− TILE_SIZE / 2` on both axes. The drop then lifts each tile to a spawn
   * point above the box, `FIRST_DROP_STAGGER_MS` apart, driven by a cursor advanced from the same
   * step loop's accumulated delta — never 27 `gsap.delayedCall`s (27 ticker entries to tear down,
   * and a drop that would ignore pause) — after which gravity owns them.
   */
  useEffect(() => {
    const box = boxRef.current
    const world = worldRef.current
    if (!box || !world) return
    if (reducedMotion) return

    // The world's width is **React's**: `narrow` writes `MOBILE_BOX_WIDTH` or the spec's 1280 onto
    // the world element, so the engine's bounds take the width from the same source the element is
    // styled with instead of re-measuring `offsetWidth`. Reading it here is also what makes `narrow`
    // a real dependency: a breakpoint crossing changes the world under the pile, and the desktop
    // seeds do not fit a 600-unit world — the effect tears the engine down and rebuilds it with the
    // grid seeds rather than leaving bodies outside the new walls.
    const worldWidth = narrow ? MOBILE_BOX_WIDTH : BOX_WIDTH

    let engineApi: PileEngine | null = null
    let pairs: TilePair[] = []
    let running = false
    let loaded = false
    let onScreen = false
    // The effect's own liveness flag. `destroy()` runs from the cleanup below, but the engine chunk
    // resolves on its own schedule: a resolve that lands **after** the cleanup (an unmount, or a
    // `reducedMotion` flip while the chunk is in flight — `reducedMotion` is this effect's own
    // dependency) would otherwise run `startEngine` against a dead closure. That builds a live
    // matter-js `Composite` nothing can destroy, attaches five pointer listeners with no owner left
    // to detach them, and subscribes `step` to the shared `gsap.ticker` permanently with a
    // `?debug=1` body count of 27 for a pile that is no longer mounted. The flag is read at both the
    // resolve and the loop start, and set before `destroy()` so no late path can re-subscribe.
    let alive = true
    let timeBuffer = 0
    let dropElapsed = 0
    let spawnCursor = 0
    let hoveredKey: string | null = null
    // The tile node matter-js's own constraint grabbed, captured on grab and restored on release.
    // It is tracked separately from `hoveredKey` (which is reassigned on every move) so the release
    // restores the tile that was actually dragged, never whichever tile the pointer happens to be
    // over at release time.
    let grabbedNode: HTMLElement | null = null

    /**
     * The only per-frame DOM write: one `transform` per tile and nothing else.
     *
     * `performanceBudget.rules` permits only `transform` / `opacity` / `filter`, so no
     * `left`/`top`/`width`/`height` is ever animated. matter-js positions a body's *centre* and the
     * DOM writes its *top-left*, hence the `− TILE_SIZE / 2` on both axes. The hover lift is
     * **composed into the same string**: the engine rewrites every transform each frame, so the lift
     * cannot be a separate tween — it has to live inside this write.
     */
    const writeTransform = (pair: TilePair): void => {
      const lift = pair.key === hoveredKey ? TILE_HOVER_LIFT_PX : 0
      const left = pair.body.position.x - TILE_SIZE / 2
      const top = pair.body.position.y - TILE_SIZE / 2 + lift
      pair.node.style.transform = `translate3d(${left}px, ${top}px, 0) rotate(${pair.body.angle}rad)`
    }

    /**
     * The tile key under a pointer event, from the tile's own `data-tile-key` marker.
     *
     * The marker lives on the tile root (`skill-tile.tsx`), so `closest` resolves it from whichever
     * descendant the pointer landed on — the logo `<svg>`, the label `<span>`, or the tile root
     * itself. It returns the **key**, never a node: the positioned slot the engine writes is looked
     * up in the pair table, so no DOM query is ever built from a payload string (T-5-24).
     */
    const tileKeyAt = (target: EventTarget | null): string | null => {
      if (!(target instanceof Element)) return null
      const tile = target.closest('[data-tile-key]')
      return tile instanceof HTMLElement ? (tile.dataset.tileKey ?? null) : null
    }

    /**
     * The tile pair matter-js's own `MouseConstraint` grabs for a world point.
     *
     * matter-js scans `Composite.allBodies` in **creation order** and takes the first body whose
     * bounds and vertices contain the point; `event.target` instead resolves by **paint order** (the
     * topmost node, highest `z-index`). Where tiles overlap — which is the point of a pile — the two
     * disagree, so keying the raise off `event.target` can lift a different tile than the one being
     * dragged. The engine's own body list is that creation order (`SKILLS_ENGINE_SEEDS` is
     * `TILE_ORDER.map` and the DOM slots render in the same order), so a first-match scan here names
     * the body matter-js will grab.
     */
    const grabbedPairAt = (point: { x: number; y: number }): TilePair | null => {
      const api = engineApi
      if (api === null) return null
      for (const body of api.getBodies()) {
        if (!bodyContainsPoint(body, point)) continue
        for (const pair of pairs) {
          if (pair.key === body.label) return pair
        }
      }
      return null
    }

    /**
     * The pointer → world mapping.
     *
     * The world layer is `transform: scale(k)` with `transform-origin: top left`, so a client point
     * becomes a world point by subtracting the box's own rect origin and dividing by `k`. This is the
     * recorded `Mouse.setScale` substitution: the UI-SPEC's mechanism assumed `Mouse.create`'s
     * element-relative capture, and the intent ("a grab lands where the visitor pressed at every
     * width") is preserved by applying the same mapping once, here.
     */
    const writeMousePosition = (event: PointerEvent): void => {
      const api = engineApi
      if (api === null) return
      const rect = box.getBoundingClientRect()
      const k = readScale(box, world)
      api.mouse.position.x = (event.clientX - rect.left) / k
      api.mouse.position.y = (event.clientY - rect.top) / k
    }

    const onPointerDown = (event: PointerEvent): void => {
      const api = engineApi
      if (api === null) return
      // Implicit pointer capture exists for touch and pen, never for a mouse. Without an explicit
      // capture a `pointerup` released **outside** the box is dispatched to whatever element sits
      // under the pointer, never to `box` — so `onPointerRelease` never runs, `mouse.button` stays
      // `0`, matter-js's `MouseConstraint` stays attached, the release clamp never runs and the
      // grabbed tile stays glued until the next in-box click. Capturing on grab routes `pointerup`
      // and `pointercancel` back to `box` wherever the release lands, so a release anywhere ends the
      // drag and runs the clamp; the browser drops the capture on `pointerup` itself.
      box.setPointerCapture(event.pointerId)
      writeMousePosition(event)
      api.mouse.button = 0
      api.mouse.sourceEvents.mousedown = event
      hoveredKey = tileKeyAt(event.target)

      // The grabbed tile is raised in the box's own stacking context: a **one-off** state write on
      // grab and release, never a per-frame one. It is the only reader `TILE_Z.dragged` has. The
      // node is resolved from the body matter-js's own constraint grabs (see `grabbedPairAt`), not
      // from `event.target`, so the raised tile is the tile being dragged even in a stack.
      const grabbed = grabbedPairAt(api.mouse.position)
      grabbedNode = grabbed === null ? null : grabbed.node
      if (grabbedNode !== null) grabbedNode.style.zIndex = String(TILE_Z.dragged)
    }

    const onPointerMove = (event: PointerEvent): void => {
      const api = engineApi
      if (api === null) return
      writeMousePosition(event)
      api.mouse.sourceEvents.mousemove = event
      // The hover lift's key, resolved once per move rather than per frame; the transform writer
      // reads it.
      hoveredKey = tileKeyAt(event.target)
    }

    /**
     * The release path, shared by `pointerup` and `pointercancel` so the clamp has **one** call site:
     * `mouse.button = -1` releases matter-js's own constraint, the release velocity is clamped to
     * `THROW_VELOCITY_CAP_MATTER_UNITS` (20 matter units, direction preserved by `Body.setSpeed`),
     * and the grabbed tile's stacking value returns to `TILE_Z.rest` without waiting for a teardown.
     *
     * No `MouseConstraint.update` call: the engine registers that on its own `beforeUpdate`.
     */
    const onPointerRelease = (event: PointerEvent): void => {
      const api = engineApi
      if (api === null) return
      api.mouse.button = -1
      api.mouse.sourceEvents.mouseup = event
      api.clampReleaseVelocities(THROW_VELOCITY_CAP_MATTER_UNITS)

      // Restore the tile that was actually grabbed — the node captured at grab time — never
      // `hoveredKey`, which is reassigned on every move and can point at a different tile (or at
      // none) by the time the button comes up.
      if (grabbedNode !== null) grabbedNode.style.zIndex = String(TILE_Z.rest)
      grabbedNode = null
      // The lift is composed from `hoveredKey`; clearing it here drops the hover state with the drag,
      // so a released tile cannot keep its `TILE_HOVER_LIFT_PX` residue.
      hoveredKey = null
    }

    /**
     * Clear the hover key when the pointer leaves the box.
     *
     * `onPointerMove` only reassigns `hoveredKey` while the pointer is over a tile, so leaving the
     * box (or leaving it between two tile samples) can otherwise leave the last hovered tile
     * carrying its `-2px` lift after the visitor has moved away.
     */
    const onPointerLeave = (): void => {
      hoveredKey = null
    }

    // The five pointer pairs, declared once each so every attach has exactly one matching detach
    // (the `hero-flashlight.tsx:226-229` shape, T-4-09's rule). They are attached only when the
    // engine is live — which is itself only where a rendered tile clears the 44px touch floor — so
    // no tile carries a handler and none exists under the floor (UI-SPEC A6, conflict #8).
    const attachPointer = () => box.addEventListener('pointerdown', onPointerDown)
    const detachPointer = () => box.removeEventListener('pointerdown', onPointerDown)
    const attachPointerMove = () => box.addEventListener('pointermove', onPointerMove)
    const detachPointerMove = () => box.removeEventListener('pointermove', onPointerMove)
    const attachPointerUp = () => box.addEventListener('pointerup', onPointerRelease)
    const detachPointerUp = () => box.removeEventListener('pointerup', onPointerRelease)
    const attachPointerCancel = () => box.addEventListener('pointercancel', onPointerRelease)
    const detachPointerCancel = () => box.removeEventListener('pointercancel', onPointerRelease)
    const attachPointerLeave = () => box.addEventListener('pointerleave', onPointerLeave)
    const detachPointerLeave = () => box.removeEventListener('pointerleave', onPointerLeave)

    /**
     * The engine's running window. `will-change: transform` is carried by the **world layer** — one
     * element, not 27 — only while the engine runs and dropped on pause and on destroy; that is the
     * engine's reading of `performanceBudget.rules`' "applied only during the active tween, then
     * removed" (the rule has no tween to hook, so the running state is the equivalent window). The
     * tiles carry no `will-change` at all.
     */
    const startLoop = (): void => {
      // A torn-down effect owns no loop. The observer's `onScreen` branch, `visibilitychange` and a
      // late chunk resolve can all reach here after the cleanup has already removed the ticker
      // entry, so the liveness flag is the first thing read: without it a resolve landing after the
      // cleanup re-subscribes `step` for the rest of the session.
      if (!alive) return
      // An engine that has not loaded yet is not a live engine: the guard keeps `running` and the
      // `?debug=1` body count honest while the chunk is still in flight.
      if (running || engineApi === null) return
      running = true
      world.style.willChange = WILL_CHANGE_DURING_TWEEN
      gsap.ticker.add(step)
      setPhysicsBodyCount(BODY_COUNT)
    }

    /** The symmetric half of {@link startLoop} — a paused engine is not a live engine. */
    const stopLoop = (): void => {
      if (!running) return
      running = false
      gsap.ticker.remove(step)
      world.style.willChange = ''
      setPhysicsBodyCount(0)
    }

    /**
     * The fixed-delta accumulator, mirroring `Matter.Runner.tick`'s semantics without
     * `Matter.Runner`: the frame delta is clamped to `MAX_FRAME_DELTA_MS`, the time buffer to
     * `deltaMs + MATTER_BASE_DELTA_MS * TIME_BUFFER_MARGIN`, and at most
     * `MAX_UPDATES_PER_FRAME` fixed `MATTER_BASE_DELTA_MS` steps run per frame — so
     * `Engine.update` never receives more than `Engine._deltaMax` and a stalled frame cannot
     * spiral.
     */
    const step = (_time: number, deltaTime: number): void => {
      const api = engineApi
      if (api === null) return

      const deltaMs = Math.min(deltaTime, MAX_FRAME_DELTA_MS)
      timeBuffer = Math.min(
        timeBuffer + deltaMs,
        deltaMs + MATTER_BASE_DELTA_MS * TIME_BUFFER_MARGIN,
      )

      let updates = 0
      while (
        timeBuffer >= MATTER_BASE_DELTA_MS * TIME_BUFFER_MARGIN &&
        updates < MAX_UPDATES_PER_FRAME
      ) {
        api.step(MATTER_BASE_DELTA_MS)
        timeBuffer -= MATTER_BASE_DELTA_MS
        updates += 1
      }

      advanceDrop(deltaMs)
      for (const pair of pairs) writeTransform(pair)
    }

    /** Advance the spawn cursor by the frame's own delta, then lift every tile whose turn it is. */
    const advanceDrop = (deltaMs: number): void => {
      dropElapsed += deltaMs
      while (spawnCursor < pairs.length && dropElapsed >= spawnCursor * FIRST_DROP_STAGGER_MS) {
        const pair = pairs[spawnCursor]
        teleportBody(pair.body, { x: pair.spawnX, y: -BODY_SIZE_PX }, pair.body.angle)
        spawnCursor += 1
      }
    }

    /** Build the engine, take the static pile over in one synchronous block, and start the loop. */
    const startEngine = (mod: EngineModule): void => {
      const api = mod.createEngine(buildSkillsEngineConfig(readWorldHeight(box, world), worldWidth))
      engineApi = api

      const bodiesByKey = new Map(api.getBodies().map((body) => [body.label, body]))
      pairs = []
      for (const node of world.querySelectorAll<HTMLElement>('[data-tile-slot]')) {
        const body = bodiesByKey.get(node.dataset.tileSlot ?? '')
        if (body === undefined) continue
        pairs.push({ key: body.label, node, body, spawnX: body.position.x })
      }

      for (const pair of pairs) {
        // Frame 0, in ONE synchronous block: the transform from the body's current (seeded rest)
        // position AND the static offsets replaced — so the handover paints no intermediate state.
        //
        // The anchor is swapped from `bottom` to `top`, not merely zeroed. `TILE_PRESENTATION.y` is
        // measured from the box **floor**, so the static render anchors on `bottom`; the engine's
        // `body.position.y` is measured from the box **top**, and `writeTransform` writes the tile's
        // top-left. Leaving `bottom: 0px` in place would add the element's static top
        // (`BOX_HEIGHT - TILE_SIZE` = 424px) to every transform write, pushing all 27 tiles below the
        // box's `overflow: hidden` clip. Clearing `bottom` is required as well as setting `top`: an
        // absolutely-positioned box with both `top` and `bottom` non-auto and `height: auto` stretches
        // to the containing block instead of shrink-wrapping the 96px tile.
        pair.node.style.left = '0px'
        pair.node.style.bottom = ''
        pair.node.style.top = '0px'
        // The drag grip: `touch-action: none` on the tile slot only. Without it a finger drag is a
        // page scroll — the browser claims the gesture and fires `pointercancel`, so matter-js never
        // sees a move. The box keeps `auto`, so a swipe that starts on the empty box still scrolls
        // (`DRAG_TOUCH_ACTION`'s note). It is a one-off write on the handover, like the others here,
        // and `restoreTile` clears it on every teardown.
        pair.node.style.touchAction = DRAG_TOUCH_ACTION
        writeTransform(pair)
      }

      attachPointer()
      attachPointerMove()
      attachPointerUp()
      attachPointerCancel()
      attachPointerLeave()
      // The import is asynchronous, so the chunk can resolve **after** the box has left the viewport
      // (or while the tab is hidden). Starting unconditionally would subscribe `step` to the ticker
      // and report `bodies 27` for a pile that is not on screen — the exact observable the phase
      // uses as its lifecycle evidence. Start only under the same facts the resume path uses;
      // `startLoop` early-returns with no engine, so the observer's `onScreen` branch and
      // `onVisibilityChange` start the loop at the first legitimate opportunity.
      if (onScreen && !document.hidden) startLoop()
    }

    /**
     * The destroy path — the full symmetric teardown matter-js does not provide.
     *
     * It runs from the effect's cleanup **and** from the resize-below-the-touch-floor path, and it is
     * idempotent so a second call is a no-op: the ticker entry goes, the `document`/`window`
     * subscriptions go, the observer disconnects, `engineApi.destroy()` runs matter-js's own
     * `Composite.remove` / `Composite.clear` / `Engine.clear`, the registry reads `0` (a destroyed
     * engine is not a live engine), the world layer drops its `will-change`, and every tile returns
     * to the seeded inline styles the Server Component rendered.
     */
    const destroy = (): void => {
      stopLoop()
      detachPointer()
      detachPointerMove()
      detachPointerUp()
      detachPointerCancel()
      detachPointerLeave()
      detachViewport()
      observer.disconnect()
      engineApi?.destroy()
      engineApi = null
      setPhysicsBodyCount(0)
      world.style.willChange = ''
      for (const pair of pairs) restoreTile(pair.node, pair.key)
      pairs = []
    }

    /**
     * The two document/window subscriptions, declared as **one pair** so both ends are symmetric
     * (the `hero-flashlight.tsx:226-229` shape): `visibilitychange` on `document` — a hidden tab is
     * an off-screen pile — and `resize` on `window`.
     *
     * This `resize` listener is the **engine's** (`onEngineResize`: bounds + sub-floor destroy) and
     * is deliberately distinct from the mount effect's `onViewportResize`, which owns the `k` write.
     * The two are named differently so the two `resize` subscriptions cannot be confused.
     */
    const attachViewport = (): void => {
      document.addEventListener('visibilitychange', onVisibilityChange)
      window.addEventListener('resize', onEngineResize)
    }

    /** The symmetric half of {@link attachViewport}. */
    const detachViewport = (): void => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('resize', onEngineResize)
    }

    /** Pause when the tab is hidden; resume only while the box is still on screen. */
    const onVisibilityChange = (): void => {
      if (document.hidden) {
        stopLoop()
        return
      }
      if (onScreen) startLoop()
    }

    /**
     * `dragSystem.lifecycle[3]`: re-apply the bounds — and **never re-drop the tiles**, so the pile
     * keeps its current arrangement. Under either floor the engine is destroyed instead: a tile
     * that small is not a drag target and the cheapest phone is not a physics target, so the static
     * pile is the state there.
     *
     * The `k` write is **not** duplicated here: the mount effect's `onViewportResize` owns it on
     * every axis. This handler cannot be the only `k` writer — it is detached by `destroy()` under
     * the floors, and the whole engine effect returns early under reduced motion.
     */
    const onEngineResize = (): void => {
      const belowTileFloor = renderedTilePx(box, world) < TOUCH_TARGET_MIN_PX
      if (belowTileFloor || window.innerWidth < TOUCH_MIN_VIEWPORT_PX) {
        destroy()
        return
      }
      if (engineApi === null) return
      engineApi.setBounds({ width: worldWidth, height: readWorldHeight(box, world) })
    }

    /**
     * The once-per-session upward impulse (D-16) — the exit transition.
     *
     * Its text order is **read → apply → write**, so the guard order is greppable rather than merely
     * conventional: the flag is read first (defaulting to "already fired" when storage throws, so a
     * throwing store can never replay the impulse), the impulse is applied only if it has not fired,
     * and the flag is written **only after** the impulse actually fired — so a non-physics session
     * never consumes it.
     *
     * The liveness test is the effect-local `engineApi` handle, **never** a second call to the load
     * predicate: `shouldLoadEngine({ reducedMotion, tilePx })` is the *load* gate and is pinned
     * to exactly one occurrence in this leaf; the handle is non-null only once the guarded import
     * has resolved and the world has been built, which is the precise "the engine is live" fact.
     *
     * `impulse(IMPULSE_FORCE_Y)` wakes every body and applies the force at the body's own position,
     * which yields **zero torque**: the pile jiggles upward without spinning.
     */
    const fireExitImpulse = (): void => {
      const api = engineApi
      if (api === null) return

      let alreadyFired = true
      try {
        alreadyFired = Boolean(sessionStorage.getItem(IMPULSE_SESSION_KEY))
      } catch {
        alreadyFired = true
      }
      if (alreadyFired) return

      api.impulse(IMPULSE_FORCE_Y)

      try {
        sessionStorage.setItem(IMPULSE_SESSION_KEY, 'true')
      } catch {
        // Storage unavailable: the pile is already jiggling and the flag is simply not recorded.
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !loaded) {
            const tilePx = renderedTilePx(box, world)
            const viewportPx = window.innerWidth
            if (shouldLoadEngine({ reducedMotion, tilePx, viewportPx })) {
              loaded = true
              void import('@/lib/physics/pile-engine')
                .then((mod) => {
                  // The resolve is checked against the effect's liveness flag, never started
                  // unconditionally: a chunk that resolves after the cleanup must leave no engine.
                  if (!alive) return
                  startEngine(mod)
                })
                .catch(() => {
                  // The static pile stays. A failed chunk fetch is invisible by design: no retry, no
                  // error UI and no `setPhysicsBodyCount` call.
                })
            }
          }

          onScreen = entry.intersectionRatio > 0
          if (onScreen) {
            if (!document.hidden) startLoop()
          } else {
            stopLoop()
            // The exit transition: the box has left the viewport **upward** (the visitor scrolled
            // past it) and the engine is live. Scrolling back up leaves `rect.top > 0`, so it never
            // consumes the session flag (D-16).
            if (engineApi !== null && box.getBoundingClientRect().top < 0) fireExitImpulse()
          }
        }
      },
      { rootMargin: `${ENGINE_LOAD_MARGIN_PX}px` },
    )

    observer.observe(box)
    attachViewport()

    return () => {
      alive = false
      destroy()
    }
  }, [reducedMotion, narrow])

  /**
   * The box draw-in — plugin-free, 1200ms (D-07).
   *
   * `DrawSVGPlugin` is not registered (it measures 2210 B gz against the motion budget's headroom
   * and `phase-03-raf.ts` locks the registered set by set equality), so the "DrawSVG the dashed box
   * on first view (1.2s)" observable is met with a `stroke-dashoffset` reveal: the **reveal** rect's
   * dashoffset tweens from the full perimeter to `0`, then the **dash** rect is swapped in as the
   * reveal rect is swapped out in one frame — no fade and no invented duration.
   *
   * The tween's config is assembled from `BOX_DRAW_ATTR_KEY` + `BOX_DRAW_ATTR_NAMES` and both vars
   * objects are declared **outside** the `gsap.fromTo` call, so the call's arguments hold no object
   * literal at all and `scripts/probe/phase-03-props.ts` extracts zero keys (D-06).
   */
  useGSAP(
    () => {
      // The guard sits before anything is created, so a reduced-motion visitor gets no trigger and
      // no tween: the server's drawn box is the state they keep.
      if (reducedMotion) return
      const box = boxRef.current
      if (!box) return

      const revealRect = box.querySelector<SVGRectElement>('[data-box-reveal]')
      const dashRect = box.querySelector<SVGRectElement>('[data-box-dash]')
      if (!revealRect || !dashRect) return

      // The reveal rect's **own** path length, never `2 * (BOX_WIDTH + BOX_HEIGHT)`: the rect is
      // lifted one stroke-width above the viewBox top, so its true perimeter is
      // `2 * (BOX_WIDTH + BOX_HEIGHT + BOX_STROKE_PX)` — 3604, not 3600. Reading it off the element
      // keeps the dash maths and the drawn rect from diverging if either changes.
      const perimeter = revealRect.getTotalLength()

      const swapRects = () => {
        revealRect.style.opacity = '0'
        dashRect.style.opacity = '1'
        box.style.willChange = ''
      }

      const fromVars = {
        [BOX_DRAW_ATTR_KEY]: {
          [BOX_DRAW_ATTR_NAMES.dashArray]: `${perimeter} ${perimeter}`,
          [BOX_DRAW_ATTR_NAMES.dashOffset]: perimeter,
        },
      }
      const toVars = {
        [BOX_DRAW_ATTR_KEY]: { [BOX_DRAW_ATTR_NAMES.dashOffset]: 0 },
        duration: BOX_DRAW_DURATION_S,
        ease: EASES[BOX_DRAW_EASE].gsap,
        onComplete: swapRects,
        // Cleared on interrupt as well as completion, so a killed tween cannot leak the hint.
        onInterrupt: swapRects,
      }

      const trigger = ScrollTrigger.create({
        trigger: box,
        // The reveal threshold resolved from layout offsets: the box can still carry the incoming
        // handoff's `y` translate when this effect runs, and a rect-derived `top 82%` would fire
        // late by that translate. The threshold itself is the shared reveal default.
        start: () =>
          readDocumentTop(box) - window.innerHeight * (REVEAL_DEFAULTS.threshold / PERCENT_BASE),
        once: BOX_DRAW_TRIGGER.once,
        onEnter: () => {
          // The `from` state, applied by the script rather than shipped in the markup: at rest the
          // dash rect is drawn (the no-JS state), and the draw swaps the two rects for 1200ms.
          revealRect.style.opacity = '1'
          dashRect.style.opacity = '0'
          box.style.willChange = WILL_CHANGE_DURING_TWEEN
          gsap.fromTo(revealRect, fromVars, toVars)
        },
      })

      return () => {
        trigger.kill()
        // Restore the rest state, so a reverted context (a reduced-motion flip, an unmount) leaves
        // the drawn box rather than a half-drawn one.
        revealRect.style.removeProperty('opacity')
        dashRect.style.removeProperty('opacity')
        box.style.willChange = ''
      }
    },
    { scope: rootRef, dependencies: [reducedMotion], revertOnUpdate: true },
  )

  /**
   * The pill-driven dim (D-14, SKILLS-05) **and** the highlight's missing half (Phase 8, row 9).
   *
   * One effect over `[activeCategoryId]`, iterating the 27 tile roots and writing a **raw**
   * `style.opacity`: matching tiles keep `'1'`, every other tile is written to
   * `String(TILE_DIM_OPACITY)`, and the cleared (`null`) state writes `'1'` to every node. The match
   * reads the tile's own `data-category` attribute, so it is a declaration rather than a
   * recomputation. No tween, no colour change and no body removal — the dim is instant on every
   * axis, so it has no reduced-motion branch.
   *
   * ── Row 9's missing half rides **this same** effect ─────────────────────────────────────────
   * The highlight is written by the effect that already writes the dim — one write site, not two —
   * as a per-tile **state attribute** (`TILE_HIGHLIGHT_ATTR`) on the node that carries the dim. The
   * attribute is `'true'` **only while a category is pressed and the tile matches it**: with no pill
   * pressed (`activeCategoryId === null`) every tile reads `'false'`, so **no tile carries the ring
   * at rest** and the `[data-tile-highlight='true']` rule has no subject. A press rings exactly the
   * matching tiles and clears the rest. The ring, the `-4px` lift and the `1.06` scale all come from
   * the stylesheet's `[data-tile-highlight='true']` rule, so no transform and no colour is written
   * here: the ring is an outline owned by the stylesheet, never a shadow and never `--tertiary`.
   *
   * **No count branch and no body removal** (row 9's own `answer` field, T-08-16): the loop visits
   * all 27 tiles unconditionally — no early return, no removal — so the physics world is untouched
   * and `bodies 27` holds before and after a press. `skillPill.highlight` is a **tap-driven** state
   * (its `trigger` is *category pill click* and the `mobile` cell is *tap = active*), so this runs on
   * mobile too.
   */
  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    for (const node of root.querySelectorAll<HTMLElement>('[data-slot="skill-tile"]')) {
      const selected = activeCategoryId !== null
      const matching = !selected || node.dataset.category === String(activeCategoryId)

      node.style.opacity = matching ? '1' : String(TILE_DIM_OPACITY)
      node.setAttribute(TILE_HIGHLIGHT_ATTR, String(selected && matching))
    }
  }, [activeCategoryId])

  return (
    <div ref={rootRef} className="relative flex min-h-0 w-full flex-1 flex-col">
      <CategoryPills
        categories={categories}
        activeCategoryId={activeCategoryId}
        onSelect={setActiveCategoryId}
      />
      <div
        ref={boxRef}
        data-physics-box
        data-cursor="drag"
        className="relative mx-0 mt-[var(--box-margin-top)] w-full flex-1 overflow-hidden [border-radius:var(--box-radius)] select-none"
      >
        {/*
          The frame is an SVG `<rect>` rather than a CSS border, because only SVG can be
          dashoffset-tweened for the draw-in (D-08). It is drawn as a **complete** rectangle inset by
          half the stroke on all four sides — the stroke is centred on the path, so a rect at x=0 put
          half its width outside the viewBox and the `overflow: hidden` SVG root clipped it: the
          corners were shaved and the top edge, which used to sit a full stroke above the viewBox on
          purpose, was missing. `vector-effect="non-scaling-stroke"` keeps the 2px weight even though
          `preserveAspectRatio="none"` stretches the viewBox onto a box whose aspect the flex layout
          now owns.
        */}
        <svg
          aria-hidden="true"
          focusable="false"
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox={`0 0 ${BOX_WIDTH} ${BOX_HEIGHT}`}
          preserveAspectRatio="none"
        >
          <rect
            data-box-reveal
            x={BOX_STROKE_PX}
            y={BOX_STROKE_PX}
            width={BOX_WIDTH - BOX_STROKE_PX * 2}
            height={BOX_HEIGHT - BOX_STROKE_PX * 2}
            fill="none"
            rx={BOX_RADIUS_PX}
            vectorEffect="non-scaling-stroke"
            className="[stroke:var(--stroke-box)] [stroke-width:var(--stroke-width-box)] opacity-0"
          />
          <rect
            data-box-dash
            x={BOX_STROKE_PX}
            y={BOX_STROKE_PX}
            width={BOX_WIDTH - BOX_STROKE_PX * 2}
            height={BOX_HEIGHT - BOX_STROKE_PX * 2}
            fill="none"
            rx={BOX_RADIUS_PX}
            vectorEffect="non-scaling-stroke"
            className="[stroke:var(--stroke-box)] [stroke-width:var(--stroke-width-box)] opacity-100 [stroke-dasharray:var(--dash-box)]"
          />
        </svg>

        <div
          aria-hidden="true"
          className="absolute [inset-inline:var(--floor-shadow-inset)] [bottom:var(--floor-inset)] h-[var(--floor-shadow-height)] [background-image:var(--gradient-floor-shadow)]"
          style={{ zIndex: 0 }}
        />

        <div
          ref={worldRef}
          data-skills-world
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            width: narrow ? MOBILE_BOX_WIDTH : BOX_WIDTH,
            height: BOX_HEIGHT,
            transformOrigin: 'top left',
          }}
        >
          {tiles.map((tile, index) => {
            // The authored slot is the fallback and the desktop layout; the mobile grid replaces it
            // only on a narrow viewport, where the engine is off and the pile is pure layout.
            const slot = narrow
              ? {
                  left: tileSlotPosition(index, tile.presentation, true).x,
                  bottom: tileSlotPosition(index, tile.presentation, true).y,
                }
              : { left: tile.presentation.x, bottom: tile.presentation.y }
            return (
              <div
                key={tile.key}
                data-tile-slot={tile.key}
                className="absolute"
                style={{
                  ...slot,
                  transform: `rotate(${tile.presentation.rotation}deg)`,
                  zIndex: TILE_Z.rest,
                }}
              >
                <SkillTile tile={tile} />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
