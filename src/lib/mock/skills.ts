import type { SkillCategory } from '@/types/entities'

/**
 * The approved skill set: the spec's six categories with all 27 of its tiles nested (D-08, D-11).
 *
 * `docs/mockup-spec.json` gives 27 tiles (`data.skillTiles.tiles`) and six categories
 * (`data.skillCategories`) but never states which tile belongs to which category. That membership
 * is the one authored content decision in this module: it is derived from the `Technical Skills`
 * groupings in `career-ops/cv.md`, and `scripts/probe/phase-02-content.ts` asserts it as set
 * equality against the spec — every one of the 27 tile labels appears exactly once across the six
 * categories, with the per-category counts 5 / 3 / 7 / 4 / 4 / 4. A tile that is added, dropped,
 * renamed or moved therefore fails there rather than highlighting the wrong pill in Phase 5.
 *
 * No tile from the fuller list the CV carries (MySQL, Prisma, Flask, …) is promoted in: the spec's
 * approved 27 are the set, and its own `data.skillTiles.pool` already tracks the swappable extras
 * (D-11). The CV's `Observability` group (Datadog, CloudWatch) has no tile at all, so it is not
 * represented here — recorded rather than silently dropped.
 *
 * Category ids: the spec identifies a category by a string slug, and each entry's comment below
 * names its own slug (`'ai'`, `'languages'`, `'backend'`, `'databases'`, `'cloud'`, `'frontend'`).
 * The contract's `SkillCategory.id` and `Skill.categoryId` are numeric — the backend's column is
 * an `int PK` — so a category's `id` is its position in the spec's order plus one, and every
 * nested skill points back at its parent through `categoryId`.
 *
 * Every skill's `icon` is the spec tile's own slug, and is `null` for the five tiles the spec
 * leaves null as well (`AWS`, `RAG`, `Agents`, `CI/CD`, `LLMs`) — the null is carried rather than
 * a slug invented, because the label fallback exists for exactly those five. Each skill's
 * `displayOrder` is the tile's position in the spec's global tile order, so the sequence is the
 * spec's rather than a re-derivation.
 *
 * `proficiencyLevel` is `null` on all 27: neither source states a per-skill level, so the nullable
 * column is carried faithfully and left unset (D-04).
 */
