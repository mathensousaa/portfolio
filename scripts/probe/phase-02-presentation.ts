/**
 * The UI-side seams of the data layer, asserted in process with no browser and no server.
 *
 * The presentation half imports `@/lib/presentation/tiles` and compares every seeded value to
 * `docs/mockup-spec.json` itself rather than to a transcription, so a coordinate that drifts from
 * the approved spec is caught here. Nothing in this file imports a component: the merge and the
 * resolver are pure functions, which is exactly what lets a CommonJS process exercise them.
 *
 * It runs through the retained probe harness (`tsconfig.probe.json` + the `@/` shim).
 */
import { LOCALES } from '@/i18n/locales'
import { resolveLocalized } from '@/lib/i18n/localized'
import { NAV_ITEMS } from '@/lib/presentation/nav'
import {
  BOX_WIDTH,
  TILE_ORDER,
  TILE_PRESENTATION,
  TILE_SIZE,
  mergeSkillsWithPresentation,
} from '@/lib/presentation/tiles'
import type { Skill } from '@/types/entities'
import type { Localized } from '@/types/localized'

import spec from '../../docs/mockup-spec.json'

const SPEC_TILES = spec.data.skillTiles.tiles
const TILE_COUNT = 34
const FIRST_INDEX = 0
const SECOND_INDEX = 1
const UNKNOWN_KEY = 'not-a-real-tile'

const SPEC_NAV = spec.data.nav
const NAV_COUNT = 6
const EXPECTED_NAV_IDS = ['hero', 'sobre', 'skills', 'projetos', 'experiencia', 'contato']
const HOME_INDEX = 0
const FORBIDDEN_NAV_FIELD = 'width'

/** The map key for one spec tile: its `slug` when it has one, its `label` otherwise. */
function specKey(tile: (typeof SPEC_TILES)[number]): string {
  return tile.slug ?? tile.label
}

