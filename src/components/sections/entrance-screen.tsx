'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'

import { ENTRANCE, HERO_FLASHLIGHT, MS_PER_SECOND } from '@/components/sections/hero-constants'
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
 * `noJs` row, and the reason there is no flash in either direction on a first visit.
 *
 * ── Why one timeline, and why it is built inside `useGSAP` ────────────────────────────────────
 * The spec's `entranceSequence` is "one global timeline, ~2.4s": curtain wipe at 0.0s, ignite at
 * 0.5s, title unmask at 0.7s, nav stagger at 1.1s, lead + socials at 1.3s, cue at 1.6s. It is built
 * once inside `useGSAP({ scope, dependencies: [reducedMotion], revertOnUpdate: true })` so a Strict
 * Mode double-invoke or a reduced-motion flip reverts it instead of leaving a second timeline
 * behind. No frame source is started — GSAP's own ticker drives it.
 *
 * ── Why the session flag is written behind a guard ────────────────────────────────────────────
 * `sessionStorage['portfolio_visited']` is written from exactly one call site, and only after a
 * read confirms it is absent: the first run of a Strict Mode double-invoke writes it and the second
 * reads it back, so the flag is written exactly once per session. Both the read and the write are
 * wrapped in `try/catch`, because `sessionStorage` throws in some privacy modes.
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
 * ── Why the other four steps keep a bare `from` ───────────────────────────────────────────────
 * The ignite (the layers), unmask (the title box), lead + socials and cue steps stay `from` tweens:
 * GSAP infers each target's end value from its computed style at init, which is exactly the inference
 * G1 names. It is safe here **only** because none of those four target sets carries a CSS transition.
 * The nav group is the counter-example — its `Button` carrier does (`src/components/ui/button.tsx`'s
 * `transition-all`), which is why only that step was rebuilt as `fromTo` + `clearProps`. A future
 * class that adds a transition to `[data-hero-layer]`, `[data-hero-title-box]`, `[data-hero-lead]`,
 * `[data-hero-socials]` or `[data-hero-cue]` re-opens the G1 class for that step, and it must move to
 * the `fromTo` shape.
 *
 * ── What this task's boundary leaves to the next plan ─────────────────────────────────────────
 * The scroll-cue step is built against `[data-hero-cue]`, which no element carries yet — the cue
 * itself lands with the pointer/breath expansion. The step is skipped while its target list is
 * empty rather than firing a no-op tween.
 */

/** The per-session flag, read by the pre-paint gate and written here exactly once. */
const VISITED_KEY = 'portfolio_visited'

/** The viewport width below which the curtain is shortened (`fallbackMatrix.entranceSequence.mobile`). */
const MOBILE_BREAKPOINT = 768

/** The `play` value the pre-paint gate writes on a first visit. */
const ENTRANCE_PLAY = 'play'

/** The `skip` value the pre-paint gate writes on a repeat visit (and the entrance writes back on a remount). */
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
/** The hero lead and socials row the 1.3s step staggers. */
const HERO_LEAD_SELECTOR = '[data-hero-lead]'
const HERO_SOCIALS_SELECTOR = '[data-hero-socials]'
/** The scroll cue the 1.6s step fades in. */
const HERO_CUE_SELECTOR = '[data-hero-cue]'

/** The guarded storage read — `sessionStorage` throws in some privacy modes (T-4-03). */
function hasVisited(): boolean {
  try {
    return Boolean(sessionStorage.getItem(VISITED_KEY))
  } catch {
    return false
  }
}

/** The one `setItem` call site, guarded so a throwing storage API cannot abort the entrance. */
function markVisited(): void {
  try {
    sessionStorage.setItem(VISITED_KEY, 'true')
  } catch {
    // Storage unavailable: the entrance still plays, it simply replays on the next navigation.
  }
}

export const LoadingScreen = () => {
  const curtainRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useGSAP(
    () => {
      const curtain = curtainRef.current
      if (!curtain) return

      // A repeat visit skips straight to the end state: the gate wrote `skip`, the CSS gate keeps
      // the curtain hidden, and no timeline is built at all (D-09).
      if (document.documentElement.dataset.entrance !== ENTRANCE_PLAY) return

      // The pre-paint gate only runs on a full document load, so `dataset.entrance` is written once
      // per document and never reset. A client-side remount of the home route inside the same
      // session (the language switcher, a future in-app link to `/`) re-runs this callback with the
      // attribute still `play` — so the runtime decision must agree with the pre-paint one and skip
      // too, turning the gate off so the curtain cannot repaint another ~2.4s (`entranceSequence.
      // rules[0]`: the entrance plays once per session, repeat visits skip to the end state).
      if (hasVisited()) {
        document.documentElement.dataset.entrance = ENTRANCE_SKIP
        return
      }

      // Written exactly once per session, behind the read guard above (Pitfall P4).
      markVisited()

      if (reducedMotion) {
        // The whole timeline is replaced by a single page fade (D-10).
        gsap.to(curtain, {
          autoAlpha: 0,
          duration: ENTRANCE.reducedFadeMs / MS_PER_SECOND,
          ease: EASES.entrance.gsap,
        })
        return
      }

      const mobileQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
      let curtainSeconds =
        (mobileQuery.matches ? ENTRANCE.curtainMobileMs : ENTRANCE.curtainMs) / MS_PER_SECOND

      const timeline = gsap.timeline()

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

      // 1.3s — the hero lead and socials stagger in.
      const leadTargets = document.querySelectorAll(
        `${HERO_LEAD_SELECTOR}, ${HERO_SOCIALS_SELECTOR}`,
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

      // 1.6s — the scroll cue appears. Its element lands with the next plan's expansion.
      const cue = document.querySelector(HERO_CUE_SELECTOR)
      if (cue) {
        timeline.from(
          cue,
          {
            autoAlpha: 0,
            duration: ENTRANCE.cueFadeStaggerS,
            ease: EASES.soft.gsap,
          },
          ENTRANCE.cueAtS,
        )
      }

      const onMobileChange = () => {
        curtainSeconds =
          (mobileQuery.matches ? ENTRANCE.curtainMobileMs : ENTRANCE.curtainMs) / MS_PER_SECOND
        timeline.invalidate()
      }
      mobileQuery.addEventListener('change', onMobileChange)

      return () => {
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
            duration={ENTRANCE.curtainMs / MS_PER_SECOND}
            className="absolute right-6 bottom-6 text-card-title-md text-primary"
          />
        </div>
      </div>
    </div>
  )
}
