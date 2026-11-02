/**
 * The boot's readiness set and its bounded wait (V12-BOOT-02).
 *
 * ── Why this module exists outside the motion layer ────────────────────────────────────────────
 * The three members measured here are the three the requirement names: the web fonts resolved, the
 * hero's masked layers painted, and the motion provider mounted. Reading them costs a few hundred
 * bytes, and `src/lib/motion`, `src/components/motion` and `src/providers/motion-provider.tsx` are
 * the motion budget's charged paths — pinned at their exact total with 62 bytes of headroom. The
 * measurement therefore lives beside the curtain, in the section-local tree the budget does not sum,
 * and the provider is measured rather than edited.
 *
 * ── What each member actually reads ───────────────────────────────────────────────────────────
 * `fonts` is `document.fonts.status === 'loaded'`: the CSS Font Loading API flips it when every face
 * the document requested has finished, which is exactly the moment a masked, display-scale title
 * stops reflowing under the curtain.
 * `layers` is the hero's three `[data-hero-layer]` nodes with at least the two masked ones carrying
 * the inline `radial-gradient` that `hero-flashlight.tsx` writes and a non-zero box — the mask is
 * the paint, because the server output carries none and the script is what applies it.
 * `motion` is the `lenis` class Lenis writes on the root element **in its constructor**, which the
 * motion provider's effect is the one place to call. Under `prefers-reduced-motion` the provider
 * constructs no engine, so the member never becomes true — and the reduced-motion branch never
 * waits, so that is not a stall.
 *
 * ── Why the wait is polled with `setTimeout` ──────────────────────────────────────────────────
 * `requestAnimationFrame(` is asserted absent across `src/`, and the entrance owns exactly one
 * timeline that rides the phase's single ticker. A polled check is frame-free, needs no subscription
 * to tear down, and makes the ceiling trivial to enforce: each tick either sees the whole set or
 * compares the elapsed time against `ENTRANCE_HOLD.ceilingMs`.
 *
 * ── The two release inputs, and why the counter is one of them ─────────────────────────────────
 * The hold ends when the measured set holds **and** the entrance's percentage has been seen at 100
 * for its beat. The counter used to be an independent tween against the curtain's own duration, so a
 * page whose readiness arrived at once started the wipe at t≈0 and the number hit 100 exactly as the
 * screen left — never legible as 100. `markBootProgressComplete()` is called from the ticker's own
 * completion; this module's poll is where the two inputs are combined, so the entrance keeps its
 * single release path. The beat and the counter's duration are `ENTRANCE_HOLD` numbers, both under
 * the ceiling, which is still the outer bound for a missing readiness member.
 *
 * ── The release marker ────────────────────────────────────────────────────────────────────────
 * `document.documentElement.dataset.bootHold` records how the wait ended — `waiting`, then `ready`
 * or `ceiling`. It is the committed rendered evidence's only way to tell a readiness release from a
 * ceiling release, so the throttled and starved runs are distinguishable without guessing from
 * timings. `ready` therefore means "readiness set + counter seen at 100", and `ceiling` keeps its
 * meaning: the outer bound lifted a wait that never completed.
 */
import { ENTRANCE_HOLD } from '@/components/sections/hero-constants'

/** The hero's three masked layers — the same marker the ignite step targets. */
const HERO_LAYER_SELECTOR = '[data-hero-layer]'

/** The mask declaration the mid and core layers carry once the flashlight has painted them. */
const PAINTED_MASK = 'radial-gradient'

/** `document.fonts.status` when every requested face has resolved. */
const FONTS_LOADED = 'loaded'

/** The class Lenis writes on the root element in its constructor. */
const MOTION_ENGINE_CLASS = 'lenis'

/** The root-element attribute that records how the wait ended, and its three states. */
const HOLD_ATTRIBUTE = 'bootHold'
const HOLD_WAITING = 'waiting'
const HOLD_READY = 'ready'
const HOLD_CEILING = 'ceiling'

/** The three members of the readiness set, each independently measurable. */
export type BootReadiness = {
  fonts: boolean
  layers: boolean
  motion: boolean
}

