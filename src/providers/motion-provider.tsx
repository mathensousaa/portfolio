'use client'

import * as React from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

import {
  LAG_SMOOTHING_FRAMES,
  LAG_SMOOTHING_MS,
  LENIS_CONFIG,
  REDUCED_MOTION_QUERY,
  SCROLLTRIGGER_DEFAULTS,
} from '@/lib/motion/tokens'

/**
 * The phase's two plugins, registered once at module scope (D-04).
 *
 * Deliberately an explicit two-name allowlist: every other plugin name in the spec's
 * `wiring[0]` line belongs to a phase that actually tweens with it, and registering a
 * plugin with no tween pays bundle bytes against the motion budget for zero function.
 */
gsap.registerPlugin(ScrollTrigger, SplitText)

/** Applied once so every trigger — here and in Phases 4-8 — rereads its recorded start values. */
ScrollTrigger.defaults(SCROLLTRIGGER_DEFAULTS)

/**
 * Recomputes every trigger's start and end positions.
 *
 * ── Why every refresh is deferred, and why none may run during creation ─────────────────────
 * The trigger-recreation path — a `reducedMotion` flip reverting and rebuilding every primitive's
 * context in one commit — calls a refresh from ScrollTrigger's own init, and a refresh that runs
 * while triggers are still being created walks one whose recorded bounds are not written yet.
 * That is the crash recorded as CR-01 (`TypeError: Cannot read properties of undefined (reading
 * 'end')` at `ScrollTrigger.refresh`). The deferred form of the call is ScrollTrigger's own
 * coalescing path — one delayed call on the ticker this phase already owns — so a burst of font
 * and image events becomes a single refresh, it lands after creation has finished, and no refresh
 * can nest inside another. The scroll-trigger defaults above are what make the recomputation
 * reread the tweens' recorded `from` values, not just the DOM geometry.
 */
function refreshTriggers() {
  ScrollTrigger.refresh(true)
}

/**
 * Publishes a preference change one task after the media query fires.
 *
 * ── Shape (b): no refresh may run inside the creation window ─────────────────────────────────
 * A `reducedMotion` flip reverts and rebuilds every primitive's context in one commit, and each
 * trigger created inside that window refreshes itself — the CR-01 crash class (`TypeError: Cannot
 * read properties of undefined (reading 'end')` at `ScrollTrigger.refresh`). The media query's
 * `change` event is dispatched from inside whatever task the browser is already running, which can
 * be a refresh mid-walk; publishing the flip from its own task means the window always opens on a
 * boundary where no refresh is in flight. This is the refresh-ordering shape rather than the
 * per-element start-position guard (`hasPassedStart`), because it is the one shape the provider can
 * apply to *every* creation path at once — including the hero→Sobre seam Phase 4 adds — instead of
 * one leaf at a time. `refreshTriggers`' deferred coalescing form is untouched.
 */
function subscribeToReducedMotion(onStoreChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY)
  let pending = 0
  const onChange = () => {
    window.clearTimeout(pending)
    pending = window.setTimeout(onStoreChange)
  }
  query.addEventListener('change', onChange)
  return () => {
    window.clearTimeout(pending)
    query.removeEventListener('change', onChange)
  }
}

function getReducedMotionSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

/** The server snapshot is the non-reduced value, so SSR renders visible and hydration cannot mismatch. */
function getReducedMotionServerSnapshot() {
  return false
}

const ReducedMotionContext = React.createContext(false)

/**
 * The one reduced-motion reader in the app.
 *
 * Resolved once, provider-owned (D-11): a leaf that reads `matchMedia` itself would
 * desynchronise from this value the moment the OS preference toggles.
 */
export function usePrefersReducedMotion(): boolean {
  return React.useContext(ReducedMotionContext)
}

/**
 * The engine handle, surfaced to a leaf that has to scroll programmatically (D-16).
 *
 * Provider-owned through context rather than a module-level mutable: a module singleton would
 * outlive the effect that destroyed the engine and would hand a stale instance to the next
 * consumer after a reduced-motion transition.
 */
const LenisContext = React.createContext<Lenis | null>(null)

/** The provider-owned scroll engine, or `null` while no engine is running (reduced motion, pre-mount). */
export function useLenis(): Lenis | null {
  return React.useContext(LenisContext)
}

/**
 * Owns the whole motion lifecycle: the scroll engine, its frame step, and the refresh policy.
 *
 * The engine is destroyed — not neutralised — under reduced motion, because an instance that
 * is merely neutralised still runs inside the ticker and still leaves its class on the
 * document element (D-03, criterion 2).
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const prefersReducedMotion = React.useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  )
  const [engine, setEngine] = React.useState<Lenis | null>(null)

  React.useEffect(() => {
    if (prefersReducedMotion) {
      // No engine under reduced motion. A `false -> true` transition runs the previous effect's
      // cleanup *before* this body, so the engine is already destroyed by the time this returns —
      // the cleanup is the single teardown and this branch only has to create nothing (D-03,
      // criterion 2).
      return
    }

    const lenis = new Lenis(LENIS_CONFIG)
    setEngine(lenis)

    lenis.on('scroll', ScrollTrigger.update)

    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    let active = true
    document.fonts.ready.then(() => {
      if (active) refreshTriggers()
    })

    const pendingImages = Array.from(document.images).filter((image) => !image.complete)
    pendingImages.forEach((image) => image.addEventListener('load', refreshTriggers))

    return () => {
      active = false
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(LAG_SMOOTHING_MS, LAG_SMOOTHING_FRAMES)
      lenis.off('scroll', ScrollTrigger.update)
      lenis.destroy()
      setEngine(null)
      pendingImages.forEach((image) => image.removeEventListener('load', refreshTriggers))
    }
  }, [prefersReducedMotion])

  return (
    <ReducedMotionContext.Provider value={prefersReducedMotion}>
      <LenisContext.Provider value={engine}>{children}</LenisContext.Provider>
    </ReducedMotionContext.Provider>
  )
}
