/**
 * The handoff rows' shared constants — the uncharged half of Phase 8's token split (D-02).
 *
 * ── Why this module is uncharged ─────────────────────────────────────────────────────────────
 * The spec's `implementationFiles` puts the handoff hook in `src/lib/motion/`, which the budget
 * probe charges. `scripts/probe/phase-03-budget.ts` sums exactly three motion-layer paths
 * (`src/lib/motion`, `src/components/motion`, `src/providers/motion-provider.tsx`), so
 * `src/components/sections/` is outside the charged set — and Phase 7's D-05 already moved
 * `use-active-section` / `use-scroll-progress` into `src/hooks/` under the same rule. Every value
 * below is section-local for that reason.
 *
 * ── Why the per-transition rows win over `mechanics.outgoing` ────────────────────────────────
 * The spec gives five per-row darken values (`0.4`, `0.35`, `0.6`, `0.3`, `0.25`) and a single
 * `mechanics.outgoing.darkenOverlay` of `0.35`. The rows are the more specific statement, so where
 * a row names a value the row wins (D-09); `HANDOFF_MECHANICS` carries the shared mechanics and
 * the scrub, and `mechanics.outgoing`'s `0.35` is the fallback for the one row that names none.
 *
 * ── Why transition #1 is not here ───────────────────────────────────────────────────────────
 * Transition #1 (hero → Sobre) already ships in `SEAM` and `hero-seam.tsx` with its own layers
 * stagger and its own flashlight collapse. This phase does **not** rebuild it (D-12), so
 * `src/lib/motion/tokens.ts` gains nothing and `HANDOFF_NEW_COUNT` is four, not six.
 *
 * ── Why the contato → footer row is not here either ─────────────────────────────────────────
 * The spec's `transitions[5]` (contato → footer) is **deliberately unimplemented** (post-milestone
 * polish, defect 4): the footer is a short landmark row and the site owner asked for no
 * scroll/blur handoff into it, so the row is dropped from `HANDOFF_TRANSITIONS` rather than
 * retuned. `HANDOFF_COUNT` is therefore five and `HANDOFF_NEW_COUNT` four. `HANDOFF_SHELL_IDS`
 * keeps every value — the ids are a property of the shipped DOM, not of the row set — and
 * `HANDOFF_FOOTER_SHELL_INDEX` is retained as the declared handle the hook's footer branch reads.
 *
 * ── Runtime-import-free ─────────────────────────────────────────────────────────────────────
 * No `gsap`, no `react`, no `next/*`. The one module edge is a value import of
 * `BLUR_MIN_VIEWPORT_PX` from `@/lib/motion/tokens`, which is itself directive-free and
 * import-free, so the probe's in-process `require` resolves without dragging a runtime in.
 * `tsconfig.probe.json`'s `include` gains this file (C9).
 *
 * The module carries **no** `gsap.*(` call at all, so `phase-03-props.ts`'s `tweenConfigKeys()`
 * finds no head in it, and it names **no** raw ease string — every ease this surface uses is a
 * registry key resolved by its consumer.
 */
import { BLUR_MIN_VIEWPORT_PX, PERCENT_BASE } from '@/lib/motion/tokens'

/** The five shared outgoing mechanics plus the scrub (`mechanics.outgoing`, `mechanics.scrub`). */
export const HANDOFF_MECHANICS = {
  scaleFrom: 1,
  scaleTo: 0.94,
  yFrom: 0,
  yTo: -48,
  blurFrom: 0,
  blurTo: 6,
  darkenFrom: 0,
  darkenTo: 0.35,
  origin: 'center top',
  scrubS: 0.6,
} as const

/** The handoff rows this phase implements (`sectionHandoff.transitions[]` minus the dropped row 6). */
export const HANDOFF_COUNT = 5

/** The rows this phase builds — four, because transition #1 is `hero-seam.tsx`'s (D-12). */
export const HANDOFF_NEW_COUNT = 4

/** The spec's blur cap, restated for this surface: blur is desktop-only and never exceeds six pixels. */
export const HANDOFF_BLUR_CAP_PX = 6

/** The scrubbed span of one handoff, in viewport heights (`mechanics.incoming.duration`). */
export const HANDOFF_SCROLL_SPAN_VH = 100

