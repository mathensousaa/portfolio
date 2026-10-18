import { cva } from 'class-variance-authority'

import { cn } from '@/lib/utils'

/**
 * One timeline node — a directive-free `cva` leaf.
 *
 * **It carries no hooks, so it needs no `'use client'`** (the `skill-tile.tsx` rule): the node
 * renders identically on the server and in the browser.
 *
 * ── The closed 2-key set is behaviour-only ─────────────────────────────────────────────────────
 * The variant key set is exactly `{ active, past }` — the contract union `Experience.node`
 * (`src/types/entities.ts:120`), not a hand-typed list — and the class strings are empty by
 * design, because the painting is driven by the `data-state` attribute rather than by the variant
 * body (the `split-reveal.tsx:75-86` shape). The base string carries the node's geometry, its
 * `--tertiary` ring (permit #3) and both state paints.
 *
 * ── It is decorative and unfocusable ───────────────────────────────────────────────────────────
 * The node is `aria-hidden` and carries **no `tabIndex` and no `role`**: its `focus` is a
 * **scroll** trigger ("job entry centered in viewport"), never keyboard focus, and it is never a
 * focus indicator (A5, A11, A12).
 *
 * ── The two node-state facts ───────────────────────────────────────────────────────────────────
 * The server renders `data-state` from the payload's own `node` field — the **static** path. The
 * leaf's scrubbed `onUpdate` rewrites the same attribute from the timeline's smoothed progress —
 * the **runtime** path. The two are different sites and never conflated (D-14, C10).
 */
const nodeVariants = cva(
  'block h-[var(--timeline-node-size)] w-[var(--timeline-node-size)] rounded-[var(--radius-pill)] border-[length:var(--timeline-node-border)] border-tertiary data-[state=active]:bg-tertiary data-[state=past]:bg-primary',
  {
    variants: {
      state: {
        active: '',
        past: '',
      },
    },
    defaultVariants: { state: 'active' },
  },
)

export function TimelineNode({ node }: { node: 'active' | 'past' }) {
  return (
    <span
      data-timeline-node={''}
      data-state={node}
      aria-hidden="true"
      className={cn(nodeVariants({ state: node }))}
    />
  )
}
