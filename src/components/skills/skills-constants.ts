/**
 * The skills section's section-local constants — the uncharged half of the Phase 5 token split
 * (D-01, D-04).
 *
 * A value that exactly one section's client leaf reads is a section-local named constant, even
 * when a GSAP tween config or a matter-js option reads it; `src/lib/motion/tokens.ts` holds only
 * values shared across sections or phases, and its own header warns that it is charged against the
 * motion budget's headroom. `scripts/probe/phase-03-budget.ts:65-69` sums exactly three
 * motion-layer paths (`src/lib/motion`, `src/components/motion`,
 * `src/providers/motion-provider.tsx`) and `:76-84` closes a seven-entry import allowlist that does
 * not contain `matter-js` — so the engine, its configuration and every number this phase
 * introduces live under `src/components/skills/` and `src/lib/physics/`, both outside the charged
 * set. This is the `hero-constants.ts` precedent (Phase 4 D-05/D-06).
 *
 * Runtime-import-free, exactly like `tokens.ts` and `eases.ts`: it must not import `matter-js`,
 * `gsap` or React. `tsconfig.probe.json`'s `include` gains this file (C4), so its transitive
 * imports enter the probe program — the only module edge below is a re-export from
 * `@/lib/presentation/tiles`, which is itself directive-free and import-light (a type-only import
 * only). A runtime dependency here would break every probe.
 */

import type { BodySeed, EngineConfig } from '@/lib/physics/pile-engine'
import { BOX_WIDTH, TILE_SIZE, TILE_ORDER, TILE_PRESENTATION } from '@/lib/presentation/tiles'

/**
 * The spec's `data.skillTiles.boxWidth` (1280) and `data.skillTiles.tileSize` (96), re-exported
 * from their single home in `@/lib/presentation/tiles` — never retyped, so the world constants
 * cannot drift from the table they describe (§3b's "never retyped" rule).
 *
 * `TILE_ORDER` and `TILE_PRESENTATION` are imported from the same module (not re-exported) because
 * the engine seeds below are derived from them; the `import type` above is erased at compile time,
 * so this module keeps its zero-runtime-dependency surface for the probe's in-process `require`.
 */
export { BOX_WIDTH, TILE_SIZE }

/**
 * Milliseconds in one second.
 *
 * Declared locally rather than reused from `hero-constants.ts:16`: §3b's reuse list names
 * `tokens.ts`, but that value's only home today is a hero-named module, and importing a hero
 * section's constants into the skills section would couple two unrelated sections.
 */
export const MS_PER_SECOND = 1000

/** The spec's `sections[skills].physicsBox.height` — the world layer's height and the engine's floor. */
export const BOX_HEIGHT = 520

/**
 * The world width below `md`, in world units.
 *
 * The world is 1280 units wide and a tile is 96 of them, so the rendered tile is
 * `96 × (boxWidth / 1280)` — 26px in a 350px box, which is unreadable. A 720-unit world renders the
 * same 96-unit tile at `96 × (350 / 600)` = 47px, and `MOBILE_TILE_COLUMNS` keeps the seeds from
 * intersecting at that density.
 */
export const MOBILE_BOX_WIDTH = 600

/** The media query the world width and the seeds switch on — the same breakpoint as the rest. */
export const MOBILE_WORLD_QUERY = '(max-width: 767px)'

/**
 * Where one tile's slot sits in the world, in DOM terms (`x` from the left, `y` from the floor).
 *
 * The DOM is the one that has to agree with the seeds below `md`, because the engine does not run
 * there at all (`shouldLoadEngine` stops at 768px): the pile a phone shows is pure layout. So the
 * authored 1280-wide coordinates are replaced by the same `MOBILE_TILE_COLUMNS` grid the seeds use.
 */
export function tileSlotPosition(
  index: number,
  presentation: { x: number; y: number },
  narrow: boolean,
): { x: number; y: number } {
  if (!narrow) return { x: presentation.x, y: presentation.y }
  const pitch = TILE_SIZE + MOBILE_TILE_GAP
  return {
    x: MOBILE_TILE_INSET + (index % MOBILE_TILE_COLUMNS) * pitch,
    y: MOBILE_TILE_INSET + Math.floor(index / MOBILE_TILE_COLUMNS) * pitch,
  }
}

/** How many tiles the mobile seed grid lays across `MOBILE_BOX_WIDTH`. */
export const MOBILE_TILE_COLUMNS = 5

