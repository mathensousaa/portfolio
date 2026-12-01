/**
 * The contract this frontend owns and the backend must honour.
 *
 * Authority for every column, type, nullability and relation:
 * `../portfolio-api/docs/tasks/phase-1-entities.md`. The names below are the camelCase projection
 * of the backend's snake_case columns (D-03) — the snake_case names are an implementation detail
 * the backend converts at its serializer.
 *
 * Field rules: a nullable backend column is `| null` and never an optional property (D-04), and
 * `metadata` is `Record<string, unknown>` so the type boundary is never erased by an untyped
 * value. This module is compile-time only and costs nothing at run time (D-02).
 */

import type { Localized } from '@/types/localized'

/** The CV profile — a singleton row (the backend's `id` defaults to 1). */
export interface Profile {
  id: number
  name: string
  title: string
  subtitle: string | null
  location: string
  email: string
  phone: string | null
  avatarUrl: string | null
  summary: string
  metadata: Record<string, unknown> | null
  updatedAt: string
}

/** A single contact link, ordered by `displayOrder`. */
export interface SocialLink {
  id: number
  platform: string
  label: string
  url: string
  /** A Lucide icon name, or `null` when the row carries none. */
  icon: string | null
  isVisible: boolean
  displayOrder: number
}

/** A skill category. The backend nests its 1:N `skills` (cascade delete). */
export interface SkillCategory {
  id: number
  /** The canonical English label, mirroring the backend's `name` column (D-02). */
  name: string
  icon: string | null
  displayOrder: number
  /** The bilingual label from `docs/mockup-spec.json` `data.skillCategories[].label` (D-05). */
  label: Localized<string>
  skills: Skill[]
}

/** A single skill inside a category. */
export interface Skill {
  id: number
  categoryId: number
  name: string
  /** A devicon/simpleicons slug, or `null`. */
  icon: string | null
  /** Self-assessed 1–5, or `null` when unrated. */
  proficiencyLevel: number | null
  isVisible: boolean
  displayOrder: number
}

/**
 * The closed set of employment types the spec's own `meta` lines state.
 *
 * The backend column is a `varchar`, and its task doc lists `full-time`, `contract` and `intern`
 * as examples in a Notes column rather than a closed enum — while the spec states `Apprenticeship`
 * and `Freelance` for two past roles. The union therefore follows the spec's wording instead of
 * forcing those two roles into a category the spec does not use.
 */
export type EmploymentType = 'full-time' | 'contract' | 'intern' | 'apprenticeship' | 'freelance'

/**
 * One spell of work at a company (D-01).
 *
 * The unit the horizontal timeline renders and the unit the company's span is derived from. Its
 * dates are the only time facts the data stores: a company's start, end and duration are computed
 * from these (D-02, D-03), never kept beside them.
 */
export interface ExperienceRole {
  id: number
  title: string
  /** The backend's `employment_type` column, closed to the values the spec states. */
  employmentType: EmploymentType
  /** An ISO date string (`YYYY-MM-DD`). */
  startDate: string
  /** An ISO date string, or `null` while the role is current. */
  endDate: string | null
  /** The bilingual role description from `docs/mockup-spec.json` `data.experiences.items[].roles[]`. */
  description: Localized<string>
  /** Tag labels from the same role row. */
  tags: string[]
}

/**
 * A company's roles: at least one, then any number (D-01).
 *
 * A tuple rather than `ExperienceRole[]` so a company with zero roles is a compile-time error
 * instead of a runtime sentinel nobody reads.
 */
export type ExperienceRoles = [ExperienceRole, ...ExperienceRole[]]

/**
 * A single company row: one company, one or more roles (D-01 through D-04).
 *
 * The bilingual fields and the `node` union are not backend columns; they come from
 * `docs/mockup-spec.json` `data.experiences.items`. The backend's snake_case columns are an
 * implementation detail it converts at its serializer (D-03).
 *
 * **The company's span and duration are derived, never stored** (D-02, D-03): `startDate` is the
 * earliest role start, `endDate` the latest role end (or open while any role is), and the duration
 * an inclusive month count localized at render. The prose `period` is retired and `meta` is reduced
 * to the bilingual `location`, the one fact the roles cannot derive (D-04).
 */
export interface Experience {
  id: number
  companyName: string
  companyDescription: string | null
  companyLogoUrl: string | null
  /**
   * The company's city and work mode, bilingual like every other content field (D-04, I18N-01):
   * `"Jacareí, SP · Presencial"` / `"Jacareí, SP · On-site"`. A single Portuguese string would
   * render `Remoto` on the English page, which is the regression this shape prevents.
   */
  location: Localized<string> | null
  scopeLine: string | null
  isVisible: boolean
  displayOrder: number
  /** The self-reference to a parent row, or `null` at the top level. */
  parentId: number | null
  metadata: Record<string, unknown> | null
  /** Bilingual company description from `docs/mockup-spec.json` `data.experiences.items[].text`. */
  text: Localized<string>
  /** The company's roles, earliest first; at least one (D-01). */
  roles: ExperienceRoles
  /** The timeline node state, from `docs/mockup-spec.json` `data.experiences.items[].node`. */
  node: 'active' | 'past'
  bullets: ExperienceBullet[]
  /** The backend's self-reference: nested rows of the same shape. */
  children: Experience[]
}

/** A bullet inside an experience. */
export interface ExperienceBullet {
  id: number
  experienceId: number
  content: string
  /** "achievement" / "responsibility" / "tech", or `null`. */
  category: string | null
  isHighlighted: boolean
  displayOrder: number
}

/** A side project card. */
export interface SideProject {
  id: number
  name: string
  tagline: Localized<string> | null
  description: Localized<string> | null
  imageUrl: string | null
  /** A Postgres array column on the backend. */
  techStack: string[]
  url: string | null
  githubUrl: string | null
  isVisible: boolean
  isFeatured: boolean
  displayOrder: number
  metadata: Record<string, unknown> | null
}

/** A degree or diploma. */
export interface Education {
  id: number
  degree: string
  fieldOfStudy: string
  institution: string
  institutionLogoUrl: string | null
  startYear: number
  /** `null` while the course is in progress. */
  endYear: number | null
  isVisible: boolean
  displayOrder: number
}

/** A spoken language. */
export interface Language {
  id: number
  language: string
  proficiency: string
  /** A country code, or `null`. */
  flagIcon: string | null
  displayOrder: number
}

/** A volunteering row. */
export interface Volunteering {
  id: number
  organization: string
  role: string
  organizationLogoUrl: string | null
  description: string | null
  isVisible: boolean
  displayOrder: number
}

/** A cached GitHub statistic. `metricValue` is a jsonb column, so its structure is open. */
export interface GitHubMetric {
  id: number
  /** "total_stars", "top_languages", … — unique on the backend. */
  metricKey: string
  metricValue: unknown
  fetchedAt: string
}

/**
 * The aggregate `GET /resume` payload (D-16). The key order is the backend's own — the order its
 * `getFullResume()` destructures and returns.
 */
export interface ResumeResponse {
  profile: Profile
  socialLinks: SocialLink[]
  skills: SkillCategory[]
  experiences: Experience[]
  projects: SideProject[]
  education: Education[]
  languages: Language[]
  volunteering: Volunteering[]
  githubMetrics: GitHubMetric[]
}
