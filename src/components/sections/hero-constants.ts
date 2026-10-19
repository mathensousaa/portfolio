/**
 * The hero's section-local constants — the uncharged half of the Phase 4 token split (D-05, D-06).
 *
 * A value that exactly one section's client leaf reads is a section-local named constant, even when
 * a GSAP tween config reads it; `src/lib/motion/tokens.ts` holds only values shared across sections
 * or phases. The budget probe sums exactly three motion-layer paths, so `src/components/sections/`
 * is outside the charged set — which is why the flashlight and entrance numbers live here rather
 * than in the motion layer.
 *
 * Directive-free and import-free, exactly like `tokens.ts` and `eases.ts`: it holds plain numbers
 * and strings only, so a Server Component and a CommonJS probe can both read it as text without
 * dragging a runtime in.
 *
 * Phase 8 moved the cursor overlay's own constants out of this module: the 520px glow, the
 * pointer-capability query and the low-end frame gate now live in
 * `src/components/cursor/cursor-constants.ts`, beside the layer that consumes them. The hero
 * flashlight's own geometry — the radii, the masks, the breath and stillness timing — is
 * untouched here, and stays the hero's.
 */

/** Milliseconds in one second — the one ms→s conversion shared by every phase-4 leaf (CONVENTIONS (c)). */
export const MS_PER_SECOND = 1000

/** The three masked flashlight layers' geometry, masks and idle timing (`animations[hero.flashlight.*]`). */
export const HERO_FLASHLIGHT = {
  idleMidRadiusPx: 180,
  idleCoreRadiusPx: 80,
  pointerMidRadiusPx: 300,
  pointerCoreRadiusPx: 130,
  midMaskOpaqueStopPercent: 35,
  coreMaskOpaqueStopPercent: 0,
  maskTransparentStopPercent: 100,
  breathDurationMs: 4000,
  idleStillnessGateMs: 4000,
  breathScaleFrom: 0.96,
  breathScaleTo: 1.04,
  breathOpacityFrom: 0.85,
  breathOpacityTo: 1,
  igniteDurationMs: 900,
  touchDriftAmplitudePercent: 28,
  touchDriftDurationMs: 12000,
} as const

/** The one global entrance timeline's fixed order (`interactionArchitecture.entranceSequence`). */
export const ENTRANCE = {
  curtainMs: 700,
  curtainMobileMs: 400,
  igniteAtS: 0.5,
  unmaskAtS: 0.7,
  navStaggerAtS: 1.1,
  leadStaggerAtS: 1.3,
  cueAtS: 1.6,
  navStaggerY: 12,
  navStaggerS: 0.06,
  leadStaggerS: 0.08,
  reducedFadeMs: 200,
  curtainClipFrom: 'inset(0 0 0% 0)',
  curtainClipTo: 'inset(0 0 100% 0)',
  cueFadeStaggerS: 0.04,
} as const

/** The Sobre reveal's scroll offsets and timing (`animations[sobre.reveal.scroll]`). */
export const SOBRE_REVEAL = {
  paragraphOffsetPx: 16,
  photoOffsetPx: 24,
  durationS: 0.6,
  staggerS: 0.08,
} as const

/** The CSS custom property the hero→Sobre seam writes to collapse the flashlight toward the centre. */
export const HERO_COLLAPSE_VAR = '--hero-flashlight-scale'

/**
 * The entrance gate's self-heal bound, in milliseconds (WR-02).
 *
 * The pre-paint script turns the curtain on (`play`) before first paint. If the client timeline
 * never runs — a hydration error, a failed chunk, a throw inside `useGSAP` — nothing would ever
 * un-cover the page: the curtain is `pointer-events-none`, so clicks pass through to content the
 * visitor cannot see. The gate script therefore arms a timer that writes `skip` after this bound, so
 * an opaque full-viewport layer can never cover the page permanently. The bound sits comfortably
 * past the ~2.4s entrance (curtain 700ms, the last step at 1.6s) plus the effect's build time, and
 * after the normal entrance it is a no-op because the curtain is already wiped.
 */
export const ENTRANCE_GATE_SAFETY_MS = 4000