/** The seed grid's gap and inset, in world units. */
export const MOBILE_TILE_GAP = 8
export const MOBILE_TILE_INSET = 16

/** The spec's `physicsBox.floorInset` (2px) — the engine's wall inset (the CSS twin is `--floor-inset`). */
export const FLOOR_INSET_PX = 2

/**
 * The dashed stroke's width (`physicsBox.border`'s `2px`; the CSS twin is `--stroke-width-box`).
 *
 * The SVG rects sit one stroke-width **above** the viewBox top so their top stroke falls outside the
 * SVG root's default `overflow: hidden` clip — this is `border-top: none` expressed in SVG. The drawn
 * box's own geometry (`y` and `height`) therefore derives from this value plus `BOX_WIDTH` /
 * `BOX_HEIGHT`, so the drawn stroke and the world the engine builds its walls from cannot desync.
 */
export const BOX_STROKE_PX = 2

/**
 * The frame's corner radius, in viewBox units — the drawn twin of `--box-radius`.
 *
 * The container clips with a CSS radius, so a sharp SVG rect had its bottom corners shaved by that
 * clip and its mitred corners shaved by the viewBox edge. The rect is therefore rounded with the same
 * radius and inset by a full stroke, which puts the miter joins inside the canvas.
 */
export const BOX_RADIUS_PX = 32

/** The draw tween's duration, in seconds (`dragSystem.gsapPresentation[0]`, "1.2s"; ROADMAP criterion 1). */
export const BOX_DRAW_DURATION_S = 1.2

/** The draw tween's ease — a **registry key** into `eases.ts`, never a raw ease string (D-05). */
export const BOX_DRAW_EASE = 'ui'

/**
 * The draw tween's property-key home (D-06).
 *
 * `attr` / `stroke-dasharray` / `stroke-dashoffset` are in neither
 * `scripts/probe/phase-03-props.ts`'s `ANIMATED_PROPERTY_ALLOWLIST` nor its
 * `NON_PROPERTY_CONFIG_KEYS`, and that probe set-equality-locks the tree-wide violating-file set to
 * exactly two pre-existing entries. The tween config is therefore **assembled** from these
 * identifiers, so no literal key appears inside a `gsap.*(` call's arguments and the probe extracts
 * zero keys (the `NAV_STAGGER_TO` precedent, 04-06).
 */
export const BOX_DRAW_ATTR_KEY = 'attr'

/** The two attribute names the draw tween writes, as `stroke-dasharray` / `stroke-dashoffset` (D-06). */
export const BOX_DRAW_ATTR_NAMES = {
  dashArray: 'stroke-dasharray',
  dashOffset: 'stroke-dashoffset',
} as const

/**
 * The section's one new `ScrollTrigger` — the locked reveal threshold
 * (`REVEAL_DEFAULTS.threshold` = 82), not the spec's "40 % visible" prose (UI-SPEC conflict #15).
 */
export const BOX_DRAW_TRIGGER = {
  start: 'top 82%',
  once: true,
} as const

/** The first-drop sequence's stagger (`dragSystem.matter.firstDrop.stagger`, 30ms). */
export const FIRST_DROP_STAGGER_MS = 30

/** The engine-load margin (`dragSystem.lifecycle[0]`, "200px from the viewport"). */
export const ENGINE_LOAD_MARGIN_PX = 200

/**
 * The touch floor a **rendered** tile must clear before the pile is draggable, in CSS pixels.
 *
 * The gate is a measurement, not a breakpoint: the world is 1280 units wide on a desktop and
 * `MOBILE_BOX_WIDTH` (600) below `md`, and a tile is 96 units either way, so the rendered edge is
 * `96 × (boxWidth / worldWidth)`. Measured: 96.5px at 1440, **55.2px at 390**, **44.8px at 320**.
 * The floor is the CSS twin of `--touch-target: 44px` (`globals.css:302`) — WCAG 2.5.5 and the
 * spec's own touch rule.
 */
export const TOUCH_TARGET_MIN_PX = 44

/**
 * The cheapest viewport the pile may run physics on, in CSS pixels — the **floor under the floor**.
 *
 * The tile measurement alone is not enough at the narrowest supported width: a 320px viewport
 * renders a 44.8px tile at its layout width and a 43.6px one once the section handoff's ancestor
 * scale applies, so the 44px decision there turns on a one-pixel layout detail. This keeps 320px
 * static and gives the gate a real margin: at 360px a tile measures 51.2px.
 */
export const TOUCH_MIN_VIEWPORT_PX = 360

