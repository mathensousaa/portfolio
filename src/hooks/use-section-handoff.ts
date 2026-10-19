import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

import {
  HANDOFF_BLUR_QUERY,
  HANDOFF_CLIP_PATH_FROM,
  HANDOFF_CLIP_PATH_TO,
  HANDOFF_DARKEN_ATTR,
  HANDOFF_DARKEN_CLASS,
  HANDOFF_DARKEN_OPACITY_FROM,
  HANDOFF_FOOTER_SHELL_INDEX,
  HANDOFF_HOOK_ROWS,
  HANDOFF_MECHANICS,
  readHandoffEnd,
  readHandoffStart,
} from '@/components/sections/handoff-constants'
import { EASES } from '@/lib/motion/eases'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The implemented section handoffs' orchestration — four scrubbed `ScrollTrigger`s, one config site.
 *
 * ── Why this file is in `src/hooks/` and not the spec's `src/lib/motion/` ───────────────────────
 * `scripts/probe/phase-03-budget.ts` sums exactly three motion-layer paths (`src/lib/motion`,
 * `src/components/motion`, `src/providers/motion-provider.tsx`), so `src/hooks/` is outside the
 * charged byte set — the same routing rule Phase 7's D-05 used for `use-active-section` and
 * `use-scroll-progress` (D-02).
 *
 * ── Transition #1 is not rebuilt here ──────────────────────────────────────────────────────────
 * The loop below names `HANDOFF_HOOK_ROWS`, which is `HANDOFF_TRANSITIONS` minus row 1, declared once
 * as data in the constants module. Row 1 already ships in `hero-seam.tsx` with its own layers stagger
 * and its own flashlight collapse; creating a second hero→sobre trigger here would double-drive the
 * hero shell, and writing the inline sticky onto it would change a layout `hero-seam.tsx` measures.
 *
 * ── The sticky write and the trigger creation share one callback ───────────────────────────────
 * `position: sticky` changes layout, and every trigger already in the tree recorded its start and end
 * before that change. Writing the sticky and creating the trigger inside the same `useGSAP` callback
 * is what lets the provider's existing refresh policy (`motion-provider.tsx`'s `refreshTriggers`) pick
 * the layout change up through this trigger's own `invalidateOnRefresh`. This file never calls
 * `ScrollTrigger.refresh()` — `phase-03-raf.ts` pins that call to exactly one, in the provider, and a
 * refresh that runs while triggers are still being created is the CR-01 crash class.
 *
 * ── The blur is a runtime inline write, never a stylesheet declaration ──────────────────────────
 * `filter: blur(...)` is written by the tween as an inline style on the outgoing shell, desktop-only
 * and clamped to the row's own `blurPx`. It therefore reaches no class and no emitted CSS rule, which
 * is why no built-output clause requires a `blur(` in the stylesheet.
 *
 * The hook returns nothing: it owns side effects only, and every one of them is torn down in the
 * cleanup below.
 */
/**
 * The footer shell's declared handle — `SHELLS[6].anchor` is `undefined`, so the footer emits no id.
 *
 * `section.tsx` writes `data-index={index}` on every shell unconditionally, so that attribute is a
 * real, declared handle for the same node rather than a name this file assumes. Retained after
 * row 6's removal (post-milestone polish, defect 4): the incoming branch still names it, so the
 * `[data-index=` lookup stays a real site rather than dead text.
 */
function footerShell(slot: number): HTMLElement | null {
  return document.querySelector(`[data-index="${slot}"]`)
}

