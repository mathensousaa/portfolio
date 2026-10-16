import 'server-only'

import { API_URL, USE_MOCK } from '@/config/environment'
import { getMockResume } from '@/lib/mock'
import type { ResumeResponse } from '@/types/entities'

// Named constants, never a URL literal at a call site (docs/CONVENTIONS.md (c)).
export const API_PATH_PREFIX = '/api/v1'
export const RESUME_PATH = `${API_PATH_PREFIX}/resume`
export const RESUME_URL = `${API_URL}${RESUME_PATH}`

/**
 * Bound on the one live request. Without a signal, an endpoint that accepts the connection and
 * then never answers leaves the Server Component render pending indefinitely, so criterion 2's
 * rendered failure state can never occur — only the connection-refused shape was exercised
 * (WR-02). A timeout rejects and then normalises into the same typed `DataLayerError` the boundary
 * renders.
 */
export const RESUME_TIMEOUT_MS = 10_000

/**
 * Every failure of the live branch is normalised into this one typed error, and its message names
 * the URL that was requested — so a dead or hostile endpoint can never be mistaken for real
 * content (D-14, D-17).
 */
export class DataLayerError extends Error {
  readonly url: string

  constructor(url: string, detail: string) {
    super(`${detail} (${url})`)
    this.name = 'DataLayerError'
    this.url = url
  }
}

/**
 * The eight array-valued members of the aggregate, in the backend's own key order (D-16).
 *
 * Guarding only `profile` was a real defect (CR-01): a 200 body of `{"profile": {}}` satisfied a
 * predicate declared over the whole nine-key `ResumeResponse`, so `getExperiences()` and
 * `getSkills()` handed a page `undefined` under non-optional `Promise<T[]>` types — a failure
 * mistaken for a successful response, which is what D-17 forbids.
 */
const RESUME_ARRAY_KEYS = [
  'socialLinks',
  'skills',
  'experiences',
  'projects',
  'education',
  'languages',
  'volunteering',
  'githubMetrics',
] as const

/**
 * Every key the accessors read must be present and of the right kind before a 200 body may be
 * treated as a resume: `profile` as a non-null object, and each of the eight arrays as an array.
 * Without this a 200 carrying an empty or partial body would resolve as typed application data,
 * and the accessors would hand a page an absent value instead of a failure (D-17, DATA-03).
 *
 * This validates the aggregate's *shape*, which is what the projection accessors destructure. It
 * does not validate the shape of the elements inside each array — that is the contract's job
 * downstream, not this guard's.
 */
function isResumePayload(value: unknown): value is ResumeResponse {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>
  const { profile } = candidate

  if (typeof profile !== 'object' || profile === null) {
    return false
  }

  return RESUME_ARRAY_KEYS.every((key) => Array.isArray(candidate[key]))
}

/**
 * The single fetch surface, and the only module that knows the fetch implementation. Both
 * branches return the same type: the mock branch resolves the CV aggregate, and the live branch
 * issues exactly one HTTP GET and fails safely with a typed error rather than resolving with
 * empty data.
 *
 * The live branch is wired and proven only to the point of failing safely; it is not proven
 * against real data. `NEXT_PUBLIC_USE_MOCK=false` erroring today is the passing state, not a
 * defect to fix by standing up a backend (D-14, D-19).
 */
export async function fetchResume(): Promise<ResumeResponse> {
  if (USE_MOCK) {
    return getMockResume()
  }

  try {
    const response = await fetch(RESUME_URL, { signal: AbortSignal.timeout(RESUME_TIMEOUT_MS) })

    if (!response.ok) {
      throw new DataLayerError(RESUME_URL, `the API answered with status ${response.status}`)
    }

    const payload: unknown = await response.json()

    if (!isResumePayload(payload)) {
      throw new DataLayerError(RESUME_URL, 'the API answered with a body that is not a resume')
    }

    return payload
  } catch (error) {
    if (error instanceof DataLayerError) {
      throw error
    }

    // A hung endpoint is a distinct, nameable failure: `AbortSignal.timeout` rejects with a
    // `TimeoutError` DOMException, which would otherwise share the connection-refused wording.
    const detail =
      error instanceof Error && error.name === 'TimeoutError'
        ? `the resume request did not answer within ${RESUME_TIMEOUT_MS}ms`
        : 'the resume request could not reach the API'

    throw new DataLayerError(RESUME_URL, detail)
  }
}