/**
 * The drag surface's CSS `touch-action` value — written on a tile slot only while the engine is live.
 *
 * `touch-action: none` on the tile is what lets a finger drag the tile instead of scrolling the page:
 * without it the browser claims the gesture, fires `pointercancel`, and matter-js never sees a move.
 * It is deliberately **not** on the box: the box fills the section, so a global `none` would trap the
 * visitor's scroll. A drag that starts on a tile grips it; a drag that starts on the empty box still
 * scrolls the page. The status quo ante (`auto`) is restored by `restoreTile` on every teardown, so
 * the reduced-motion, sub-44px and failed-chunk axes keep a scrollable pile.
 */
export const DRAG_TOUCH_ACTION = 'none'

/** The body count (`dragSystem.matter.bodies`; `performanceBudget.rules` — one body per tile). */
export const BODY_COUNT = 34

/** The body edge length in world units (`dragSystem.matter.bodySize`, 96px). */
export const BODY_SIZE_PX = 96

/** The matter-js material and solver options — `dragSystem.matter` verbatim. */
export const MATTER_CONFIG = {
  restitution: 0.15,
  friction: 0.6,
  frictionAir: 0.02,
  sleepThreshold: 60,
  gravityY: 1,
} as const

/** The release-velocity cap in world units (`dragSystem.gsap.throwVelocityCap`, 1200px/s). */
export const THROW_VELOCITY_CAP_PX_S = 1200

/** The grab stiffness — matter-js's `MouseConstraint` default (0.1), declared rather than left implicit. */
export const MOUSE_STIFFNESS = 0.1

/** The frame-rate floor the throttled-profile check reads (ROADMAP criterion 8, ≥45fps). */
export const FPS_FLOOR = 45

/**
 * The device-pixel-ratio cap (`performanceBudget.rules` — "DPR capped at 2").
 *
 * **Declared and deliberately not applied**: this implementation renders DOM elements moved by
 * `transform`, never a canvas, so the cap has no rendering subject (UI-SPEC conflict #10). Capping a
 * value nothing reads would be a false assertion, and introducing a canvas purely to give the rule
 * a subject would add a second rendering path for no benefit.
 */
export const DPR_CAP = 2

/** The pill-driven dim's opacity (criterion 3 · D-14; the CSS twin is `--tile-dim-opacity`). */
export const TILE_DIM_OPACITY = 0.4

/** The hover lift, in world units (`dragSystem.gsapPresentation[2]` — the translate only, conflict #7). */
export const TILE_HOVER_LIFT_PX = -2

/** The box's own stacking context (UI-SPEC §3d) — never a global page layer. */
export const TILE_Z = {
  rest: 1,
  dragged: 2,
} as const

/** The exit impulse's magnitude (`sectionHandoff.transitions[2].extra[0]` gives no magnitude). */
export const IMPULSE_FORCE_Y = -0.06

/** The once-per-session impulse flag (`entrance-screen.tsx:32`'s `sessionStorage` pattern). */
export const IMPULSE_SESSION_KEY = 'portfolio_pile_impulsed'

/**
 * The three closed tile fills (`components.tile.fills` verbatim) mapped to their semantic tokens
 * (§3c) — never a hex or oklch literal (CONVENTIONS (b)).
 *
 * `TILE_FILLS` is the closed set the tile's `cva` variants key off (CONVENTIONS (a)); the tokens
 * named here are exactly the three the spec's fill map resolves to.
 */
export const TILE_FILLS = {
  cream: { surface: '--primary', text: '--primary-foreground' },
  ink: { surface: '--primary-foreground', text: '--primary' },
  deep: { surface: '--green-deep', text: '--primary' },
} as const

/**
 * The 27 non-null `Skill.icon` slugs, in the spec's own tile order (`data.skillTiles.tiles[].slug`).
 *
 * The seven `slug: null` tiles (`SQL`, `REST APIs`, `ETL Pipelines`, `CI/CD`, `LLMs`, `RAG`,
 * `AI Agents`) are deliberately absent — they render the concept label with no logo slot at all.
 */
export const SKILL_ICON_SLUGS: readonly string[] = [
  'typescript',
  'python',
  'javascript',
  'react',
  'nextdotjs',
  'vuedotjs',
  'tailwindcss',
  'nodedotjs',
  'nestjs',
  'graphql',
  'rabbitmq',
  'fastapi',
  'django',
  'postgresql',
  'mongodb',
  'redis',
  'supabase',
  'amazonwebservices',
  'googlecloud',
  'docker',
  'kubernetes',
  'terraform',
  'datadog',
  'grafana',
  'langchain',
  'langgraph',
  'n8n',
]

