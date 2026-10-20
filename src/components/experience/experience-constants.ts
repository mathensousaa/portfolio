/**
 * The Experiência section's section-local constants — the uncharged half of the Phase 6 token
 * split (D-01, D-02).
 *
 * A value that exactly one section's client leaf reads is a section-local named constant, even
 * when a GSAP tween config or a `ScrollTrigger` config reads it; `src/lib/motion/tokens.ts` holds
 * only values shared across sections or phases, and its own header warns that it is charged
 * against the motion budget's headroom. `scripts/probe/phase-03-budget.ts:65-69` sums exactly
 * three motion-layer paths (`src/lib/motion`, `src/components/motion`,
 * `src/providers/motion-provider.tsx`), and headroom is 85 B — so every number this section
 * introduces lives under `src/components/experience/`, outside the charged set. This is the
 * `skills-constants.ts` precedent (Phase 5 D-01).
 *
 * Runtime-import-free: it must not import `gsap`, `react` or any `next/*` module. Its only module
 * edge is a re-export from `@/lib/motion/tokens`, which is itself directive-free and import-free
 * (plain numbers and strings), so the probe's in-process `require` resolves without dragging a
 * runtime in. `tsconfig.probe.json`'s `include` gains this file (C9), so its transitive imports
 * enter the probe program.
 */

import { REVEAL_FROM } from '@/lib/motion/tokens'

/**
 * The timeline entry's reveal, **re-exported rather than retyped** (§3b's "never retyped" rule).
 *
 * `TIMELINE_ENTRY_REVEAL` (`{ duration: 0.7, stagger: 0.08 }`) and `REVEAL_FROM` have exactly one
 * home in `src/lib/motion/tokens.ts`; this module only re-exports them, so the four numbers can
 * never drift from the registry that owns them (D-01, §3b; the `skills-constants.ts:34` precedent).
 */
export { TIMELINE_ENTRY_REVEAL as ENTRY_REVEAL, REVEAL_FROM } from '@/lib/motion/tokens'

/**
 * The entry's `from` geometry — the `timelineEntry` member of the shared `REVEAL_FROM` map.
 *
 * Derived from the re-exported map rather than retyped, so the two never diverge.
 */
export const ENTRY_REVEAL_FROM = REVEAL_FROM.timelineEntry

/** Milliseconds in one second. Declared locally, exactly as `skills-constants.ts:43` does. */
export const MS_PER_SECOND = 1000

/**
 * The number of company rows in `data.experiences.items` (6) — the `<ol>`'s length and the registry
 * assertion.
 *
 * The six company rows carry seven roles between them: ABDOU alone has two, which the entry nests
 * under its own `<li>` rather than flattening into a seventh top-level node (D-01, A4).
 */
export const TIMELINE_NODE_COUNT = 6

/**
 * The payload's static split — the first four company rows render `active` (D-14).
 *
 * This is the **reduced-motion and no-JS** node state. It is consumed only on the static path:
 * the server renders each node's `data-state` from the payload's own `node` field, and no
 * reduced-motion or no-JS visitor ever receives a scroll-derived state (C10).
 */
export const TIMELINE_ACTIVE_FALLBACK_COUNT = 4

/** The payload's static split — the last two company rows render `past` (D-14). See the note above. */
export const TIMELINE_PAST_FALLBACK_COUNT = 2

/**
 * The section's one scrubbed `ScrollTrigger` config (`mechanics.scrub`, 0.6).
 *
 * ── Why `start` is `top top`, not the reveal threshold ────────────────────────────────────────
 * The rail is this section's **own** scroll, and it must not begin until the *previous* section's
 * own scroll has finished. Projetos owns a 2868px sticky card stack whose reveal trigger window
 * closes at the stack's own bottom; while that window is still open the Projetos section is the
 * pinned one, so a rail keyed to the reveal threshold (`top 82%`) opened ~740px *before* Projetos
 * yielded and the two sections' scrolls ran concurrently. Anchoring `start` to the timeline's own
 * top reaching the viewport top means the rail opens only once this section has arrived — strictly
 * after the Projetos window closes. `end: 'bottom bottom'` closes the fill when the timeline's own
 * bottom reaches the viewport bottom — its last role fully displayed and 200px (the section's
 * bottom padding) before the Experiência → Contato handoff begins — so the incoming section can
 * never cut the rail short. A scrubbed
 * trigger is inherently reversible — no `toggleActions` play/reverse pair — so scrolling up
 * reverses cleanly with no snap, which is exactly ROADMAP criterion 4.
 */
export const RAIL_FILL = {
  scrub: 0.6,
  start: 'top top',
  end: 'bottom bottom',
} as const

/**
 * The mockup's captured rail sample (`animations[experience.timelineFill].params.mockupSample`).
 *
 * **Declared as the mockup's sample, never a target.** A probe reads it; no component does, and no
 * code may stop the fill at this percentage. The spec's `transitions[4].extra[0]` ("the timeline
 * rail completes 62% → 100% during the handoff") is Phase 8's (D-14, C10; §Spec conflicts #1).
 */
export const RAIL_FILL_SAMPLE_PERCENT = 62

/**
 * The in-view focus (`microInteractions[timeline.node.focus]`) — verbatim.
 *
 * `ease` is a **registry key** into `eases.ts`, never a raw ease string (the
 * `skills-constants.ts:65` rule). The node scales `1 → scale` while its entry is centred in the
 * viewport; this is a **scroll** trigger, never keyboard focus (D-16, A5, A11).
 */
export const NODE_FOCUS = {
  scale: 1.35,
  duration: 0.4,
  ease: 'ui',
} as const

/** The company line's in-view translate, in pixels (`…timeline.node.focus.properties.company`). */
export const NODE_FOCUS_COMPANY_SHIFT_PX = 4

/**
 * The five DOM-contract attribute names the leaf queries and the node/entry leaves render.
 *
 * Declared as constants rather than inlined, so the writer and the reader of each attribute can
 * never disagree (the `projects-constants.ts` precedent). Each is a static literal — never
 * interpolated into a selector built from data.
 */
export const TIMELINE_ATTR = 'data-timeline'
export const TIMELINE_RAIL_ATTR = 'data-timeline-rail'
export const TIMELINE_FILL_ATTR = 'data-timeline-fill'
export const TIMELINE_NODE_ATTR = 'data-timeline-node'
export const TIMELINE_ENTRY_ATTR = 'data-timeline-entry'

/**
 * The node-state attribute name.
 *
 * Written by two declared sites that must stay distinct (C10): the server renders it from the
 * payload's `node` field (the **static** path), and the leaf's `onUpdate` writes it from the
 * timeline's own smoothed progress (the **runtime** path).
 */
export const TIMELINE_STATE_ATTR = 'data-state'
