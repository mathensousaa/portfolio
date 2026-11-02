'use client'

import gsap from 'gsap'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState, type ComponentProps } from 'react'

import { CursorGlow } from '@/components/cursor/cursor-glow'
import {
  CURSOR_BLEND,
  CURSOR_DOT,
  CURSOR_FALLBACK_BG,
  CURSOR_FPS_FLOOR,
  CURSOR_FPS_SAMPLE_MS,
  CURSOR_LABEL_DURATION_S,
  CURSOR_LABEL_EASE,
  CURSOR_RADIUS,
  CURSOR_RING,
  CURSOR_STATE_ATTR,
  CURSOR_STATE_DURATION_S,
  CURSOR_STATE_EASE,
  CURSOR_STATES,
  CURSOR_TARGET_SELECTOR,
  CURSOR_TWEEN_KEYS,
  CURSOR_VIEW_CLASS,
  HERO_GLOW,
  LIGHT_FIELD_QUERY,
  MS_PER_SECOND,
  POINTER_QUERY,
  isCursorStateName,
  type CursorStateName,
} from '@/components/cursor/cursor-constants'
import { EASES } from '@/lib/motion/eases'
import { cn } from '@/lib/utils'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The global custom cursor — the phase's one layer-80 leaf, mounted once from the locale layout
 * inside `<MotionProvider>` (D-01, D-08, D-08b).
 *
 * ── Why it is mounted inside the provider ────────────────────────────────────────────────────
 * `usePrefersReducedMotion()` reads the provider's context. Mounted beside `<GrainOverlay />` and
 * `<DebugOverlay />` — outside the provider — it would read the context default `false` and the
 * cursor would mount under `prefers-reduced-motion: reduce`. Inside the provider it reads the
 * phase's one value, and the component returns `null` whenever that value is true.
 *
 * ── Why the root is the only element that owns a layer ───────────────────────────────────────
 * The hero-only ring this phase supersedes is deleted, and the 520px glow is re-parented as a
 * child of this root, so exactly one element in the document carries the cursor layer. The dot,
 * the ring, the label and the glow carry no stacking utility at all — they inherit this root's.
 *
 * ── The glow is also v1.2's one light field (V12-LIGHT-01) ───────────────────────────────────
 * The wash is mounted once, here, and its visibility is `inField` — resolved from
 * `LIGHT_FIELD_QUERY`, the one container `page.tsx` declares around the hero and Sobre. The wash is
 * therefore one tracked element across both shells: its position is the pointer's own viewport
 * coordinates, written every tick to the same node, and the boundary between the two dark shells is
 * not a branch in any of it. The hero's title mask is a different thing with a different scope
 * (`hero-flashlight.tsx`, the spec's `mousemove on hero`), and is untouched.
 *
 * ── Why `pointer-events-none` and `aria-hidden`, and why `overflow-visible` ──────────────────
 * `docs/CONVENTIONS.md` (e) makes "a full-viewport overlay must keep pointer events disabled" a
 * security property: without it, a fixed layer above all content would swallow every click
 * (T-08-01). The layer is decorative, so every node in it is `aria-hidden` and contributes
 * nothing to the accessibility tree (T-08-06). `overflow-visible` is deliberate: the glow clips
 * inside its own wrapper, and a label near an edge must not be cut off by this root.
 *
 * ── Why the listeners are delegated to the document, and why that is the only correct target ─
 * The root is `pointer-events: none` — by design, so the layer cannot swallow a click — which
 * means the root itself can never be a pointer target and a listener attached to it would never
 * fire. The delegated pair therefore sits on `document`, where every real target's event bubbles,
 * and `event.target` is the element the pointer is actually over. One pair covers all 27 tiles,
 * 4 cards, 6 timeline nodes, 4 nav items and every link, so no listener is attached per target
 * (T-08-04).
 *
 * ── Why the state machine writes GSAP transforms and never React state ───────────────────────
 * The spec's `performance` line reads "one quickTo loop on gsap.ticker; never setState on
 * mousemove". The `pointermove` listener writes the last pointer position into a ref and nothing
 * else; the delegated `pointerover`/`pointerout` pair resolves the target and drives the dot, the
 * ring, the disc and the label through `gsap.quickTo` / `gsap.to`. A pointer crossing the page
 * therefore never re-renders the tree (R4). The React values this component publishes — the pointer
 * capability, the low-end verdict, the field's visibility flag and the first-position reveal — are
 * written from the `matchMedia` effect and from the tick callback, never from a pointer handler.
 *
 * ── Why every subscription is paired ────────────────────────────────────────────────────────
 * `requestAnimationFrame(` is asserted absent across all of `src/`; the provider's `gsap.ticker`
 * *is* that loop, so the per-frame writes and the low-end frame sample both ride it. The three
 * listeners and the ticker subscription are torn down symmetrically in the same cleanup, so a
 * Strict Mode double-invoke leaves nothing behind.
 *
 * ── The three mount gates ───────────────────────────────────────────────────────────────────
 * Nothing renders when `prefers-reduced-motion: reduce` is on (`fallbackMatrix.cursorSystem.
 * reducedMotion`), when `POINTER_QUERY` does not match (a coarse pointer or a touch device never
 * gets a cursor — `fallbackMatrix.cursorSystem.mobile`), or once the shared ticker has sampled
 * fewer than `CURSOR_FPS_FLOOR` frames per second across `CURSOR_FPS_SAMPLE_MS` ms (the low-end
 * gate, `fallbackMatrix.cursorSystem.lowEnd`, transferred from the retired hero ring).
 */

/**
 * One resolved state row, widened with the two members the map carries only on the states that
 * use them — so one `applyState` reads `labelKey` and `fill` without a per-state branch.
 */
type ResolvedCursorState = (typeof CURSOR_STATES)[CursorStateName] & {
  labelKey?: string
  fill?: boolean
  labelColor?: string
}

/**
 * The label's own rest targets for the four hoisted tween keys.
 *
 * The reveal's vars object spreads `CURSOR_TWEEN_KEYS` so the tween's property set is declared
 * once, and then gives every member its own target here — so the object the tween receives holds
 * real numbers rather than the key names the map stores. The label's position comes from the
 * wrapper the tick callback moves, so its own `x`, `y` and `scale` rest at `0`, `0` and `1`.
 */
const LABEL_REST_VARS = {
  ...CURSOR_TWEEN_KEYS,
  [CURSOR_TWEEN_KEYS.x]: 0,
  [CURSOR_TWEEN_KEYS.y]: 0,
  [CURSOR_TWEEN_KEYS.scale]: 1,
  [CURSOR_TWEEN_KEYS.autoAlpha]: 1,
  duration: CURSOR_LABEL_DURATION_S,
  ease: EASES[CURSOR_LABEL_EASE].gsap,
}

/** The same vars with the label's `autoAlpha` target at `0`, so the reveal and the hide share one shape. */
const LABEL_HIDE_VARS = {
  ...LABEL_REST_VARS,
  [CURSOR_TWEEN_KEYS.autoAlpha]: 0,
}

/**
 * The state transition's shared timing — the spec's own `300ms` / `magnetic` for every row
 * (`cursorSystem.states[link].duration` / `.ease`).
 */
const STATE_TIMING = {
  duration: CURSOR_STATE_DURATION_S,
  ease: EASES[CURSOR_STATE_EASE].gsap,
}

/**
 * The ring's scale tween vars — the hoisted `scale` key, at the row's own target.
 *
 * The key is drawn from `CURSOR_TWEEN_KEYS` rather than written as a literal, so the property set
 * stays declared in one place (D-04). Only that one property appears: a vars object that also
 * carried `x` / `y` would fight the per-frame position writes the tick owns.
 */
function ringScaleVars(scale: number) {
  return { ...STATE_TIMING, [CURSOR_TWEEN_KEYS.scale]: scale }
}

/** The dot's own opacity tween vars — the hoisted `autoAlpha` key, at the row's own target. */
function dotAlphaVars(opacity: number) {
  return { ...STATE_TIMING, [CURSOR_TWEEN_KEYS.autoAlpha]: opacity }
}

/** The `view` disc's own opacity tween vars — the same hoisted `autoAlpha` key, on the disc. */
function discAlphaVars(opacity: number) {
  return { ...STATE_TIMING, [CURSOR_TWEEN_KEYS.autoAlpha]: opacity }
}

/** The dot's box — the spec's 8px square on the shared pill radius. */
const DOT_STYLE = {
  width: CURSOR_DOT.sizePx,
  height: CURSOR_DOT.sizePx,
  borderRadius: CURSOR_RADIUS,
  background: 'var(--primary)',
} as const

/** The ring's box — the spec's 28px square with its 1.5px `currentColor` stroke. */
const RING_STYLE = {
  width: CURSOR_RING.sizePx,
  height: CURSOR_RING.sizePx,
  borderRadius: CURSOR_RADIUS,
  border: `${CURSOR_RING.borderPx}px solid currentColor`,
  background: 'transparent',
} as const

/** The `view` disc's box, on top of the class string the constants module declares. */
const DISC_STYLE = {
  borderRadius: CURSOR_RADIUS,
  opacity: 0,
} as const

/** The label's box, hidden until the reveal tween runs. */
const LABEL_STYLE = {
  opacity: 0,
} as const

/**
 * Places a square element's centre on the pointer. `offsetPx` is `-size / 2`, so the element is
 * written as a raw `transform` — never a tween-config key, and never a layout property.
 */
function writeTransform(
  element: HTMLElement | null,
  at: { x: number; y: number } | null,
  offsetPx: number,
): void {
  if (!element || !at) return
  element.style.transform = `translate3d(${at.x + offsetPx}px, ${at.y + offsetPx}px, 0)`
}

/**
 * The resolved state row for one pointer target.
 *
 * ── Why the attribute is read FIRST, and from the nearest declaring ancestor ───────────────────
 * The spec's own `states[].trigger` values name four **containers** (`nav items`, `skills pile`,
 * `project card`, `portrait / project image`) beside two controls. The shipped form walked
 * `closest(CURSOR_TARGET_SELECTOR)` *first* and only then looked for the attribute, which narrowed
 * the walk to `a` / `button` / `[data-cursor='link']` before the attribute was read — so a declared
 * container could never resolve and four of the six non-default triggers were dead on arrival. The
 * attribute is now read directly, and the nearest declaring ancestor wins, so a control inside a
 * declared container takes the container's state exactly as the spec names it.
 *
 * `CURSOR_TARGET_SELECTOR` is what decides **whether** a state applies at all: with no declared
 * state on the target or on any ancestor, an interactive element is the `link` row and anything
 * else (plain text, an image, a background) is `default`.
 *
 * The attribute value is only ever a **key** into the closed map: `isCursorStateName` gates it
 * through `Object.hasOwn`, so a value that is not a state name resolves to the map's own
 * `default` row and can never reach a prototype member, a selector fragment or a class name
 * (T-08-02, the `section.tsx` `SURFACES` precedent).
 */
function stateForTarget(target: Element | null): ResolvedCursorState {
  if (target === null) return CURSOR_STATES.default
  const declared =
    target.closest('[' + CURSOR_STATE_ATTR + ']')?.getAttribute(CURSOR_STATE_ATTR) ?? ''
  if (isCursorStateName(declared)) return CURSOR_STATES[declared]
  return target.closest(CURSOR_TARGET_SELECTOR) !== null
    ? CURSOR_STATES.link
    : CURSOR_STATES.default
}

export type CustomCursorProps = ComponentProps<'div'>

export function CustomCursor({ className, ...props }: CustomCursorProps) {
  // The label keys are full paths (`cursor.drag` / `cursor.view` / `cursor.open`), so the translator
  // is taken at the message root and the key is passed whole. `useTranslations('cursor')` plus a
  // `cursor.`-prefixed key resolves `cursor.cursor.view` — a missing-translation path rendered
  // literally in the label — because next-intl namespaces the key rather than deduplicating it.
  const t = useTranslations()
  const reducedMotion = usePrefersReducedMotion()
  const [pointerCapable, setPointerCapable] = useState(false)
  const [lowEndOk, setLowEndOk] = useState(true)
  const [inField, setInField] = useState(false)
  // The layer paints nothing until a pointer position exists. The dot and the ring are the two nodes
  // the tick moves, and both are declared `absolute top-0 left-0` with no transform — so on mount,
  // before the visitor moves the pointer, they would paint at the viewport origin. The label and the
  // disc are hidden by their own `opacity: 0`; the dot and the ring are not. The flag is published
  // from the tick (the `setInField` pattern), never from a pointer handler, and it is latched once.
  const [revealed, setRevealed] = useState(false)

  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const discRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const labelWrapperRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)

  const pointerRef = useRef<{ x: number; y: number } | null>(null)
  const inFieldRef = useRef(false)
  const stateRef = useRef<CursorStateName>('default')
  const publishedInFieldRef = useRef(false)

  // The whole layer is off when the device has no fine hover pointer, when the visitor asked for
  // reduced motion, or once the low-end sample has failed.
  const enabled = pointerCapable && !reducedMotion && lowEndOk

  // The one pointer-capability read, paired with its `change` listener (the `use-mobile.ts` shape).
  // The reduced-motion value comes from the provider's reader, so this is the leaf's only
  // `matchMedia` and the two sources cannot desynchronise.
  useEffect(() => {
    const query = window.matchMedia(POINTER_QUERY)
    const onChange = () => setPointerCapable(query.matches)
    query.addEventListener('change', onChange)
    setPointerCapable(query.matches)
    return () => query.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (!enabled) return

    const dot = dotRef.current
    const ring = ringRef.current
    const disc = discRef.current
    const label = labelRef.current
    const labelWrapper = labelWrapperRef.current
    if (!dot || !ring || !disc || !label || !labelWrapper) return

    // The one blend capability read. `mix-blend-mode: difference` is the shipped primary path;
    // the `elementFromPoint` lookup below is reached only when this returns false, so the primary
    // path never hit-tests (T-08-03).
    const blendSupported =
      typeof CSS !== 'undefined' && CSS.supports('mix-blend-mode', CURSOR_BLEND)

    const dotX = gsap.quickTo(dot, CURSOR_TWEEN_KEYS.x, { lerp: CURSOR_DOT.lerp })
    const dotY = gsap.quickTo(dot, CURSOR_TWEEN_KEYS.y, { lerp: CURSOR_DOT.lerp })
    const ringX = gsap.quickTo(ring, CURSOR_TWEEN_KEYS.x, { lerp: CURSOR_RING.lerp })
    const ringY = gsap.quickTo(ring, CURSOR_TWEEN_KEYS.y, { lerp: CURSOR_RING.lerp })

    // The state transition is ONE timeline per state change, killed before the next is built.
    //
    // ── Why not `gsap.quickTo` for `scale` / `autoAlpha` ──────────────────────────────────────
    // `quickTo` returns a function that calls `tween.resetTo(...)`, and `resetTo` re-anchors the
    // tween's start from the time elapsed since the *previous* call. The position writes below are
    // called every frame, so their first-call `ratio` is 1 and the second call lands ~16 ms later —
    // they behave as the lerp the spec asks for. A state write is called **once**, on a state
    // change, from a tween whose `_start` is the effect's own mount: `resetTo` therefore computes
    // `ratio = 1`, folds the whole change into the start value and renders progress 0, so `scale`
    // and `autoAlpha` never move. A plain tween is the honest instrument for a one-shot 300 ms
    // transition, and it is the spec's own duration and ease (STATE_TIMING).
    let stateTween: gsap.core.Timeline | null = null

    // The state machine's one writer. The label and the disc are two independent conditionals —
    // the label is revealed iff the row declares a `labelKey`, the disc iff it declares a `fill` —
    // and every write is a GSAP call or a raw style write, never a React state update.
    const applyState = (row: ResolvedCursorState) => {
      if (stateRef.current === row.name) return
      stateRef.current = row.name
      stateTween?.kill()
      stateTween = gsap.timeline()
      stateTween.to(ring, ringScaleVars(row.ringScale))
      stateTween.to(dot, dotAlphaVars(row.dotOpacity), '<')
      stateTween.to(disc, discAlphaVars(row.fill !== undefined ? 1 : 0), '<')
      if (row.labelKey !== undefined) {
        label.textContent = t(row.labelKey)
        gsap.to(label, LABEL_REST_VARS)
      } else {
        gsap.to(label, LABEL_HIDE_VARS)
      }
      // The `view` row's own ink colour, written by the same writer that sets `label.textContent`.
      // The label is a sibling of the ring, so the disc's own `text-*` utility is inert — the disc
      // has no text child. Without this the label inherits `body`'s near-white and, inside the
      // `mix-blend-difference` group, difference-blends to near-white on the cream disc.
      if (row.labelColor !== undefined) {
        label.style.color = row.labelColor
      } else {
        label.style.removeProperty('color')
      }
    }

    // The field's extent gate, resolved on the delegated pair rather than per frame: the container is
    // re-resolved lazily, and the result is parked in a ref for the tick to publish. Crossing
    // hero→Sobre flips nothing — both the element being left and the element being entered are inside
    // the one container, and in the handoff band the target is the container itself — so the light
    // has no boundary to dip at. It flips exactly once, where the pair ends.
    const applyFromTarget = (target: Element | null) => {
      inFieldRef.current = target !== null && target.closest(LIGHT_FIELD_QUERY) !== null
      applyState(stateForTarget(target))
    }

    const onPointerOver = (event: PointerEvent) => {
      applyFromTarget(event.target as Element | null)
    }

    const onPointerOut = (event: PointerEvent) => {
      applyFromTarget(event.target as Element | null)
    }

    // The last pointer position, written to a ref. This is the one per-move listener, and it
    // calls no setter — the tick below is what consumes the value.
    const onPointerMove = (event: PointerEvent) => {
      pointerRef.current = { x: event.clientX, y: event.clientY }
    }

    let sampledMs = 0
    let sampledFrames = 0
    let decided = false
    let revealedOnce = false

    const tick = (_time: number, deltaTime: number) => {
      const at = pointerRef.current

      // The sample window opens on the first pointer **position**, never at mount. Mounting is the
      // heaviest second of the page's life — the entrance curtain, full-tree hydration, font
      // application and the first paint of every section — so a capable device that dips below
      // `CURSOR_FPS_FLOOR` during it would lose the custom cursor for the whole session, because the
      // verdict is taken once and never re-read. By the first move the visitor is looking at the
      // cursor, so the sample measures the surface it gates.
      if (!decided && at !== null) {
        sampledMs += deltaTime
        sampledFrames += 1
        if (sampledMs >= CURSOR_FPS_SAMPLE_MS) {
          decided = true
          setLowEndOk((sampledFrames * MS_PER_SECOND) / sampledMs >= CURSOR_FPS_FLOOR)
        }
      }

      if (at !== null) {
        // The first position ever seen reveals the layer. Latched with an effect-local flag so the
        // React value is published exactly once, from the tick, and never from a pointer handler.
        if (!revealedOnce) {
          revealedOnce = true
          setRevealed(true)
        }
        dotX(at.x)
        dotY(at.y)
        ringX(at.x)
        ringY(at.y)
        writeTransform(labelWrapper, at, 0)
        writeTransform(glowRef.current, at, HERO_GLOW.offsetPx)

        // The inversion's fallback path, reached only when the blend is unavailable. The hit-test
        // result is used as a key into the closed three-key map and nothing else (T-08-03).
        if (!blendSupported) {
          const behind = document
            .elementFromPoint(at.x, at.y)
            ?.closest('[data-bg]')
            ?.getAttribute('data-bg')
          // The module's own doc for this map says the hit-test result is only ever a **key** into
          // it, and the sibling guard on the same surface (`isCursorStateName`) is built on
          // `Object.hasOwn` for exactly that reason. `in` walks the prototype chain, so a `data-bg`
          // value naming a prototype member (`constructor`, `toString`) would satisfy it and
          // `ring.style.color` would be assigned a function rather than a colour.
          if (
            behind !== null &&
            behind !== undefined &&
            Object.hasOwn(CURSOR_FALLBACK_BG, behind)
          ) {
            ring.style.color = CURSOR_FALLBACK_BG[behind as keyof typeof CURSOR_FALLBACK_BG]
          }
        }
      }

      // The field's own visibility flag, published from the tick rather than from the delegated
      // pair, so no React state is written from a pointer handler.
      if (publishedInFieldRef.current !== inFieldRef.current) {
        publishedInFieldRef.current = inFieldRef.current
        setInField(inFieldRef.current)
      }
    }

    document.addEventListener('pointerover', onPointerOver)
    document.addEventListener('pointerout', onPointerOut)
    document.addEventListener('pointermove', onPointerMove)
    gsap.ticker.add(tick)

    return () => {
      document.removeEventListener('pointerover', onPointerOver)
      document.removeEventListener('pointerout', onPointerOut)
      document.removeEventListener('pointermove', onPointerMove)
      gsap.ticker.remove(tick)
      // The in-flight state transition goes with the ticker entry: a Strict Mode double-invoke must
      // leave no tween running against a torn-down closure.
      stateTween?.kill()
    }
  }, [enabled, t])

  if (!enabled) return null

  return (
    <div
      aria-hidden="true"
      data-slot="custom-cursor"
      {...props}
      style={{ opacity: revealed ? 1 : 0 }}
      className={cn(
        'pointer-events-none fixed inset-0 z-80 overflow-visible mix-blend-difference',
        className,
      )}
    >
      <div
        aria-hidden="true"
        data-slot="cursor-dot"
        ref={dotRef}
        className="pointer-events-none absolute top-0 left-0"
        style={DOT_STYLE}
      />
      <div
        aria-hidden="true"
        data-slot="cursor-ring"
        ref={ringRef}
        className="pointer-events-none absolute top-0 left-0"
        style={RING_STYLE}
      >
        <div
          aria-hidden="true"
          data-slot="cursor-view"
          ref={discRef}
          className={cn('pointer-events-none absolute inset-0', CURSOR_VIEW_CLASS)}
          style={DISC_STYLE}
        />
      </div>
      <div
        aria-hidden="true"
        ref={labelWrapperRef}
        className="pointer-events-none absolute top-0 left-0 flex h-0 w-0 items-center justify-center"
      >
        <span
          aria-hidden="true"
          data-slot="cursor-label"
          ref={labelRef}
          className="pointer-events-none text-mono-tiny whitespace-nowrap uppercase"
          style={LABEL_STYLE}
        />
      </div>
      <CursorGlow visible={inField} glowRef={glowRef} />
    </div>
  )
}
