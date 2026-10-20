/**
 * The whole mock dataset, asserted in process against both of its sources.
 *
 * This is the phase's comparator. It reaches the payload through `@/lib/api/accessors`, never
 * through a `@/lib/mock/*` module, so it proves the assembled aggregate a section will render
 * rather than the literals alone. Every expectation comes from the approved spec JSON itself or
 * from `career-ops/cv.md`'s values — nothing is transcribed beside the source, so an assertion
 * cannot drift from the spec when the author edits it.
 *
 * The four things this file is here to prove, in the order it asserts them:
 *   1. the aggregate's shape — all nine backend keys, in the backend's order, none undefined;
 *   2. the six categories and the derived tile-to-category membership — set equality against the
 *      spec's 27 tile labels, plus the per-category counts, so a dropped, duplicated or moved tile
 *      fails here rather than highlighting the wrong pill in Phase 5;
 *   3. the merge over the real 27 skills — 27 view models, no unresolved key, each one's layout
 *      matching the spec tile at its own index. Until now that merge could only be probed with a
 *      fixture, so a key that fails to resolve on real data would have surfaced at render time;
 *   4. the four CV-sourced resources and the career headline facts, re-asserted here so the
 *      comparator is self-contained.
 *
 * It runs through the retained probe harness (`tsconfig.probe.json` + the `@/` shim).
 */
import { LOCALES } from '@/i18n/locales'
import { getResume } from '@/lib/api/accessors'
import { TILE_PRESENTATION, mergeSkillsWithPresentation } from '@/lib/presentation/tiles'
import type {
  Education,
  Experience,
  Language,
  ResumeResponse,
  SideProject,
  Skill,
  SkillCategory,
  Volunteering,
} from '@/types/entities'

import spec from '../../docs/mockup-spec.json'

/** The backend's own aggregate key order (`phase-4-resume-and-seed.md` `getFullResume()`). */
const BACKEND_KEYS = [
  'profile',
  'socialLinks',
  'skills',
  'experiences',
  'projects',
  'education',
  'languages',
  'volunteering',
  'githubMetrics',
] as const

const SPEC_CATEGORIES = spec.data.skillCategories
const SPEC_TILES = spec.data.skillTiles.tiles

const TILE_COUNT = 27
/** The derived membership's per-category counts, in the spec's category order. */
const EXPECTED_CATEGORY_COUNTS = [5, 3, 7, 4, 4, 4]
/** The five tiles the spec leaves without a slug — these must ship `icon: null`. */
const NULL_SLUG_TILE_COUNT = 5

const EXPECTED_COMPANIES = [
  'CI&T',
  '8 Figure Agency',
  'Vello Aceleradora de E-commerces',
  'ABDOU | Retail Design',
  'IFSP · Instituto Federal de São Paulo',
  'Industrial Service',
]
const EXPERIENCE_COUNT = 6
const ABDOU_INDEX = 3
const EXPECTED_ABDOU_ROLE_COUNT = 2
const EXPECTED_INTERN_ROLE = 'Front-end Software Development Intern'

const EXPECTED_PROJECT_NAMES = ['Taskion', 'orcaAi', 'Wedhub']
const PROJECT_COUNT = 4
const STUB_CARD_INDEX = 3

const EXPECTED_EDUCATION = [
  {
    degree: 'Associate Degree',
    fieldOfStudy: 'Systems Analysis and Development',
    institution: 'IFSP',
    startYear: 2022,
    endYear: 2024,
  },
  {
    degree: 'Technical Diploma',
    fieldOfStudy: 'Web Development',
    institution: 'ETEC',
    startYear: 2019,
    endYear: 2021,
  },
]

const EXPECTED_LANGUAGES = [
  { language: 'English', proficiency: 'Full professional proficiency' },
  { language: 'Portuguese', proficiency: 'Native' },
]

const EXPECTED_VOLUNTEERING_ORGANIZATION = 'Watch Tower Bible & Tract Society of Pennsylvania'
const EXPECTED_VOLUNTEERING_ROLE = 'Publisher'

/** One layout record, as both the presentation map and a spec tile express it. */
type Layout = { fill: string; x: number; y: number; rotation: number }

function assertLayout(label: string, actual: Layout, expected: Layout): void {
  if (actual.fill !== expected.fill) {
    throw new Error(`${label}.fill: expected "${expected.fill}", received "${actual.fill}"`)
  }

  if (actual.x !== expected.x) {
    throw new Error(`${label}.x: expected ${expected.x}, received ${actual.x}`)
  }

  if (actual.y !== expected.y) {
    throw new Error(`${label}.y: expected ${expected.y}, received ${actual.y}`)
  }

  if (actual.rotation !== expected.rotation) {
    throw new Error(`${label}.rotation: expected ${expected.rotation}, received ${actual.rotation}`)
  }
}

