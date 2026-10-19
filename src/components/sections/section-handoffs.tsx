'use client'

import { useSectionHandoff } from '@/hooks/use-section-handoff'

/**
 * The handoff orchestration's one client leaf — a single call site for the five triggers.
 *
 * ── Why a leaf exists at all ───────────────────────────────────────────────────────────────────
 * The hook has to run inside the client tree, and it has to run **once**: five triggers created from
 * one call site is what makes the invocation count assertable as data (`HANDOFF_HOOK_ROWS.length`),
 * rather than as a per-section arrangement that could drift into six. The five shells are Server
 * Components and stay that way; this leaf mounts beside them and touches only their runtime styles.
 *
 * ── Why it renders nothing ─────────────────────────────────────────────────────────────────────
 * Every node it works with either already exists (the five outgoing shells and the incoming shells)
 * or is created and removed by the hook itself (the darken children). So the leaf returns `null` and
 * adds no node to the shell stack — there is deliberately no marker element, and therefore no
 * `data-slot` attribute to carry, because a marker here would sit inside `<MotionProvider>` as a
 * sibling of the page content for no functional gain.
 *
 * It mounts inside `<MotionProvider>` so `usePrefersReducedMotion()` resolves to the phase's one
 * value; mounted beside the grain and debug overlays it would read the context default and run the
 * whole choreography under a reduce preference.
 */
export function SectionHandoffs() {
  useSectionHandoff()

  return null
}
