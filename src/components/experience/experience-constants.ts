/**
 * The Experiência section's section-local constants — the uncharged half of the Phase 6 token
 * split (D-01, D-02), extended by Phase 3's horizontal track.
 *
 * A value that exactly one section's client leaf reads is a section-local named constant, even
 * when a GSAP tween config or a `ScrollTrigger` config reads it; `src/lib/motion/tokens.ts` holds
 * only values shared across sections or phases, and its own header warns that it is charged
 * against the motion budget's headroom. `scripts/probe/phase-03-budget.ts:65-69` sums exactly
 * three motion-layer paths (`src/lib/motion`, `src/components/motion`,
 * `src/providers/motion-provider.tsx`), and headroom is 62 B — so every number this section
 * introduces lives under `src/components/experience/`, outside the charged set. This is the
 * `skills-constants.ts` precedent (Phase 5 D-01, Phase 3 D-12).
 *
 * Runtime-import-free: it must not import `gsap`, `react` or any `next/*` module. Its only module
 * edge is a re-export from `@/lib/motion/tokens`, which is itself directive-free and import-free
 * (plain numbers and strings), so the probe's in-process `require` resolves without dragging a
 * runtime in. `tsconfig.probe.json`'s `include` gains this file (C9), so its transitive imports
 * enter the probe program.
 */

import { TIMELINE_ENTRY_REVEAL } from '@/lib/motion/tokens'

/**
 * The timeline entry's reveal, **re-exported rather than retyped** (§3b's "never retyped" rule).
 *
 * `TIMELINE_ENTRY_REVEAL` (`{ duration: 0.7, stagger: 0.08 }`) and `REVEAL_FROM` have exactly one
 * home in `src/lib/motion/tokens.ts`; this module only re-exports them, so the four numbers can
 * never drift from the registry that owns them (D-01, §3b; the `skills-constants.ts:34` precedent).
 */
export { TIMELINE_ENTRY_REVEAL as ENTRY_REVEAL, REVEAL_FROM } from '@/lib/motion/tokens'

/**
 * One card's entrance (`textSystem['timeline.entry.reveal']`, spec row 22) — the horizontal
 * track's replacement for the vertical entry reveal.
 *
 * `yPx` and `duration` are the spec row's own numbers; `ease` is a registry **key** into
 * `eases.ts`, never a raw ease string (the `skills-constants.ts:65` rule). `stagger` is derived
 * from the re-exported `ENTRY_REVEAL` rather than retyped, so the two cannot diverge.
 */
export const CARD_ENTRANCE = {
  yPx: 16,
  duration: 0.5,
  ease: 'ui',
  stagger: TIMELINE_ENTRY_REVEAL.stagger,
} as const

/**
 * The number of company rows in `data.experiences.items` (6) — the registry assertion.
 *
 * The six company rows carry seven roles between them: ABDOU alone has two. Phase 3 renders one
 * **card per role**, so the track carries seven cards over six company rows (D-02) — the two
 * numbers are asserted separately so they can never be confused for one another.
 */
export const TIMELINE_NODE_COUNT = 6

/**
 * The payload's static split — the first four company rows render `active` (D-14).
 *
 * This is the **reduced-motion and no-JS** node state. It is consumed only on the static path.
 */
export const TIMELINE_ACTIVE_FALLBACK_COUNT = 4

/** The payload's static split — the last two company rows render `past` (D-14). See the note above. */
export const TIMELINE_PAST_FALLBACK_COUNT = 2