/** The spec's expected layout for the tile a skill points at through its global order. */
function specLayout(index: number): Layout {
  const tile = SPEC_TILES[index]

  if (tile === undefined) {
    throw new Error(`data.skillTiles.tiles[${index}]: no such tile in the approved spec`)
  }

  return { fill: tile.fill, x: tile.x, y: tile.y, rotation: tile.rotation }
}

function assertAggregateShape(resume: ResumeResponse): void {
  const keys = Object.keys(resume)
  const values = resume as unknown as Record<string, unknown>

  if (keys.length !== BACKEND_KEYS.length) {
    throw new Error(
      `getResume(): expected ${BACKEND_KEYS.length} aggregate keys, received ${keys.length} (${keys.join(', ')})`,
    )
  }

  BACKEND_KEYS.forEach((expectedKey, index) => {
    if (keys[index] !== expectedKey) {
      throw new Error(
        `getResume() key [${index}]: expected "${expectedKey}" (the backend's order), received "${keys[index]}"`,
      )
    }

    if (values[expectedKey] === undefined) {
      throw new Error(`getResume().${expectedKey}: expected a value, received undefined`)
    }
  })
}

function assertCategories(skills: SkillCategory[]): void {
  if (skills.length !== SPEC_CATEGORIES.length) {
    throw new Error(
      `skills.length: expected the spec's ${SPEC_CATEGORIES.length} categories, received ${skills.length}`,
    )
  }

  skills.forEach((category, index) => {
    const specCategory = SPEC_CATEGORIES[index]
    const label = `skills[${index}] (the spec's "${specCategory.id}" row)`

    // The contract's `id` is numeric (the backend's column is an `int PK`) while the spec
    // identifies a category by a string slug, so the numeric projection is the spec index + 1.
    if (category.id !== index + 1) {
      throw new Error(
        `${label}.id: expected ${index + 1} (the spec index + 1), received ${category.id}`,
      )
    }

    if (category.name !== specCategory.label.en) {
      throw new Error(
        `${label}.name: expected the spec's English label "${specCategory.label.en}", received "${category.name}"`,
      )
    }

    if (category.displayOrder !== index) {
      throw new Error(
        `${label}.displayOrder: expected the spec index ${index}, received ${category.displayOrder}`,
      )
    }

    LOCALES.forEach((locale) => {
      if (category.label[locale] !== specCategory.label[locale]) {
        throw new Error(
          `${label}.label.${locale}: expected "${specCategory.label[locale]}", received "${category.label[locale]}"`,
        )
      }
    })
  })
}

function flattenSkills(skills: SkillCategory[]): Skill[] {
  return skills.flatMap((category) => category.skills)
}

/** The derivation check: the shipped tile set is the spec's 27, exactly once each. */
function assertTileCoverage(skills: SkillCategory[], allSkills: Skill[]): void {
  if (allSkills.length !== TILE_COUNT) {
    throw new Error(
      `nested skills: expected ${TILE_COUNT} in total, received ${allSkills.length} — a tile was dropped or duplicated`,
    )
  }

  const shipped = allSkills.map((skill) => skill.name).sort()
  const expected = SPEC_TILES.map((tile) => tile.label).sort()

  shipped.forEach((name, index) => {
    if (name !== expected[index]) {
      throw new Error(
        `tile set: expected the spec's 27 labels, received a set that diverges at position ${index} ("${name}" vs "${expected[index]}") — a tile was added, dropped or renamed`,
      )
    }
  })

  const counts = skills.map((category) => category.skills.length)

  if (JSON.stringify(counts) !== JSON.stringify(EXPECTED_CATEGORY_COUNTS)) {
    throw new Error(
      `per-category counts: expected ${JSON.stringify(EXPECTED_CATEGORY_COUNTS)} in the spec's category order, received ${JSON.stringify(counts)}`,
    )
  }
}

