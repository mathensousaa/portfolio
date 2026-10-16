/**
 * The contract's single public import surface (D-02): later phases read the typed data layer
 * through `@/types`.
 *
 * This module declares nothing of its own. Every name below is declared once — the 12 entities and
 * the `EmploymentType` union in `./entities`, and `Localized` in `./localized` — and is re-exported
 * here as a type only, so the barrel costs nothing at run time and cannot drift from the
 * declarations it points at. Relative specifiers are used rather than the `@/` alias so the module
 * has no self-referential import.
 *
 * If a later phase adds a contract type, extend this list explicitly: a type that exists but is not
 * re-exported here is a contract that cannot be reached through `@/types`.
 */

export type {
  Profile,
  SocialLink,
  SkillCategory,
  Skill,
  Experience,
  ExperienceBullet,
  SideProject,
  Education,
  Language,
  Volunteering,
  GitHubMetric,
  ResumeResponse,
  EmploymentType,
} from './entities'

export type { Localized } from './localized'