/**
 * The section's one scrubbed `ScrollTrigger` config (`mechanics.scrub`, 0.6).
 *
 * ── Why `start` is `top top`, not the reveal threshold ────────────────────────────────────────
 * The track is this section's **own** scroll, and it must not begin until the *previous* section's
 * own scroll has finished. Projetos owns a 2868px sticky card stack whose reveal trigger window
 * closes at the stack's own bottom; while that window is still open the Projetos section is the
 * pinned one, so a track keyed to the reveal threshold (`top 82%`) opened ~740px *before* Projetos
 * yielded and the two sections' scrolls ran concurrently. Anchoring `start` to the travel
 * wrapper's own top reaching the viewport top means the track opens only once this section has
 * arrived — strictly after the Projetos window closes. `end: 'bottom bottom'` closes the travel
 * when the wrapper's own bottom reaches the viewport bottom, so the incoming section can never cut
 * the track short. A scrubbed trigger is inherently reversible — no `toggleActions` play/reverse
 * pair — so scrolling up reverses cleanly with no snap, which is exactly ROADMAP criterion 4.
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
 * code may stop the fill at this percentage.
 */
export const RAIL_FILL_SAMPLE_PERCENT = 62

/**
 * The travel's two multipliers (proposal row 33, `03-CONTEXT.md` specifics): the track consumes at
 * least 2.4 viewports of vertical scroll, or `0.72` of its measured overflow, whichever is larger.
 *
 * The value is a **scroll distance**, not the wrapper's height. The wrapper holds a `100svh`
 * sticky stage, so the scroll the track actually consumes is `wrapper − viewport`; the stylesheet
 * therefore declares the wrapper as `100svh + the measured travel`, and these two numbers describe
 * the travel half only. `2.4` is the floor of the approved `2.4–2.8` band: the overflow term is
 * derived from the cards' own width, so it is the one that scales with the content, and at the
 * spec's 1440×900 reference it is `2099.52px` — below the floor, which is why the floor wins there.
 *
 * Declared here rather than inlined so the scroll math's two numbers have one home, and read by
 * `experience-stage.tsx` only.
 */
export const EXPERIENCE_TRAVEL_MIN_VIEWPORTS = 2.4
export const EXPERIENCE_TRAVEL_OVERFLOW_RATIO = 0.72

/** The CSS custom property the measured travel height is written to (never a tween). */
export const EXPERIENCE_TRAVEL_PROPERTY = '--experience-travel-height'

/** The two-digit padding every counter field carries (`01 / 07`). */
export const EXPERIENCE_INDEX_PAD = 2

/**
 * The rail node's accessible-name separator: the company, a comma, the period.
 *
 * One home, so the button's name and the probe that reads it cannot disagree about the shape
 * (`"Industrial Service, Feb 2023 – Mar 2023"`).
 */
export const RAIL_ITEM_NAME_SEPARATOR = ', '

/**
 * The card's period-and-duration separator (spec row 31): space, middle dot, space.
 *
 * `SET 2024 – SET 2025 · 1 ano 1 mês`. Declared once here so the card composes its one time line
 * from three named parts — the period helper, this separator and the duration helper — rather than
 * from an inline literal, and so the open role's line drops the separator **with** the duration half
 * instead of trailing one.
 */
export const CARD_TIME_SEPARATOR = ' · '

/**
 * How many cards are fully visible at rest (spec row 7, `sections[experiencia].entriesPerView`).
 *
 * The stylesheet's width formula divides by this value and multiplies the gutter by
 * `EXPERIENCE_ENTRIES_PER_VIEW + 1`, which is D-02's `(viewport − 3 × gutter) / 2` at two per view.
 * The phase probe reads the same number out of `docs/mockup-spec.json` at run time and asserts the
 * two agree, so the formula cannot drift from the approved geometry.
 */
export const EXPERIENCE_ENTRIES_PER_VIEW = 2

/**
 * The company mark's geometry (spec row 36) — the card tile, the rail chip and the avatar's frame.
 *
 * The first four are the numbers the stylesheet mirrors as `--experience-mark-size`,
 * `--experience-mark-radius`, `--experience-chip-size` and `--experience-chip-radius`; the last two
 * are the avatar branch's `--experience-avatar-border` and `--experience-avatar-inset`. The phase
 * probe requires this module in process, reads the stylesheet as text and asserts each pair equal,
 * so a geometry change lands in both homes or in neither (D-06, D-12).
 */