function assertSlugsAndOrder(skills: SkillCategory[]): void {
  skills.forEach((category) => {
    category.skills.forEach((skill) => {
      const tile = SPEC_TILES[skill.displayOrder]

      if (tile === undefined) {
        throw new Error(
          `skill "${skill.name}".displayOrder: ${skill.displayOrder} names no spec tile`,
        )
      }

      if (skill.categoryId !== category.id) {
        throw new Error(
          `skill "${skill.name}".categoryId: expected its parent's id ${category.id}, received ${skill.categoryId}`,
        )
      }

      if (skill.name !== tile.label) {
        throw new Error(
          `skill "${skill.name}".name: expected the spec tile label at index ${skill.displayOrder} ("${tile.label}")`,
        )
      }

      if (skill.icon !== tile.slug) {
        throw new Error(
          `skill "${skill.name}".icon: expected the spec tile's slug ${JSON.stringify(tile.slug)}, received ${JSON.stringify(skill.icon)}`,
        )
      }

      if (skill.id !== skill.displayOrder + 1) {
        throw new Error(
          `skill "${skill.name}".id: expected ${skill.displayOrder + 1} (the tile index + 1), received ${skill.id}`,
        )
      }

      if (skill.proficiencyLevel !== null) {
        throw new Error(
          `skill "${skill.name}".proficiencyLevel: expected null (no source states a level), received ${JSON.stringify(skill.proficiencyLevel)}`,
        )
      }
    })
  })

  const nullSlugs = allSkillIcons(skills).filter((icon) => icon === null)

  if (nullSlugs.length !== NULL_SLUG_TILE_COUNT) {
    throw new Error(
      `null icons: expected the spec's ${NULL_SLUG_TILE_COUNT} null-slug tiles, received ${nullSlugs.length}`,
    )
  }
}

function allSkillIcons(skills: SkillCategory[]): (string | null)[] {
  return skills.flatMap((category) => category.skills.map((skill) => skill.icon))
}

/** The merge exercised on the real 27 — the assertion a fixture could never make. */
function assertMergeOverRealSkills(allSkills: Skill[]): void {
  const viewModels = mergeSkillsWithPresentation(allSkills)

  if (viewModels.length !== allSkills.length) {
    throw new Error(
      `mergeSkillsWithPresentation: expected one view model per skill (${allSkills.length}), received ${viewModels.length}`,
    )
  }

  viewModels.forEach((viewModel, index) => {
    const skill = allSkills[index]
    const label = `viewModels[${index}] ("${skill.name}")`
    const expectedKey = skill.icon ?? skill.name

    if (viewModel.skill !== skill) {
      throw new Error(`${label}.skill: expected the input skill at the same position`)
    }

    if (viewModel.key !== expectedKey) {
      throw new Error(`${label}.key: expected "${expectedKey}", received "${viewModel.key}"`)
    }

    const mapped = TILE_PRESENTATION[viewModel.key]

    if (mapped === undefined) {
      throw new Error(`${label}: TILE_PRESENTATION has no entry for key "${viewModel.key}"`)
    }

    assertLayout(`${label}.presentation vs TILE_PRESENTATION`, viewModel.presentation, mapped)
    assertLayout(
      `${label}.presentation vs the spec tile at index ${skill.displayOrder}`,
      viewModel.presentation,
      specLayout(skill.displayOrder),
    )
  })
}

function assertEducation(education: Education[]): void {
  if (education.length !== EXPECTED_EDUCATION.length) {
    throw new Error(
      `education.length: expected the CV's ${EXPECTED_EDUCATION.length} rows, received ${education.length}`,
    )
  }

  education.forEach((row, index) => {
    const expected = EXPECTED_EDUCATION[index]
    const label = `education[${index}] ("${expected.institution}")`

    if (
      row.institution !== expected.institution ||
      row.degree !== expected.degree ||
      row.fieldOfStudy !== expected.fieldOfStudy
    ) {
      throw new Error(
        `${label}: expected the CV's "${expected.degree}", "${expected.fieldOfStudy}", ${expected.institution}; received "${row.degree}", "${row.fieldOfStudy}", ${row.institution}`,
      )
    }

    if (row.startYear !== expected.startYear || row.endYear !== expected.endYear) {
      throw new Error(
        `${label}: expected the CV's ${expected.startYear}–${expected.endYear}, received ${row.startYear}–${row.endYear}`,
      )
    }

    if (row.institutionLogoUrl !== null) {
      throw new Error(
        `${label}.institutionLogoUrl: expected null (the CV carries no logo), received ${JSON.stringify(row.institutionLogoUrl)}`,
      )
    }

    if (row.displayOrder !== index) {
      throw new Error(`${label}.displayOrder: expected ${index}, received ${row.displayOrder}`)
    }
  })
}

