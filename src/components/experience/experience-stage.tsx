'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import {
  CARD_ENTRANCE,
  EXPERIENCE_CARD_ATTR,
  EXPERIENCE_CHIP_ATTR,
  EXPERIENCE_COUNTER_ATTR,
  EXPERIENCE_DOT_ATTR,
  EXPERIENCE_INDEX_PAD,
  EXPERIENCE_MODE_ATTR,
  EXPERIENCE_MODE_LIST,
  EXPERIENCE_MODE_PINNED,
  EXPERIENCE_RAIL_ITEM_ATTR,
  EXPERIENCE_TRAVEL_MIN_VIEWPORTS,
  EXPERIENCE_TRAVEL_OVERFLOW_RATIO,
  EXPERIENCE_TRAVEL_PROPERTY,
  RAIL_FILL,
  TIMELINE_FILL_ATTR,
  TIMELINE_STATE_ATTR,
} from '@/components/experience/experience-constants'
import { EASES } from '@/lib/motion/eases'
import { useLenis, usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The horizontal stage's client leaf — the travel wrapper, the sticky stage, the clipping
 * viewport holding the track, the pinned layer and the section's **one** scrubbed `ScrollTrigger`
 * (D-01, D-12).
 *
 * ── Three slots hang off the stage, and only one of them is ever hidden ─────────────────────────
 * The heading slot, the pinned layer (the clipping viewport plus the rail slot) and the list
 * mount. Only the pinned layer carries `data-experience-pinned` and only that subtree is hidden
 * in list mode: `#experiencia-heading` stays visible and focusable, because it is the nav's anchor
 * target, and the list mount stays visible, because it **is** the fallback (D-08, D-09). Hiding an
 * ancestor of the heading would hand the nav an unfocusable target and delete the section's only
 * heading from the reduced-motion and below-`md` read.
 *
 * ── The decoration is hidden from assistive technology, the list is not ─────────────────────────
 * The track carries `aria-hidden`, so in the pinned mode the clipped `<ol>` is the section's one
 * reading of the seven roles' content (T-03-08): the cards repeat the same text, and two readings
 * of one fact is a comprehension defect. The pinned layer itself is **not** hidden any more — it
 * now carries the rail's labelled `<nav>`, whose seven buttons jump to a card, and a hidden
 * ancestor would make that control unreachable. So the exposure is deliberate and narrow: a
 * landmark of "jump to this experience" controls beside the content list, never a second copy of
 * the prose. Hiding the layer is safe in list mode too — it is already `display: none` there — and
 * it never reaches the heading slot or the list mount.
 *
 * ── The scroll math cannot produce a non-finite translate (T-03-02) ────────────────────────────
 * The effect returns before anything is created when the reduced-motion preference is set, when
 * the viewport matches `max-width: 767px`, when the measured overflow is zero, or when the
 * viewport has no height. Both preferences are reactive state — the reduced-motion one from the
 * provider, the breakpoint from `useListOnlyViewport` — so crossing either boundary tears the
 * effect down and re-runs it instead of leaving a half-pinned stage behind. The two guards come
 * first because they are cheaper than a layout; the
 * mode attribute is written **before** the overflow measurement, because the pinned layer is
 * `display: none` in the resting state and its boxes measure zero until the attribute exists, and
 * it is removed again when the measurement finds nothing to travel. A zero-height stage never
 * reaches the scroll math, so no division and
 * no sign flip can reach the tween. The travel height is written to the wrapper as a CSS custom
 * property — never as a tween — so CSS owns layout and the script owns exactly one trigger.
 *
 * ── The state comes from the timeline's own smoothed progress ──────────────────────────────────
 * `onUpdate` reads `tl.progress()`, the playhead the fill is actually showing, never the trigger's
 * raw scroll fraction, which leads the smoothed fill by up to the `scrub` lag. The index is the
 * rounded product of that progress and the card count minus one, and the counter is rewritten from
 * the same index so a state can never flip ahead of the paint.
 *
 * ── A rail click is a scroll, never a write to the track ───────────────────────────────────────
 * The rail is a control, so clicking one of its nodes must make that card the active one. Writing
 * `x` or the fill's `scaleX` directly on click would be undone by the scrubbed tween on the next
 * frame — the scrub is the only scroll-driven writer and it would snap the track back. The click
 * therefore resolves the scroll position that corresponds to the node and scrolls the page there
 * with Lenis (the native jump when the engine is not running, exactly as the nav's anchor clicks
 * do). The mapping is `progress = index / (cards − 1)` across the trigger's **own** `start` and
 * `end`, read from the trigger rather than recomputed from the measured travel, so a refresh that
 * moves either bound is honoured. The listener is delegated on the stage root and dispatched by
 * attribute: seven buttons, one handler, one owner. The engine is held in a ref instead of the
 * effect's dependency list — the trigger must not be torn down and rebuilt (and the entrance
 * replayed) merely because the engine mounted a frame later.
 *
 * ── The derived geometry is re-read on every refresh ───────────────────────────────────────────
 * `invalidateOnRefresh` refreshes the trigger's own start and end, but it never re-runs this
 * effect, so the overflow and the states are re-derived from a `ScrollTrigger` `refresh` listener.
 * Cleanup removes the listener, kills the trigger and the timeline, restores the mode attribute and
 * drops the travel property — so a reduced-motion flip mid-life reverts to the list instead of
 * leaving a half-pinned stage.
 */
