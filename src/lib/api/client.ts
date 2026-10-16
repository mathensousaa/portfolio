import 'server-only'

import { API_URL, USE_MOCK } from '@/config/environment'
import { getMockResume } from '@/lib/mock'
import type { ResumeResponse } from '@/types/entities'

// Named constants, never a URL literal at a call site (docs/CONVENTIONS.md (c)).
export const API_PATH_PREFIX = '/api/v1'
export const RESUME_PATH = `${API_PATH_PREFIX}/resume`
export const RESUME_URL = `${API_URL}${RESUME_PATH}`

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
 * The live payload must carry a `profile` object before it may be treated as a resume. Without
 * this check a 200 carrying an empty body would resolve as typed application data, and the
 * accessors would hand a page an absent value instead of a failure (D-17).
 */
function isResumePayload(value: unknown): value is ResumeResponse {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const { profile } = value as Record<string, unknown>

  return typeof profile === 'object' && profile !== null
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
    const response = await fetch(RESUME_URL)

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

    throw new DataLayerError(RESUME_URL, 'the resume request could not reach the API')
  }
}
