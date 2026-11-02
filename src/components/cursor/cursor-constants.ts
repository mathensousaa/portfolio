/**
 * The custom cursor's section-local constants — the uncharged half of Phase 8's token split (D-01).
 *
 * Every value below is either the approved spec's own value, read from
 * `interactionArchitecture.cursorSystem` (`elements[]`, `states[]`, `labels`, `inversion`,
 * `fallback`) and from `animations[hero.glowCursor]`, or one of the two values **moved** here
 * from `src/components/sections/hero-constants.ts` — `POINTER_QUERY` and `HERO_GLOW`. Nothing is
 * retyped: the two moved values keep their original spelling so a second copy cannot drift.
 *
 * ── Why this module lives in `src/components/cursor/` and not in the charged motion layer ────
 * The budget probe sums exactly three motion-layer paths (`src/lib/motion`,
 * `src/components/motion`, `src/providers/motion-provider.tsx`). `src/components/cursor/` is
 * outside that set, so the cursor's constants and its two client leaves pay no charged bytes —
 * which is D-01's routing rule, and the reason this phase's charged byte line cannot move.
 *
 * ── Directive-free and runtime-import-free ───────────────────────────────────────────────────
 * No `gsap`, no `react`, no `next/*` import: it holds plain numbers, strings and frozen objects
 * only, so a Server Component and a CommonJS probe can both read it. `scripts/probe/phase-08-cursor.ts`
 * `require`s it **in process**, which is why `tsconfig.probe.json`'s `include` gains this file.
 */

/** The cursor's mount gate — a pointer-capable device, never touch (moved from `hero-constants.ts`). */
export const POINTER_QUERY = '(hover: hover) and (pointer: fine)'

/** The 520px cursor glow (`animations[hero.glowCursor]`), moved verbatim. `offsetPx` is `-sizePx / 2`. */
export const HERO_GLOW = {
  sizePx: 520,
  offsetPx: -260,
  alpha: 0.22,
  stopPercent: 70,
} as const

/**
 * The light field's extent — the one container `page.tsx` declares around the hero and Sobre.
 *
 * The wash is a single `fixed` element positioned from the pointer's own viewport coordinates, so it
 * spans whatever is on screen; this selector says *where it may paint*. It names the pair the spec's
 * leading `backgroundSequence` run carries (`dark`, `dark`) — not every dark surface on the page.
 *
 * Why a container and not a marker on the two shells: during the handoff the hero scales and lifts
 * while Sobre rises, so a band of body background opens between their painted boxes (measured 461px
 * at `scrollY 600`) — the same `--background`, which is why the pair reads as one surface. A marker
 * on the shells would leave that band outside the field and the light would blink in it; the
 * container's layout box stays contiguous. Crossing hero→Sobre therefore changes nothing at all:
 * both the element being left and the element being entered are inside this one container.
 *
 * The literal below is the one `page.tsx` writes; `scripts/probe/phase-04-light.ts` asserts both
 * spellings together, so a rename on one side cannot pass.
 */
export const LIGHT_FIELD_QUERY = '[data-light-pair]'

/** The dot's geometry (`cursorSystem.elements[0]`): 8px, following the pointer with no lag. */
export const CURSOR_DOT = {
  sizePx: 8,
  lerp: 1,
} as const

/** The ring's geometry (`cursorSystem.elements[1]`): 28px, a 1.5px currentColor border, lerp 0.14. */
export const CURSOR_RING = {
  sizePx: 28,
  lerp: 0.14,
  borderPx: 1.5,
} as const

/** The one radius token both circular elements read — the published pill radius, never a literal. */
export const CURSOR_RADIUS = 'var(--radius-pill)'

/**
 * The closed label map: the three label-bearing states to their `cursorSystem.labels.i18nKeys`.
 *
 * This is the **single** source of the three label keys. `CURSOR_STATES`' label-bearing rows read
 * their own `labelKey` out of this map rather than repeating the literal, so the string the runtime
 * hands to `t(...)` is the same string `phase-08-cursor.ts` validates against the spec's
 * `labels.i18nKeys` — a typo in a row can no longer ship while every clause stays green.
 */
export const CURSOR_LABEL_KEYS = {
  drag: 'cursor.drag',
  view: 'cursor.view',
  media: 'cursor.open',
} as const

/**
 * The `view` state's own label colour (`cursorSystem.states[view].color`, the spec's `"ink"`).
 *
 * The spec's `color: ink` exists precisely to make the `view` label legible against the 92 %-cream
 * disc. The label is a **sibling** of the ring, not a child of the disc, so the disc's own
 * `text-[var(--primary-foreground)]` declaration is inert — the disc has no text child — and the
 * label would otherwise inherit `body`'s near-white. Inside the `mix-blend-difference` group that
 * makes both the label pixel and the disc pixel blend to near-white on a dark panel, so the label
 * reads as near-white on near-white. The colour therefore rides the `view` row below and is written
 * by the same `applyState` call that sets `label.textContent`.
 *
 * Declared here, above the state map, because the map reads it.
 */
export const CURSOR_VIEW_LABEL_COLOR = 'var(--primary-foreground)'

