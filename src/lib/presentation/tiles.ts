/**
 * The UI-only half of the skills pile: the 34 tiles' seeded layout (D-13).
 *
 * A tile's position is a presentation concern, not data. It lives here so the same `Skill[]`
 * payload can feed a different layout by swapping one table, and so neither the contract
 * (`src/types/`) nor the dataset (`src/lib/mock/`) ever carries a layout field.
 *
 * The map is keyed by `skill.icon ?? skill.name`: the Simple Icons slug where the skill has one,
 * and the skill label where it does not. The concept tiles render their labels with no logo slot.
 *
 * The seeded positions are the spec's own for the curated 34-tile set. Removing the redundant
 * tools and architecture patterns leaves the pile lighter without changing its character.
 */

import type { Skill } from '@/types/entities'

/** The three `fill` values the tile set uses. */
export type TileFill = 'cream' | 'ink' | 'deep'

/** The four layout values one tile carries. */
export type TilePresentation = {
  fill: TileFill
  x: number
  y: number
  rotation: number
}

/** One skill with its layout beside it. */
export type TileViewModel = {
  key: string
  skill: Skill
  presentation: TilePresentation
}

/** The pile's authored width, in world units. */
export const BOX_WIDTH = 1280

/** The edge length of one tile, in world units. */
export const TILE_SIZE = 96

/** The 34 seeded tiles. */
export const TILE_PRESENTATION: Record<string, TilePresentation> = {
  typescript: { fill: 'cream', x: 65.8, y: -1, rotation: -0.2 },
  python: { fill: 'ink', x: 164.5, y: -2.6, rotation: 1.1 },
  javascript: { fill: 'cream', x: 321.7, y: 176.7, rotation: -1.7 },
  SQL: { fill: 'cream', x: 150, y: 262, rotation: -6 },
  react: { fill: 'deep', x: 362.1, y: 6.8, rotation: 1.3 },
  nextdotjs: { fill: 'cream', x: 653.8, y: -0.7, rotation: -3.2 },
  vuedotjs: { fill: 'ink', x: 449.2, y: 169.1, rotation: -17.5 },
  tailwindcss: { fill: 'cream', x: 660, y: 89.8, rotation: 11.5 },
  nodedotjs: { fill: 'cream', x: 462.1, y: 7, rotation: 3.3 },
  nestjs: { fill: 'ink', x: 866, y: -0.3, rotation: -1.1 },
  'REST APIs': { fill: 'ink', x: 258, y: 268, rotation: 4 },
  graphql: { fill: 'cream', x: 1065.9, y: 5, rotation: 0.4 },
  rabbitmq: { fill: 'cream', x: 970.8, y: 86.3, rotation: -3.5 },
  'ETL Pipelines': { fill: 'cream', x: 390, y: 350, rotation: 5 },
  fastapi: { fill: 'deep', x: 116.2, y: 93, rotation: 3.5 },
  django: { fill: 'cream', x: 229.8, y: 85.9, rotation: -9.3 },
  postgresql: { fill: 'cream', x: 260.4, y: 1.2, rotation: -1 },
  mongodb: { fill: 'cream', x: 766.9, y: -0.3, rotation: -1.5 },
  redis: { fill: 'ink', x: 323.7, y: 80.4, rotation: -11.1 },
  supabase: { fill: 'cream', x: 440.6, y: 92.8, rotation: -7.1 },
  amazonwebservices: { fill: 'ink', x: 538.4, y: 94, rotation: 1.5 },
  googlecloud: { fill: 'deep', x: 690, y: 267, rotation: 5 },
  docker: { fill: 'ink', x: 564.1, y: 2, rotation: 3.5 },
  kubernetes: { fill: 'ink', x: 582, y: 261, rotation: -2 },
  terraform: { fill: 'deep', x: 964.9, y: -2.5, rotation: 3.1 },
  'CI/CD': { fill: 'cream', x: 901.9, y: 175.8, rotation: 15.1 },
  datadog: { fill: 'cream', x: 720, y: 346, rotation: -3 },
  grafana: { fill: 'ink', x: 830, y: 354, rotation: 4 },
  LLMs: { fill: 'cream', x: 330, y: 372, rotation: -14 },
  langchain: { fill: 'ink', x: 879.2, y: 79.4, rotation: -4.7 },
  langgraph: { fill: 'ink', x: 80, y: 418, rotation: -3 },
  RAG: { fill: 'deep', x: 561, y: 169.2, rotation: -9.7 },
  'AI Agents': { fill: 'ink', x: 630, y: 422, rotation: 3 },
  n8n: { fill: 'cream', x: 670.1, y: 172.6, rotation: 13 },
}

/** The 34 map keys in the curated CV order — the DOM and engine read the same sequence. */
export const TILE_ORDER: readonly string[] = [
  'typescript',
  'python',
  'javascript',
  'SQL',
  'react',
  'nextdotjs',
  'vuedotjs',
  'tailwindcss',
  'nodedotjs',
  'nestjs',
  'REST APIs',
  'graphql',
  'rabbitmq',
  'ETL Pipelines',
  'fastapi',
  'django',
  'postgresql',
  'mongodb',
  'redis',
  'supabase',
  'amazonwebservices',
  'googlecloud',
  'docker',
  'kubernetes',
  'terraform',
  'CI/CD',
  'datadog',
  'grafana',
  'LLMs',
  'langchain',
  'langgraph',
  'RAG',
  'AI Agents',
  'n8n',
]

/**
 * The single merge of the API's skills and the presentation table (D-13).
 *
 * Resolves each skill's presentation key as `skill.icon ?? skill.name`, and throws a named
 * `Error` when that key has no entry — a tile must fail loudly rather than render at the origin
 * or silently take another tile's position. Returns a fresh array in the input order and never
 * mutates the input array or any object inside it.
 */
export function mergeSkillsWithPresentation(skills: Skill[]): TileViewModel[] {
  return skills.map((skill) => {
    const key = skill.icon ?? skill.name

    if (!Object.hasOwn(TILE_PRESENTATION, key)) {
      throw new Error(
        `mergeSkillsWithPresentation: no presentation entry for key "${key}" (skill "${skill.name}")`,
      )
    }

    return { key, skill, presentation: TILE_PRESENTATION[key] }
  })
}
