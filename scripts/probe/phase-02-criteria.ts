/**
 * The in-process half of the phase's criterion ledger: the accessor payloads, the projection
 * property that makes four selectors one request, and the payload's purity.
 *
 * It imports the accessor layer and the presentation helper — never the transport module, whose
 * import would weaken criterion 5's story, and never a data module directly, because the point is
 * to prove the surface a section will use. It sets nothing in the environment: the mock branch is
 * the default and this probe is written for it.
 *
 * What it asserts, and what it deliberately does not:
 *   1. criterion 1 — every accessor resolves its payload, so an empty or absent value fails here
 *      rather than in a Phase 4 section;
 *   2. criterion 4's in-process half — each selector's result deep-equals the matching slice of the
 *      aggregate, which is what makes the four selectors projections of one result rather than four
 *      more reads;
 *   3. criterion 6 — a recursive walk of the whole payload finds no layout field, and the merge adds
 *      exactly the four layout properties per view model and changes nothing else.
 *
 * THE REQUEST COUNT IS DELIBERATELY NOT ASSERTED HERE. React's `cache` only deduplicates inside a
 * React request context, and no in-process harness can enter one — measured: three sequential calls
 * to the cached accessor produced three resolutions outside a request context. Counting calls in
 * this process would therefore measure the harness rather than the application, and any number it
 * produced would be a false claim. Criterion 4 is proven by structure instead (one call site, one
 * cached request, four selectors funnelling through it, zero request calls in components or routes)
 * and the SUMMARY records that boundary.
 *
 * The spec-versus-dataset comparison is `phase-02-content`'s, the failure path is
 * `phase-02-failure`'s, and the presentation map's comparison against the approved spec is
 * `phase-02-presentation`'s. This probe owns criterion 1, the projection property behind criterion
 * 4 and the purity property behind criterion 6, and it restates none of theirs.
 *
 * It runs through the retained probe harness (`tsconfig.probe.json` + the `@/` resolver shim).
 */
import {
  getExperiences,
  getProfile,
  getProjects,
  getResume,
  getSkills,
} from '@/lib/api/accessors'
import { mergeSkillsWithPresentation } from '@/lib/presentation/tiles'
import type {
  Experience,
  Profile,
  ResumeResponse,
  SideProject,
  Skill,
  SkillCategory,
} from '@/types/entities'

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

/** The CV profile values this probe pins, mirroring the tracer probe's headline facts. */
const EXPECTED_PROFILE_NAME = 'Matheus de Sousa'

/** The contract's numeric projection of the spec's six categories, in the spec's order. */
const CATEGORY_COUNT = 6
const TILE_COUNT = 27
const EXPERIENCE_COUNT = 6
const PROJECT_COUNT = 4

/**
 * The four layout properties the UI layer adds. They must appear in the merge's output and nowhere
 * in the payload — criterion 6 asserted as a property of the data rather than as a claim about code.
 */
const LAYOUT_KEYS = ['fill', 'rotation', 'x', 'y']

/** A JSON-shaped deep comparison: every value here is plain data, so key order is the only subtlety. */
function assertDeepEqual(label: string, actual: unknown, expected: unknown): void {
  const actualJson = JSON.stringify(actual)
  const expectedJson = JSON.stringify(expected)

  if (actualJson !== expectedJson) {
    throw new Error(
      `${label}: the projection does not deep-equal the aggregate's slice — expected ${truncate(expectedJson)}, received ${truncate(actualJson)}`,
    )
  }
}

function truncate(value: string | undefined): string {
  const text = value ?? 'undefined'

  return text.length > 240 ? `${text.slice(0, 240)}…` : text
}

/** Walks every array and object in the payload, naming the exact path of a leaked key. */
function assertNoLayoutKey(label: string, value: unknown, path: string): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoLayoutKey(label, item, `${path}[${index}]`))

    return
  }

  if (typeof value !== 'object' || value === null) {
    return
  }

  Object.entries(value).forEach(([key, nested]) => {
    if (LAYOUT_KEYS.includes(key)) {
      throw new Error(
        `${label}: the payload carries the layout key "${key}" at ${path}.${key} — layout belongs to the UI layer, not to the answer the API returns`,
      )
    }

    assertNoLayoutKey(label, nested, `${path}.${key}`)
  })
}

function assertAggregateShape(resume: ResumeResponse): void {
  const keys = Object.keys(resume)
  const values = resume as unknown as Record<string, unknown>

  if (keys.length !== BACKEND_KEYS.length) {
    throw new Error(
      `getResume(): expected the aggregate's ${BACKEND_KEYS.length} keys, received ${keys.length} (${keys.join(', ')})`,
    )
  }

  BACKEND_KEYS.forEach((key, index) => {
    if (keys[index] !== key) {
      throw new Error(
        `getResume() key [${index}]: expected "${key}" (the backend's order), received "${keys[index]}"`,
      )
    }

    if (values[key] === undefined) {
      throw new Error(`getResume().${key}: the accessor resolved an undefined value`)
    }
  })
}