/**
 * The viewport query at which the pinned track gives way to the list.
 *
 * Below Tailwind's `md` (768px) the section is a list section: no trigger, no travel, no pinning.
 * The value is expressed here rather than transcribed into a class so the effect and the
 * stylesheet's breakpoint cannot drift.
 */
const LIST_ONLY_QUERY = '(max-width: 767px)'

/**
 * The below-`md` preference as reactive state, so crossing the breakpoint re-enters list mode
 * **without a reload** (D-08).
 *
 * A mount-only read is not enough: a desktop visitor who narrows the window past 768px, or a tablet
 * that crosses the boundary on rotation, would keep the pinned attribute, the `100svh` sticky stage
 * and the sr-only `<ol>`. The initial value is read synchronously on the client (the server has no
 * viewport) so the effect never creates a trigger it is about to tear down, and the subscription is
 * removed on unmount. The stylesheet carries the same breakpoint, so the correct layout holds even
 * in the frame before this state reaches React.
 */
function useListOnlyViewport(): boolean {
  const [listOnly, setListOnly] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(LIST_ONLY_QUERY).matches,
  )

  useEffect(() => {
    const query = window.matchMedia(LIST_ONLY_QUERY)
    const onChange = () => setListOnly(query.matches)
    onChange()
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return listOnly
}

export function ExperienceStage({
  heading,
  rail,
  list,
  children,
}: {
  heading: ReactNode
  rail: ReactNode
  list: ReactNode
  children: ReactNode
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const listOnly = useListOnlyViewport()
  const lenis = useLenis()
  // The engine's live handle for the delegated click. It is a ref rather than a dependency of the
  // scroll effect: the engine mounts one commit after the trigger exists, and re-running the effect
  // for a handle would kill and rebuild the scrubbed trigger (and replay the entrance) for no
  // geometry change. A click reads the ref at dispatch time, so it always sees the current engine.
  const lenisRef = useRef(lenis)

  useEffect(() => {
    lenisRef.current = lenis
  }, [lenis])

  useGSAP(
    () => {
      if (reducedMotion) return

      const root = rootRef.current
      const viewport = viewportRef.current
      const track = trackRef.current
      if (!root || !viewport || !track) return

      // Below `md` the stage is a list section and must create no trigger at all.
      if (listOnly) return

      const fill = root.querySelector<HTMLElement>(`[${TIMELINE_FILL_ATTR}]`)
      const counter = root.querySelector<HTMLElement>(`[${EXPERIENCE_COUNTER_ATTR}]`)
      const cards = Array.from(root.querySelectorAll<HTMLElement>(`[${EXPERIENCE_CARD_ATTR}]`))
      const dots = Array.from(root.querySelectorAll<HTMLElement>(`[${EXPERIENCE_DOT_ATTR}]`))
      const chips = Array.from(root.querySelectorAll<HTMLElement>(`[${EXPERIENCE_CHIP_ATTR}]`))
      const railItems = Array.from(
        root.querySelectorAll<HTMLElement>(`[${EXPERIENCE_RAIL_ITEM_ATTR}]`),
      )
      if (!fill || cards.length === 0) return

      // The measured overflow: the track's own layout width minus the clipping viewport's, both
      // transform-free reads, so a translated track never feeds its own travel back in.
      const readOverflow = () => Math.max(0, track.offsetWidth - viewport.clientWidth)
      const steps = Math.max(cards.length - 1, 1)

      const writeTravelHeight = (overflow: number) => {
        // The measured **travel** — the scroll distance the track consumes, which the stylesheet
        // adds to one viewport to make the wrapper. Writing the travel rather than the wrapper
        // height keeps the approved band (2.4–2.8 viewports of scroll) the thing this formula is
        // evaluated against: the sticky stage sits inside the wrapper, so the wrapper is always one
        // viewport taller than the scroll it buys.
        const travel = Math.max(
          window.innerHeight * EXPERIENCE_TRAVEL_MIN_VIEWPORTS,
          overflow * EXPERIENCE_TRAVEL_OVERFLOW_RATIO,
        )
        root.style.setProperty(EXPERIENCE_TRAVEL_PROPERTY, `${travel}px`)
      }

      // The pinned layer is `display: none` in the resting state, so its boxes measure zero until
      // the mode attribute is written — the track's width and the viewport's height are both 0
      // before it. The attribute therefore goes on **before** the first measurement and comes off
      // again if the measurement says there is nothing to travel. The write, the read and the
      // travel property all run inside this one synchronous block, so the browser never paints the
      // intermediate state: layout is only recomputed when `offsetWidth` below is read.
      root.setAttribute(EXPERIENCE_MODE_ATTR, EXPERIENCE_MODE_PINNED)

      const initialOverflow = readOverflow()
      if (initialOverflow === 0 || viewport.clientHeight === 0) {
        root.setAttribute(EXPERIENCE_MODE_ATTR, EXPERIENCE_MODE_LIST)
        return
      }

      writeTravelHeight(initialOverflow)

      const padIndex = (value: number) => String(value).padStart(EXPERIENCE_INDEX_PAD, '0')
      const total = padIndex(cards.length)

      const deriveStates = (progress: number) => {
        const index = Math.round(progress * steps)

        cards.forEach((card, position) => {
          card.setAttribute(TIMELINE_STATE_ATTR, position === index ? 'active' : 'past')
        })
        dots.forEach((dot, position) => {
          dot.setAttribute(TIMELINE_STATE_ATTR, position <= index ? 'active' : 'past')
        })
        chips.forEach((chip, position) => {
          chip.setAttribute(TIMELINE_STATE_ATTR, position <= index ? 'active' : 'past')
        })
        railItems.forEach((item, position) => {
          if (position === index) item.setAttribute('aria-current', 'true')
          else item.removeAttribute('aria-current')
        })
        if (counter) counter.textContent = `${padIndex(index + 1)} / ${total}`
      }

      // Every tween destination is hoisted above its call, so no animated-property key sits in a
      // literal inside a `gsap.*(` argument (D-13). The `scrollTrigger` config block is a config
      // object, not a tween destination, and its keys are the probe's declared config keys.
      //
      // The entrance is deliberately **not** part of the scrubbed timeline. Row 22's two halves have
      // two owners: the sixteen-pixel rise, its duration and its ease are a one-shot entrance, and the
      // `0.65 → 1` half belongs to the card's state attribute and the two stylesheet rules, because a
      // scrubbed track re-derives the current card on every frame and an opacity tween here would
      // fight that derivation for the same property. So this tween writes `y` and nothing else, and
      // the card's opacity has exactly one owner.
      const trackFrom = { x: 0 }
      // Both tweens must span the timeline's **whole** span. A tween with no `duration` takes the
      // timeline's 0.5-unit default, while the fill below declares 1, so the track would reach its
      // full travel at the midpoint and spend the second half of the scroll standing still — the
      // rendered read at 1440 measured exactly that (`x` saturated at −2916 by the halfway scroll).
      // The durations are therefore stated on both tweens rather than inferred.
      //
      // Both also take the **linear** ease, for the same reason: GSAP's default (`power1.out`)
      // decelerates, so the track reached 43.75% / 75% / 93.75% of its travel at 25% / 50% / 75% of
      // the scroll while the fill and the state derivation were at 25% / 50% / 75%. The highlighted
      // card and the painted position then disagree — the card under the midpoint of the rail is
      // not the one the counter names. One linear mapping is what keeps the three in step.
      const trackTo = { x: () => -readOverflow(), duration: 1, ease: 'none' }
      const fillFrom = { scaleX: 0 }
      const fillTo = { scaleX: 1, ease: 'none', duration: 1 }
      const cardFrom = {
        y: CARD_ENTRANCE.yPx,
        duration: CARD_ENTRANCE.duration,
        stagger: CARD_ENTRANCE.stagger,
        ease: EASES[CARD_ENTRANCE.ease].gsap,
      }

      // The entrance creates **no second trigger**: it starts from the existing trigger's own
      // lifecycle callbacks, and the played flag is what stops a scroll down and back up from
      // replaying it.
      //
      // It resolves on the **resting** state as well as on the downward crossing. `onEnter` fires
      // only on the transition from before-start to in-range; a visitor arriving from below fires
      // `onEnterBack`, and a page loaded already inside (or past) the window fires neither. In both
      // cases `gsap.from` has already applied its start value at creation (`immediateRender`), so
      // the seven cards would keep a permanent sixteen-pixel drop with no animation. The refresh
      // half closes that hole and is guarded on `progress > 0`, so a load above the section still
      // waits for the real entrance instead of playing it off-screen.
      let entrancePlayed = false
      const playEntrance = () => {
        if (entrancePlayed) return
        entrancePlayed = true
        gsap.from(cards, cardFrom)
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: RAIL_FILL.start,
          end: RAIL_FILL.end,
          scrub: RAIL_FILL.scrub,
          invalidateOnRefresh: true,
          onEnter: playEntrance,
          onEnterBack: playEntrance,
          onRefresh: (self) => {
            if (self.progress > 0) playEntrance()
          },
        },
        onUpdate: () => {
          deriveStates(tl.progress())
        },
      })

      tl.fromTo(track, trackFrom, trackTo, 0)
      tl.fromTo(fill, fillFrom, fillTo, 0)

      // ── The rail's jump ────────────────────────────────────────────────────────────────────
      // One delegated listener on the stage root. The node's own attribute is the role index, and
      // the target is the trigger's own recorded bounds — never the measured travel, which a
      // refresh can move. The engine is read from the ref at dispatch time, so the same listener is
      // correct before and after Lenis mounts; without an engine the native jump is the fallback,
      // exactly as `navbar-link.tsx` falls back.
      const scrollToRailIndex = (index: number) => {
        const trigger = tl.scrollTrigger
        if (!trigger) return
        const target = trigger.start + (trigger.end - trigger.start) * (index / steps)
        const engine = lenisRef.current
        if (engine) engine.scrollTo(target)
        else window.scrollTo({ top: target, behavior: 'auto' })
      }

      const onRailClick = (event: Event) => {
        const target = event.target
        if (!(target instanceof Element)) return
        const item = target.closest<HTMLElement>(`[${EXPERIENCE_RAIL_ITEM_ATTR}]`)
        if (!item || !root.contains(item)) return
        const raw = item.getAttribute(EXPERIENCE_RAIL_ITEM_ATTR)
        if (raw === null) return
        const index = Number(raw)
        if (!Number.isInteger(index) || index < 0 || index >= cards.length) return
        scrollToRailIndex(index)
      }

      root.addEventListener('click', onRailClick)

      const onRefresh = () => {
        const overflow = readOverflow()
        if (overflow === 0 || viewport.clientHeight === 0) {
          root.setAttribute(EXPERIENCE_MODE_ATTR, EXPERIENCE_MODE_LIST)
          root.style.removeProperty(EXPERIENCE_TRAVEL_PROPERTY)
          return
        }
        writeTravelHeight(overflow)
        root.setAttribute(EXPERIENCE_MODE_ATTR, EXPERIENCE_MODE_PINNED)
        deriveStates(tl.progress())
      }

      ScrollTrigger.addEventListener('refresh', onRefresh)
      deriveStates(0)

      return () => {
        root.removeEventListener('click', onRailClick)
        ScrollTrigger.removeEventListener('refresh', onRefresh)
        tl.scrollTrigger?.kill()
        tl.kill()
        root.setAttribute(EXPERIENCE_MODE_ATTR, EXPERIENCE_MODE_LIST)
        root.style.removeProperty(EXPERIENCE_TRAVEL_PROPERTY)
      }
    },
    { scope: rootRef, dependencies: [reducedMotion, listOnly], revertOnUpdate: true },
  )

  return (
    <div ref={rootRef} data-experience-stage="" className="experience-travel relative w-full">
      <div className="experience-stage flex flex-col justify-center gap-[var(--experience-stage-gap)]">
        {heading}

        <div data-experience-pinned="" className="experience-pinned relative w-full">
          {/* The rail first, then the cards — the mockup's order, and the one the owner asked for:
              the track is a map of the timeline and the timeline reads above the entries it indexes.
              The 32px rhythm that used to sit above the rail now sits below it, between the rail and
              the cards, so the spacing between the heading and the map is the stage gap alone. */}
          <div className="relative w-full">{rail}</div>

          <div
            ref={viewportRef}
            className="experience-viewport -mx-[var(--gutter)] mt-[var(--experience-rail-offset)] w-auto overflow-hidden"
            style={{ containerType: 'inline-size' }}
          >
            <div
              ref={trackRef}
              aria-hidden="true"
              className="flex w-max gap-[var(--experience-card-gap)] px-[var(--gutter)]"
            >
              {children}
            </div>
          </div>
        </div>

        <div className="experience-list-slot w-full">{list}</div>
      </div>
    </div>
  )
}
