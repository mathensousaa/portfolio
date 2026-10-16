import { education } from '@/lib/mock/education'
import { experiences } from '@/lib/mock/experiences'
import { githubMetrics } from '@/lib/mock/github-metrics'
import { languages } from '@/lib/mock/languages'
import { profile } from '@/lib/mock/profile'
import { projects } from '@/lib/mock/projects'
import { skillCategories } from '@/lib/mock/skills'
import { socialLinks } from '@/lib/mock/social-links'
import { volunteering } from '@/lib/mock/volunteering'
import type { ResumeResponse } from '@/types/entities'

/**
 * The aggregate the mock branch resolves, in the backend's own key order (D-16).
 *
 * Each resource is owned by its own module and wired in here. All nine keys are now populated or
 * explicitly empty, so the payload is complete against `ResumeResponse`: `skills` carries the
 * spec's six categories with their 27 nested tiles, the four CV-sourced resources carry the CV's
 * own rows, and `githubMetrics` is deliberately empty because neither source states a metric.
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
    education,
    languages,
    volunteering,
    githubMetrics,
  }
}
