'use client'

import { useGSAP } from '@gsap/react'
import { cva, type VariantProps } from 'class-variance-authority'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { EASES, type EaseName } from '@/lib/motion/eases'
import {
  EYEBROW_REVEAL,
  HEADING_REVEAL,
  PARAGRAPH_REVEAL,
  PERCENT_BASE,
  REVEAL_ATTRIBUTE,
  REVEAL_ATTRIBUTE_VALUE,
  REVEAL_DEFAULTS,
  REVEAL_FROM,
  SERIF_ACCENT_REVEAL,
  TIMELINE_ENTRY_REVEAL,
  WILL_CHANGE_DURING_TWEEN,
} from '@/lib/motion/tokens'
import { usePrefersReducedMotion } from '@/providers/motion-provider'
import { cn } from '@/lib/utils'

/**
 * True when the element's top has already crossed its trigger line, so its reveal has fired.
 *
 * A `once: true` trigger created past its own start self-completes during its own initialisation,
 * and a reduced-motion flip reverts and rebuilds every primitive's context in a single commit — the
 * re-creation path that crashes ScrollTrigger's refresh at a scrolled position (CR-01). Past its
 * start the element is already in its `to` state, so nothing is created — no split, no tween — and
 * nothing is left hidden.
 */
function hasPassedStart(target: HTMLElement, threshold: number): boolean {
  return target.getBoundingClientRect().top < window.innerHeight * (threshold / PERCENT_BASE)
}

/**
 * The spec's `trigger` token in the shape ScrollTrigger takes: `'top 82%, once'` becomes
 * `{ start: 'top 82%', once: true }`.
 *
 * One parser, so D-08's declared trigger value has a consumer rather than sitting unread next to a
 * hand-built start string. The spec declares a trigger for `heading.reveal` only, and every Phase-3
 * variant fires at that same viewport position, so this is the primitive's trigger for all five.
 */
function parseTrigger(phrase: string): { start: string; once: boolean } {
  const [start, mode] = phrase.split(',').map((part) => part.trim())
  return { start, once: mode === 'once' }
}

/**
 * The `SplitText` reveal — a client leaf a Server Component composes directly.
 *
 * It renders the caller's `children` verbatim, exactly as `Reveal` does, so a Server
 * Component's own heading keeps its element, its `id` and its classes and never enters the
 * client module graph. The split target is the wrapper's first element child, falling back to
 * the wrapper itself — no child is ever cloned and no section component is ever imported.
 *
 * One split call site exists in the whole source tree, with automatic re-splitting enabled and
 * the animation created *inside* the split callback and returned from it: with `autoSplit` on,
 * a re-split after a web-font swap produces fresh line and character elements, and a returned
 * animation is what makes the plugin clean up and resynchronise the previous one instead of
 * leaving the reveal detached (03-RESEARCH Pitfall 3).
 */

/**
 * The closed variant set — the text-system rows this phase implements (D-10).
 *
 * `cva` is CONVENTIONS (a)'s mechanism for a closed set, and the variant keys are the union
 * later phases write against. A variant selects a reveal *behaviour* — split type, timing,
 * from-state — not a visual style, so the class strings below are empty by design: the spec
 * gives these rows no styling, and the reveal must never disturb the caller's own layout.
 */
const splitRevealVariants = cva('', {
  variants: {
    variant: {
      heading: '',
      serifAccent: '',
      paragraph: '',
      eyebrow: '',
      timelineEntry: '',
    },
  },
  defaultVariants: { variant: 'heading' },
})

/**
 * The runtime variant → approved-spec id map.
 *
 * Declared literally, never computed, so `phase-03-primitives` can compare the shipped union
 * against `docs/mockup-spec.json` at run time rather than against a transcription. The value
 * set is the five rows this phase implements: the three rows whose spec `split` is a real split
 * type, plus the two whose reveal this phase implements without one. `hero.display` (the row
 * whose `split` is the non-split marker) and `counter.scramble` (deferred to Phase 8, declared
 * by its `tool` field) are deliberately absent from both maps.
 */