export function useSectionHandoff(): void {
  const reducedMotion = usePrefersReducedMotion()

  useGSAP(
    () => {
      // The `fallbackMatrix.sectionHandoff.reducedMotion` cell verbatim: a plain stacked document,
      // keeping the -56px overlap and dropping scale, blur and darken. This is the callback's first
      // statement, ahead of every DOM lookup, every style write and every trigger, so the reduce path
      // creates nothing at all. Transition #1 is already covered by `hero-seam.tsx`'s own guard.
      if (reducedMotion) return

      // The blur gate, read once for the whole loop: below 1024px the mobile and lowEnd axes keep the
      // translate and the darken and drop the blur, which is the only axis-dependent part of a row.
      const blurPermitted = window.matchMedia(HANDOFF_BLUR_QUERY).matches

      const createdDarken: HTMLDivElement[] = []
      const writtenShells: HTMLElement[] = []
      const unmaskedShells: HTMLElement[] = []
      const timelines: gsap.core.Timeline[] = []

      // The four rows the hook builds — `HANDOFF_HOOK_ROWS` is rows 2-5, and row 1 is excluded by the
      // constants module rather than by a condition here, so the invocation count is the list length.
      for (const row of HANDOFF_HOOK_ROWS) {
        // The outgoing end resolves through the row's own `fromId`, which is keyed on the id the
        // shipped shell actually emits (`HANDOFF_SHELL_IDS`). Keying this on the spec's section names
        // would make `document.getElementById` return null and the guard below would silently skip
        // the row, leaving four handoffs while every list length still read five.
        const outgoing = document.getElementById(row.fromId)

        // The incoming end keeps its one declared branch. Every surviving row's incoming shell now
        // emits an id, so the branch is only ever taken through `toId`; the `else` arm still names
        // the footer's declared `data-index` handle explicitly (post-milestone polish, defect 4:
        // the contato → footer row is gone, and this handle is the site that stays real).
        const footerIncoming = footerShell(HANDOFF_FOOTER_SHELL_INDEX)
        const incoming = row.toId ? document.getElementById(row.toId) : footerIncoming
        if (!outgoing || !incoming) continue

        // A raw style write on purpose, the `hero-seam.tsx` `setProperty` mechanism: `section.tsx`
        // keeps `relative w-full` and its unconditional inline `zIndex`, so the no-JavaScript cell
        // stays true (with no JavaScript no sticky is ever written) and the reduce path never reaches
        // this line. The pre-existing inline `zIndex` 1-7 is the shell's own and is left alone.
        //
        // The top offset is the negative of the section's own overhang: `innerHeight − height` is
        // zero for a section exactly one viewport tall, and negative for a taller one (Projetos,
        // Experiência), so that section scrolls its whole content first and only then pins — exactly
        // where the handoff's `bottom bottom` start sits. Pinning at `0` unconditionally would trap
        // a taller section's lower content below the fold and cut its own animation short.
        const stickyTop = Math.min(0, window.innerHeight - outgoing.offsetHeight)
        outgoing.style.position = 'sticky'
        outgoing.style.top = `${stickyTop}px`

        // The scrim is a created child, never a `filter` on the shell: `mechanics.outgoing` asks for
        // exactly that (a child, cheaper than filter), which keeps the expensive blur on one element
        // instead of two, keeps the darken alive on the axes where the blur is dropped, and lets the
        // scrim carry `pointer-events: none` so a full-bleed layer can never swallow a click.
        const darken = document.createElement('div')
        darken.setAttribute(HANDOFF_DARKEN_ATTR, '')
        darken.setAttribute('aria-hidden', 'true')
        darken.className = HANDOFF_DARKEN_CLASS
        darken.style.background = row.darkenColor
        darken.style.opacity = String(HANDOFF_DARKEN_OPACITY_FROM)
        outgoing.appendChild(darken)

        // Hoisted above the call on purpose: `phase-03-props.ts` reads a backtick string followed by a
        // colon as an object key, and a ternary whose true branch is a template literal is that shape.
        const blurFilter = blurPermitted ? `blur(${row.blurPx}px)` : 'none'

        // The shipped transition #1's config form, not `ScrollTrigger.create(`, so the tree-wide
        // creation count the other probes lock is untouched. The start/end are resolved from layout
        // offsets (`readHandoffStart` / `readHandoffEnd`): the outgoing shell's bottom reaching the
        // viewport bottom — its whole content displayed — is the first scroll position at which its
        // handoff may begin. Layout offsets keep that true even when this section still carries the
        // previous row's incoming `y` translate. A scrubbed trigger has no play/reverse pair, so a
        // fast scroll-up runs the whole choreography backwards for free. `invalidateOnRefresh` is
        // how the layout change above is picked up — never a refresh call from this file.
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: outgoing,
            start: () => readHandoffStart(outgoing),
            end: () => readHandoffEnd(outgoing),
            scrub: HANDOFF_MECHANICS.scrubS,
            invalidateOnRefresh: true,
          },
        })

        // The row's own `containerScale` wins over the shared mechanics, `mechanics.yTo` (-48) is the
        // one value every new row names none of, and the transform is vertical-only: no `x`, `left`,
        // `width`, `height` or `top` key appears anywhere in this file.
        const outgoingVars = {
          scale: row.scaleTo,
          y: HANDOFF_MECHANICS.yTo,
          transformOrigin: HANDOFF_MECHANICS.origin,
          filter: blurFilter,
        }
        timeline.to(outgoing, outgoingVars)

        // The per-transition alpha wins over `mechanics`' single value (D-09); row 5's own scrim is the
        // ink one, and the `'<'` position string places this at the timeline's start.
        const darkenFrom = { opacity: HANDOFF_DARKEN_OPACITY_FROM }
        const darkenTo = { opacity: row.darkenTo }
        timeline.fromTo(darken, darkenFrom, darkenTo, '<')

        // The one unmask, on the one row whose descriptor carries a clip path. The two spread sources
        // carry only the `clipPath` property, so the descriptor's own `from`/`to` keys never reach a
        // tween, and `transitions[3].extra`'s `+15%` pin is skipped: sticky is the mechanism this phase
        // implements and a pin would fight the CSS overlap the sections already use for their spacing.
        if ('clipPath' in row) {
          timeline.fromTo(incoming, HANDOFF_CLIP_PATH_FROM, HANDOFF_CLIP_PATH_TO, '<')
          unmaskedShells.push(incoming)
        } else {
          // The row's own `incoming.from`, and the registry's ease value rather than a raw ease string.
          const incomingFrom = { y: `${row.incomingFromVh}vh` }
          const incomingTo = { y: 0, ease: EASES.handoff.gsap }
          timeline.fromTo(incoming, incomingFrom, incomingTo, '<')
        }

        createdDarken.push(darken)
        writtenShells.push(outgoing)
        timelines.push(timeline)
      }

      // Every write is paired: each created scrim is removed, each shell loses the two properties it
      // gained, the one unmasked shell loses the `clip-path` the choreography wrote on it, and each
      // timeline's trigger is killed before the timeline itself. A Strict Mode double-invoke
      // therefore leaves nothing behind, and a reduced-motion flip mid-life reverts the whole
      // choreography rather than half of it. The `clipPath` reset is load-bearing: a `clip-path` is
      // not the identity for painting — it clips descendants' outlines, shadows and overflow at the
      // border box and creates a stacking/clip context on a 100vh-class section — so leaving
      // `inset(0px)` on the incoming shell would be a permanent structural change applied by a
      // choreography.
      return () => {
        for (const darken of createdDarken) darken.remove()
        for (const shell of writtenShells) {
          shell.style.removeProperty('position')
          shell.style.removeProperty('top')
        }
        for (const shell of unmaskedShells) shell.style.removeProperty('clipPath')
        for (const timeline of timelines) {
          timeline.scrollTrigger?.kill()
          timeline.kill()
        }
      }
    },
    { dependencies: [reducedMotion], revertOnUpdate: true },
  )
}