export const skillCategories = [
  {
    // Spec slug 'ai' — this entry is spec category index 0, so its numeric id is 1.
    id: 1,
    name: 'AI & LLMs',
    icon: null,
    displayOrder: 0,
    label: { 'pt-BR': 'IA & LLMs', en: 'AI & LLMs' },
    // The five tiles the CV's `AI & Data` group contributes. Membership is derived, not spec'd.
    skills: [
      {
        // Spec tile index 18 + 1.
        id: 19,
        categoryId: 1,
        name: 'LangChain',
        icon: 'langchain',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 18,
      },
      {
        // Spec tile index 22 + 1.
        id: 23,
        categoryId: 1,
        name: 'RAG',
        icon: null,
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 22,
      },
      {
        // Spec tile index 23 + 1.
        id: 24,
        categoryId: 1,
        name: 'n8n',
        icon: 'n8n',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 23,
      },
      {
        // Spec tile index 24 + 1.
        id: 25,
        categoryId: 1,
        name: 'Agents',
        icon: null,
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 24,
      },
      {
        // Spec tile index 26 + 1.
        id: 27,
        categoryId: 1,
        name: 'LLMs',
        icon: null,
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 26,
      },
    ],
  },
  {
    // Spec slug 'languages' — spec category index 1, numeric id 2.
    id: 2,
    name: 'Languages',
    icon: null,
    displayOrder: 1,
    label: { 'pt-BR': 'Linguagens', en: 'Languages' },
    // Membership derived from the CV's `Languages` group.
    skills: [
      {
        // Spec tile index 0 + 1.
        id: 1,
        categoryId: 2,
        name: 'TypeScript',
        icon: 'typescript',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 0,
      },
      {
        // Spec tile index 1 + 1.
        id: 2,
        categoryId: 2,
        name: 'Python',
        icon: 'python',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 1,
      },
      {
        // Spec tile index 20 + 1.
        id: 21,
        categoryId: 2,
        name: 'JavaScript',
        icon: 'javascript',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 20,
      },
      {
        // Spec tile index 27 + 1.
        id: 28,
        categoryId: 2,
        name: 'SQL',
        icon: null,
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 27,
      },
    ],
  },
  {
    // Spec slug 'backend' — spec category index 2, numeric id 3.
    id: 3,
    name: 'Backend & Data',
    icon: null,
    displayOrder: 2,
    label: { 'pt-BR': 'Backend & Dados', en: 'Backend & Data' },
    // Membership derived from the CV's `Backend` group (frameworks and queues it names).
    skills: [
      {
        // Spec tile index 4 + 1.
        id: 5,
        categoryId: 3,
        name: 'Node.js',
        icon: 'nodedotjs',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 4,
      },
      {
        // Spec tile index 8 + 1.
        id: 9,
        categoryId: 3,
        name: 'NestJS',
        icon: 'nestjs',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 8,
      },
      {
        // Spec tile index 10 + 1.
        id: 11,
        categoryId: 3,
        name: 'GraphQL',
        icon: 'graphql',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 10,
      },
      {
        // Spec tile index 11 + 1.
        id: 12,
        categoryId: 3,
        name: 'FastAPI',
        icon: 'fastapi',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 11,
      },
      {
        // Spec tile index 12 + 1.
        id: 13,
        categoryId: 3,
        name: 'Django',
        icon: 'django',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 12,
      },
      {
        // Spec tile index 17 + 1.
        id: 18,
        categoryId: 3,
        name: 'Express',
        icon: 'express',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 17,
      },
      {
        // Spec tile index 19 + 1.
        id: 20,
        categoryId: 3,
        name: 'RabbitMQ',
        icon: 'rabbitmq',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 19,
      },
      {
        // Spec tile index 28 + 1.
        id: 29,
        categoryId: 3,
        name: 'REST APIs',
        icon: null,
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 28,
      },
      {
        // Spec tile index 29 + 1.
        id: 30,
        categoryId: 3,
        name: 'Microservices',
        icon: null,
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 29,
      },
    ],
  },
  {
    // Spec slug 'databases' — spec category index 3, numeric id 4.
    id: 4,
    name: 'Databases',
    icon: null,
    displayOrder: 3,
    label: { 'pt-BR': 'Bancos', en: 'Databases' },
    // Membership derived from the CV's `Databases` group, minus MySQL, which the spec does not
    // carry as a tile (it sits in the spec's `pool` instead).
    skills: [
      {
        // Spec tile index 2 + 1.
        id: 3,
        categoryId: 4,
        name: 'PostgreSQL',
        icon: 'postgresql',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 2,
      },
      {
        // Spec tile index 7 + 1.
        id: 8,
        categoryId: 4,
        name: 'MongoDB',
        icon: 'mongodb',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 7,
      },
      {
        // Spec tile index 13 + 1.
        id: 14,
        categoryId: 4,
        name: 'Redis',
        icon: 'redis',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 13,
      },
      {
        // Spec tile index 14 + 1.
        id: 15,
        categoryId: 4,
        name: 'Supabase',
        icon: 'supabase',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 14,
      },
      {
        // Spec tile index 30 + 1.
        id: 31,
        categoryId: 4,
        name: 'MySQL',
        icon: 'mysql',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 30,
      },
    ],
  },
  {
    // Spec slug 'cloud' — spec category index 4, numeric id 5.
    id: 5,
    name: 'Cloud & Infra',
    icon: null,
    displayOrder: 4,
    label: { 'pt-BR': 'Cloud & Infra', en: 'Cloud & Infra' },
    // Membership derived from the CV's `Cloud & Infra` group. Kubernetes stays in the spec's
    // `pool` — the approved 27 do not carry it, so it is not promoted in (D-11).
    skills: [
      {
        // Spec tile index 5 + 1.
        id: 6,
        categoryId: 5,
        name: 'Docker',
        icon: 'docker',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 5,
      },
      {
        // Spec tile index 9 + 1.
        id: 10,
        categoryId: 5,
        name: 'Terraform',
        icon: 'terraform',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 9,
      },
      {
        // Spec tile index 15 + 1 — one of the five tiles the spec leaves without a slug.
        id: 16,
        categoryId: 5,
        name: 'AWS',
        icon: null,
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 15,
      },
      {
        // Spec tile index 25 + 1 — one of the five tiles the spec leaves without a slug.
        id: 26,
        categoryId: 5,
        name: 'CI/CD',
        icon: null,
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 25,
      },
      {
        // Spec tile index 31 + 1.
        id: 32,
        categoryId: 5,
        name: 'Kubernetes',
        icon: 'kubernetes',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 31,
      },
      {
        // Spec tile index 32 + 1.
        id: 33,
        categoryId: 5,
        name: 'GCP',
        icon: 'googlecloud',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 32,
      },
    ],
  },
  {
    // Spec slug 'frontend' — spec category index 5, numeric id 6.
    id: 6,
    name: 'Frontend',
    icon: null,
    displayOrder: 5,
    label: { 'pt-BR': 'Frontend', en: 'Frontend' },
    // Membership derived from the CV's `Frontend` group; Redux Toolkit has no approved tile.
    skills: [
      {
        // Spec tile index 3 + 1.
        id: 4,
        categoryId: 6,
        name: 'React',
        icon: 'react',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 3,
      },
      {
        // Spec tile index 6 + 1.
        id: 7,
        categoryId: 6,
        name: 'Next.js',
        icon: 'nextdotjs',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 6,
      },
      {
        // Spec tile index 16 + 1.
        id: 17,
        categoryId: 6,
        name: 'Tailwind',
        icon: 'tailwindcss',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 16,
      },
      {
        // Spec tile index 21 + 1.
        id: 22,
        categoryId: 6,
        name: 'Vue.js',
        icon: 'vuedotjs',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 21,
      },
      {
        // Spec tile index 33 + 1.
        id: 34,
        categoryId: 6,
        name: 'Redux',
        icon: 'redux',
        proficiencyLevel: null,
        isVisible: true,
        displayOrder: 33,
      },
    ],
  },
] as const satisfies SkillCategory[]