export const SPEC_ID_BY_VARIANT = {
  heading: 'heading.reveal',
  serifAccent: 'heading.serifAccent',
  paragraph: 'paragraph.reveal',
  eyebrow: 'eyebrow.reveal',
  timelineEntry: 'timeline.entry.reveal',
} as const

/** The locked `variant` union — the five runtime keys of {@link SPEC_ID_BY_VARIANT}. */
export type SplitRevealVariant = keyof typeof SPEC_ID_BY_VARIANT

/** The mask values the SplitText plugin accepts. */
type SplitMask = 'lines' | 'words' | 'chars'

/**
 * The runtime variant → the spec row's own split configuration.
 *
 * `type` and `mask` are the spec's own values, and only where the spec supplies them.
 * `serifAccent` and `timelineEntry` declare **no** split type, because their spec rows declare
 * none — a map that filled that gap with a plausible-looking value is exactly what the probe's
 * per-variant comparison exists to catch. `heading` is the one variant whose spec row supplies
 * a mask; the spec phrases it `lines (overflow hidden wrapper per line)`, whose parenthetical
 * describes the wrapper rather than naming a mask value, so the mask is its leading token.
 */
export const SPLIT_CONFIG_BY_VARIANT = {
  heading: { type: 'lines,chars', mask: 'lines' },
  serifAccent: {},
  paragraph: { type: 'lines' },
  eyebrow: { type: 'chars' },
  timelineEntry: {},
} satisfies Record<SplitRevealVariant, { type?: string; mask?: SplitMask }>

/** One variant's split configuration, read through the wide shape so a union key still indexes. */
function splitConfigFor(variant: SplitRevealVariant): { type?: string; mask?: SplitMask } {
  return SPLIT_CONFIG_BY_VARIANT[variant]
}

/** One variant's reveal timing. Every number resolves to a named token — none is declared here. */
type SplitTiming = {
  duration: number
  ease: EaseName
  /** The stagger for the split parts the variant animates. */
  stagger: number
  /** The heading's second level — it is the only variant that splits both lines and chars. */
  charStagger?: number
  /** The serif accent's own delay, in seconds. */
  delay?: number
}

const SPLIT_TIMING: Record<SplitRevealVariant, SplitTiming> = {
  heading: {
    duration: HEADING_REVEAL.duration,
    ease: 'entrance',
    stagger: HEADING_REVEAL.lineStagger,
    charStagger: HEADING_REVEAL.charStagger,
  },
  serifAccent: {
    duration: SERIF_ACCENT_REVEAL.duration,
    ease: 'entrance',
    stagger: SERIF_ACCENT_REVEAL.stagger,
    delay: SERIF_ACCENT_REVEAL.delay,
  },
  paragraph: {
    duration: PARAGRAPH_REVEAL.duration,
    ease: 'entrance',
    stagger: PARAGRAPH_REVEAL.stagger,
  },
  eyebrow: {
    duration: EYEBROW_REVEAL.duration,
    ease: 'ui',
    stagger: EYEBROW_REVEAL.stagger,
  },
  timelineEntry: {
    duration: TIMELINE_ENTRY_REVEAL.duration,
    ease: 'entrance',
    stagger: TIMELINE_ENTRY_REVEAL.stagger,
  },
}

/**
 * ── The hero title is never split. ─────────────────────────────────────────────────────────
 *
 * The hero title renders as three pixel-aligned masked layers (base / mid / core), and
 * splitting one layer desynchronises the others — so `hero.display` is the one text-system row
 * this phase deliberately does NOT implement as a variant. There is no hero entry in the union
 * above and no hero entry in either map, and this file must never import or render the hero
 * component. If you are here to add a hero reveal, the spec's own `instead` field is the
 * implementation: unmask the whole three-layer wrapper with `clip-path`, never `SplitText`.
 */
export type SplitRevealProps = VariantProps<typeof splitRevealVariants> & {
  className?: string
  children: ReactNode
}

