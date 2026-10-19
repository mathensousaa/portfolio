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
 *
 * This boundary replaces the page it fails on, so it also replaces that page's own `<h1>`: the
 * failure state carries its own heading (`text-card-title-md`, the locked card-title role) so the
 * error document keeps a typographic anchor instead of rendering heading-less.
 *
 * ── The three English literals, and why they stay (the phase's `error.tsx` disposition) ─────
 * I18N-01's scope is the strings the phase **introduces**; this file's three English literals — the
 * heading, the reset control's label and the home affordance — are a **counted residual** of exactly
 * three, and they stay. `scripts/probe/run.cjs` runs `phase-02-boundary.ts` with `conditions: []`,
 * and that probe renders this module through `renderToStaticMarkup` with **no
 * `NextIntlClientProvider`** — so a `next-intl` read here would make the suite RED with
 * `No intl context found`. `.planning/WINDOWS.md` entry 4 therefore stays **open**, and the
 * escalation that would close it is wrapping the probe's two `createElement(ErrorBoundary, …)` calls
 * in `NextIntlClientProvider` plus a two-key message object — a two-to-four-line amendment to a
 * committed pin that belongs to the plan owning that probe, not to this one.
 *
 * The raw text of the thrown error is deliberately NOT rendered: it names the internal request URL,
 * which a visitor must not read. The production-safe `digest` — set only on server-thrown errors —
 * is the one diagnostic surfaced, and only when the prop is present. The omitted property's name is
 * intentionally not spelled anywhere in this file.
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
        <h1 className="text-card-title-md text-primary">the content could not load</h1>
        {error.digest ? (
          <p className="text-mono-tiny text-muted-foreground">{error.digest}</p>
        ) : null}
        {/* The reset control's label is one of the three English literals this file keeps — a counted
            residual with `WINDOWS.md` entry 4 left open. Pulling in next-intl here would need a
            provider the boundary probe deliberately does not mount. */}
        <button
          type="button"
          onClick={reset}
          className="rounded-full border border-border px-4 py-2 text-foreground transition-colors hover:bg-muted focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background focus:outline-none"
        >
          Try again
        </button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- next/link is an import; this file stays dependency-free */}
        <a href="/" className="text-mono-tiny text-muted-foreground underline">
          home
        </a>
      </div>
    </main>
  )
}
