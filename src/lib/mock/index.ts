import { experiences } from '@/lib/mock/experiences'
import { profile } from '@/lib/mock/profile'
import { projects } from '@/lib/mock/projects'
import { skillCategories } from '@/lib/mock/skills'
import { socialLinks } from '@/lib/mock/social-links'
import type { ResumeResponse } from '@/types/entities'

/**
 * The aggregate the mock branch resolves, in the backend's own key order (D-16).
 *
 * Each resource is owned by its own module and wired in here as that module ships. `skills` now
 * carries the spec's six categories with their 27 nested tiles; the four still-empty arrays are the
 * honest intermediate state rather than a placeholder value — every one of them is landed by this
 * plan's next task, and each arrives as a widening of this function's shape, never a rewrite.
 *
 * The mock is pure data: no environment read, no fetch, and no tile layout field — those belong to
 * the UI-only layer (D-13).
 */
export function getMockResume(): ResumeResponse {
  return {
    profile,
    socialLinks,
    skills: skillCategories,
    experiences,
    projects,
    education: [],
    languages: [],
    volunteering: [],
    githubMetrics: [],
  }
}