/**
 * The closed 7-state machine (`cursorSystem.states[]`), keyed by the state's own name.
 *
 * The map is the only place a state's numbers live. `ringScale` multiplies `CURSOR_RING.sizePx`,
 * so the ring's diameter is always derived and never a second literal; `dotOpacity` is the dot's
 * own opacity for that state. `labelKey` is present only on the three label-bearing states
 * (`drag` / `view` / `media`) and `fill` only on `view`, so the label and the disc render as two
 * independent conditionals.
 *
 * The spec omits `dot` on the three label-bearing states; the resolved default is `0`, matching
 * the spec's own explicit `dot: 0` on `link` and `nav`.
 */
export const CURSOR_STATES = {
  default: { name: 'default', ringScale: 1, dotOpacity: 1 },
  link: { name: 'link', ringScale: 1.7, dotOpacity: 0 },
  nav: { name: 'nav', ringScale: 1.3, dotOpacity: 0 },
  drag: { name: 'drag', ringScale: 2.4, dotOpacity: 0, labelKey: CURSOR_LABEL_KEYS.drag },
  view: {
    name: 'view',
    ringScale: 3.2,
    dotOpacity: 0,
    labelKey: CURSOR_LABEL_KEYS.view,
    fill: true,
    labelColor: CURSOR_VIEW_LABEL_COLOR,
  },
  media: { name: 'media', ringScale: 2, dotOpacity: 0, labelKey: CURSOR_LABEL_KEYS.media },
  text: { name: 'text', ringScale: 0.6, dotOpacity: 1 },
} as const

/** The closed union of state names — the keys of the map above. */
export type CursorStateName = keyof typeof CURSOR_STATES

/**
 * The one guard an attribute value passes through before it is used as a map key.
 *
 * `Object.hasOwn` keeps the lookup closed: a declared value that is not a state name resolves to
 * the map's own `default` row rather than reaching a prototype member, and the value is never
 * interpolated into a selector fragment or a class name (the `section.tsx` `SURFACES` precedent).
 */
export function isCursorStateName(value: string): value is CursorStateName {
  return Object.hasOwn(CURSOR_STATES, value)
}

/** The attribute a target declares its state with. */
export const CURSOR_STATE_ATTR = 'data-cursor'

/** The delegated trigger selector (`cursorSystem.states[1].trigger`), verbatim. */
export const CURSOR_TARGET_SELECTOR = "a, button, [data-cursor='link']"

/** The duration of one state change, in seconds (`cursorSystem.states[1].duration`, 300ms). */
export const CURSOR_STATE_DURATION_S = 0.3

/** The state change's ease — a **registry key** into `eases.ts`, never a raw ease string. */
export const CURSOR_STATE_EASE = 'magnetic'

/** The label reveal's duration, in seconds (`cursorSystem.labels.reveal`, 160ms). */
export const CURSOR_LABEL_DURATION_S = 0.16

/** The label reveal's ease — a **registry key**. `EASES.soft` carries no `css` member. */
export const CURSOR_LABEL_EASE = 'soft'

/**
 * The spec's label tracking (`cursorSystem.labels.font`, `0.06em`).
 *
 * Declared and asserted, **never applied**: the `text-mono-tiny` role already carries its own
 * `0.04em`, and CONVENTIONS (c) gives the type roles every typographic value, so a section never
 * declares one. This constant is the recorded divergence (conflict #6), not a class.
 */
export const CURSOR_LABEL_TRACKING = '0.06em'

/**
 * The tween keys every `quickTo` / `to` call in `src/components/cursor/**` spreads (D-04).
 *
 * `phase-03-props.ts` carries a **positive** allowlist of animated property names, so a literal
 * `x` / `y` / `scale` / `autoAlpha` key inside a tween call would have to be justified there. Every
 * call site spreads this object instead, so the allowlist stays untouched and the property set is
 * reviewable in one place.
 */
export const CURSOR_TWEEN_KEYS = {
  x: 'x',
  y: 'y',
  scale: 'scale',
  autoAlpha: 'autoAlpha',
} as const

/**
 * The inversion fallback's closed 3-key map (`cursorSystem.inversion.fallback`).
 *
 * Keyed on the `data-bg` values the shell primitive actually writes. A miss leaves the previous
 * colour: the hit-test result is only ever a **key** into this map, never a selector or an HTML sink.
 */
export const CURSOR_FALLBACK_BG = {
  dark: 'var(--primary)',
  green: 'var(--primary)',
  cream: 'var(--primary-foreground)',
} as const

/** The `view` disc's own class string, so `--cursor-view-fill` has a real utility consumer. */
export const CURSOR_VIEW_CLASS = 'bg-[var(--cursor-view-fill)] text-[var(--primary-foreground)]'

/** The primary inversion path (`cursorSystem.inversion.primary`): the layer blends by difference. */
export const CURSOR_BLEND = 'difference'

/** The low-end gate's floor, in frames per second (moved from `RING_FPS_FLOOR`). */
export const CURSOR_FPS_FLOOR = 50

/** The window the cursor's frame sample is averaged over, in milliseconds (moved from `RING_FPS_SAMPLE_MS`). */
export const CURSOR_FPS_SAMPLE_MS = 1000

/**
 * Milliseconds in one second — declared locally rather than reused from another section's constants.
 *
 * The repo's own rule for exactly this case is stated in `skills-constants.ts`: importing a hero or
 * skills section's constants into an unrelated module couples two sections that share nothing. The
 * cursor is a third consumer with no relation to the hero, so it carries its own `1000` — the same
 * spelling `experience-constants.ts`, `projects-constants.ts`, `contact-constants.ts`,
 * `footer-constants.ts`, `header-constants.ts` and `hero-constants.ts` each already carry.
 */
export const MS_PER_SECOND = 1000