/** How the hold ended: the set arrived, or the ceiling lifted it. */
export type HoldRelease = typeof HOLD_READY | typeof HOLD_CEILING

/** The number of hero layers that carry a resolved mask in a box with area. */
function paintedLayerCount(): number {
  return Array.from(document.querySelectorAll<HTMLElement>(HERO_LAYER_SELECTOR)).filter(
    (layer) =>
      layer.style.maskImage.includes(PAINTED_MASK) && layer.getBoundingClientRect().width > 0,
  ).length
}

/**
 * One read of the whole set. Every member is checked on every call — no member is sampled once and
 * cached, because fonts and masks both arrive after the leaf mounts.
 */
export function readBootReadiness(): BootReadiness {
  const layerCount = document.querySelectorAll(HERO_LAYER_SELECTOR).length
  return {
    fonts: document.fonts.status === FONTS_LOADED,
    layers:
      layerCount === ENTRANCE_HOLD.layerCount &&
      paintedLayerCount() >= ENTRANCE_HOLD.maskedLayerCount,
    motion: document.documentElement.classList.contains(MOTION_ENGINE_CLASS),
  }
}

/** True when every member holds — the set is all-or-nothing, never a partial preload. */
function isBootReady(readiness: BootReadiness): boolean {
  return readiness.fonts && readiness.layers && readiness.motion
}

/**
 * The moment the entrance's counter reached 100, or `null` while it is still counting.
 *
 * Module state rather than a React ref because the release decision is made by this module's poll,
 * not by the counter's render: `entrance-screen.tsx` hands `markBootProgressComplete` to the
 * ticker's own completion, and `poll` below is the only reader. It is deliberately **not** reset per
 * wait: a Strict Mode double-invoke must not turn a completed counter back into a hold that only the
 * ceiling can end, and the value is a property of the document's one entrance.
 */
let progressCompletedAt: number | null = null

/** Records the counter's completion, once — a second completion cannot move the beat's start. */
export function markBootProgressComplete(): void {
  if (progressCompletedAt === null) {
    progressCompletedAt = window.performance.now()
  }
}

/** True once the counter has been at 100 for the beat, so 100 is actually seen before the exit. */
function hasProgressSettled(): boolean {
  return (
    progressCompletedAt !== null &&
    window.performance.now() - progressCompletedAt >= ENTRANCE_HOLD.progressBeatMs
  )
}

/** Records how the wait ended, so the rendered evidence can name it. */
function markRelease(root: HTMLElement, release: HoldRelease): void {
  root.dataset[HOLD_ATTRIBUTE] = release
}

/**
 * Invokes `onReady` as soon as the readiness set holds **and** the counter has been seen at 100 for
 * its beat, and no later than the ceiling.
 *
 * Returns the canceller the caller must hand back to its effect cleanup: a Strict Mode double-invoke
 * would otherwise leave the first wait's timer armed and start the timeline twice.
 */
export function awaitBootReadiness(onReady: (release: HoldRelease) => void): () => void {
  const root = document.documentElement
  const startedAt = window.performance.now()
  let timer = 0
  let releasedBy: HoldRelease | null = null

  root.dataset[HOLD_ATTRIBUTE] = HOLD_WAITING

  const release = (reason: HoldRelease) => {
    if (releasedBy !== null) return
    releasedBy = reason
    window.clearTimeout(timer)
    markRelease(root, reason)
    onReady(reason)
  }

  const poll = () => {
    if (isBootReady(readBootReadiness()) && hasProgressSettled()) {
      release(HOLD_READY)
      return
    }
    if (window.performance.now() - startedAt >= ENTRANCE_HOLD.ceilingMs) {
      release(HOLD_CEILING)
      return
    }
    timer = window.setTimeout(poll, ENTRANCE_HOLD.pollMs)
  }

  poll()

  return () => {
    window.clearTimeout(timer)
    // Only a cancelled wait clears the marker; a released one keeps its `ready` / `ceiling` record.
    if (releasedBy === null) delete root.dataset[HOLD_ATTRIBUTE]
  }
}
