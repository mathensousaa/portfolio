'use client'

import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

import {
  MAGNIFY,
  MAGNIFY_ATTR,
  MAGNIFY_MIN_WIDTH_QUERY,
  NAV_HOVER_QUERY,
} from '@/components/sections/header-constants'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The proximity magnify — one model, one frame loop, one teardown (D-05, D-06, D-09, D-11).
 *
 * ── Why the BOX is written and not a transform ──────────────────────────────────────────────
 * A transform paints outside the layout, so it can never push a sibling: the glyph grew and the
 * spacing never moved. The item's real `width` and `height` are therefore written every frame
 * (`targetW = baseW · s`), which is the only mechanism that displaces the neighbours and opens the
 * gaps beside the pointer. The glyph inside the item takes a `scale` of the same factor so the mark
 * reads as magnified rather than padded, and the item takes the model's `-3px` lift at the peak.
 * Width, height and `transform` are **not** in the props probe's animated-property allowlist, which
 * is why every write here is a raw style write rather than a tween config.
 *
 * ── One model, in both states ───────────────────────────────────────────────────────────────
 * `s = 1 + amplitude · exp(-(d / radius)²)` from the pointer to the item's centre, smoothed toward
 * its target at `smoothing` per frame. The four numbers are declared once in
 * `header-constants.ts` as `MAGNIFY` and read here — never retyped by a caller — so the compact dock
 * and the expanded nav are provably the same model.
 *
 * ── Capability is resolved before anything is attached ──────────────────────────────────────
 * Three reads decide whether this hook runs at all: the pointer-capability query
 * (`NAV_HOVER_QUERY`), the provider's one reduced-motion reader and a minimum width. When any of
 * them says no, the effect returns before a listener exists — that is how D-11 is satisfied by
 * construction. Nothing here writes a box, a height, a transform or an attribute under reduce, while
 * the capsule's policy write (which is not a frame write) still marks the section.
 *
 * ── One ticker entry, with a stopping condition and a symmetric teardown ─────────────────────
 * `gsap.ticker.add` is the only frame source — `requestAnimationFrame(` appears nowhere in `src/`.
 * The entry is added on the pointer's arrival, and it removes itself once every item is within a
 * thousandth of its base: an idle page holds no entry at all. `pointermove`/`pointerleave` are
 * attached and removed as a pair, and the effect's cleanup removes the entry and both listeners in
 * the same breath that added them, so an unmount can never leave the loop writing into a detached
 * tree (T-04-10).
 *
 * ── Every write is a number ─────────────────────────────────────────────────────────────────
 * The box, the lift and the glyph's scale are computed from a measured rectangle and a declared
 * constant; no DOM string, no CSS text and no attribute value is concatenated into a style, so a
 * pointer position can never become markup (T-04-11).
 */

/** How close to rest an item must be before the loop may stop — a thousandth of a scale unit. */
const MAGNIFY_SETTLE_EPSILON = 0.001

/** The resting scale, and the value every item returns to. */
const MAGNIFY_REST_SCALE = 1

/**
 * One participating item: the element whose box is written, its inner mark, and the measured box it
 * returns to. `scale` is the smoothed value the write is derived from.
 */
type MagnifySample = {
  node: HTMLElement
  glyph: HTMLElement | null
  baseWidth: number
  baseHeight: number
  scale: number
}

export type ProximityMagnifyOptions = {
  /** The row the pointer listens on — the `<ul>` in the expanded nav, the contents root in the dock. */
  containerRef: RefObject<HTMLElement | null>
  /** The items whose boxes participate; the hidden state is filtered out by computed visibility. */
  selector: string
  /** The mark inside each item, scaled with the box. */
  glyphSelector?: string
  /** Runs inside the same tick, after the boxes are written — the seam the markers are placed on. */
  onFrame?: () => void
}

