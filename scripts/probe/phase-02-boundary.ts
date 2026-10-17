/**
 * Criterion 2's rendered half (D-17, D-19) — extended to observe gap `G-02-3`'s rendered clauses.
 *
 * It renders the locale segment's boundary and asserts on the *returned markup*, because markup is
 * the only surface where these clauses are observable: a missing heading, a missing ring-offset
 * colour class, a raw error message and a missing home affordance are all invisible to a source grep
 * — which is exactly why the three omissions shipped past every Phase-2 gate. The assertions are:
 *
 *   1. Marker — the markup carries `data-error-boundary` (the original assertion, unchanged).
 *   2. Heading — the markup contains exactly one `<h1>`, and its `class` carries the locked type role
 *      `text-card-title-md`. The boundary replaces the page, so the error document's heading must
 *      come from here or the document has none.
 *   3. Ring offset — the rendered `<button>` carries BOTH `focus:ring-offset-2` (the offset width)
 *      and `ring-offset-background` (the offset colour); and `src/globals.css` declares the theme
 *      entry `--color-background: var(--background)` the colour class resolves through. This is the
 *      differential fact, deliberately not a computed-style read: the class is the only thing that
 *      writes `--tw-ring-offset-color`, so without it Tailwind's `@property` initial `#fff` paints
 *      the offset band. The mechanism was measured in `02-UI-REVIEW.md` Pillar 3 and the debug
 *      session's H3c; this probe watches the class pair and the source entry it depends on.
 *   4. Digest, presence-gated — the boundary is rendered twice, with a digest-bearing error and with
 *      a plain one: the sentinel digest appears when the prop is present, is absent when it is not,
 *      and the two renders differ.
 *   5. No internals — neither render contains the error's own message text or the requested URL.
 *   6. Home affordance — the markup contains an anchor whose `href` is `/`.
 *
 * It is run WITHOUT `node --conditions=react-server`, because that is the only mode in which
 * `react-dom/server` resolves (measured: under the `react-server` condition every
 * `react-dom/server*` subpath maps to `server.react-server.js`, which throws at load). This half
 * therefore cannot import the `server-only` chain — which is why the typed-error half lives in
 * `phase-02-failure.ts` and runs under that condition. Do not merge the two files into one command.
 *
 * It builds a `DataLayerError`-shaped error locally rather than importing the real class: the class
 * lives in a module that imports the server-only marker. The real class's `name` and message are the
 * typed-error half's assertion; this half asserts what the failure renders.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import ErrorBoundary from '@/app/[locale]/error'

const BOUNDARY_MARKER = 'data-error-boundary'
const EXPECTED_URL = 'http://127.0.0.1:9/api/v1/resume'
const ERROR_MESSAGE = `the resume request could not reach the API (${EXPECTED_URL})`
/** A distinctive value, so its presence/absence in the markup is unambiguous. */
const SENTINEL_DIGEST = 'gsd-probe-digest-7f3a91'
/** The locked type role the error document's heading must carry (`01-UI-SPEC.md:224`). */
const HEADING_ROLE = 'text-card-title-md'
/** The offset width utility — under test only so the colour class can be asserted beside it. */
const RING_OFFSET_WIDTH = 'focus:ring-offset-2'
/** The offset colour class: the only writer of `--tw-ring-offset-color`. */
const RING_OFFSET_COLOR = 'ring-offset-background'
/** The plain home affordance the zero-import constraint allows. */
const HOME_HREF = 'href="/"'
/** Read through `process.cwd()`, which the committed runner sets to the repository root. */
const GLOBALS_CSS = 'src/globals.css'
/** The `@theme inline` entry `ring-offset-background` resolves the offset colour through. */
const THEME_ENTRY = '--color-background: var(--background)'

/** @throws always — a named assertion failure, so the RED output reads as evidence. */
function fail(message: string): never {
  throw new Error(message)
}

/** @throws when the rendered boundary loses its marker, i.e. the failure is no longer a state. */
function assertMarker(markup: string): void {
  if (!markup.includes(BOUNDARY_MARKER)) {
    fail(`the rendered boundary lost its ${BOUNDARY_MARKER} marker: ${markup}`)
  }
}

