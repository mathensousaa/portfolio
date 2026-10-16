/**
 * Criterion 2's rendered half (D-17, D-19).
 *
 * It renders the locale segment's boundary and asserts that the failure reaches the visitor as
 * markup carrying `data-error-boundary` — a rendered state, not a log line.
 *
 * It is run WITHOUT `node --conditions=react-server`, because that is the only mode in which
 * `react-dom/server` resolves (measured: under the `react-server` condition every
 * `react-dom/server*` subpath maps to `server.react-server.js`, which throws at load). This half
 * therefore cannot import the `server-only` chain — which is why the typed-error half lives in
 * `phase-02-failure.ts` and runs under that condition. Do not merge the two files into one command.
 *
 * It builds a `DataLayerError`-shaped error locally rather than importing the real class: the class
 * lives in a module that imports the server-only marker. The real class's `name` and message are the
 * typed-error half's assertion; this half asserts that the failure is rendered.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import ErrorBoundary from '@/app/[locale]/error'

const BOUNDARY_MARKER = 'data-error-boundary'
const EXPECTED_URL = 'http://127.0.0.1:9/api/v1/resume'

/** @throws when the rendered boundary loses its marker, i.e. the failure is no longer a state. */
export async function run(): Promise<void> {
  const error = Object.assign(
    new Error(`the resume request could not reach the API (${EXPECTED_URL})`),
    { name: 'DataLayerError' },
  )
  const reset = () => {}

  const markup = renderToStaticMarkup(createElement(ErrorBoundary, { error, reset }))

  if (!markup.includes(BOUNDARY_MARKER)) {
    throw new Error(`the rendered boundary lost its ${BOUNDARY_MARKER} marker: ${markup}`)
  }
}