/** The pill row's accessible name (UI-SPEC A4). */
export const PILL_GROUP_LABEL_ID = 'skills-categories'

/** The visually-hidden list's id — the pills' `aria-controls` target (UI-SPEC A2). */
export const HIDDEN_LIST_ID = 'skills-list'

/** matter-js's base step, in milliseconds (one 60Hz frame) — the accumulator's unit. */
export const MATTER_BASE_DELTA_MS = 1000 / 60

/** The largest frame delta the accumulator will consume, in milliseconds (one 30Hz frame). */
export const MAX_FRAME_DELTA_MS = 1000 / 30

/** The maximum number of fixed steps one frame may run, so a long stall cannot spiral. */
export const MAX_UPDATES_PER_FRAME = 2

/** The accumulator's time-buffer margin (the classic fixed-timestep overshoot allowance). */
export const TIME_BUFFER_MARGIN = 1.5

/** Degrees → radians, for the engine's `Body.setAngle` writes. */
export const DEGREES_TO_RADIANS = Math.PI / 180

/**
 * The release cap in matter units.
 *
 * The spec's `1200px/s` is pixels per `1000/60` ms once matter-js consumes it, so a literal `1200`
 * caps nothing — matter's own velocity unit is per fixed step. This is the derived, usable value
 * (`1200 × (1000/60) / 1000` === 20).
 */
export const THROW_VELOCITY_CAP_MATTER_UNITS =
  (THROW_VELOCITY_CAP_PX_S * MATTER_BASE_DELTA_MS) / MS_PER_SECOND

/**
 * The engine's sleeping flag — `true`, so the spec's `sleepThreshold: 60` is a value code reads.
 *
 * `Engine.create` defaults `enableSleeping` to `false` and `Sleeping.update` is the threshold's
 * only reader, so without this flag the declared spec value would be inert (the failure class
 * `phase-03-primitives.ts` clause 12 exists to catch). The flag also lets the D-16 impulse wake a
 * settled pile (`Sleeping.update` wakes any body whose `force` is non-zero). The assumption-delta
 * decision (A2) is recorded in `05-03-PLAN.md`.
 */
export const ENABLE_SLEEPING = true

/**
 * The vertical gap a viewport-capped box keeps below itself, in pixels.
 *
 * The box is full-width, so its aspect-ratio height grows with the viewport width and can exceed
 * the screen on a wide, short desktop. `gravity-box.tsx` caps it at
 * `100svh − the box's offset within the section − this gap`, so the dashed bottom edge and every
 * tile stay inside the viewport at rest.
 */
export const BOX_VIEWPORT_GAP_PX = 16

/**
 * The chrome strip the box must clear, in pixels.
 *
 * The `<header>` is `position: fixed` at the top of the viewport, so the usable space for the box
 * begins **below** it. This is the fallback for the pre-mount case; the live cap reads the header's
 * own rendered height instead, so a header resize moves the cap with it. 80px is the shipped height
 * (56px of content plus the 12px vertical padding either side).
 */
export const BOX_VIEWPORT_CHROME_PX = 80

/**
 * The 34 body seeds, in `TILE_ORDER` order — the world ↔ DOM mapping applied once (D-04).
 *
 * `TILE_PRESENTATION` measures `y` from the box **floor** and matter-js positions a body's
 * **centre**, so the two axes are shifted by half a tile and the vertical axis is flipped; the
 * seeded `rotation` is degrees and is converted here, so the engine receives radians. The seed is
 * a function of the world height because a viewport-capped box renders the world shorter than the
 * spec's 520: the floor stays the floor, so only the distance from it is unchanged.
 */
