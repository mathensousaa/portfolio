'use client'

/**
 * The locale segment's error boundary (D-17, D-19).
 *
 * D-17 requires a failure of the data layer to surface as a rendered state rather than a crash, and
 * a route-segment boundary is where Next.js routes that: an error thrown while rendering anything
 * inside `[locale]` lands in this component, which receives the error and a zero-argument `reset`
 * that re-renders the segment.
 *
 * It sits on the locale segment rather than inside the temporary verification route (D-18) so the
 * failure proof outlives that route's deletion, and so the whole segment — not only that route's
 * page — has a visible failure state.
 *
 * The element tree is deliberately plain: no shadcn primitive, no icon package, no animation library
 * and no dependency on the data layer. `scripts/probe/phase-02-boundary.ts` loads this module into a
 * CommonJS process that runs without the `react-server` condition, so every additional dependency is
 * another module that has to resolve there — and the fetch surface would drag the `server-only`
 * marker into a process that deliberately omits the condition that marker needs. The component
 * renders any `Error`, so it needs no knowledge of `DataLayerError`, not even a type-only one. This
 * module therefore carries no dependencies at all.
 */

interface ErrorBoundaryProps {
  /** Next.js's error contract: an `Error` that may carry a server `digest`. */
  error: Error & { digest?: string }
  /** Re-renders the segment. */
  reset: () => void
}

export default function ErrorBoundary({ error, reset }: ErrorBoundaryProps) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background px-6 py-24 text-center text-foreground">
      <div
        data-error-boundary
        role="alert"
        className="flex max-w-prose flex-col items-center gap-6"
      >
        <p className="text-muted-foreground">{error.message}</p>
        {/* The chrome copy for this control lands with Phase 7's message files (D-06); pulling in
            next-intl here would need a provider the boundary probe deliberately does not mount. */}
        <button
          type="button"
          onClick={reset}
          className="rounded-sm border border-border px-4 py-2 text-foreground transition-colors hover:bg-muted focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none"
        >
          Try again
        </button>
      </div>
    </main>
  )
}
