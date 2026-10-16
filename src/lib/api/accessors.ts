import { cache } from 'react'

import { fetchResume } from '@/lib/api/client'
import type { Profile, ResumeResponse } from '@/types/entities'

/**
 * The one request. `cache` is load-bearing, not decoration: React's request-scoped cache is what
 * makes every selector below share one resolution inside a single Server Component render, so a
 * page that reads several resources still issues one aggregate request (D-16).
 */
export const getResume = cache(async (): Promise<ResumeResponse> => fetchResume())

/** The CV profile, projected out of the one aggregate request. */
export async function getProfile(): Promise<Profile> {
  const { profile } = await getResume()

  return profile
}
