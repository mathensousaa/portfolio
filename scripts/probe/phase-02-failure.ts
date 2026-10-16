/**
 * Criterion 2's typed-failure half (D-14, D-17, D-19).
 *
 * The runner supplies `NEXT_PUBLIC_USE_MOCK=false` and `NEXT_PUBLIC_API_URL=http://127.0.0.1:9`, so
 * the live branch issues a real request to a port nothing listens on. The probe asserts the three
 * regressions its half guards: the call must NOT resolve (an empty-data success is the failure this
 * exists to catch), it must reject with an error whose `name` is `DataLayerError` (an untyped crash
 * is the other), and that error's message must name the requested URL.
 *
 * It is run under `node --conditions=react-server` — the only resolution mode in which the
 * `server-only` marker, and therefore this probe's whole import chain, loads. `react-dom/server`
 * cannot load under that condition (measured: the `react-server` condition maps every
 * `react-dom/server*` subpath to `server.react-server.js`, which throws at load), so the rendered
 * half lives in `phase-02-boundary.ts` and runs WITHOUT the condition. Keeping the two halves in
 * separate files is what keeps each command's mode honest — do not merge them into one.
 *
 * The probe sets nothing itself: the switch and the base URL are read at module scope when the
 * compiled config module is first required, so the environment is the runner's job.
 */
import { API_URL } from '@/config/environment'
import { getResume } from '@/lib/api/accessors'

const EXPECTED_ERROR_NAME = 'DataLayerError'
/** Mirrors the client's `RESUME_PATH`; duplicated because this probe imports the accessor layer only. */
const RESUME_PATH = '/api/v1/resume'
const EXPECTED_URL = `${API_URL}${RESUME_PATH}`

/**
 * @throws when the live branch fails in any way other than a typed `DataLayerError` naming the URL.
 */
export async function run(): Promise<void> {
  let resolved = false
  let rejection: unknown

  try {
    await getResume()
    resolved = true
  } catch (error) {
    rejection = error
  }

  if (resolved) {
    throw new Error(
      'the live branch RESOLVED under NEXT_PUBLIC_USE_MOCK=false — an empty-data success is the regression this probe asserts against',
    )
  }

  if (!(rejection instanceof Error)) {
    throw new Error(`the live branch rejected with a non-Error value: ${String(rejection)}`)
  }

  if (rejection.name !== EXPECTED_ERROR_NAME) {
    throw new Error(
      `the live branch rejected with an untyped error (name "${rejection.name}") instead of ${EXPECTED_ERROR_NAME}`,
    )
  }

  if (!rejection.message.includes(EXPECTED_URL)) {
    throw new Error(
      `the ${EXPECTED_ERROR_NAME} message does not name the requested URL: expected it to carry "${EXPECTED_URL}", received "${rejection.message}"`,
    )
  }
}