function assertPresentation(
  label: string,
  actual: { fill: string; x: number; y: number; rotation: number },
  expected: { fill: string; x: number; y: number; rotation: number },
): void {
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

/** A fixture skill. The probe builds these as plain objects so it never depends on plan 02-04. */
function fixtureSkill(overrides: Partial<Skill> & Pick<Skill, 'name'>): Skill {
  return {
    id: 0,
    categoryId: 0,
    icon: null,
    proficiencyLevel: null,
    isVisible: true,
    displayOrder: 0,
    ...overrides,
  }
}

function assertSpecTilesCovered(): void {
  if (SPEC_TILES.length !== TILE_COUNT) {
    throw new Error(
      `docs/mockup-spec.json data.skillTiles.tiles: expected ${TILE_COUNT} tiles, received ${SPEC_TILES.length}`,
    )
  }

  const mapKeys = Object.keys(TILE_PRESENTATION)

  if (mapKeys.length !== TILE_COUNT) {
    throw new Error(
      `TILE_PRESENTATION: expected ${TILE_COUNT} entries, received ${mapKeys.length} (${mapKeys.join(', ')})`,
    )
  }

  SPEC_TILES.forEach((tile, index) => {
    const key = specKey(tile)

    if (!Object.hasOwn(TILE_PRESENTATION, key)) {
      throw new Error(
        `TILE_PRESENTATION[${index}]: no entry for spec key "${key}" (slug ${JSON.stringify(tile.slug)}, label "${tile.label}")`,
      )
    }

    assertPresentation(`TILE_PRESENTATION["${key}"]`, TILE_PRESENTATION[key], {
      fill: tile.fill,
      x: tile.x,
      y: tile.y,
      rotation: tile.rotation,
    })
  })
}

function assertTileOrder(): void {
  if (TILE_ORDER.length !== TILE_COUNT) {
    throw new Error(`TILE_ORDER.length: expected ${TILE_COUNT}, received ${TILE_ORDER.length}`)
  }

  TILE_ORDER.forEach((key, index) => {
    if (!Object.hasOwn(TILE_PRESENTATION, key)) {
      throw new Error(`TILE_ORDER[${index}]: "${key}" is not a key of TILE_PRESENTATION`)
    }

    if (key !== specKey(SPEC_TILES[index])) {
      throw new Error(
        `TILE_ORDER[${index}]: expected "${specKey(SPEC_TILES[index])}" (the spec's order), received "${key}"`,
      )
    }
  })
}

function assertBoxConstants(): void {
  if (BOX_WIDTH !== spec.data.skillTiles.boxWidth) {
    throw new Error(
      `BOX_WIDTH: expected the spec's ${spec.data.skillTiles.boxWidth}, received ${BOX_WIDTH}`,
    )
  }

  if (TILE_SIZE !== spec.data.skillTiles.tileSize) {
    throw new Error(
      `TILE_SIZE: expected the spec's ${spec.data.skillTiles.tileSize}, received ${TILE_SIZE}`,
    )
  }
}

function assertMerge(): void {
  const slugKeyed = fixtureSkill({
    id: 1001,
    name: 'A name that is deliberately not a presentation key',
    icon: 'typescript',
  })
  const labelKeyed = fixtureSkill({ id: 1002, name: 'SQL', icon: null })
  const unknownKeyed = fixtureSkill({ id: 1003, name: UNKNOWN_KEY, icon: null })

  const input = [slugKeyed, labelKeyed]
  const viewModels = mergeSkillsWithPresentation(input)

  if (viewModels.length !== input.length) {
    throw new Error(
      `mergeSkillsWithPresentation: expected one view model per skill (${input.length}), received ${viewModels.length}`,
    )
  }

  if ((viewModels as unknown) === (input as unknown)) {
    throw new Error('mergeSkillsWithPresentation: expected a fresh array, received the input array')
  }

  if (
    input.length !== 2 ||
    input[FIRST_INDEX] !== slugKeyed ||
    input[SECOND_INDEX] !== labelKeyed
  ) {
    throw new Error('mergeSkillsWithPresentation: the input array was mutated')
  }

  if (viewModels[FIRST_INDEX].key !== 'typescript') {
    throw new Error(
      `viewModels[${FIRST_INDEX}].key: expected the icon to win ("typescript"), received "${viewModels[FIRST_INDEX].key}"`,
    )
  }

  if (viewModels[SECOND_INDEX].key !== 'SQL') {
    throw new Error(
      `viewModels[${SECOND_INDEX}].key: expected the label fallback ("SQL"), received "${viewModels[SECOND_INDEX].key}"`,
    )
  }

  assertPresentation(
    `viewModels[${FIRST_INDEX}].presentation`,
    viewModels[FIRST_INDEX].presentation,
    TILE_PRESENTATION.typescript,
  )
  assertPresentation(
    `viewModels[${SECOND_INDEX}].presentation`,
    viewModels[SECOND_INDEX].presentation,
    TILE_PRESENTATION.SQL,
  )

  if (viewModels[FIRST_INDEX].skill !== slugKeyed) {
    throw new Error(
      `viewModels[${FIRST_INDEX}].skill: expected the untouched input skill, received another object`,
    )
  }

  let threw = false

  try {
    mergeSkillsWithPresentation([unknownKeyed])
  } catch (error) {
    threw = true

    if (!(error instanceof Error) || !error.message.includes(UNKNOWN_KEY)) {
      throw new Error(
        `mergeSkillsWithPresentation: expected an Error naming "${UNKNOWN_KEY}", received ${String(error)}`,
      )
    }
  }

  if (!threw) {
    throw new Error(
      `mergeSkillsWithPresentation: expected a throw for the unknown key "${UNKNOWN_KEY}"`,
    )
  }

  // WR-01: a key naming an `Object.prototype` member must throw too. The existence test used to be
  // `TILE_PRESENTATION[key] === undefined`, which such a key never satisfies — the bracket lookup
  // fell through to the prototype, `presentation` resolved to a *function*, and every layout value
  // read `undefined`, so the tile silently rendered at the origin with nothing thrown.
  for (const prototypeKey of ['toString', 'constructor', 'hasOwnProperty', 'valueOf']) {
    let prototypeThrew = false

    try {
      mergeSkillsWithPresentation([fixtureSkill({ id: 1004, name: prototypeKey, icon: null })])
    } catch (error) {
      prototypeThrew = true

      if (!(error instanceof Error) || !error.message.includes(prototypeKey)) {
        throw new Error(
          `mergeSkillsWithPresentation: expected an Error naming "${prototypeKey}", received ${String(error)}`,
        )
      }
    }

    if (!prototypeThrew) {
      throw new Error(
        `mergeSkillsWithPresentation: expected a throw for the prototype-member key "${prototypeKey}" — a tile must never silently render at the origin`,
      )
    }
  }
}

function assertResolveLocalized(): void {
  // Two bilingual fixtures: the nav labels this phase ships, and the spec's own `data.nav`
  // labels read from the JSON rather than transcribed.
  const fixtures: { label: string; value: Localized<string> }[] = [
    ...NAV_ITEMS.map((item) => ({ label: `NAV_ITEMS["${item.id}"].label`, value: item.label })),
    ...SPEC_NAV.map((item) => ({
      label: `docs/mockup-spec.json data.nav["${item.id}"].label`,
      value: item.label,
    })),
  ]

  fixtures.forEach((fixture) => {
    LOCALES.forEach((locale) => {
      const resolved = resolveLocalized(fixture.value, locale)
      const expected = fixture.value[locale]

      if (resolved !== expected) {
        throw new Error(
          `resolveLocalized(${fixture.label}, "${locale}"): expected "${expected}", received "${resolved}"`,
        )
      }
    })
  })

  // The resolver must be locale-sensitive rather than falling back to one language. The spec's
  // `hero` label carries two different strings (`Início` / `Start`), so reading each locale must
  // return that locale's own text — a fallback would return the same string twice.
  const specHome = SPEC_NAV[HOME_INDEX]

  if (specHome.label.en === specHome.label['pt-BR']) {
    throw new Error(
      `docs/mockup-spec.json data.nav[${HOME_INDEX}].label: expected two distinct locale strings, received "${specHome.label.en}" for both`,
    )
  }

  if (
    resolveLocalized(specHome.label, 'en') !== specHome.label.en ||
    resolveLocalized(specHome.label, 'pt-BR') !== specHome.label['pt-BR']
  ) {
    throw new Error(
      `resolveLocalized: expected each locale to return its own string for data.nav[${HOME_INDEX}].label — the resolver must not fall back`,
    )
  }
}

function assertNavItems(): void {
  if (SPEC_NAV.length !== NAV_COUNT) {
    throw new Error(
      `docs/mockup-spec.json data.nav: expected ${NAV_COUNT} items, received ${SPEC_NAV.length}`,
    )
  }

  if (NAV_ITEMS.length !== NAV_COUNT) {
    throw new Error(`NAV_ITEMS.length: expected ${NAV_COUNT}, received ${NAV_ITEMS.length}`)
  }

  NAV_ITEMS.forEach((item, index) => {
    const specItem = SPEC_NAV[index]
    const label = `NAV_ITEMS[${index}]`

    if (item.id !== EXPECTED_NAV_IDS[index]) {
      throw new Error(
        `${label}.id: expected "${EXPECTED_NAV_IDS[index]}" (the spec's order), received "${item.id}"`,
      )
    }

    if (item.id !== specItem.id) {
      throw new Error(`${label}.id: expected the spec's "${specItem.id}", received "${item.id}"`)
    }

    LOCALES.forEach((locale) => {
      const text = item.label[locale]

      if (typeof text !== 'string' || text.length === 0) {
        throw new Error(
          `${label}.label.${locale}: expected a non-empty string, received ${JSON.stringify(text)}`,
        )
      }
    })

    if (item.href !== specItem.href) {
      throw new Error(
        `${label}.href: expected the spec's "${specItem.href}", received "${item.href}"`,
      )
    }

    // The per-item `width` hint is retired with the four-item pill: the capsule reads the active
    // item's live rectangle, so a transcribed width would be a second source of truth. The clause
    // is rewritten to assert the field's ABSENCE on both sides of the contract, which fails if
    // either the shipped list or the spec re-introduces one.
    if (Object.hasOwn(item, FORBIDDEN_NAV_FIELD) || Object.hasOwn(specItem, FORBIDDEN_NAV_FIELD)) {
      throw new Error(
        `${label}.${FORBIDDEN_NAV_FIELD}: expected no per-item width on either NAV_ITEMS or the spec row — the capsule is measured from the active item's live rectangle`,
      )
    }
  })
}

export async function run(): Promise<void> {
  assertSpecTilesCovered()
  assertTileOrder()
  assertBoxConstants()
  assertMerge()
  assertResolveLocalized()
  assertNavItems()
}