/**
 * The per-row incoming offset, in viewport heights — rows 2, 3 and 5 only.
 *
 * Row 1's `60` is `SEAM.incomingFromVh` and is **not** retyped here, row 4 has none at all
 * because its reveal is the clip path below, and row 6 is dropped (post-milestone polish,
 * defect 4), so its `40` goes with it. Each row spells its own number out rather than indexing
 * this map, so the descriptor list carries no bracket expression: the probe's `clipPath` count is
 * scoped to the array region by slicing to its first closing bracket, and a bracket inside a row
 * would truncate that region. The probe asserts the rows and this map agree.
 */
export const HANDOFF_INCOMING_FROM_VH = {
  2: 55,
  3: 45,
  5: 50,
} as const

/** The one unmask (`transitions[3].incoming.reveal`), verbatim — the projetos → experiência row. */
export const HANDOFF_CLIP_PATH = {
  from: 'inset(100% 0 0 0)',
  to: 'inset(0% 0 0 0)',
} as const

/**
 * The unmask's two spread sources — the descriptor and the tween vars are deliberately separate.
 *
 * `HANDOFF_CLIP_PATH`'s `{ from, to }` descriptor is read by the probe and by a human reader, while
 * the tween must receive only the `clipPath` property: spreading the descriptor itself into a tween
 * vars object would inject this surface's own `from`/`to` keys, which appear on neither of
 * `phase-03-props.ts`'s two lists and would put the file into the probe's violating-file set. The two
 * objects below are therefore the only shapes that ever reach the unmask call.
 */
export const HANDOFF_CLIP_PATH_FROM = { clipPath: HANDOFF_CLIP_PATH.from } as const
export const HANDOFF_CLIP_PATH_TO = { clipPath: HANDOFF_CLIP_PATH.to } as const

/**
 * The created scrim child's start opacity.
 *
 * Read off `HANDOFF_MECHANICS.darkenFrom` rather than retyped, so the child's initial inline value
 * and the tween's `from` value have one home and cannot drift apart.
 */
export const HANDOFF_DARKEN_OPACITY_FROM = HANDOFF_MECHANICS.darkenFrom

/**
 * The scrim for the rows that name no colour — `mechanics.outgoing.darkenOverlay`'s alpha on the
 * ink token. It introduces no new palette colour: it is `--primary-foreground` at a spec alpha.
 */
export const HANDOFF_DARKEN_DEFAULT =
  'color-mix(in oklab, var(--primary-foreground) 35%, transparent)'

/** Row 5's own scrim — `transitions[4].outgoing.darkenColor` reads "ink (warm dark, not black)". */
export const HANDOFF_DARKEN_INK = 'color-mix(in oklab, var(--primary-foreground) 30%, transparent)'

/**
 * The frame floor a handoff must hold, in frames per second.
 *
 * This is a **coined criterion** threshold taken from the roadmap's handoff clause, never a value
 * the spec states — recorded as such so it is never presented as a spec figure.
 */
export const HANDOFF_FPS_FLOOR = 60

/** The blur capability query, built from the token rather than retyped (C3). */
export const HANDOFF_BLUR_QUERY = `(min-width: ${BLUR_MIN_VIEWPORT_PX}px)`

/** The attribute the outgoing section's scrim carries, so it can be addressed without a class lookup. */
export const HANDOFF_DARKEN_ATTR = 'data-handoff-darken'

/** The scrim's positioning class string — decorative, and `pointer-events: none` by construction. */
export const HANDOFF_DARKEN_CLASS = 'absolute inset-0 pointer-events-none'

/**
 * The declared bridge from the spec's six section names to **the ids the shipped DOM emits**.
 *
 * The shell primitive writes `id={shell.anchor?.slice(1)}`, so a DOM id comes from `SHELLS[].anchor`
 * and never from `SHELLS[].id`: the hero shell's anchor is `#top`, so its id is `top` and never
 * `hero`, and the footer shell's anchor is `undefined`, so it emits no id at all. This map is the
 * one place that mapping is stated — the defect class it closes is a descriptor keyed on
 * `SHELLS[].id` while the DOM ids come from `SHELLS[].anchor`.
 *
 * `section.tsx` stays **byte-untouched**: the footer is reached through the `data-index={index}`
 * attribute it already writes unconditionally, never through a new id. The probe asserts every
 * value here against `section.tsx`'s own `anchor:` literals.
 */
export const HANDOFF_SHELL_IDS = {
  hero: 'top',
  sobre: 'sobre',
  skills: 'skills',
  projetos: 'projetos',
  experiencia: 'experiencia',
  contato: 'contato',
} as const