export function useProximityMagnify({
  containerRef,
  selector,
  glyphSelector,
  onFrame,
}: ProximityMagnifyOptions): void {
  const reducedMotion = usePrefersReducedMotion()
  const [capable, setCapable] = useState(false)
  const onFrameRef = useRef(onFrame)

  const enabled = capable && !reducedMotion

  // The callback is kept in a ref so a caller's new closure cannot re-run the effect that owns the
  // listener and the ticker entry — the loop's lifetime is decided by the pointer, not by a render.
  useEffect(() => {
    onFrameRef.current = onFrame
  }, [onFrame])

  // The two capability reads, each paired with its own `change` listener (the `magnetic-button.tsx`
  // shape). The minimum width is a media query rather than a resize handler because the query *is*
  // the gate: 768px is where the pill and its fixed item widths begin.
  useEffect(() => {
    const hover = window.matchMedia(NAV_HOVER_QUERY)
    const width = window.matchMedia(MAGNIFY_MIN_WIDTH_QUERY)
    const sync = () => setCapable(hover.matches && width.matches)
    hover.addEventListener('change', sync)
    width.addEventListener('change', sync)
    sync()
    return () => {
      hover.removeEventListener('change', sync)
      width.removeEventListener('change', sync)
    }
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (!enabled || !container) return

    let pointerX = 0
    let pointerY = 0
    let inside = false
    let running = false
    let samples: MagnifySample[] = []

    /** Return one item to CSS ownership: the resting geometry is declared, not written. */
    const release = (sample: MagnifySample): void => {
      sample.node.style.width = ''
      sample.node.style.height = ''
      sample.node.style.transform = ''
      sample.scale = MAGNIFY_REST_SCALE
      if (sample.glyph) sample.glyph.style.transform = ''
    }

    /**
     * Capture the resting box of every participating item.
     *
     * The inline width and height this hook may have written are cleared **before** the rectangle is
     * measured, so a second capture can never mistake a magnified box for a base. Items are filtered
     * by computed visibility because the state that is not showing is hidden by the stylesheet
     * rather than unmounted, and the two states must never both participate.
     */
    const capture = (): void => {
      samples = []
      const candidates = Array.from(container.querySelectorAll<HTMLElement>(selector))
      for (const node of candidates) {
        const styles = window.getComputedStyle(node)
        if (styles.display === 'none' || styles.visibility === 'hidden') continue
        node.style.width = ''
        node.style.height = ''
        node.style.transform = ''
        const glyph = glyphSelector ? node.querySelector<HTMLElement>(glyphSelector) : null
        if (glyph) glyph.style.transform = ''
        samples.push({
          node,
          glyph,
          baseWidth: node.offsetWidth,
          baseHeight: node.offsetHeight,
          scale: MAGNIFY_REST_SCALE,
        })
      }
    }

    const tick = (): void => {
      if (samples.length === 0) {
        stop()
        return
      }

      // One read pass: every centre is taken from the layout the previous frame left behind, so the
      // whole row is measured against one document state before a single box is written.
      const origin = container.getBoundingClientRect()
      const centresX: number[] = []
      const centresY: number[] = []
      for (const sample of samples) {
        centresX.push(origin.left + sample.node.offsetLeft + sample.node.offsetWidth / 2)
        centresY.push(origin.top + sample.node.offsetTop + sample.node.offsetHeight / 2)
      }

      let settled = true
      for (let index = 0; index < samples.length; index += 1) {
        const sample = samples[index]
        let target = MAGNIFY_REST_SCALE
        if (inside) {
          const dx = pointerX - centresX[index]
          const dy = pointerY - centresY[index]
          const distance = Math.sqrt(dx * dx + dy * dy)
          target =
            MAGNIFY_REST_SCALE + MAGNIFY.amplitude * Math.exp(-((distance / MAGNIFY.radiusPx) ** 2))
        }
        sample.scale += (target - sample.scale) * MAGNIFY.smoothing
        if (Math.abs(sample.scale - MAGNIFY_REST_SCALE) > MAGNIFY_SETTLE_EPSILON) settled = false

        const lift = MAGNIFY.liftPx * ((sample.scale - MAGNIFY_REST_SCALE) / MAGNIFY.amplitude)
        sample.node.style.width = `${(sample.baseWidth * sample.scale).toFixed(2)}px`
        sample.node.style.height = `${(sample.baseHeight * sample.scale).toFixed(2)}px`
        sample.node.style.transform = `translateY(${(-lift).toFixed(2)}px)`
        if (sample.glyph) sample.glyph.style.transform = `scale(${sample.scale.toFixed(4)})`
      }

      if (settled) {
        for (const sample of samples) release(sample)
        stop()
      }

      onFrameRef.current?.()
    }

    /**
     * The one teardown: the entry leaves the ticker, the flag drops and the attribute goes with it.
     *
     * Every path — an empty target set, a settled row, an unmount — goes through this one call, so
     * there is exactly one removal site for the one addition. Nothing can be left subscribed after
     * the pointer leaves or the component unmounts (T-04-10).
     */
    const stop = (): void => {
      gsap.ticker.remove(tick)
      running = false
      container.removeAttribute(MAGNIFY_ATTR)
    }

    const onPointerMove = (event: PointerEvent): void => {
      pointerX = event.clientX
      pointerY = event.clientY
      if (!running) {
        capture()
        container.setAttribute(MAGNIFY_ATTR, '')
        running = true
        gsap.ticker.add(tick)
      }
      inside = true
    }

    // Leaving does not stop the loop: the items are sent back to their base and the entry removes
    // itself once the last one is there, so the settle is as smooth as the growth.
    const onPointerLeave = (): void => {
      inside = false
    }

    container.addEventListener('pointermove', onPointerMove)
    container.addEventListener('pointerleave', onPointerLeave)

    return () => {
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerleave', onPointerLeave)
      for (const sample of samples) release(sample)
      stop()
    }
  }, [containerRef, enabled, glyphSelector, selector])
}
