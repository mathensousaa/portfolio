'use client'

import {
  Briefcase,
  Download,
  FolderOpen,
  House,
  Layers,
  Mail,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'

import {
  DOCK_SECTIONS,
  type DockGlyph,
  type DockSection,
} from '@/components/sections/dock-constants'
import {
  DOCK_ABSOLUTE_SELECTORS,
  DOCK_STATE_ATTR,
  DOCK_STATE_DOCKED,
  MAGNIFY_ATTR,
  MAGNIFY_DOCK_GLYPH_SELECTOR,
  MAGNIFY_DOCK_ITEM_SELECTOR,
  MAGNIFY_MIN_WIDTH_QUERY,
  NAV_ITEMS,
} from '@/components/sections/header-constants'
import { useCvDownload } from '@/hooks/use-cv-download'
import { useProximityMagnify } from '@/hooks/use-proximity-magnify'
import { DEFAULT_LOCALE, isValidLocale, type Locale } from '@/i18n/locales'
import { resolveLocalized } from '@/lib/i18n/localized'
import { SECTION_LABELS } from '@/lib/presentation/sections'
import { cn } from '@/lib/utils'

/**
 * The dock — the six-icon contents of the header's second state (D-01, D-04, D-10).
 *
 * ── What this file is ───────────────────────────────────────────────────────────────────────
 * The dock is **not** a second fixed chrome node: it is the contents of the one shared node's
 * second state. Seven children are always mounted and never conditional on the state attribute —
 * six icon anchors, the capsule, the tooltip, the hairline divider and the CV target — so only
 * their `opacity`, `visibility` and `transition-delay` change. The `[data-nav-item]` carriers
 * survive the morph, and the accessibility tree keeps its six links and the CV affordance.
 *
 * ── The removed `msBadge`, the removed label and the retired progress bar ────────────────────
 * Phase 7 rendered a label with an `{index} · ` prefix and a 96 × 3 progress track. Phase 4 retires
 * both (D-04): the prefix, the separator and the bar's `role="progressbar"` wrapper are deleted
 * rather than hidden, because the six icons carry position and the capsule carries "you are here".
 * Their constants left `dock-constants.ts` in the same change, so no variable has a dead consumer
 * (IN-01). The `msBadge` stays removed by the site owner's override.
 *
 * ── Why the surface is not here ─────────────────────────────────────────────────────────────
 * The pill is the one glass element (D-01), and it is the node both states share — the `<nav>`
 * carrying `data-dock-nav`. Its surface, its `backdrop-filter`, its inset edge and its lift are
 * declared once in `src/globals.css` and read from `--pill-surface`, `--glass-filter`,
 * `--glass-edge` and `--glass-lift`, so nothing here paints a background and exactly one node
 * filters the backdrop in each state (T-04-02). The theme swap is a CSS transition of that surface
 * and its content colour, keyed by the `data-dock-theme` attribute the detector writes on the
 * header root — which is why this file carries no `gsap.` call and no tween descriptor any more.
 *
 * ── The capsule is a measurement, not arithmetic ────────────────────────────────────────────
 * One decorative `span` is the dock's first child, so it shares the icons' offset parent and fades
 * with them. Its four edges are written from the **active anchor's own** `offsetLeft`, `offsetTop`,
 * `offsetWidth` and `offsetHeight` (D-06), so a `48 × index` translation can never disagree with
 * the box the glyph actually occupies — and when Plan 03's magnify grows the boxes, the capsule
 * follows them without a second source of truth. It never reads the pointer: the capsule marks the
 * active **section**, so hovering a different icon moves nothing (D-03).
 *
 * ── One label, two consumers, two owners ───────────────────────────────────────────────────
 * The tooltip below the pill and each anchor's `aria-label` read the **same** resolved name: the
 * four nav-backed shells resolve `NAV_ITEMS[i].label` and the two `navId: null` shells resolve
 * `SECTION_LABELS[id]`, always through `resolveLocalized(label, locale)`, which has no fallback.
 * No string is built from a `data-` attribute and no `dangerouslySetInnerHTML` is introduced, so a
 * section id can never become markup (T-04-01). The tooltip is `aria-hidden` — it repeats the
 * anchor's own accessible name — and the anchors are the only announced elements (D-10). The
 * pointer and the keyboard keep **separate** indices (`hovered`, `focused`) and the label reads
 * `hovered ?? focused`: one shared index meant leaving the pill erased the tooltip an anchor still
 * held by focus, and hovering while a different anchor was focused named the wrong one (D-10).
 *
 * ── The ring is drawn inside the target ────────────────────────────────────────────────────
 * Each anchor carries its own `:focus-visible` ring: two pixels of `currentColor` at a negative
 * offset (`--dock-focus-ring-width`), so the ring sits **inside** the 44px box rather than bleeding
 * into its neighbour and never changes the row's geometry. `currentColor` reads the item's own
 * colour, so it inverts with the capsule and coins no token, and the reduced-motion belt removes the
 * dock's transitions without touching it — the ring survives the preference (D-10, D-11).
 */

/** The closed glyph map the six spec names are looked up through — never a conditional render. */
const DOCK_GLYPHS: Record<DockGlyph, LucideIcon> = {
  house: House,
  'user-round': UserRound,
  layers: Layers,
  'folder-open': FolderOpen,
  briefcase: Briefcase,
  mail: Mail,
}

/** The hero's index — the initial active entry and the one the capsule starts on. */
const DOCK_INITIAL_ACTIVE_INDEX = 0

/** The seventh tooltip target: the CV affordance, which indexes no section and so needs its own name. */
const CV_TARGET = 'cv'

/** What the tooltip can name: one of the six section marks, or the CV affordance. */
type DockTarget = number | typeof CV_TARGET

/** The resolved name of one shell: `NAV_ITEMS` for the four nav-backed, `SECTION_LABELS` for two. */
function sectionLabel(entry: DockSection, locale: Locale): string {
  if (entry.navId === null) return resolveLocalized(SECTION_LABELS[entry.id], locale)
  const item = NAV_ITEMS.find((candidate) => candidate.id === entry.navId)
  return item
    ? resolveLocalized(item.label, locale)
    : resolveLocalized(SECTION_LABELS[entry.id], locale)
}

/**
 * The row's natural width, measured from its own contents.
 *
 * Seven of the ten children are in flow — the six anchors, the hairline and the CV — so the pill's
 * width is their sum plus the declared gaps and padding. The capsule and the tooltip are
 * absolutely positioned and contribute nothing, which is why they are named and skipped rather than
 * measured: a `position: absolute` child still reports an `offsetWidth`, and counting it would make
 * the pill wider every time the capsule was placed.
 */
function naturalWidth(contents: HTMLElement): number {
  const styles = window.getComputedStyle(contents)
  const gap = Number.parseFloat(styles.columnGap) || 0
  const padding =
    (Number.parseFloat(styles.paddingLeft) || 0) + (Number.parseFloat(styles.paddingRight) || 0)
  let total = padding
  let count = 0
  for (const child of Array.from(contents.children)) {
    const node = child as HTMLElement
    if (DOCK_ABSOLUTE_SELECTORS.some((part) => node.matches(part))) continue
    total += node.offsetWidth
    count += 1
  }
  return total + gap * Math.max(count - 1, 0)
}

/** The space an element actually gives its contents: its own box minus its horizontal padding. */
function contentWidth(element: HTMLElement): number {
  const styles = window.getComputedStyle(element)
  const padding =
    (Number.parseFloat(styles.paddingLeft) || 0) + (Number.parseFloat(styles.paddingRight) || 0)
  return element.clientWidth - padding
}

/**
 * Write the docked pill's width from its contents (D-02).
 *
 * In the docked state the width is a declared value; once the boxes move that value has to move with
 * them or the row is clipped. The number is the row's own natural width **capped to the space the
 * header gives the pill** — its content box — so the glass can never be wider than the page it sits
 * in: a fixed 349px overflowed the header below ~360px, and a percentage `max-width` in the
 * stylesheet resolves against a shrink-to-fit parent (and so comes back out at the row's own width).
 * The top state needs nothing written, because its width already comes from its items — so the
 * inline width is **cleared** there, which is also what lets the 380ms morph own the state change
 * instead of a stale number pinning it. That clear needs the state observer below to be reached at
 * all: the inline width freezes the contents, so the undock produces no resize, and a dock cycle
 * with an unchanged active section re-runs nothing else.
 */
function fitPill(contents: HTMLElement): void {
  const nav = contents.closest('[data-dock-nav]')
  const root = contents.closest(`[${DOCK_STATE_ATTR}]`)
  if (!(nav instanceof HTMLElement) || !(root instanceof HTMLElement)) return
  // Below `md` the nav is the bottom tab bar (`globals.css`), whose width comes from the stylesheet's
  // two insets — an inline measurement would shrink the bar back to a centred pill.
  if (!window.matchMedia(MAGNIFY_MIN_WIDTH_QUERY).matches) {
    nav.style.width = ''
    return
  }
  if (root.getAttribute(DOCK_STATE_ATTR) !== DOCK_STATE_DOCKED) {
    nav.style.width = ''
    return
  }
  const available = contentWidth(root)
  const natural = naturalWidth(contents)
  nav.style.width = `${available > 0 ? Math.min(natural, available) : natural}px`
}

/**
 * The dock's inputs. `activeIndex` defaults to the hero, so a caller that supplies no detector
 * still renders the six anchors and marks exactly one of them current — which is what keeps the
 * mount/unmount pair out of this node entirely. `header.tsx` supplies it.
 */
export type DockProps = {
  activeIndex?: number
  className?: string
}

export function Dock({ activeIndex = DOCK_INITIAL_ACTIVE_INDEX, className }: DockProps) {
  const rawLocale = useLocale()
  // `useLocale()` is typed as a plain string, so it is narrowed through the project's own type guard
  // before it reaches `resolveLocalized`, exactly as the Skills and Experiência sections do.
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE
  const t = useTranslations('navbar')
  const { cvConfig } = useCvDownload()
  const cv = cvConfig[locale as keyof typeof cvConfig] || cvConfig.en

  const capsuleRef = useRef<HTMLSpanElement | null>(null)
  const contentsRef = useRef<HTMLDivElement | null>(null)
  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([])
  const cvRef = useRef<HTMLAnchorElement | null>(null)
  const tooltipRef = useRef<HTMLSpanElement | null>(null)
  // The resting box remembers **which** anchor it was measured on. Without the index it was a bare
  // pair of numbers refreshed only when the pointer was away from the active item and no magnify was
  // running, so scrolling with the pointer resting on the dock kept the *previous* active anchor's
  // box and the marker fell back to it.
  const restRef = useRef({ index: -1, width: 0, height: 0 })
  // Two sources, one label (D-10). The pointer and the keyboard each own their index: a single
  // shared state let `onMouseLeave` erase the tooltip an anchor still held by focus, and let a hover
  // point it at an icon that was not the focused one. `CV_TARGET` is the seventh target: the CV
  // affordance sits inside the same pill, and without a tooltip of its own it read as an unexplained
  // icon between the section marks and the edge of the glass.
  const [hovered, setHovered] = useState<DockTarget | null>(null)
  const [focused, setFocused] = useState<DockTarget | null>(null)
  // A finger on the bar is a third source of the capsule's position, and it is not a hover: a touch
  // pointer has no `:hover`, so the marker would sit on the active section while the finger drags
  // across the other icons. `touchX` is the finger's x inside the row, in the row's own coordinates.
  const [touchX, setTouchX] = useState<number | null>(null)
  const shown = hovered ?? focused

  const labels = DOCK_SECTIONS.map((entry) => sectionLabel(entry, locale))
  const tooltipLabel = shown === null ? '' : shown === CV_TARGET ? t('downloadCV') : labels[shown]

  /**
   * Put the tooltip under the target it names.
   *
   * It used to be pinned to the pill's centre, so every icon's label appeared in the same place and
   * the reader had no way to tell which mark the word belonged to. The rule is now the capsule's
   * rule: the tooltip's centre follows the shown target's own `offsetLeft`, read from the same
   * offset parent, so it sits under the hovered icon and moves with it while the row magnifies.
   */
  const placeTooltip = useCallback(() => {
    const tooltip = tooltipRef.current
    if (!tooltip || shown === null) return
    const target = shown === CV_TARGET ? cvRef.current : linkRefs.current[shown]
    if (!target) return
    tooltip.style.left = `${target.offsetLeft + target.offsetWidth / 2}px`
  }, [shown])

  /**
   * One pass over the marker and the pill, run from the mount effect, the resize observer and the
   * magnify's own tick.
   *
   * The capsule's **position** always comes from the active anchor's live rectangle, because a
   * widened left neighbour really does move the item it marks. Its **size** comes from that
   * rectangle only while the item is itself under the pointer, and otherwise from the resting box
   * captured at rest **on that same anchor** — so hovering a neighbour can never resize the marker,
   * and a section change while the pointer is on the row cannot leave the previous anchor's box in
   * place (D-06, v12).
   */
  const sync = useCallback(() => {
    const capsule = capsuleRef.current
    const contents = contentsRef.current
    if (!capsule || !contents) return
    const active = linkRefs.current[activeIndex]
    if (active) {
      // A finger on the bar wins over everything: the marker follows it, centred and clamped inside
      // the row, so dragging across the icons moves the capsule the way the owner asked for — the
      // hover model cannot do that on a touch screen, because a touch pointer never sets `:hover`.
      if (touchX !== null) {
        const width = active.offsetWidth || active.offsetHeight
        const left = Math.max(0, Math.min(contents.clientWidth - width, touchX - width / 2))
        capsule.style.left = `${left}px`
        capsule.style.top = `${active.offsetTop}px`
        capsule.style.width = `${width}px`
        capsule.style.height = `${active.offsetHeight}px`
        fitPill(contents)
        return
      }
      const underPointer = active.matches(':hover')
      const atRest = !underPointer && !contents.hasAttribute(MAGNIFY_ATTR)
      if (atRest) {
        restRef.current = {
          index: activeIndex,
          width: active.offsetWidth,
          height: active.offsetHeight,
        }
      }
      // A resting box measured on a different anchor is refused rather than reused.
      const resting =
        restRef.current.index === activeIndex
          ? restRef.current
          : { width: active.offsetWidth, height: active.offsetHeight }
      const width = underPointer ? active.offsetWidth : resting.width || active.offsetWidth
      const height = underPointer ? active.offsetHeight : resting.height || active.offsetHeight
      capsule.style.left = `${active.offsetLeft}px`
      capsule.style.top = `${active.offsetTop}px`
      capsule.style.width = `${width}px`
      capsule.style.height = `${height}px`
    }
    placeTooltip()
    fitPill(contents)
  }, [activeIndex, placeTooltip, touchX])

  // The compact state's half of the shared model (D-05). The six anchors are the boxes that grow and
  // each anchor's own glyph is the mark that scales with its box; the numbers come from `MAGNIFY`,
  // never from a copy here, so the dock and the expanded nav cannot drift into two models. The tick's
  // callback is the seam the capsule and the pill are re-read on, in the same frame that moved them.
  useProximityMagnify({
    containerRef: contentsRef,
    selector: MAGNIFY_DOCK_ITEM_SELECTOR,
    glyphSelector: MAGNIFY_DOCK_GLYPH_SELECTOR,
    onFrame: sync,
  })

  // The capsule's four edges come from the active anchor's live box. `ResizeObserver` re-measures
  // whenever the contents root changes size — the docked morph is a 380ms `width` transition on the
  // nav, and the top state centres the row in a wider pill, so a single measurement at mount would
  // leave the capsule on the wrong icon's box after the first scroll. It never reads the pointer's
  // position, so hovering cannot move the marker (D-03).
  //
  // ── Why the state attribute gets its own observer ───────────────────────────────────────────
  // A resize is the wrong signal for one of the two crossings, and it is the crossing that matters
  // most: leaving `docked` changes nothing the resize observer can see. `fitPill`'s inline width
  // pins the pill to the row it measured, so the contents keep their box, no resize is reported,
  // and the measurement that belonged to the docked state would survive into the top state — where
  // the four labels then render inside the dock's 349px and the pill clips them. So the state
  // attribute is observed directly: the one write `useScrollProgress` makes is the one signal that
  // the inline width has changed hands, and `sync` is what hands it back.
  useEffect(() => {
    const contents = contentsRef.current
    if (!contents) return

    sync()
    const resize = new ResizeObserver(sync)
    resize.observe(contents)
    const root = contents.closest(`[${DOCK_STATE_ATTR}]`)
    const state = new MutationObserver(sync)
    if (root !== null) {
      state.observe(root, { attributes: true, attributeFilter: [DOCK_STATE_ATTR] })
    }
    return () => {
      resize.disconnect()
      state.disconnect()
    }
  }, [sync])

  useEffect(() => {
    placeTooltip()
  }, [placeTooltip])

  /**
   * The touch follower.
   *
   * Only non-mouse pointers reach this: a mouse keeps the capsule on the active section, which is the
   * shipped rule, while a finger drags the marker along the bar. `pointerup`/`pointercancel`/`pointerleave`
   * release it, so the capsule settles back onto the section the page is actually on.
   */
  const onTouchPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') return
    const contents = contentsRef.current
    if (!contents) return
    setTouchX(event.clientX - contents.getBoundingClientRect().left)
  }

  const releaseTouch = () => setTouchX(null)

  return (
    <div
      data-slot="dock"
      data-dock-contents
      ref={contentsRef}
      onPointerDown={onTouchPointer}
      onPointerMove={onTouchPointer}
      onPointerUp={releaseTouch}
      onPointerCancel={releaseTouch}
      onPointerLeave={releaseTouch}
      className={cn(
        'absolute inset-0 flex items-center justify-center gap-[var(--dock-icon-gap)] px-[var(--nav-pill-padding)]',
        className,
      )}
    >
      <span
        ref={capsuleRef}
        data-dock-capsule
        aria-hidden="true"
        className="pointer-events-none absolute rounded-[var(--radius-pill)] bg-[var(--dock-capsule-fill)]"
      />
      {DOCK_SECTIONS.map((entry, index) => {
        const Glyph = DOCK_GLYPHS[entry.glyph]
        const isActive = index === activeIndex
        return (
          <a
            key={entry.id}
            ref={(node) => {
              linkRefs.current[index] = node
            }}
            data-dock-link
            href={entry.anchor}
            aria-label={labels[index]}
            aria-current={isActive ? 'true' : undefined}
            onMouseEnter={() => setHovered(index)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setFocused(index)}
            onBlur={() => setFocused(null)}
            className={cn(
              'group relative flex size-[var(--dock-icon-size)] flex-none items-center justify-center rounded-[var(--radius-pill)] text-[var(--pill-content)]',
              'focus-visible:[outline:var(--dock-focus-ring-width)_solid_currentColor] focus-visible:[outline-offset:calc(-1*var(--dock-focus-ring-width))]',
              isActive && 'text-[var(--dock-capsule-glyph)]',
            )}
          >
            <Glyph
              aria-hidden="true"
              className={cn(
                'size-[var(--dock-icon-glyph-size)] transition-opacity duration-[var(--dock-tooltip-duration)]',
                isActive ? 'opacity-100' : 'opacity-70 group-hover:opacity-100',
              )}
            />
          </a>
        )
      })}
      <span
        data-dock-divider
        aria-hidden="true"
        className="block h-[var(--dock-divider-height)] w-[var(--dock-divider-width)] flex-none bg-[var(--dock-divider-color)]"
      />
      <a
        data-dock-cv
        ref={cvRef}
        href={cv.path}
        download={cv.filename}
        aria-label={t('downloadCV')}
        onMouseEnter={() => setHovered(CV_TARGET)}
        onMouseLeave={() => setHovered(null)}
        onFocus={() => setFocused(CV_TARGET)}
        onBlur={() => setFocused(null)}
        className="flex size-[var(--dock-icon-size)] flex-none items-center justify-center rounded-[var(--radius-pill)] bg-tertiary text-tertiary-foreground focus-visible:[outline:var(--dock-focus-ring-width)_solid_currentColor] focus-visible:[outline-offset:calc(-1*var(--dock-focus-ring-width))]"
      >
        <Download aria-hidden="true" className="size-[var(--dock-icon-glyph-size)]" />
      </a>
      <span
        data-dock-tooltip
        ref={tooltipRef}
        data-active={shown === null ? 'false' : 'true'}
        aria-hidden="true"
        className="pointer-events-none absolute top-[calc(100%+var(--dock-tooltip-offset))] -translate-x-1/2 rounded-[var(--radius-pill)] bg-[var(--dock-capsule-fill)] px-2 py-1 text-mono-tiny whitespace-nowrap text-[var(--dock-capsule-glyph)]"
      >
        {tooltipLabel}
      </span>
    </div>
  )
}