/** @throws when the error document has other than one `<h1>` carrying the locked role. */
function assertHeading(markup: string): void {
  const headingCount = (markup.match(/<h1[\s>]/g) ?? []).length

  if (headingCount !== 1) {
    fail(
      `the rendered boundary must carry exactly one <h1> (the error document has no other heading), found ${headingCount}: ${markup}`,
    )
  }

  const headingTag = markup.match(/<h1[^>]*>/)?.[0] ?? ''

  if (!headingTag.includes(HEADING_ROLE)) {
    fail(`the rendered <h1> must carry the locked type role ${HEADING_ROLE}, got: ${headingTag}`)
  }
}

/** @throws when the control sets an offset width without the colour, or the theme entry is gone. */
function assertRingOffset(markup: string, css: string): void {
  const buttonTag = markup.match(/<button[^>]*>/)?.[0]

  if (!buttonTag) {
    fail(`the rendered boundary lost its control — no <button> in: ${markup}`)
  }

  if (!buttonTag.includes(RING_OFFSET_WIDTH)) {
    fail(
      `the rendered <button> must keep the ring-offset width class ${RING_OFFSET_WIDTH}, got: ${buttonTag}`,
    )
  }

  if (!buttonTag.includes(RING_OFFSET_COLOR)) {
    fail(
      `the rendered <button> must carry the ring-offset colour class ${RING_OFFSET_COLOR} — without it --tw-ring-offset-color falls back to Tailwind's #fff initial value and a white band paints the page, got: ${buttonTag}`,
    )
  }

  if (!css.includes(THEME_ENTRY)) {
    fail(
      `src/globals.css must declare the theme entry "${THEME_ENTRY}" that ${RING_OFFSET_COLOR} resolves the offset colour through`,
    )
  }
}

/** @throws when the digest is not presence-gated, or the two renders do not differ. */
function assertDigestPresence(digestMarkup: string, cleanMarkup: string): void {
  if (!digestMarkup.includes(SENTINEL_DIGEST)) {
    fail(
      `the rendered boundary must surface the server digest "${SENTINEL_DIGEST}" when the prop is present: ${digestMarkup}`,
    )
  }

  if (cleanMarkup.includes(SENTINEL_DIGEST)) {
    fail(`the rendered boundary must not surface a digest when the prop is absent: ${cleanMarkup}`)
  }

  if (digestMarkup === cleanMarkup) {
    fail(
      'the digest-bearing and digest-less renders must differ — the digest is presence-gated, not unconditional',
    )
  }
}

/** @throws when the raw error text, or the requested URL it names, reaches the visitor. */
function assertNoInternals(label: string, markup: string, error: Error): void {
  if (markup.includes(error.message)) {
    fail(
      `${label}: the rendered boundary must not show the raw error text (it names the internal request URL): ${markup}`,
    )
  }

  if (markup.includes(EXPECTED_URL)) {
    fail(
      `${label}: the rendered boundary must not show the requested URL ${EXPECTED_URL}: ${markup}`,
    )
  }
}

/** @throws when the failure state offers no way home. */
function assertHomeAffordance(markup: string): void {
  if (!markup.includes(HOME_HREF)) {
    fail(`the rendered boundary must offer a way home — an anchor with href="/": ${markup}`)
  }
}

export async function run(): Promise<void> {
  const reset = () => {}
  const css = readFileSync(join(process.cwd(), GLOBALS_CSS), 'utf8')

  // A server-thrown failure carries a digest; a client-thrown one legitimately has none.
  const withDigest = Object.assign(new Error(ERROR_MESSAGE), {
    name: 'DataLayerError',
    digest: SENTINEL_DIGEST,
  })
  const withoutDigest = Object.assign(new Error(ERROR_MESSAGE), { name: 'DataLayerError' })

  const digestMarkup = renderToStaticMarkup(
    createElement(ErrorBoundary, { error: withDigest, reset }),
  )
  const cleanMarkup = renderToStaticMarkup(
    createElement(ErrorBoundary, { error: withoutDigest, reset }),
  )

  assertMarker(digestMarkup)
  assertHeading(digestMarkup)
  assertRingOffset(digestMarkup, css)
  assertDigestPresence(digestMarkup, cleanMarkup)
  assertNoInternals('the digest render', digestMarkup, withDigest)
  assertNoInternals('the digest-less render', cleanMarkup, withoutDigest)
  assertHomeAffordance(digestMarkup)
}
