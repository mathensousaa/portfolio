/**
 * The UI-only half of the skills pile: the 27 tiles' seeded layout (D-13).
 *
 * A tile's position is a presentation concern, not data. It lives here so the same `Skill[]`
 * payload can feed a different layout by swapping one table, and so neither the contract
 * (`src/types/`) nor the dataset (`src/lib/mock/`) ever carries a layout field — success
 * criterion 6, provable purely by structure. This module is server-side and directive-free: it
 * has no client marker and no React dependency, so a CommonJS probe can exercise it in process.
 *
 * Key deviation from D-13's literal wording (recorded, not silent): D-13 states the join key is
 * the spec's `slug`, but the contract's own field is `icon`, and the spec's `slug` is nullable —
 * the five concept tiles (`AWS`, `RAG`, `Agents`, `CI/CD`, `LLMs`) carry `slug: null`. The map is
 * therefore keyed by the spec's `slug` where one exists and by the spec's `label` where it does
 * not, and the merge resolves the key as `skill.icon ?? skill.name`. D-13's intent is preserved
 * (one pure helper, no component merge, layout kept out of the API type) rather than its literal
 * spelling.
 *
 * The seeded positions are the spec's own — copied from `docs/mockup-spec.json`
 * `data.skillTiles.tiles`, which `scripts/probe/phase-02-presentation.ts` compares entry by entry
 * against the source rather than trusting this file.
 */

import type { Skill } from '@/types/entities'

/** Exactly the set of `fill` values the spec's 27 tiles use: cream 14, ink 8, deep 5. */
export type TileFill = 'cream' | 'ink' | 'deep'

/**
 * The four layout values one tile carries.
 *
 * UI-only: this type must never be imported by `src/types/` or `src/lib/mock/`.
 */
export type TilePresentation = {
  fill: TileFill
  x: number
  y: number
  rotation: number
}

/**
 * One skill with its layout beside it.
 *
 * `skill` is the untouched API type — the merge adds presentation next to the contract value,
 * never into it.
 */
export type TileViewModel = {
  key: string
  skill: Skill
  presentation: TilePresentation
}

/** The spec's `data.skillTiles.boxWidth` — Phase 5 derives the pile's bounds from it. */
export const BOX_WIDTH = 1280

/** The spec's `data.skillTiles.tileSize` — the edge length of one tile in CSS pixels. */
export const TILE_SIZE = 96

/**
 * The 27 seeded tiles, in the spec's own tile order.
 *
 * Keys are the spec's `slug` for the 22 tiles that have one and the spec's `label` for the five
 * whose `slug` is `null`. Values are `data.skillTiles.tiles[index].fill` / `.x` / `.y` /
 * `.rotation`.
 */
export const TILE_PRESENTATION: Record<string, TilePresentation> = {
  typescript: { fill: 'cream', x: 65.8, y: -1, rotation: -0.2 },
  python: { fill: 'ink', x: 164.5, y: -2.6, rotation: 1.1 },
  postgresql: { fill: 'cream', x: 260.4, y: 1.2, rotation: -1 },
  react: { fill: 'deep', x: 362.1, y: 6.8, rotation: 1.3 },
  nodedotjs: { fill: 'cream', x: 462.1, y: 7, rotation: 3.3 },
  docker: { fill: 'ink', x: 564.1, y: 2, rotation: 3.5 },
  nextdotjs: { fill: 'cream', x: 653.8, y: -0.7, rotation: -3.2 },
  mongodb: { fill: 'cream', x: 766.9, y: -0.3, rotation: -1.5 },
  nestjs: { fill: 'ink', x: 866, y: -0.3, rotation: -1.1 },
  terraform: { fill: 'deep', x: 964.9, y: -2.5, rotation: 3.1 },
  graphql: { fill: 'cream', x: 1065.9, y: 5, rotation: 0.4 },
  fastapi: { fill: 'deep', x: 116.2, y: 93, rotation: 3.5 },
  django: { fill: 'cream', x: 229.8, y: 85.9, rotation: -9.3 },
  redis: { fill: 'ink', x: 323.7, y: 80.4, rotation: -11.1 },
  supabase: { fill: 'cream', x: 440.6, y: 92.8, rotation: -7.1 },
  AWS: { fill: 'ink', x: 538.4, y: 94, rotation: 1.5 },
  tailwindcss: { fill: 'cream', x: 660, y: 89.8, rotation: 11.5 },
  express: { fill: 'deep', x: 777.9, y: 83.8, rotation: 10.3 },
  langchain: { fill: 'ink', x: 879.2, y: 79.4, rotation: -4.7 },
  rabbitmq: { fill: 'cream', x: 970.8, y: 86.3, rotation: -3.5 },
  javascript: { fill: 'cream', x: 321.7, y: 176.7, rotation: -1.7 },
  vuedotjs: { fill: 'ink', x: 449.2, y: 169.1, rotation: -17.5 },
  RAG: { fill: 'deep', x: 561, y: 169.2, rotation: -9.7 },
  n8n: { fill: 'cream', x: 670.1, y: 172.6, rotation: 13 },
  Agents: { fill: 'ink', x: 770.5, y: 180.2, rotation: 9.4 },
  'CI/CD': { fill: 'cream', x: 901.9, y: 175.8, rotation: 15.1 },
  LLMs: { fill: 'cream', x: 330, y: 372, rotation: -14 },
  SQL: { fill: 'cream', x: 150, y: 262, rotation: -6 },
  'REST APIs': { fill: 'ink', x: 258, y: 268, rotation: 4 },
  Microservices: { fill: 'deep', x: 366, y: 259, rotation: -3 },
  mysql: { fill: 'cream', x: 474, y: 266, rotation: 7 },
  kubernetes: { fill: 'ink', x: 582, y: 261, rotation: -2 },
  googlecloud: { fill: 'deep', x: 690, y: 267, rotation: 5 },
  redux: { fill: 'cream', x: 798, y: 263, rotation: -5 },
}

/** The 27 map keys in the spec's tile order — Phase 5's drop sequence reads this. */
export const TILE_ORDER: readonly string[] = [
  'typescript',
  'python',
  'postgresql',
  'react',
  'nodedotjs',
  'docker',
  'nextdotjs',
  'mongodb',
  'nestjs',
  'terraform',
  'graphql',
  'fastapi',
  'django',
  'redis',
  'supabase',
  'AWS',
  'tailwindcss',
  'express',
  'langchain',
  'rabbitmq',
  'javascript',
  'vuedotjs',
  'RAG',
  'n8n',
  'Agents',
  'CI/CD',
  'LLMs',
  'SQL',
  'REST APIs',
  'Microservices',
  'mysql',
  'kubernetes',
  'googlecloud',
  'redux',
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

    // `Object.hasOwn`, never `TILE_PRESENTATION[key] === undefined`: an object literal inherits
    // `Object.prototype`, so a key naming a prototype member (`toString`, `constructor`,
    // `hasOwnProperty`, `valueOf`) resolves to a *function* rather than to `undefined`. The
    // existence test then passes, `presentation` is a function, every layout value reads
    // `undefined`, and the tile renders at the origin — the exact silent failure this throw
    // exists to prevent (WR-01, T-2-28).
    if (!Object.hasOwn(TILE_PRESENTATION, key)) {
      throw new Error(
        `mergeSkillsWithPresentation: no presentation entry for key "${key}" (skill "${skill.name}")`,
      )
    }

    return { key, skill, presentation: TILE_PRESENTATION[key] }
  })
}
