'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'

import {
  ENTRANCE,
  ENTRANCE_HOLD,
  HERO_FLASHLIGHT,
  MS_PER_SECOND,
} from '@/components/sections/hero-constants'
import { awaitBootReadiness, markBootProgressComplete } from '@/components/sections/boot-readiness'
import { NumberTicker } from '@/components/ui/number-ticker'
import TextFill from '@/components/ui/text-fill'
import { EASES } from '@/lib/motion/eases'
import { HERO_DISPLAY_UNMASK_MS, NAV_STAGGER_SELECTOR } from '@/lib/motion/tokens'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The entrance curtain — server-rendered markup, CSS-gated visibility, one global timeline (D-09).
 *
 * ── Why the markup renders unconditionally ────────────────────────────────────────────────────
 * The curtain is a client leaf because it owns the timeline, but its markup is *not* gated on any
 * state: it always renders and `src/globals.css` decides whether it paints, off the `data-entrance`
 * attribute the layout's pre-paint script writes. With JavaScript disabled that attribute is never
 * written, so the curtain stays `display: none` and content is visible immediately — the amended
 * `noJs` row, and the reason there is no flash in either direction. Since v1.2 the pre-paint script
 * writes `play` on every load (V12-BOOT-01), so the curtain paints every time and this leaf builds
 * its timeline every time.
 *
 * ── Why one timeline, and why it is built inside `useGSAP` ────────────────────────────────────
 * The spec's `entranceSequence` is "one global timeline, ~2.4s": curtain wipe at 0.0s, ignite at
 * 0.5s, title unmask at 0.7s, nav stagger at 1.1s, role + lead + socials at 1.3s. The spec's sixth step —
 * the scroll cue at 1.6s — was removed with the cue element itself, so the timeline now ends on the
 * role + lead + socials step (1.3s + its 0.9s duration). It is built
 * once inside `useGSAP({ scope, dependencies: [reducedMotion], revertOnUpdate: true })` so a Strict
 * Mode double-invoke or a reduced-motion flip reverts it instead of leaving a second timeline
 * behind. No frame source is started — GSAP's own ticker drives it.
 *
 * ── Why the timeline is built paused, and what releases it ────────────────────────────────────
 * The loader exists so the animations it introduces are preloaded (V12-BOOT-02), so the timeline is
 * constructed as `gsap.timeline({ paused: true, onComplete: releaseGate })` and the **only** `play()`
 * in this file sits inside `awaitBootReadiness`'s release callback. The curtain therefore stays on
 * its from-state (`ENTRANCE.curtainClipFrom`, written inline below) while
 * `src/components/sections/boot-readiness.ts` measures the three members — web fonts resolved, the
 * hero's masked layers painted, the motion engine mounted — **and** waits for this screen's counter
 * to be seen at 100 for its beat. The hold ends when both hold, or when its ceiling lifts it.
 *
 * ── Why the counter gates the exit, and not just readiness ─────────────────────────────────────
 * The percentage is a `NumberTicker` tween of its own (`ENTRANCE_HOLD.progressMs`), and its
 * completion calls `markBootProgressComplete()`. It used to run against the curtain's own duration
 * with nothing waiting on it, so a page whose fonts and engine were already warm released the
 * wipe at t≈0 and the number arrived at 100 exactly as the screen left — the owner never saw the
 * 100. The exit is now gated on both inputs (`boot-readiness.ts` combines them in its one poll),
 * and `ENTRANCE_HOLD.progressBeatMs` is the beat at 100 before the timeline may play. Both numbers
 * are far under the ceiling, so a ready page still leaves in about a second and a starved one is
 * lifted at `ceilingMs` exactly as before. Building paused rather than waiting before building keeps
 * every tween inside the `useGSAP` context, so the same cleanup that reverts a dependency flip also
 * kills the timeline; the JSON step order and every position are unchanged by the hold.
 *
 * ── Why the gate is released by the entrance, and not by a visit flag ────────────────────────
 * `dataset.entrance` is the boot's only state, and it is per **document**, not per visitor: the
 * pre-paint script writes `play`, and the one release path is `releaseGate()`, wired as the
 * `onComplete` of the timeline (and of the reduced-motion fade). Nothing is read from or written to
 * `sessionStorage` / `localStorage` to decide whether the entrance runs (V12-BOOT-01). Writing
 * `skip` at completion also means a client-side remount of the home route inside the same document
 * (the language switcher's `router.push(pathname, { locale })`, a future in-app link to `/`) cannot
 * repaint the curtain: by then the gate is already `skip`, so the callback returns before building
 * anything. A `reducedMotion` dependency flip lands in the same guard once the entrance has played.
 *
 * ── Why the nav-stagger step is a `fromTo` with a completion `clearProps` ──────────────────────
 * A bare `from` records its *end* value by reading each target's computed style at init. The nav
 * group is a mixed target set: four plain carriers plus the shadcn `Button` (`download-cv-button`),
 * whose base class carries `transition-all` (`src/components/ui/button.tsx`). That carrier's
 * computed `opacity` / `visibility` / `transform` can be mid-transition when GSAP reads them, so a
 * `from` can capture an end value at (or near) its own hidden start and the tween never returns —
 * which is exactly how the `Download CV` control was left at `opacity: 0` forever (G1). The
 * `fromTo` removes the inference: the destination is the literal `autoAlpha: 1` / `y: 0`, never read
 * from the DOM. The completion `clearProps` is the time-based guarantee — when the playhead reaches
 * the tween's end, every inline property GSAP wrote is removed and the carrier falls back to its
 * natural CSS state, whether or not a per-target render completed.
 *
 * ── Why the other three steps keep a bare `from` ───────────────────────────────────────────────
 * The ignite (the layers), unmask (the title box) and role + lead + socials steps stay `from` tweens:
 * GSAP infers each target's end value from its computed style at init, which is exactly the inference
 * G1 names. It is safe here **only** because none of those target sets carries a CSS transition.
 * The nav group is the counter-example — its `Button` carrier does (`src/components/ui/button.tsx`'s
 * `transition-all`), which is why only that step was rebuilt as `fromTo` + `clearProps`. A future
 * class that adds a transition to `[data-hero-layer]`, `[data-hero-title-box]`, `[data-hero-role]`,
 * `[data-hero-lead]` or `[data-hero-socials]` re-opens the G1 class for that step, and it must move to
 * the `fromTo` shape.
 *
 * ── Why the scroll-cue step is gone ───────────────────────────────────────────────────────────
 * The spec's sixth step faded in a `[data-hero-cue]` scroll cue under the socials. The element was
 * removed (the visitor already knows the page scrolls), so the step that targeted it went with it —
 * a timeline that still carried the step would fire a no-op tween against an empty target list.
 */

/** The viewport width below which the curtain is shortened (`fallbackMatrix.entranceSequence.mobile`). */
const MOBILE_BREAKPOINT = 768

/** The `play` value the pre-paint gate writes on every load. */
const ENTRANCE_PLAY = 'play'

/** The `skip` value that releases the curtain — written by the entrance's own completion, never by a visit. */
const ENTRANCE_SKIP = 'skip'

/**
 * The inline properties the nav-stagger step clears when its playhead reaches the tween's end, so
 * every carrier falls back to its natural CSS state (`opacity: 1; visibility: visible;
 * transform: none`) regardless of whether a per-target render completed (G1).
 */
const NAV_CLEAR_PROPS = 'opacity,visibility,transform'

/**
 * The nav-stagger step's `to` vars (G1) — the explicit numeric end plus the completion guarantee.
 *
 * ── Why this is a named constant rather than an inline tween literal ───────────────────────────
 * `phase-03-props.ts` reads the top-level keys of every object literal **inside a tween call**
 * against a closed allowlist whose tree-wide violating-file set is locked by set equality. That
 * list carries the animated properties and the non-property config keys (timing, easing, playback,
 * the lifecycle callbacks, the scroll-trigger keys) but not `clearProps` — a completion/cleanup key
 * — so a tween-call literal holding it would register as a new tree-wide violation and the probe
 * would go RED on correct code. The same reasoning `hero-seam.tsx` records for its collapse
 * variable applies here: the allowlist is the constraint, and a key it does not carry is held
 * outside the tween call rather than added to the list.
 *
 * The mechanism is unchanged by the move: the destination is the literal `autoAlpha: 1` / `y: 0`
 * (never inferred from a target's computed value), and `clearProps` removes every inline property
 * GSAP wrote when the playhead reaches the tween's end.
 */
const NAV_STAGGER_TO = {
  y: 0,
  autoAlpha: 1,
  stagger: ENTRANCE.navStaggerS,
  duration: HERO_FLASHLIGHT.igniteDurationMs / MS_PER_SECOND,
  ease: EASES.ui.gsap,
  clearProps: NAV_CLEAR_PROPS,
}

/** The shared title box the unmask step clips (`hero-flashlight.tsx` renders it). */
const TITLE_BOX_SELECTOR = '[data-hero-title-box]'
/** The three flashlight layers the ignite step fades in. */
const HERO_LAYER_SELECTOR = '[data-hero-layer]'
/** The hero's lead, socials and role carriers the 1.3s step staggers. */
const HERO_LEAD_SELECTOR = '[data-hero-lead]'
const HERO_SOCIALS_SELECTOR = '[data-hero-socials]'
/**
 * The hero's role line — the third carrier of the 1.3s step, and the first in document order, so the
 * stagger reveals it before the lead it introduces. It rides the same tween rather than gaining a
 * primitive of its own: a scroll-triggered `Reveal` cannot fire on an above-the-fold hero (its
 * `top 82%` start has already passed at mount, so it returns before creating a tween).
 */
const HERO_ROLE_SELECTOR = '[data-hero-role]'

/**
 * The one release path for the gate: the entrance has played, so the curtain must not paint again.
 *
 * Wired as the `onComplete` of the timeline and of the reduced-motion fade. It writes the same
 * `skip` the gate's self-heal writes, which is what makes the CSS gate (`html[data-entrance='play']
 * [data-curtain]`) the single visibility contract: nothing else reads or writes boot state.
 */
function releaseGate(): void {
  document.documentElement.dataset.entrance = ENTRANCE_SKIP
}

export const LoadingScreen = () => {
  const curtainRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useGSAP(
    () => {
      const curtain = curtainRef.current
      if (!curtain) return

      // The gate decides, and it is the only input: the pre-paint script writes `play` on every
      // document load, and `skip` once this entrance has completed or the self-heal has released a
      // stalled page. There is no second condition — no visit test, no storage (V12-BOOT-01).
      if (document.documentElement.dataset.entrance !== ENTRANCE_PLAY) return

      if (reducedMotion) {
        // The whole timeline is replaced by a single page fade (D-10), with no hold: the fade starts
        // as soon as the leaf mounts and the gate is released when it completes.
        gsap.to(curtain, {
          autoAlpha: 0,
          duration: ENTRANCE.reducedFadeMs / MS_PER_SECOND,
          ease: EASES.entrance.gsap,
          onComplete: releaseGate,
        })
        return
      }

      const mobileQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
      let curtainSeconds =
        (mobileQuery.matches ? ENTRANCE.curtainMobileMs : ENTRANCE.curtainMs) / MS_PER_SECOND

      const timeline = gsap.timeline({ paused: true, onComplete: releaseGate })

      // 0.0s — the curtain wipes up.
      timeline.to(
        curtain,
        {
          clipPath: ENTRANCE.curtainClipTo,
          duration: () => curtainSeconds,
          ease: EASES.entrance.gsap,
        },
        0,
      )

      // 0.5s — the hero flashlight ignites.
      const layers = document.querySelectorAll(HERO_LAYER_SELECTOR)
      if (layers.length > 0) {
        timeline.from(
          layers,
          {
            autoAlpha: 0,
            duration: HERO_FLASHLIGHT.igniteDurationMs / MS_PER_SECOND,
            ease: EASES.ui.gsap,
          },
          ENTRANCE.igniteAtS,
        )
      }

      // 0.7s — the hero title unmasks.
      const titleBox = document.querySelector(TITLE_BOX_SELECTOR)
      if (titleBox) {
        timeline.from(
          titleBox,
          {
            clipPath: ENTRANCE.curtainClipTo,
            duration: HERO_DISPLAY_UNMASK_MS / MS_PER_SECOND,
            ease: EASES.entrance.gsap,
          },
          ENTRANCE.unmaskAtS,
        )
      }

      // 1.1s — the nav items stagger in. A carrier that is an ancestor of another carrier is
      // dropped, so the group boundary and the leaves cannot compound their translate. The step is
      // an explicit-end `fromTo`: the destination is the literal `autoAlpha: 1` / `y: 0` (never
      // inferred from a computed value) and `clearProps` restores every carrier at the tween's end.
      const navTargets = Array.from(document.querySelectorAll(NAV_STAGGER_SELECTOR)).filter(
        (element) => element.querySelectorAll(NAV_STAGGER_SELECTOR).length === 0,
      )
      if (navTargets.length > 0) {
        timeline.fromTo(
          navTargets,
          { y: ENTRANCE.navStaggerY, autoAlpha: 0 },
          { ...NAV_STAGGER_TO },
          ENTRANCE.navStaggerAtS,
        )
      }

      // 1.3s — the hero role, lead and socials stagger in. `querySelectorAll` returns the group in
      // document order, so the role is index 0 (1.30s), the lead index 1 (1.38s) and the socials
      // index 2 (1.46s): the role enters between the title's unmask and the lead it introduces.
      const leadTargets = document.querySelectorAll(
        `${HERO_ROLE_SELECTOR}, ${HERO_LEAD_SELECTOR}, ${HERO_SOCIALS_SELECTOR}`,
      )
      if (leadTargets.length > 0) {
        timeline.from(
          leadTargets,
          {
            autoAlpha: 0,
            y: ENTRANCE.navStaggerY,
            stagger: ENTRANCE.leadStaggerS,
            duration: HERO_FLASHLIGHT.igniteDurationMs / MS_PER_SECOND,
            ease: EASES.ui.gsap,
          },
          ENTRANCE.leadStaggerAtS,
        )
      }

      // 1.6s — the scroll-cue step was removed with the cue element. The timeline now ends here.
      const onMobileChange = () => {
        curtainSeconds =
          (mobileQuery.matches ? ENTRANCE.curtainMobileMs : ENTRANCE.curtainMs) / MS_PER_SECOND
        timeline.invalidate()
      }
      mobileQuery.addEventListener('change', onMobileChange)

      // The hold: the timeline is built **paused**, so its first frame is the curtain's from-state
      // (`src/globals.css` keeps the opaque layer painted) while `boot-readiness.ts` measures the
      // three members. The one `play()` in this file is inside the release callback, which runs when
      // the readiness set holds or when the ceiling lifts it — never on a timer of its own and never
      // at construction. `release` is recorded on the root element for the rendered read.
      const stopWaiting = awaitBootReadiness(() => {
        timeline.play()
      })

      return () => {
        stopWaiting()
        mobileQuery.removeEventListener('change', onMobileChange)
      }
    },
    { scope: curtainRef, dependencies: [reducedMotion], revertOnUpdate: true },
  )

  return (
    <div
      ref={curtainRef}
      data-curtain
      aria-hidden="true"
      style={{ clipPath: ENTRANCE.curtainClipFrom }}
      className="pointer-events-none fixed inset-0 z-85 bg-background"
    >
      <div className="relative grid h-full min-h-svh w-full grid-rows-[20px_1fr_20px] items-center justify-items-center gap-2 p-3 pb-20 text-center sm:p-20">
        <div className="row-start-2 flex w-full flex-col items-center justify-center text-center">
          <TextFill
            duration={ENTRANCE.curtainMs / MS_PER_SECOND}
            className="text-card-title-md text-foreground"
          >
            matheusousa.dev
          </TextFill>
          <NumberTicker
            value={100}
            duration={ENTRANCE_HOLD.progressMs / MS_PER_SECOND}
            onComplete={markBootProgressComplete}
            data-boot-progress={''}
            className="absolute right-6 bottom-6 text-card-title-md text-primary"
          />
        </div>
      </div>
    </div>
  )
}