export function SplitReveal({ variant = 'heading', className, children }: SplitRevealProps) {
  const resolved: SplitRevealVariant = variant ?? 'heading'
  const rootRef = useRef<HTMLDivElement>(null)
  const splitRef = useRef<SplitText | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const [fontsReady, setFontsReady] = useState(false)

  // The split is gated on the web fonts having resolved: splitting first measures lines
  // against fallback metrics and shears the reveal. `autoSplit` is the second belt.
  useEffect(() => {
    let active = true
    document.fonts.ready.then(() => {
      if (active) setFontsReady(true)
    })
    return () => {
      active = false
    }
  }, [])

  useGSAP(
    () => {
      if (reducedMotion) return
      const root = rootRef.current
      if (!fontsReady || !root) return

      const target = (root.firstElementChild ?? root) as HTMLElement
      if (hasPassedStart(target, REVEAL_DEFAULTS.threshold)) return
      const config = splitConfigFor(resolved)
      const timing = SPLIT_TIMING[resolved]
      const from = REVEAL_FROM[resolved]
      const ease = EASES[timing.ease].gsap
      const scrollTrigger = { trigger: target, ...parseTrigger(HEADING_REVEAL.trigger) }

      const type = config.type
      if (!type) {
        // The spec declares no split for this row (serifAccent, timelineEntry): one plain
        // whole-element reveal, no SplitText instance and no second split call site.
        gsap.from(target, {
          ...from,
          duration: timing.duration,
          delay: timing.delay,
          ease,
          onStart: () => {
            target.style.willChange = WILL_CHANGE_DURING_TWEEN
          },
          onComplete: () => {
            target.style.willChange = ''
          },
          // Cleared on interrupt as well as completion, so a killed tween cannot leak the hint
          // (see `Reveal`).
          onInterrupt: () => {
            target.style.willChange = ''
          },
          scrollTrigger,
        })
        return
      }

      splitRef.current = SplitText.create(target, {
        type,
        ...(config.mask ? { mask: config.mask } : {}),
        autoSplit: true,
        onSplit(self) {
          const tl = gsap.timeline({
            scrollTrigger,
            onStart: () => {
              target.style.willChange = WILL_CHANGE_DURING_TWEEN
            },
            onComplete: () => {
              target.style.willChange = ''
            },
            // Cleared on interrupt as well as completion, so a killed timeline cannot leak the hint
            // (see `Reveal`).
            onInterrupt: () => {
              target.style.willChange = ''
            },
          })

          // The parts this reveal animates are the spec row's own split type: `lines` wherever the
          // row splits lines, `chars` otherwise. Derived from the declared type rather than declared
          // a second time, so the two can never disagree — and so no variant carries a `parts` value
          // the non-split branch would never read (IN-01).
          const parts = type.includes('lines') ? 'lines' : 'chars'

          tl.from(self[parts], {
            ...from,
            duration: timing.duration,
            delay: timing.delay,
            stagger: timing.stagger,
            ease,
          })

          if (timing.charStagger !== undefined) {
            tl.from(
              self.chars,
              {
                opacity: 0,
                duration: timing.duration,
                stagger: timing.charStagger,
                ease,
              },
              '<',
            )
          }

          return tl
        },
      })

      // The context reverts the tweens, the timeline and the scroll trigger — it does **not** undo
      // SplitText's DOM mutation, and an un-reverted split leaves the plugin's `document.fonts`
      // `loadingdone` listener holding this instance and its elements (D-12, WR-07). Returning a
      // function from a `useGSAP` callback registers it as a context cleanup: it runs on unmount and
      // on every dependency change, in the same teardown that reverts the tween, so the split is
      // reverted and the node is restored before the next split is created.
      return () => {
        splitRef.current?.revert()
        splitRef.current = null
      }
    },
    {
      scope: rootRef,
      // `resolved` is the sharpest of these: the split type, mask, timing and ease are all keyed off
      // it, so a variant change that did not re-run this callback would silently keep the previous
      // variant's split configuration. `exhaustive-deps` cannot see through `useGSAP`.
      dependencies: [fontsReady, reducedMotion, resolved],
      revertOnUpdate: true,
    },
  )

  return (
    <div
      ref={rootRef}
      data-slot="split-reveal"
      {...{ [REVEAL_ATTRIBUTE]: REVEAL_ATTRIBUTE_VALUE }}
      className={cn(splitRevealVariants({ variant: resolved }), className)}
    >
      {children}
    </div>
  )
}