export const MARK_SIZE_CARD_PX = 46
export const MARK_RADIUS_CARD_PX = 12
export const MARK_SIZE_CHIP_PX = 18
export const MARK_RADIUS_CHIP_PX = 4
export const MARK_AVATAR_BORDER_PX = 1
export const MARK_AVATAR_INSET_PX = 6

/**
 * The mark's two closed kind values (spec row 36).
 *
 * `data-kind` is chosen by the **payload** — `logo` when `companyLogoUrl` is a non-empty string,
 * `avatar` when it is null — and never by a class a caller could pass, which is what stops a null
 * value rendering an unframed image and a non-empty value rendering the placeholder frame
 * (T-03-06). `data-size` is chosen by the call site: the 46px card tile or the 18px rail chip, the
 * same component twice; its two values are the `MARK_SIZE_*` pair above, not a second list.
 */
export const MARK_KINDS = ['logo', 'avatar'] as const

/**
 * The node-state tuple — the two values the stage writes into `data-state` (D-05).
 *
 * It is the closed 2-key set the deleted `cva` leaf used to declare, now compared by **set
 * equality** to the contract union `Experience.node` (`src/types/entities.ts`), never to a
 * hand-typed list.
 */
export const EXPERIENCE_NODE_STATES = ['active', 'past'] as const

/**
 * The DOM-contract attribute names the experience tree's writer and reader pairs share.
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
 * Phase 3 has **one** write site: the stage's `onUpdate`, from the timeline's own smoothed
 * progress. The old static path (the server rendering the payload's `node` field) went with the
 * vertical leaves, so the two-facts rule is now a one-site rule.
 */
export const TIMELINE_STATE_ATTR = 'data-state'

/**
 * The mode attribute and its two values.
 *
 * The server renders **no** mode attribute, so the list is the resting reading path; the stage
 * writes `pinned` once it has measured a real overflow, and writes `list` again on the two paths
 * that have nothing to travel (a zero-overflow measurement, and cleanup). Both values therefore
 * have a writer: `pinned` is the track's mode and `list` is the explicit fallback the stylesheet's
 * `[data-experience-mode='list']` rule selects, so a selector can never be declared for a value no
 * code path produces (IN-02).
 */
export const EXPERIENCE_MODE_ATTR = 'data-experience-mode'
export const EXPERIENCE_MODE_PINNED = 'pinned'
export const EXPERIENCE_MODE_LIST = 'list'

/**
 * The card, dot, chip, list and counter markers the stage queries.
 *
 * Each is written by the component that renders it and read by the stage; `EXPERIENCE_LIST_ATTR`
 * and `EXPERIENCE_PINNED_ATTR` were deleted with Phase 3's review: the list and the pinned layer
 * both write their marker as a JSX literal and the stylesheet selects it as text, so a constant
 * with no writer asserted only its own value (IN-01).
 */
export const EXPERIENCE_CARD_ATTR = 'data-experience-card'
export const EXPERIENCE_DOT_ATTR = 'data-experience-dot'
export const EXPERIENCE_CHIP_ATTR = 'data-experience-chip'
export const EXPERIENCE_COUNTER_ATTR = 'data-experience-counter'

/**
 * The rail node's own marker — written by `experience-rail.tsx` on its `<button>`, read by the
 * stage's delegated click listener.
 *
 * The attribute's **value** is the role's index in the flattened array, so the button and the card
 * the click resolves to can never drift apart through a second position table. It is separate from
 * `TIMELINE_STATE_ATTR` on purpose: the stage is still the only state writer (D-05), and this
 * attribute is a control identity, not a scroll-derived state.
 */
export const EXPERIENCE_RAIL_ITEM_ATTR = 'data-experience-rail-item'
