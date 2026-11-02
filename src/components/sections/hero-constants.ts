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
  navStaggerY: 12,
  navStaggerS: 0.06,
  leadStaggerS: 0.08,
  reducedFadeMs: 200,
  curtainClipFrom: 'inset(0 0 0% 0)',
  curtainClipTo: 'inset(0 0 100% 0)',
} as const

/** The Sobre reveal's scroll offsets and timing (`animations[sobre.reveal.scroll]`). */
export const SOBRE_REVEAL = {
  paragraphOffsetPx: 16,
  photoOffsetPx: 24,
  durationS: 0.6,
  staggerS: 0.08,
} as const

/**
 * The boot's readiness hold (V12-BOOT-02) — the loader's ceiling, its poll, the layer counts and the
 * progress counter's own two numbers.
 *
 * The curtain holds until the animations it introduces are actually ready, which is a measured set
 * (`boot-readiness.ts`), not a timer. Two numbers make that safe rather than unbounded:
 * `ceilingMs` is the longest the screen may stay up, whatever is missing, and `pollMs` is how often
 * the set is re-read. `layerCount` and `maskedLayerCount` describe the hero: three
 * `[data-hero-layer]` nodes, of which `hero-flashlight.tsx` masks the mid and core ones.
 *
 * ── The counter, and why the exit is gated on it too ──────────────────────────────────────────
 * The percentage used to be an independent tween against `curtainMs`, so on a fast load the wipe
 * began at t≈0 and the screen was gone exactly as the number arrived at 100 — it was never *seen*
 * at 100, which is the owner's report. `progressMs` is the counter's own duration and
 * `progressBeatMs` is the beat the number is held at 100 before the curtain may move; the release is
 * `max(readiness, progressMs) + progressBeatMs`, and the ceiling stays the outer bound. The pair is
 * far under `ceilingMs` (800 + 250 = 1050 ≤ 2500), so it cannot reintroduce a fixed 2.5s hold: a
 * ready page leaves after the counter and its beat, and a starved one is still lifted by the ceiling.
 *
 * The numbers live here, in the section-local module, for the same reason the flashlight and
 * entrance numbers do: `src/components/sections/` is outside the motion budget's charged set.
 */
export const ENTRANCE_HOLD = {
  ceilingMs: 2500,
  pollMs: 50,
  layerCount: 3,
  maskedLayerCount: 2,
  progressMs: 800,
  progressBeatMs: 250,
} as const

/**
 * The choreography's own length, in milliseconds: the last step starts at `leadStaggerAtS` and runs
 * one ignite duration. Measured from the constants so a timeline change cannot leave the self-heal
 * behind.
 */
export const ENTRANCE_CHOREOGRAPHY_MS =
  ENTRANCE.leadStaggerAtS * MS_PER_SECOND + HERO_FLASHLIGHT.igniteDurationMs

/** The margin the self-heal keeps past a full hold plus the choreography, so it never cuts a wipe. */
const GATE_RELEASE_MARGIN_MS = 1300

/** The CSS custom property the hero→Sobre seam writes to collapse the flashlight toward the centre. */
export const HERO_COLLAPSE_VAR = '--hero-flashlight-scale'

/**
 * The entrance gate's self-heal bound, in milliseconds (WR-02).
 *
 * The pre-paint script turns the curtain on (`play`) before first paint. If nothing ever releases it
 * — a hydration error, a failed chunk, a throw inside `useGSAP`, or a readiness member that never
 * arrives — the page would stay covered: the curtain is `pointer-events-none`, so clicks pass
 * through to content the visitor cannot see. The gate script therefore arms a timer that writes
 * `skip` after this bound, so an opaque full-viewport layer can never cover the page permanently.
 *
 * It is **derived**, never transcribed: the hold ceiling, plus the timeline's own length, plus a
 * margin. A hold that runs to its ceiling and then plays the whole choreography still finishes
 * inside this bound, so the self-heal only ever fires for a genuinely stalled client.
 */
export const ENTRANCE_GATE_SAFETY_MS =
  ENTRANCE_HOLD.ceilingMs + ENTRANCE_CHOREOGRAPHY_MS + GATE_RELEASE_MARGIN_MS
