import { cache } from 'react'

import { fetchResume } from '@/lib/api/client'
import type {
  Experience,
  Profile,
  ResumeResponse,
  SideProject,
  SkillCategory,
} from '@/types/entities'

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

/**
 * The work history, projected out of the one aggregate request.
 *
 * A zero-argument selector, not a second request: it awaits the cached aggregate and returns one
 * slice of it, which is what keeps success criterion 4's single-request guarantee structurally
 * true rather than a convention (D-16, D-17).
 */
export async function getExperiences(): Promise<Experience[]> {
  const { experiences } = await getResume()

  return experiences
}

/** The skill categories with their nested tiles, projected out of the one aggregate request. */
export async function getSkills(): Promise<SkillCategory[]> {
  const { skills } = await getResume()

  return skills
}

/** The side projects, projected out of the one aggregate request. */
export async function getProjects(): Promise<SideProject[]> {
  const { projects } = await getResume()

  return projects
}
