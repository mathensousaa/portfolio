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
 * A single work row: a top-level role, or — through `parentId` — a nested one.
 *
 * The bilingual fields and the `node` union are not backend columns; they come from
 * `docs/mockup-spec.json` `data.experiences.items`. The backend's snake_case columns are an
 * implementation detail it converts at its serializer (D-03), and the spec's sentinel values are
 * replaced by real CV content in plan 02-02.
 */
export interface Experience {
  id: number
  companyName: string
  companyDescription: string | null
  companyLogoUrl: string | null
  role: string
  location: string | null
  /** The backend's `employment_type` column, closed to the values the spec states. */
  employmentType: EmploymentType
  /** An ISO date string. */
  startDate: string
  /** An ISO date string, or `null` while the role is current. */
  endDate: string | null
  scopeLine: string | null
  isVisible: boolean
  displayOrder: number
  /** The self-reference to a parent row, or `null` at the top level. */
  parentId: number | null
  metadata: Record<string, unknown> | null
  /** Bilingual period from `docs/mockup-spec.json` `data.experiences.items[].period` (D-05). */
  period: Localized<string>
  /** Bilingual meta line from `docs/mockup-spec.json` `data.experiences.items[].meta` (D-05). */
  meta: Localized<string>
  /** Bilingual description from `docs/mockup-spec.json` `data.experiences.items[].text` (D-05). */
  text: Localized<string>
  /** The spec's nested sub-role (`data.experiences.items[3].sub`), or `null` when there is none. */
  sub: {
    role: string
    period: Localized<string>
    text: Localized<string>
  } | null
  /** Tag labels from `docs/mockup-spec.json` `data.experiences.items[].tags`. */
  tags: string[]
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
  tagline: string | null
  description: string | null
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