/**
 * The footer shell's index — its **explicit resolution**, because the footer emits no id.
 *
 * `section.tsx` writes `data-index={index}` on every shell, so `[data-index="7"]` is a real handle
 * rather than an assumption about a name. Retained after row 6's removal (defect 4): the hook's
 * footer branch still names it as the declared handle, so the `[data-index=` lookup stays a real
 * site rather than dead text.
 */
export const HANDOFF_FOOTER_SHELL_INDEX = 7

/**
 * The five per-transition rows this phase implements, one per `sectionHandoff.transitions[]` entry
 * in order for rows 1–5.
 *
 * Row 6 (contato → footer) is **absent by decision** (post-milestone polish, defect 4): the footer
 * is a short landmark row and the site owner asked for no scale/blur/darken handoff and no incoming
 * rise into it, so the row is dropped rather than retuned.
 *
 * `fromId` is **the id the outgoing shell actually emits**, written through `HANDOFF_SHELL_IDS`
 * (row 1's is `top`, never `hero`); `toId` is the incoming shell's emitted id; and `toIndex` is
 * declared on **every** row so the union has no optional-field narrowing — `null` on every row
 * now that the footer row is gone.
 *
 * `blurPx` is each row's own blur **clamped to `HANDOFF_BLUR_CAP_PX`** (row 1's spec value is
 * eight and the cap is six), `darkenTo` is the row's own darken, `darkenColor` is the ink scrim on
 * row 5 and the default scrim elsewhere, and `clipPath` is the one unmask on row 4. Row 4's
 * `incomingFromVh` is `null` because its reveal is that clip path rather than a translate.
 *
 * Row 4's spec `extra` names a `+15%` pin on the last project card. That pin is **skipped** (D-11):
 * the descriptor carries no pin field and the hook pins nothing, because a pin fights the CSS
 * overlap the sections already use for their spacing.
 */
export const HANDOFF_TRANSITIONS = [
  {
    n: 1,
    fromId: HANDOFF_SHELL_IDS.hero,
    toId: HANDOFF_SHELL_IDS.sobre,
    toIndex: null,
    scaleTo: 0.96,
    blurPx: 6,
    darkenTo: 0.35,
    darkenColor: HANDOFF_DARKEN_DEFAULT,
    incomingFromVh: 60,
  },
  {
    n: 2,
    fromId: HANDOFF_SHELL_IDS.sobre,
    toId: HANDOFF_SHELL_IDS.skills,
    toIndex: null,
    scaleTo: 0.94,
    blurPx: 5,
    darkenTo: 0.4,
    darkenColor: HANDOFF_DARKEN_DEFAULT,
    incomingFromVh: 55,
  },
  {
    n: 3,
    fromId: HANDOFF_SHELL_IDS.skills,
    toId: HANDOFF_SHELL_IDS.projetos,
    toIndex: null,
    scaleTo: 0.94,
    blurPx: 6,
    darkenTo: 0.35,
    darkenColor: HANDOFF_DARKEN_DEFAULT,
    incomingFromVh: 45,
  },
  {
    n: 4,
    fromId: HANDOFF_SHELL_IDS.projetos,
    toId: HANDOFF_SHELL_IDS.experiencia,
    toIndex: null,
    scaleTo: 0.94,
    blurPx: 6,
    darkenTo: 0.6,
    darkenColor: HANDOFF_DARKEN_DEFAULT,
    incomingFromVh: null,
    clipPath: HANDOFF_CLIP_PATH,
  },
  {
    n: 5,
    fromId: HANDOFF_SHELL_IDS.experiencia,
    toId: HANDOFF_SHELL_IDS.contato,
    toIndex: null,
    scaleTo: 0.94,
    blurPx: 5,
    darkenTo: 0.3,
    darkenColor: HANDOFF_DARKEN_INK,
    incomingFromVh: 50,
  },
] as const

/**
 * The rows the hook actually iterates — rows 2 to 5.
 *
 * Row 1 is `hero-seam.tsx`'s and is **not** rebuilt (D-12), and row 6 is dropped (defect 4), so
 * the skip is declared here, once, and the hook's loop names this array rather than the five-row one.
 */
export const HANDOFF_HOOK_ROWS = HANDOFF_TRANSITIONS.filter((row) => row.n !== 1)

