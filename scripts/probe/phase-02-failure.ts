/**
 * Criterion 2's typed-failure half (D-14, D-17, D-19).
 *
 * The runner supplies `NEXT_PUBLIC_USE_MOCK=false` and `NEXT_PUBLIC_API_URL=http://127.0.0.1:9`, so
 * the live branch targets a port nothing listens on. The probe asserts three regressions through
 * two mechanisms:
 *
 *   1. **A refused connection** (the runner's dead port, real `fetch`) must NOT resolve — an
 *      empty-data or unreachable success is the failure this exists to catch.
 *   2. **A malformed or partial 200** (stubbed over `globalThis.fetch`) must reject as well. This
 *      case is why the probe exists in its current shape: the guard originally validated only
 *      `profile`, so a `{"profile":{}}` body resolved as a typed resume and the projection
 *      accessors handed a page `undefined` (CR-01).
 *   3. **A full nine-key 200** must still RESOLVE. The positive case is load-bearing: a guard that
 *      rejected everything would satisfy cases 1 and 2 while destroying the data layer.
 *
 * Every rejection must be a typed `DataLayerError` (an untyped crash is the other regression) whose
 * message names the requested URL.
 *
 * It is run under `node --conditions=react-server` — the only resolution mode in which the
 * `server-only` marker, and therefore this probe's whole import chain, loads. `react-dom/server`
 * cannot load under that condition (measured: the `react-server` condition maps every
 * `react-dom/server*` subpath to `server.react-server.js`, which throws at load), so the rendered
 * half lives in `phase-02-boundary.ts` and runs WITHOUT the condition. Keeping the two halves in
 * separate files is what keeps each command's mode honest — do not merge them into one.
 *
 * The probe sets no environment itself: the switch and the base URL are read at module scope when
 * the compiled config module is first required, so the environment is the runner's job.
 */
import { API_URL } from '@/config/environment'
import { getResume } from '@/lib/api/accessors'

const EXPECTED_ERROR_NAME = 'DataLayerError'
/** Mirrors the client's `RESUME_PATH`; duplicated because this probe imports the accessor layer only. */
const RESUME_PATH = '/api/v1/resume'
const EXPECTED_URL = `${API_URL}${RESUME_PATH}`

/** The aggregate's nine keys with correctly-typed members — the one body that may resolve. */
const FULL_AGGREGATE = {
  profile: {},
  socialLinks: [],
  skills: [],
  experiences: [],
  projects: [],
  education: [],
  languages: [],
  volunteering: [],
  githubMetrics: [],
}

/** 200 bodies that must never be mistaken for a resume, in the order they stop being one. */
const MALFORMED_BODIES: { label: string; body: unknown }[] = [
  { label: 'a bare {"profile":{}} body', body: { profile: {} } },
  { label: 'an empty object body', body: {} },
  { label: 'a profile with only one of the eight arrays', body: { profile: {}, skills: [] } },
]

const realFetch = globalThis.fetch

/** Replaces the one fetch the client performs, for the duration of a single call. */
function stubFetchWith(body: unknown): void {
  globalThis.fetch = (async () =>
    new Response(JSON.stringify(body), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })) as typeof globalThis.fetch
}

type Outcome = { resolved: true; payload: unknown } | { resolved: false; rejection: unknown }

async function callLiveBranch(): Promise<Outcome> {
  try {
    return { resolved: true, payload: await getResume() }
  } catch (error) {
    return { resolved: false, rejection: error }
  }
}

/**
 * Asserts a rejection is the typed error, naming the requested URL.
 *
 * @throws when the live branch resolved, or failed in any way other than a typed `DataLayerError`.
 */
function assertTypedRejection(label: string, outcome: Outcome): string {
  if (outcome.resolved) {
    throw new Error(
      `${label}: the live branch RESOLVED under NEXT_PUBLIC_USE_MOCK=false — an empty or partial success is the regression this probe asserts against`,
    )
  }

  const { rejection } = outcome

  if (!(rejection instanceof Error)) {
    throw new Error(`${label}: rejected with a non-Error value: ${String(rejection)}`)
  }

  if (rejection.name !== EXPECTED_ERROR_NAME) {
    throw new Error(
      `${label}: rejected with an untyped error (name "${rejection.name}") instead of ${EXPECTED_ERROR_NAME}`,
    )
  }

  if (!rejection.message.includes(EXPECTED_URL)) {
    throw new Error(
      `${label}: the ${EXPECTED_ERROR_NAME} message does not name the requested URL: expected it to carry "${EXPECTED_URL}", received "${rejection.message}"`,
    )
  }

  return rejection.message
}

export async function run(): Promise<void> {
  // Cases 1-3: a 200 that is not a complete aggregate must reject, and the rejection must be typed.
  for (const { label, body } of MALFORMED_BODIES) {
    stubFetchWith(body)

    const message = assertTypedRejection(`a 200 carrying ${label}`, await callLiveBranch())

    if (!message.includes('not a resume')) {
      throw new Error(
        `a 200 carrying ${label}: rejected for the wrong reason — expected the guard's "not a resume" detail, received "${message}"`,
      )
    }
  }

  // Case 4: the guard must not be so strict that correct data stops resolving.
  stubFetchWith(FULL_AGGREGATE)

  const successful = await callLiveBranch()

  if (!successful.resolved) {
    throw new Error(
      `a 200 carrying the full nine-key aggregate: expected it to resolve, but it rejected with "${String(
        (successful as { rejection: unknown }).rejection,
      )}" — an over-strict guard is as broken as a missing one`,
    )
  }

  globalThis.fetch = realFetch

  // Case 5: the unreachable-endpoint half, against the runner's dead port and the real fetch.
  assertTypedRejection(
    `an unreachable endpoint (${API_URL})`,
    await callLiveBranch(),
  )
}