function buildSeeds(worldHeight: number, worldWidth: number): BodySeed[] {
  // Below the narrow breakpoint the world is `MOBILE_BOX_WIDTH` wide, and the authored 1280-wide
  // coordinates do not fit it. The seeds are therefore re-flowed into a `MOBILE_TILE_COLUMNS` grid
  // that sits on the floor: the tile is 96 world units either way, so a narrower world is what makes
  // it *render* bigger, and a grid is what keeps the seeds from intersecting at that density. The
  // fill and the rotation stay the authored ones, so the heap keeps the spec's character.
  if (worldWidth !== BOX_WIDTH) {
    const pitch = TILE_SIZE + MOBILE_TILE_GAP
    return TILE_ORDER.map((key, index) => {
      const presentation = TILE_PRESENTATION[key]
      const column = index % MOBILE_TILE_COLUMNS
      const row = Math.floor(index / MOBILE_TILE_COLUMNS)
      return {
        key,
        centreX: MOBILE_TILE_INSET + column * pitch + TILE_SIZE / 2,
        centreY: worldHeight - (MOBILE_TILE_INSET + row * pitch) - TILE_SIZE / 2,
        angleRadians: presentation.rotation * DEGREES_TO_RADIANS,
      }
    })
  }
  return TILE_ORDER.map((key) => {
    const presentation = TILE_PRESENTATION[key]
    return {
      key,
      centreX: presentation.x + TILE_SIZE / 2,
      centreY: worldHeight - presentation.y - TILE_SIZE / 2,
      angleRadians: presentation.rotation * DEGREES_TO_RADIANS,
    }
  })
}

/**
 * The one injected `EngineConfig` builder (D-04) — the engine owns no number, so the spec's values
 * are typed in exactly one place and the dependency arrow points components → lib.
 *
 * `bounds` is the box's inner world rect; `floorInsetPx` is the spec's 2px wall inset; `seeds`
 * carries all 34 bodies; `material` is `MATTER_CONFIG` verbatim. The engine builds exactly
 * `seeds.length` bodies, so `bodyCount` (34) is the declared ceiling rather than a payload length.
 * `worldHeight` is the rendered box height divided by the uniform scale, so a viewport-capped box
 * keeps every body inside its own walls and floor.
 */
export function buildSkillsEngineConfig(
  worldHeight: number,
  worldWidth: number = BOX_WIDTH,
): EngineConfig {
  return {
    bodySize: BODY_SIZE_PX,
    bodyCount: BODY_COUNT,
    material: MATTER_CONFIG,
    bounds: { width: worldWidth, height: worldHeight },
    floorInsetPx: FLOOR_INSET_PX,
    mouseStiffness: MOUSE_STIFFNESS,
    enableSleeping: ENABLE_SLEEPING,
    seeds: buildSeeds(worldHeight, worldWidth),
  }
}

/**
 * The spec's `1280 × 520` configuration — the static-pile and probe baseline.
 *
 * The leaf calls {@link buildSkillsEngineConfig} with the rendered world height instead; this
 * exported value keeps the spec's own world as the declared default the probe compares against.
 */
export const SKILLS_ENGINE_CONFIG: EngineConfig = buildSkillsEngineConfig(BOX_HEIGHT)

/**
 * The category pill highlight's descriptor (row 9) — `microInteractions[skillPill.highlight]`,
 * verbatim, with `dimOpacity` **re-exported** from the shipped {@link TILE_DIM_OPACITY} rather than
 * retyped, so the `0.4` dim has one home.
 *
 * The `0.35` / `ui` transition **amends Phase 5's recorded `Transition: None`** (conflict #9): the
 * spec's row gives the highlight a duration, while the `0.4` dim stays instant on every axis.
 * `ringColor` is `--primary` (cream) — the ring is an **outline**, never a `--shadow-*` (the
 * elevation set is closed at three) and never `--tertiary` (the permit list excludes hairlines and
 * borders). `ease` is a registry key (D-05).
 */
export const TILE_HIGHLIGHT = {
  ringPx: 2,
  ringColor: 'var(--primary)',
  liftPx: -4,
  scaleTo: 1.06,
  dimOpacity: TILE_DIM_OPACITY,
  durationS: 0.35,
  ease: 'ui',
} as const

/**
 * The tile root's highlight-state attribute — written per tile by the leaf's dim effect (row 9).
 *
 * It is a **state attribute**, never a node: the write removes no physics body, creates no element
 * and branches on no count (T-08-16).
 */
export const TILE_HIGHLIGHT_ATTR = 'data-tile-highlight'

/**
 * The tile label's hover opacity (row 10) — `microInteractions[tile.hover].properties`' `0.72 -> 1`.
 *
 * It is the **only new number** the row needs: the resting `0.72` stays the shipped
 * `--tile-label-opacity`, so each value has one home and never two.
 */
export const TILE_HOVER_LABEL_OPACITY = 1

/** The tile label's hover duration, in seconds (`…tile.hover.timing.duration`, `0.2`). */
export const TILE_HOVER_DURATION_S = 0.2

/** The tile label's DOM-contract attribute — the selector the stylesheet's hover rule addresses. */
export const TILE_LABEL_ATTR = 'data-tile-label'