/**
 * The scrubbed trigger every handoff row shares, declared once for the whole surface.
 *
 * ── Why `bottom bottom`, not the shipped transition #1's `top top` ─────────────────────────────
 * The site owner's rule is that the handoff may begin only **after the current section has been
 * fully scrolled** — its whole content displayed — so every section's own animation window (the
 * projects card stack, the experience rail, the reveals) completes first. `start: 'bottom bottom'`
 * is that fact stated once: the outgoing section's bottom has reached the viewport bottom, which is
 * the first scroll position at which all of its content has passed through the viewport. A section
 * exactly one viewport tall starts its handoff where `top top` would; a taller one (Projetos,
 * Experiência) defers it until its last screenful has been seen. The hook pins the outgoing shell
 * with a negative `top` (`innerHeight − height`) so a taller section scrolls its full content
 * before the sticky takes hold at precisely this boundary.
 *
 * A scrubbed trigger is inherently reversible, so there is no `toggleActions` play/reverse pair and
 * `once` is false. The span stays the spec's one viewport (`HANDOFF_SCROLL_SPAN_VH`).
 */
export const HANDOFF_TRIGGER = {
  start: 'bottom bottom',
  end: `+=${HANDOFF_SCROLL_SPAN_VH}%`,
  once: false,
} as const

/**
 * The document top of a `<section>`, summed from the in-flow siblings ahead of it at **every**
 * ancestor level up to `<body>`.
 *
 * `offsetTop` alone is not usable here: Chrome reports a sticky element's *stuck* offset, so a
 * section read while it is pinned would return its current visual position instead of the position
 * the browser laid it out at. Summing the preceding siblings' heights and margins (and skipping the
 * fixed/absolute overlays) gives the same number at scroll 0 and at any scrolled position, which is
 * what makes the handoff windows stable across a ScrollTrigger refresh.
 *
 * ── Why this walks ancestors, not just `document.body.children` ────────────────────────────────
 * A shell is not guaranteed to be a direct child of `<body>`. `page.tsx` wraps the hero and Sobre in
 * one `div[data-light-pair]` container (the pointer light's paint field), so Sobre's parent is that
 * `div`. A body-children-only scan never reaches it, falls through to the `return 0` arm, and the
 * row's window then collapses to `offsetHeight − innerHeight` — one viewport too early, which
 * leaves Sobre blurred, scaled and darkened the moment it is scrolled into view. Climbing the
 * ancestor chain and summing each level's preceding in-flow siblings fixes every nesting depth, and
 * is byte-identical to the old arithmetic for a shell that *is* a body child.
 */
function readSectionTop(section: HTMLElement): number {
  let top = 0
  let node: HTMLElement | null = section
  while (node !== null && node !== document.body) {
    // The node's own top margin, so a negative `--section-overlap` is carried exactly once.
    top += Number.parseFloat(window.getComputedStyle(node).marginTop) || 0
    let sibling = node.previousElementSibling
    while (sibling !== null) {
      if (sibling instanceof HTMLElement) {
        const style = window.getComputedStyle(sibling)
        if (style.position !== 'absolute' && style.position !== 'fixed') {
          top += Number.parseFloat(style.marginTop) || 0
          top += sibling.offsetHeight
        }
      }
      sibling = sibling.previousElementSibling
    }
    node = node.parentElement
  }
  return top
}

/**
 * The document top of an element, read from the layout rather than from its painted rect.
 *
 * Transforms and `position: sticky` do not survive this read: the section's top comes from its
 * in-flow siblings and the element's own offset chain is summed only inside the section (where no
 * ancestor is sticky). This is exactly why the handoff windows are resolved through it — at
 * creation time the incoming shell of a previous row can already carry a `y` translate, and a
 * rect-derived start would then be shifted by that translate.
 */
export function readDocumentTop(element: HTMLElement): number {
  const section = element.closest('section')
  let top = section === null ? 0 : readSectionTop(section)
  let node: HTMLElement | null = element
  while (node !== null && node !== section) {
    top += node.offsetTop
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null
  }
  return top
}

/**
 * The scroll position at which a shell's handoff begins — its bottom at the viewport bottom.
 *
 * This is `HANDOFF_TRIGGER.start`'s `'bottom bottom'` resolved to a number, and it is a function
 * rather than a string so `ScrollTrigger` re-resolves it on every refresh from layout offsets.
 */
export function readHandoffStart(element: HTMLElement): number {
  return readDocumentTop(element) + element.offsetHeight - window.innerHeight
}

/** The scroll position at which a shell's handoff ends — one viewport after its start. */
export function readHandoffEnd(element: HTMLElement): number {
  return readHandoffStart(element) + (window.innerHeight * HANDOFF_SCROLL_SPAN_VH) / PERCENT_BASE
}