function assertLanguages(languages: Language[]): void {
  if (languages.length !== EXPECTED_LANGUAGES.length) {
    throw new Error(
      `languages.length: expected the CV's ${EXPECTED_LANGUAGES.length} rows, received ${languages.length}`,
    )
  }

  languages.forEach((row, index) => {
    const expected = EXPECTED_LANGUAGES[index]
    const label = `languages[${index}]`

    if (row.language !== expected.language || row.proficiency !== expected.proficiency) {
      throw new Error(
        `${label}: expected the CV's "${expected.language}" / "${expected.proficiency}", received "${row.language}" / "${row.proficiency}"`,
      )
    }

    if (row.flagIcon !== null) {
      throw new Error(
        `${label}.flagIcon: expected null (the spec carries no flag), received ${JSON.stringify(row.flagIcon)}`,
      )
    }

    if (row.displayOrder !== index) {
      throw new Error(`${label}.displayOrder: expected ${index}, received ${row.displayOrder}`)
    }
  })
}

function assertVolunteering(volunteering: Volunteering[]): void {
  if (volunteering.length !== 1) {
    throw new Error(
      `volunteering.length: expected the CV's single row, received ${volunteering.length}`,
    )
  }

  const row = volunteering[0]

  if (
    row.organization !== EXPECTED_VOLUNTEERING_ORGANIZATION ||
    row.role !== EXPECTED_VOLUNTEERING_ROLE
  ) {
    throw new Error(
      `volunteering[0]: expected the CV's "${EXPECTED_VOLUNTEERING_ORGANIZATION}" / "${EXPECTED_VOLUNTEERING_ROLE}", received "${row.organization}" / "${row.role}"`,
    )
  }

  if (row.description !== null) {
    throw new Error(
      `volunteering[0].description: expected null (the CV states none), received ${JSON.stringify(row.description)}`,
    )
  }

  if (row.organizationLogoUrl !== null) {
    throw new Error(
      `volunteering[0].organizationLogoUrl: expected null, received ${JSON.stringify(row.organizationLogoUrl)}`,
    )
  }
}

/**
 * The resource with no source ships empty. A non-empty array here would mean the dataset presents
 * a number the CV and the spec both decline to state.
 */
function assertGitHubMetricsEmpty(metrics: unknown[]): void {
  if (metrics.length !== 0) {
    throw new Error(
      `githubMetrics.length: expected 0 (neither source states a metric), received ${metrics.length}`,
    )
  }
}

function assertCareerPayload(experiences: Experience[], projects: SideProject[]): void {
  if (experiences.length !== EXPERIENCE_COUNT) {
    throw new Error(
      `experiences.length: expected ${EXPERIENCE_COUNT}, received ${experiences.length}`,
    )
  }

  experiences.forEach((experience, index) => {
    const expected = EXPECTED_COMPANIES[index]

    if (experience.companyName !== expected) {
      throw new Error(
        `experiences[${index}].companyName: expected "${expected}", received "${experience.companyName}"`,
      )
    }
  })

  const abdouRoles = experiences[ABDOU_INDEX].roles

  if (abdouRoles.length !== EXPECTED_ABDOU_ROLE_COUNT) {
    throw new Error(
      `experiences[${ABDOU_INDEX}].roles.length: expected ABDOU's ${EXPECTED_ABDOU_ROLE_COUNT} roles, received ${abdouRoles.length}`,
    )
  }

  if (abdouRoles[0].title !== EXPECTED_INTERN_ROLE) {
    throw new Error(
      `experiences[${ABDOU_INDEX}].roles[0].title: expected "${EXPECTED_INTERN_ROLE}", received "${abdouRoles[0].title}"`,
    )
  }

  if (projects.length !== PROJECT_COUNT) {
    throw new Error(`projects.length: expected ${PROJECT_COUNT}, received ${projects.length}`)
  }

  EXPECTED_PROJECT_NAMES.forEach((name, index) => {
    if (projects[index].name !== name) {
      throw new Error(
        `projects[${index}].name: expected "${name}", received "${projects[index].name}"`,
      )
    }
  })

  if (projects[STUB_CARD_INDEX].metadata?.stub !== true) {
    throw new Error(
      `projects[${STUB_CARD_INDEX}].metadata.stub: expected true (the declared placeholder), received ${JSON.stringify(projects[STUB_CARD_INDEX].metadata?.stub)}`,
    )
  }
}

export async function run(): Promise<void> {
  const resume = await getResume()

  assertAggregateShape(resume)
  assertCategories(resume.skills)

  const allSkills = flattenSkills(resume.skills)

  assertTileCoverage(resume.skills, allSkills)
  assertSlugsAndOrder(resume.skills)
  assertMergeOverRealSkills(allSkills)

  assertEducation(resume.education)
  assertLanguages(resume.languages)
  assertVolunteering(resume.volunteering)
  assertGitHubMetricsEmpty(resume.githubMetrics)

  assertCareerPayload(resume.experiences, resume.projects)
}