/** Criterion 1: every accessor resolves its own payload rather than handing a section an absence. */
function assertAccessorPayloads(
  profile: Profile,
  resume: ResumeResponse,
  experiences: Experience[],
  categories: SkillCategory[],
  projects: SideProject[],
): void {
  if (profile.name !== EXPECTED_PROFILE_NAME) {
    throw new Error(
      `getProfile().name: expected "${EXPECTED_PROFILE_NAME}", received ${JSON.stringify(profile.name)}`,
    )
  }

  if (typeof profile.email !== 'string' || profile.email.length === 0) {
    throw new Error(
      `getProfile().email: expected a non-empty address, received ${JSON.stringify(profile.email)}`,
    )
  }

  if (categories.length !== CATEGORY_COUNT) {
    throw new Error(
      `getSkills(): expected ${CATEGORY_COUNT} categories, received ${categories.length}`,
    )
  }

  categories.forEach((category, index) => {
    // The contract's category id is numeric (the backend's column is an int PK) and is the spec
    // order plus one. The spec-side correlation — the slug, the English label, the display order —
    // belongs to `phase-02-content`'s comparator and is not restated here.
    if (category.id !== index + 1) {
      throw new Error(
        `getSkills()[${index}] ("${category.name}").id: expected ${index + 1} (the spec order plus one), received ${category.id}`,
      )
    }
  })

  const totalSkills = categories.reduce((total, category) => total + category.skills.length, 0)

  if (totalSkills !== TILE_COUNT) {
    throw new Error(
      `getSkills(): expected ${TILE_COUNT} nested skills in total, received ${totalSkills}`,
    )
  }

  if (experiences.length !== EXPERIENCE_COUNT) {
    throw new Error(
      `getExperiences(): expected ${EXPERIENCE_COUNT} entries, received ${experiences.length}`,
    )
  }

  if (projects.length !== PROJECT_COUNT) {
    throw new Error(`getProjects(): expected ${PROJECT_COUNT} entries, received ${projects.length}`)
  }

  assertAggregateShape(resume)
}

/** Criterion 4's in-process half: the selectors project the one result instead of reading again. */
async function assertSelectorProjections(): Promise<void> {
  const resume = await getResume()

  assertDeepEqual('getProfile() vs getResume().profile', await getProfile(), resume.profile)
  assertDeepEqual(
    'getExperiences() vs getResume().experiences',
    await getExperiences(),
    resume.experiences,
  )
  assertDeepEqual('getSkills() vs getResume().skills', await getSkills(), resume.skills)
  assertDeepEqual('getProjects() vs getResume().projects', await getProjects(), resume.projects)
}

/** Criterion 6: the payload carries API fields only, and the merge adds exactly the four. */
function assertLayoutPurity(resume: ResumeResponse, skills: Skill[]): void {
  assertNoLayoutKey('getResume()', resume, 'resume')

  const viewModels = mergeSkillsWithPresentation(skills)

  if (viewModels.length !== TILE_COUNT) {
    throw new Error(
      `mergeSkillsWithPresentation: expected one view model per tile (${TILE_COUNT}), received ${viewModels.length}`,
    )
  }

  viewModels.forEach((viewModel, index) => {
    const skill = skills[index]
    const label = `viewModels[${index}] (tile "${skill.name}")`

    if (viewModel.skill !== skill) {
      throw new Error(
        `${label}: the merge replaced the skill instead of carrying it — expected the input skill at the same position`,
      )
    }

    assertDeepEqual(`${label}.skill vs the input skill`, viewModel.skill, skill)

    const keys = Object.keys(viewModel.presentation).sort()

    if (JSON.stringify(keys) !== JSON.stringify(LAYOUT_KEYS)) {
      throw new Error(
        `${label}.presentation: expected exactly the layout keys ${JSON.stringify(LAYOUT_KEYS)}, received ${JSON.stringify(keys)}`,
      )
    }
  })
}

export async function run(): Promise<void> {
  const profile = await getProfile()
  const resume = await getResume()
  const experiences = await getExperiences()
  const categories = await getSkills()
  const projects = await getProjects()

  assertAccessorPayloads(profile, resume, experiences, categories, projects)
  await assertSelectorProjections()

  const skills = categories.flatMap((category) => category.skills)

  assertLayoutPurity(resume, skills)
}
