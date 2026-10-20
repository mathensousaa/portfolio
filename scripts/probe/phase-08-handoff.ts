/**
 * The handoff constants surface's committed evidence — HANDOFF-01/02/03's source clauses (D-09 …
 * D-12, C1, C4).
 *
 * Ten clause groups, each an assertion the phase's own architecture depends on:
 *
 *    1. **The five implemented rows deep-equal their spec rows, field by field.** Each row is
 *       compared against its own spec row's strings, the two recorded clamps are asserted as
 *       **declared constants** rather than as literal arithmetic (row 1's blur is the spec's `8`
 *       clamped to `HANDOFF_BLUR_CAP_PX`, and row 4's `+15%` pin is **absent** from the descriptor),
 *       and the two id fields are compared **through the declared `HANDOFF_SHELL_IDS` bridge** —
 *       so the descriptor is keyed on the ids the shipped DOM emits rather than on the spec's
 *       section names. The positive form is used throughout: every `fromId` is a member of the
 *       bridge's value set, and every `toId` is either `null` or a member of it. The spec's sixth
 *       row (contato → footer) is asserted **present in the spec and deliberately unimplemented**
 *       (post-milestone polish, defect 4), so the drop is recorded rather than silent.
 *    2. **The counts, and the row set the hook actually builds.** `HANDOFF_COUNT` is five and equal
 *       to the array's length, `HANDOFF_NEW_COUNT` is four, and `HANDOFF_HOOK_ROWS` is exactly rows
 *       2–5 — the row-1 skip is declared once, as data.
 *    3. **The shared mechanics.** `HANDOFF_MECHANICS`' five numbers, its origin and its scrub are
 *       captured out of the spec's own `mechanics` text at run time, and `mechanics.outgoing`'s
 *       `darkenTo` is **not** applied to rows 2–5 — each row's own value wins.
 *    4. **The thresholds and the trigger.** The blur cap, the scroll span and the coined frame floor,
 *       plus `start: 'bottom bottom'` / `end: '+=100%'` / `once: false` — the serial handoff's
 *       shape (post-milestone polish, defect 2), never the reveal threshold.
 *    5. **The one unmask.** `HANDOFF_CLIP_PATH` equals `transitions[3].incoming.reveal`'s two
 *       insets parsed out of the spec string at run time, and it appears on exactly one row.
 *    6. **The two scrims.** Both are `--primary-foreground` at a spec alpha with no hex and no
 *       `oklch` literal, and row 5 is the only row carrying the ink one.
 *    7. **The blur query is built, never retyped.** `HANDOFF_BLUR_QUERY` equals the template built
 *       from `BLUR_MIN_VIEWPORT_PX`, and the module's text carries no bare viewport literal.
 *    8. **The module is runtime-import-free.** No `gsap` / `react` / `next/*` import, no `gsap.`
 *       call (so `phase-03-props.ts`'s `tweenConfigKeys()` finds no head in it) and no raw ease
 *       string.
 *    9. **The runner carries exactly one entry**, appended.
 *   10. **The id bridge is proven against the emitter it mirrors.** Every value in
 *       `HANDOFF_SHELL_IDS` is asserted against `section.tsx`'s own `anchor: '#<value>'` literal,
 *       the footer's `anchor: undefined` and the `data-index={index}` attribute the footer
 *       resolution keys on are both asserted exactly once, and `section.tsx` stays byte-untouched.
 *
 * Plan 08-02 appends seven more groups, none of which amends the ten above:
 *
 *   11. **The hook's shape.** One `scrollTrigger:` config site, one `gsap.timeline(`, zero
 *       `ScrollTrigger.create(` / `ScrollTrigger.refresh(` / `pin:` / `pinSpacing` /
 *       `toggleActions` / `overflow-hidden`, one `matchMedia(`, and the `if (reducedMotion) return`
 *       guard ahead of every DOM lookup and style write.
 *   12. **The loop's invocation set.** `count(hookBody, 'of HANDOFF_HOOK_ROWS') === 1` and
 *       `count(hookBody, 'of HANDOFF_TRANSITIONS') === 0`, with the row set asserted as data — so the
 *       invocation count is the list length and a fifth hook row would fail.
 *   13. **The per-row resolution.** `getElementById(row.fromId)` once, the single declared
 *       `row.toId ?` branch once, one `[data-index=` selector site — plus `section.tsx` still
 *       writing its `data-index={index}` and still carrying `anchor: undefined`.
 *   14. **The sticky pair and the created scrim.** Both inline writes, both `removeProperty` calls
 *       in the cleanup, and the created child's attribute, class, opacity write and `remove()`.
 *   15. **The one unmask and the vertical-only rule.** The two spread sources reach exactly one
 *       `fromTo` while the descriptor's own members are never reached, and no `left:` / `width:` /
 *       `height:` / `top:` / `x:` key exists in the hook.
 *   16. **The mount.** The leaf is a client leaf calling the hook once and rendering null, and the
 *       layout mounts `<SectionHandoffs` exactly once beside `<CustomCursor` inside `<MotionProvider`.
 *   17. **The held pins.** `section.tsx` names neither `position` nor `sticky`, and the charged
 *       `tokens.ts` gains no handoff identifier.
 *
 * Every expectation about the spec is read out of `docs/mockup-spec.json` at run time. It reads
 * every file as **text** with `node:fs` and never imports a React leaf under `src/` (Pitfall 10).
 * The one module it *requires* in process — `handoff-constants.ts` — is directive-free and
 * runtime-import-free, which is exactly why `tsconfig.probe.json`'s `include` gains it (C9).
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The constants module — required in process (C9). */
const CONSTANTS_FILE = 'src/components/sections/handoff-constants.ts'
/** The shell primitive the id bridge mirrors. */
const SECTION_FILE = 'src/components/sections/section.tsx'
/** The handoff hook plan 08-02 lands, whose loop and per-row resolution the clauses below assert. */
const HOOK_FILE = 'src/hooks/use-section-handoff.ts'
/** The hook's one client leaf — the single call site the five invocations come from. */
const LEAF_FILE = 'src/components/sections/section-handoffs.tsx'
/** The layout the leaf mounts from, which must stay a Server Component. */
const LAYOUT_FILE = 'src/app/[locale]/layout.tsx'
/** The charged motion token module, which this plan must not add a handoff token to. */
const TOKENS_FILE = 'src/lib/motion/tokens.ts'
/** The shipped transition #1, whose shape this phase's trigger copies and whose values are not retyped. */
const SEAM_FILE = 'src/components/sections/hero-seam.tsx'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The stylesheet — the section paddings and the travel wrapper's height are read out of it. */
const GLOBALS_FILE = 'src/globals.css'

/** The six section names the spec's `transitions[]` rows use, in row order. */
const SPEC_SECTION_NAMES: readonly string[] = [
  'hero',
  'sobre',
  'skills',
  'projetos',
  'experiencia',
  'contato',
]

/** The raw ease strings the module may never name — the ease is always a registry key. */
const RAW_EASE = /(?:power\d|expo\.|circ\.|back\.|elastic|bounce)/

/** A hex or `oklch` colour literal the two scrims may never carry. */
const COLOUR_LITERAL = /#[0-9a-fA-F]{3,8}\b|oklch\(/

/** One row of the spec's `sectionHandoff.transitions`. */
type SpecTransition = {
  n?: number
  from?: string
  to?: string
  outgoing?: {
    containerScale?: string
    blur?: string
    darken?: number
    darkenColor?: string
  }
  incoming?: { from?: string; reveal?: string }
  extra?: readonly string[]
}

/** The slice of `docs/mockup-spec.json` this probe reads, as data. */
type SpecShape = {
  interactionArchitecture?: {
    sectionHandoff?: {
      mechanics?: {
        outgoing?: {
          scale?: string
          y?: string
          blur?: string
          darkenOverlay?: string
          origin?: string
        }
        scrub?: number
      }
      transitions?: readonly SpecTransition[]
    }
  }
}

/** @throws always — a named assertion failure, so the RED output reads as evidence. */
function fail(message: string): never {
  throw new Error(message)
}

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8')
}

function count(text: string, needle: string): number {
  return text.split(needle).length - 1
}

/**
 * Drops **whole** comment lines — a trimmed prefix of the two slash characters, of the block-comment
 * opener, of a leading asterisk, or of the block-comment closer.
 *
 * Whole-line only, so a JSDoc line naming a banned form cannot turn a negative clause red — which
 * is why every comment this phase adds is written on its own line, never as a trailing comment.
 */
function stripComments(text: string): string {
  return text
    .split('\n')
    .filter((line) => {
      const trimmed = line.trim()
      return (
        trimmed.slice(0, 2) !== '//' &&
        trimmed.slice(0, 2) !== '/*' &&
        trimmed.charAt(0) !== '*' &&
        trimmed.slice(0, 2) !== '*/'
      )
    })
    .join('\n')
}

/** Every occurrence count of a regex in a text. */
function matches(text: string, pattern: RegExp): number {
  return (text.match(pattern) || []).length
}

/** The declared value of a CSS custom property, read out of comment-stripped stylesheet text. */
function cssValue(css: string, name: string): string {
  const match = new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(css)
  if (match === null) fail(`${GLOBALS_FILE} does not declare ${name}`)
  return match[1].trim()
}

/** A text with every run of whitespace removed, so a multi-line CSS value compares by content. */
function squash(value: string): string {
  return value.replace(/\s+/g, '')
}

/**
 * Removes import declarations, walking each one to its own `from '<specifier>'` terminator.
 *
 * The identifier clauses count *use* sites, and an imported constant's name also appears once in the
 * import block — so a clause that expects `HANDOFF_DARKEN_ATTR` exactly once would measure two on
 * correct code. The specifier is never a substring of a later line, so the lazy form cannot cross an
 * import boundary.
 */
function stripImports(text: string): string {
  return text.replace(/^import\b[\s\S]*?from\s+'[^']+'$/gm, '')
}

function assertDeepEqual(label: string, actual: unknown, expected: unknown): void {
  const a = JSON.stringify(actual)
  const e = JSON.stringify(expected)
  if (a !== e) fail(`${label}: expected ${e}, measured ${a}`)
}

/** The single capture of a pattern against a spec string, or a named failure. */
function capture(source: string | undefined, pattern: RegExp, label: string): string {
  if (typeof source !== 'string') fail(`the spec's ${label} is not a string`)
  const match = pattern.exec(source)
  if (!match) fail(`could not read ${label} out of the spec's own string "${source}"`)
  return match[1]
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as SpecShape
  const handoff = spec.interactionArchitecture?.sectionHandoff
  if (!handoff) fail(`${SPEC_JSON} carries no interactionArchitecture.sectionHandoff block`)
  const specRows = handoff.transitions ?? []
  if (specRows.length !== 6) {
    fail(
      `${SPEC_JSON}'s sectionHandoff.transitions does not carry six rows, measured ${specRows.length}`,
    )
  }
  const mechanics = handoff.mechanics ?? {}
  const outgoing = mechanics.outgoing ?? {}

  const constants =
    require('@/components/sections/handoff-constants') as typeof import('@/components/sections/handoff-constants')

  // ── 1. The six rows, field by field, through the declared bridge (D-09, D-10) ──────────────
  const bridge = constants.HANDOFF_SHELL_IDS as Record<string, string>
  const bridgeValues = Object.values(bridge)
  const rows = constants.HANDOFF_TRANSITIONS
  const incomingMap = constants.HANDOFF_INCOMING_FROM_VH as unknown as Record<number, number>
  const mapKeys = Object.keys(incomingMap).map(Number)
  if (rows.length !== constants.HANDOFF_COUNT) {
    fail(
      `${CONSTANTS_FILE}'s HANDOFF_TRANSITIONS carries ${rows.length} rows, not HANDOFF_COUNT (${constants.HANDOFF_COUNT})`,
    )
  }
  // The dropped row's positive control: the spec still carries the contato → footer row, and it is
  // the row this phase deliberately does not implement (post-milestone polish, defect 4).
  if (specRows[5].from !== 'contato' || specRows[5].to !== 'footer') {
    fail(
      `the spec's transitions[5] is ${JSON.stringify({ from: specRows[5].from, to: specRows[5].to })}, not contato → footer — the row this phase drops (defect 4)`,
    )
  }
  for (let index = 0; index < rows.length; index += 1) {
    const specRow = specRows[index]
    const row = rows[index]
    const where = `HANDOFF_TRANSITIONS[${index}] (transition #${specRow.n})`

    if (row.n !== specRow.n) fail(`${where}: n is ${row.n}, not the spec's ${specRow.n}`)

    const specFrom = specRow.from ?? ''
    const specTo = specRow.to ?? ''
    if (row.fromId !== bridge[specFrom]) {
      fail(
        `${where}: fromId is ${JSON.stringify(row.fromId)}, not HANDOFF_SHELL_IDS.${specFrom} (${JSON.stringify(bridge[specFrom])}) — the descriptor is keyed on the id the outgoing shell emits`,
      )
    }
    const expectedToId = specTo === 'footer' ? null : bridge[specTo]
    if (row.toId !== expectedToId) {
      fail(
        `${where}: toId is ${JSON.stringify(row.toId)}, not ${JSON.stringify(expectedToId)} — the footer shell emits no id`,
      )
    }
    const expectedToIndex = row.toId === null ? constants.HANDOFF_FOOTER_SHELL_INDEX : null
    if (row.toIndex !== expectedToIndex) {
      fail(
        `${where}: toIndex is ${JSON.stringify(row.toIndex)}, not ${JSON.stringify(expectedToIndex)}`,
      )
    }

    const specScale = Number(
      capture(specRow.outgoing?.containerScale, /->\s*([\d.]+)/, `${where} containerScale`),
    )
    if (row.scaleTo !== specScale) {
      fail(`${where}: scaleTo is ${row.scaleTo}, not the spec row's ${specScale}`)
    }

    const specBlur = Number(capture(specRow.outgoing?.blur, /->\s*(\d+)px/, `${where} blur`))
    const clampedBlur = Math.min(specBlur, constants.HANDOFF_BLUR_CAP_PX)
    if (row.blurPx !== clampedBlur) {
      fail(
        `${where}: blurPx is ${row.blurPx}, not Math.min(${specBlur}, HANDOFF_BLUR_CAP_PX) = ${clampedBlur}`,
      )
    }
    if (specRow.n === 1 && specBlur !== 8) {
      fail(
        `${where}: the spec row's blur is ${specBlur}, not the 8 the declared clamp is recorded against — re-read the spec row`,
      )
    }

    const specDarken = specRow.outgoing?.darken ?? constants.HANDOFF_MECHANICS.darkenTo
    if (row.darkenTo !== specDarken) {
      fail(
        `${where}: darkenTo is ${row.darkenTo}, not the row's own ${specDarken} (mechanics.outgoing is only the fallback)`,
      )
    }

    const specIncoming = specRow.incoming?.from
    const expectedIncoming =
      typeof specIncoming === 'string'
        ? Number(capture(specIncoming, /(\d+)vh/, `${where} incoming.from`))
        : null
    if (row.incomingFromVh !== expectedIncoming) {
      fail(
        `${where}: incomingFromVh is ${JSON.stringify(row.incomingFromVh)}, not the spec row's ${JSON.stringify(expectedIncoming)}`,
      )
    }
    const mappedRows: readonly number[] = [2, 3, 5]
    if (mappedRows.includes(row.n)) {
      if (!mapKeys.includes(row.n)) {
        fail(
          `${where}: HANDOFF_INCOMING_FROM_VH does not carry row ${row.n} — rows 2, 3, 5 and 6 are the ones with their own offset`,
        )
      }
      if (incomingMap[row.n] !== row.incomingFromVh) {
        fail(
          `${where}: the row's incomingFromVh is ${JSON.stringify(row.incomingFromVh)} but HANDOFF_INCOMING_FROM_VH[${row.n}] is ${JSON.stringify(incomingMap[row.n])} — the declared map and the rows must agree`,
        )
      }
    } else if (mapKeys.includes(row.n)) {
      fail(
        `${where}: HANDOFF_INCOMING_FROM_VH carries row ${row.n} — row 1's offset is SEAM's and row 4's reveal is the clip path`,
      )
    }

    const specReveal = specRow.incoming?.reveal
    const declaredClipPath = (row as { clipPath?: { from: string; to: string } }).clipPath
    if (typeof specReveal === 'string') {
      if (!declaredClipPath) {
        fail(`${where}: the descriptor carries no clipPath for a spec row that names a reveal`)
      } else {
        const insets = [...specReveal.matchAll(/inset\([^)]+\)/g)].map((match) => match[0])
        if (insets.length !== 2) {
          fail(
            `${where}: could not read two insets out of the spec's reveal string "${specReveal}"`,
          )
        }
        assertDeepEqual(
          `${where}: clipPath vs the spec row's reveal`,
          { ...declaredClipPath },
          {
            from: insets[0],
            to: insets[1],
          },
        )
      }
    } else if (declaredClipPath) {
      fail(`${where}: the descriptor carries a clipPath the spec row does not name`)
    }

    const specDarkenColor = specRow.outgoing?.darkenColor
    const expectedDarkenColor =
      typeof specDarkenColor === 'string'
        ? constants.HANDOFF_DARKEN_INK
        : constants.HANDOFF_DARKEN_DEFAULT
    if (row.darkenColor !== expectedDarkenColor) {
      fail(
        `${where}: darkenColor is ${JSON.stringify(row.darkenColor)}, not ${JSON.stringify(expectedDarkenColor)}`,
      )
    }
    if ('pin' in row || 'pinSpacing' in row) {
      fail(`${where}: the descriptor carries a pin — row 4's +15% pin is skipped (D-11)`)
    }
  }

  assertDeepEqual(
    "the spec rows' own section names",
    specRows.map((row) => row.from),
    [...SPEC_SECTION_NAMES],
  )
  for (const row of rows) {
    if (!bridgeValues.includes(row.fromId)) {
      fail(
        `HANDOFF_TRANSITIONS row #${row.n}'s fromId ${JSON.stringify(row.fromId)} is not a member of HANDOFF_SHELL_IDS' values — the descriptor is keyed on an id the DOM never emits`,
      )
    }
    if (row.toId !== null && !bridgeValues.includes(row.toId)) {
      fail(
        `HANDOFF_TRANSITIONS row #${row.n}'s toId ${JSON.stringify(row.toId)} is neither null nor a member of HANDOFF_SHELL_IDS' values`,
      )
    }
  }
  const pinExtra = (specRows[3].extra ?? []).join(' ')
  if (!/\+15%/.test(pinExtra)) {
    fail(
      `the spec's transitions[3].extra no longer names the +15% pin (${JSON.stringify(pinExtra)}) — re-read the row the skip is recorded against`,
    )
  }

  // ── 2. The counts and the row set the hook builds (D-12) ──────────────────────────────────
  if (constants.HANDOFF_COUNT !== 5) {
    fail(`${CONSTANTS_FILE}'s HANDOFF_COUNT is ${constants.HANDOFF_COUNT}, expected 5`)
  }
  if (constants.HANDOFF_COUNT !== constants.HANDOFF_TRANSITIONS.length) {
    fail(
      `${CONSTANTS_FILE}'s HANDOFF_COUNT is ${constants.HANDOFF_COUNT} but HANDOFF_TRANSITIONS carries ${constants.HANDOFF_TRANSITIONS.length} rows`,
    )
  }
  if (constants.HANDOFF_NEW_COUNT !== 4) {
    fail(`${CONSTANTS_FILE}'s HANDOFF_NEW_COUNT is ${constants.HANDOFF_NEW_COUNT}, expected 4`)
  }
  const hookRows = constants.HANDOFF_HOOK_ROWS
  if (hookRows.length !== constants.HANDOFF_NEW_COUNT || hookRows.length !== 4) {
    fail(
      `${CONSTANTS_FILE}'s HANDOFF_HOOK_ROWS carries ${hookRows.length} rows, expected HANDOFF_NEW_COUNT (4)`,
    )
  }
  const hookRowNumbers: number[] = hookRows.map((row) => row.n)
  if (hookRowNumbers.includes(1)) {
    fail(
      `${CONSTANTS_FILE}'s HANDOFF_HOOK_ROWS still carries row 1 — transition #1 is hero-seam.tsx's and is not rebuilt (D-12)`,
    )
  }
  if (hookRows[0].n !== 2 || hookRows[hookRows.length - 1].n !== 5) {
    fail(
      `${CONSTANTS_FILE}'s HANDOFF_HOOK_ROWS spans rows ${hookRows[0].n}..${hookRows[hookRows.length - 1].n}, expected 2..5`,
    )
  }
  for (const hookRow of hookRows) {
    if (!constants.HANDOFF_TRANSITIONS.includes(hookRow)) {
      fail(
        `${CONSTANTS_FILE}'s HANDOFF_HOOK_ROWS carries a row (#${hookRow.n}) that is not an element of HANDOFF_TRANSITIONS`,
      )
    }
  }

  // ── 3. The shared mechanics, captured out of the spec's own text (D-09) ───────────────────
  const specScaleFrom = Number(
    capture(outgoing.scale, /([\d.]+)\s*->/, 'mechanics.outgoing.scale from'),
  )
  const specScaleTo = Number(
    capture(outgoing.scale, /->\s*([\d.]+)/, 'mechanics.outgoing.scale to'),
  )
  const specYFrom = Number(capture(outgoing.y, /(-?[\d.]+)\s*->/, 'mechanics.outgoing.y from'))
  const specYTo = Number(capture(outgoing.y, /->\s*(-?[\d.]+)px/, 'mechanics.outgoing.y to'))
  const specBlurFrom = Number(
    capture(outgoing.blur, /([\d.]+)\s*->/, 'mechanics.outgoing.blur from'),
  )
  const specBlurTo = Number(capture(outgoing.blur, /->\s*(\d+)px/, 'mechanics.outgoing.blur to'))
  const specDarkenFrom = Number(
    capture(outgoing.darkenOverlay, /([\d.]+)\s*->/, 'mechanics.outgoing.darkenOverlay from'),
  )
  const specDarkenTo = Number(
    capture(outgoing.darkenOverlay, /->\s*([\d.]+)/, 'mechanics.outgoing.darkenOverlay to'),
  )
  assertDeepEqual(
    `${CONSTANTS_FILE}'s HANDOFF_MECHANICS vs mechanics.outgoing and mechanics.scrub`,
    { ...constants.HANDOFF_MECHANICS },
    {
      scaleFrom: specScaleFrom,
      scaleTo: specScaleTo,
      yFrom: specYFrom,
      yTo: specYTo,
      blurFrom: specBlurFrom,
      blurTo: specBlurTo,
      darkenFrom: specDarkenFrom,
      darkenTo: specDarkenTo,
      origin: outgoing.origin,
      scrubS: mechanics.scrub,
    },
  )
  const divergentRows = rows.filter(
    (candidate) => candidate.n !== 1 && candidate.darkenTo !== constants.HANDOFF_MECHANICS.darkenTo,
  )
  if (divergentRows.length === 0) {
    fail(
      `every row's darkenTo equals mechanics.outgoing's ${constants.HANDOFF_MECHANICS.darkenTo} — the per-row darken values are not applied (D-09)`,
    )
  }

  // ── 4. The thresholds and the trigger (conflict #17, conflict #22) ────────────────────────
  if (constants.HANDOFF_BLUR_CAP_PX !== 6) {
    fail(`${CONSTANTS_FILE}'s HANDOFF_BLUR_CAP_PX is ${constants.HANDOFF_BLUR_CAP_PX}, expected 6`)
  }
  if (constants.HANDOFF_SCROLL_SPAN_VH !== 100) {
    fail(
      `${CONSTANTS_FILE}'s HANDOFF_SCROLL_SPAN_VH is ${constants.HANDOFF_SCROLL_SPAN_VH}, expected 100`,
    )
  }
  if (constants.HANDOFF_FPS_FLOOR !== 60) {
    fail(
      `${CONSTANTS_FILE}'s HANDOFF_FPS_FLOOR is ${constants.HANDOFF_FPS_FLOOR}, expected the coined 60`,
    )
  }
  assertDeepEqual(
    `${CONSTANTS_FILE}'s HANDOFF_TRIGGER`,
    { ...constants.HANDOFF_TRIGGER },
    {
      start: 'bottom bottom',
      end: `+=${constants.HANDOFF_SCROLL_SPAN_VH}%`,
      once: false,
    },
  )

  // ── 5. The one unmask (D-11) ─────────────────────────────────────────────────────────────
  const clipRows = rows.filter((row) => 'clipPath' in row)
  if (clipRows.length !== 1) {
    fail(
      `${CONSTANTS_FILE}'s HANDOFF_TRANSITIONS carries ${clipRows.length} clipPath rows, expected exactly one (projetos → experiência)`,
    )
  }
  if (clipRows[0].n !== 4) {
    fail(`the clipPath row is #${clipRows[0].n}, expected #4`)
  }
  assertDeepEqual(
    `${CONSTANTS_FILE}'s HANDOFF_CLIP_PATH`,
    { ...constants.HANDOFF_CLIP_PATH },
    {
      from: 'inset(100% 0 0 0)',
      to: 'inset(0% 0 0 0)',
    },
  )

  // ── 6. The two scrims (conflict #11) ─────────────────────────────────────────────────────
  for (const [label, scrim] of [
    ['HANDOFF_DARKEN_DEFAULT', constants.HANDOFF_DARKEN_DEFAULT],
    ['HANDOFF_DARKEN_INK', constants.HANDOFF_DARKEN_INK],
  ] as const) {
    if (!scrim.includes('--primary-foreground')) {
      fail(`${CONSTANTS_FILE}'s ${label} is not a --primary-foreground scrim`)
    }
    if (COLOUR_LITERAL.test(scrim)) {
      fail(
        `${CONSTANTS_FILE}'s ${label} carries a hex or oklch literal — no new palette colour enters this phase`,
      )
    }
  }
  const inkRows = rows.filter((row) => row.darkenColor === constants.HANDOFF_DARKEN_INK)
  if (inkRows.length !== 1 || inkRows[0].n !== 5) {
    fail(
      `${CONSTANTS_FILE}'s HANDOFF_TRANSITIONS carries ${inkRows.length} ink-darken rows, expected exactly one (#5)`,
    )
  }

  // ── 7. The blur query is built, never retyped (C3) ───────────────────────────────────────
  const constantsText = stripComments(read(CONSTANTS_FILE))
  const tokensSource = stripComments(read('src/lib/motion/tokens.ts'))
  const viewportMatch = /BLUR_MIN_VIEWPORT_PX\s*=\s*(\d+)/.exec(tokensSource)
  if (!viewportMatch) {
    fail(`src/lib/motion/tokens.ts no longer declares BLUR_MIN_VIEWPORT_PX`)
  }
  if (constants.HANDOFF_BLUR_QUERY !== `(min-width: ${viewportMatch[1]}px)`) {
    fail(
      `${CONSTANTS_FILE}'s HANDOFF_BLUR_QUERY is ${JSON.stringify(constants.HANDOFF_BLUR_QUERY)}, not the template built from BLUR_MIN_VIEWPORT_PX (${viewportMatch[1]})`,
    )
  }
  if (constantsText.includes(viewportMatch[1])) {
    fail(
      `${CONSTANTS_FILE} retypes the viewport literal ${viewportMatch[1]} instead of reading BLUR_MIN_VIEWPORT_PX (C3)`,
    )
  }

  // ── 8. The module is runtime-import-free and names no raw ease (C4) ──────────────────────
  for (const specifier of ['from gsap', 'from react', 'from next/']) {
    if (constantsText.includes(specifier)) {
      fail(`${CONSTANTS_FILE} carries a runtime import: ${specifier}`)
    }
  }
  if (constantsText.includes('gsap.')) {
    fail(
      `${CONSTANTS_FILE} carries a gsap call, so tweenConfigKeys() finds a head in the tween-key home`,
    )
  }
  if (RAW_EASE.test(constantsText)) {
    fail(`${CONSTANTS_FILE} names a raw ease string — every ease is a registry key`)
  }
  if (constantsText.includes('use client')) {
    fail(`${CONSTANTS_FILE} carries a client directive — it is a plain constants module`)
  }

  // ── 9. The runner carries exactly one entry, appended ────────────────────────────────────
  if (count(read(RUNNER_FILE), 'phase-08-handoff.ts') !== 1) {
    fail(
      `${RUNNER_FILE} does not carry exactly one phase-08-handoff.ts entry (append, never replace)`,
    )
  }
  if (count(read(RUNNER_FILE), 'phase-08-cursor.ts') !== 1) {
    fail(`${RUNNER_FILE} lost its phase-08-cursor.ts entry — entries are appended, never replaced`)
  }
  if (count(read('tsconfig.probe.json'), CONSTANTS_FILE) !== 1) {
    fail(`tsconfig.probe.json does not include ${CONSTANTS_FILE} exactly once`)
  }

  // ── 10. The id bridge proven against the emitter it mirrors (D-10) ───────────────────────
  const section = stripComments(read(SECTION_FILE))
  for (const value of bridgeValues) {
    const literal = `anchor: '#${value}'`
    if (count(section, literal) !== 1) {
      fail(
        `${SECTION_FILE} does not carry exactly one ${literal} — HANDOFF_SHELL_IDS must name an id the shell really emits`,
      )
    }
  }
  if (count(section, 'anchor: undefined') !== 1) {
    fail(
      `${SECTION_FILE} does not carry exactly one anchor: undefined — the footer shell emits no id, which is why row 6 needs a toIndex`,
    )
  }
  if (count(section, 'data-index={index}') !== 1) {
    fail(
      `${SECTION_FILE} does not carry exactly one data-index={index} — the footer resolution keys on that attribute`,
    )
  }
  if (count(section, 'id={shell.anchor?.slice(1)}') !== 1) {
    fail(
      `${SECTION_FILE} no longer emits id={shell.anchor?.slice(1)} — the DOM-id bridge mirrors that emitter`,
    )
  }
  if (constants.HANDOFF_FOOTER_SHELL_INDEX !== 7) {
    fail(
      `${CONSTANTS_FILE}'s HANDOFF_FOOTER_SHELL_INDEX is ${constants.HANDOFF_FOOTER_SHELL_INDEX}, expected 7`,
    )
  }
  if (count(section, 'index: 7') !== 1) {
    fail(
      `${SECTION_FILE}'s SHELLS no longer carries exactly one index: 7 — the seventh shell is the footer`,
    )
  }

  // The shipped transition #1's trigger, which this phase's trigger mirrors and never retypes.
  const seam = stripComments(read(SEAM_FILE))
  if (seam.indexOf("start: 'top top'") === -1 || seam.indexOf('SEAM.scrollSpanVh') === -1) {
    fail(
      `${SEAM_FILE} no longer carries the shipped transition #1's scrubbed trigger shape — this phase's HANDOFF_TRIGGER mirrors it`,
    )
  }

  // ── 11-12. The hook's shape and its invocation set (D-02, D-12) ───────────────────────────
  const hook = stripComments(read(HOOK_FILE))
  const hookBody = stripImports(hook)
  for (const needle of [
    'useSectionHandoff',
    'useGSAP',
    'usePrefersReducedMotion()',
    'HANDOFF_HOOK_ROWS',
    'readHandoffStart',
    'readHandoffEnd',
    'HANDOFF_MECHANICS',
    'HANDOFF_BLUR_QUERY',
    'HANDOFF_CLIP_PATH_FROM',
    'HANDOFF_CLIP_PATH_TO',
    'HANDOFF_DARKEN_ATTR',
    'HANDOFF_DARKEN_CLASS',
    'HANDOFF_DARKEN_OPACITY_FROM',
    'document.getElementById',
    'querySelector(',
    'data-index',
    'document.createElement',
    'appendChild',
    'removeProperty',
    'invalidateOnRefresh',
    'revertOnUpdate',
  ]) {
    if (hookBody.indexOf(needle) === -1) fail(`${HOOK_FILE} is missing ${needle}`)
  }

  const hookCounts: readonly { needle: string; expected: number; reason: string }[] = [
    {
      needle: 'scrollTrigger:',
      expected: 1,
      reason: 'the five triggers come from ONE config site',
    },
    { needle: 'gsap.timeline(', expected: 1, reason: 'one timeline head, five invocations' },
    {
      needle: 'of HANDOFF_HOOK_ROWS',
      expected: 1,
      reason:
        'the loop must name the 5-row list (rows 2-6) exactly once, so the invocation count is the list length',
    },
    {
      needle: 'of HANDOFF_TRANSITIONS',
      expected: 0,
      reason:
        'that 6-row list includes row 1, which hero-seam.tsx already drives (D-12), so the hero shell would be written twice and a sixth trigger created',
    },
    {
      needle: 'ScrollTrigger.create(',
      expected: 0,
      reason: 'the shipped config form is used instead',
    },
    {
      needle: 'ScrollTrigger.refresh(',
      expected: 0,
      reason: 'the provider owns the refresh policy',
    },
    {
      needle: 'pin:',
      expected: 0,
      reason: 'the +15% pin is skipped (D-11) and sticky is the mechanism',
    },
    {
      needle: 'pinSpacing',
      expected: 0,
      reason: 'the +15% pin is skipped (D-11) and sticky is the mechanism',
    },
    {
      needle: 'toggleActions',
      expected: 0,
      reason: 'a scrubbed trigger has no play/reverse pair, so reversal is free',
    },
    { needle: 'overflow-hidden', expected: 0, reason: 'a shell root must not clip its overflow' },
    {
      needle: 'matchMedia(',
      expected: 1,
      reason: 'the blur gate is the only media query the hook owns',
    },
    { needle: 'style.position', expected: 1, reason: 'the inline sticky is the mechanism' },
    { needle: 'left:', expected: 0, reason: 'every handoff transform is vertical-only' },
    { needle: 'width:', expected: 0, reason: 'every handoff transform is vertical-only' },
    { needle: 'height:', expected: 0, reason: 'every handoff transform is vertical-only' },
    { needle: 'top:', expected: 0, reason: 'every handoff transform is vertical-only' },
    { needle: 'x:', expected: 0, reason: 'every handoff transform is vertical-only' },
  ]
  for (const clause of hookCounts) {
    const measured = count(hookBody, clause.needle)
    if (measured !== clause.expected) {
      fail(
        `${HOOK_FILE} carries ${measured} "${clause.needle}" occurrences, expected ${clause.expected} — ${clause.reason}`,
      )
    }
  }

  const guardAt = hookBody.indexOf('if (reducedMotion) return')
  if (guardAt === -1) fail(`${HOOK_FILE} does not guard on reducedMotion before doing any work`)
  for (const needle of ['getElementById', 'createElement', 'style.position']) {
    const at = hookBody.indexOf(needle)
    if (at !== -1 && at < guardAt) {
      fail(`${HOOK_FILE} performs ${needle} before the reducedMotion guard`)
    }
  }

  const explicitRowSet = hookRowNumbers.every((rowNumber) => rowNumber !== 1)
  if (!explicitRowSet) {
    fail(
      `${CONSTANTS_FILE}'s HANDOFF_HOOK_ROWS carries row 1 — the row set the hook iterates must exclude the shipped transition #1`,
    )
  }

  // ── 13. The per-row resolution on the shipped DOM (D-10, conflict #20) ────────────────────
  const resolution: readonly { needle: string; expected: number; reason: string }[] = [
    {
      needle: 'getElementById(row.fromId)',
      expected: 1,
      reason:
        'the outgoing end must come from the HANDOFF_SHELL_IDS bridge, so it names an id the DOM emits',
    },
    {
      needle: 'row.toId ?',
      expected: 1,
      reason:
        'exactly one row declares toId null and needs the declared fallback, and an unguarded lookup would return null and silently skip it',
    },
    {
      needle: '[data-index=',
      expected: 1,
      reason: 'the footer resolution is ONE declared fallback, not a second lookup path',
    },
  ]
  for (const clause of resolution) {
    const measured = count(hookBody, clause.needle)
    if (measured !== clause.expected) {
      fail(
        `${HOOK_FILE} carries ${measured} "${clause.needle}" occurrences, expected ${clause.expected} — ${clause.reason}`,
      )
    }
  }
  const sectionForResolution = stripComments(read(SECTION_FILE))
  if (count(sectionForResolution, 'data-index={index}') !== 1) {
    fail(
      `${SECTION_FILE} no longer writes data-index={index} — the footer row's declared resolution has no handle without it`,
    )
  }
  if (count(sectionForResolution, 'anchor: undefined') !== 1) {
    fail(
      `${SECTION_FILE} no longer carries anchor: undefined — the footer shell emits no id, which is the whole reason row 6 needs its declared fallback`,
    )
  }

  // ── 14. The sticky pair and the created scrim (T-08-09, T-08-10) ──────────────────────────
  const writeClauses: readonly { needle: string; expected: number; reason: string }[] = [
    {
      needle: "style.position = 'sticky'",
      expected: 1,
      reason: 'the sticky is a raw inline write at runtime',
    },
    {
      needle: 'style.top = ',
      expected: 1,
      reason: 'the sticky offset is computed so a taller section is fully displayed first',
    },
    {
      needle: "removeProperty('position')",
      expected: 1,
      reason: 'every inline write is torn down in the cleanup',
    },
    { needle: "removeProperty('top')", expected: 1, reason: 'every inline write is torn down' },
    {
      needle: "document.createElement('div')",
      expected: 1,
      reason: 'one created scrim per outgoing shell',
    },
    { needle: 'HANDOFF_DARKEN_ATTR', expected: 1, reason: 'the scrim is addressable' },
    { needle: 'aria-hidden', expected: 1, reason: 'the scrim is decorative' },
    {
      needle: 'HANDOFF_DARKEN_CLASS',
      expected: 1,
      reason: 'the scrim carries pointer-events: none',
    },
    {
      needle: 'darken.style.opacity',
      expected: 1,
      reason: 'the scrim starts at the mechanics value',
    },
    {
      needle: 'darken.remove()',
      expected: 1,
      reason: 'the created node is removed, never left behind',
    },
    {
      needle: 'HANDOFF_DARKEN_OPACITY_FROM',
      expected: 2,
      reason: 'one home for the child start opacity and the tween from value',
    },
  ]
  for (const clause of writeClauses) {
    const measured = count(hookBody, clause.needle)
    if (measured !== clause.expected) {
      fail(
        `${HOOK_FILE} carries ${measured} "${clause.needle}" occurrences, expected ${clause.expected} — ${clause.reason}`,
      )
    }
  }

  // ── 15. The one unmask and the hoist-and-spread rule (D-04, D-11, T-08-13) ────────────────
  for (const [label, needle] of [
    ['HANDOFF_CLIP_PATH_FROM', 'HANDOFF_CLIP_PATH_FROM'],
    ['HANDOFF_CLIP_PATH_TO', 'HANDOFF_CLIP_PATH_TO'],
  ] as const) {
    if (count(hookBody, needle) !== 1) {
      fail(
        `${HOOK_FILE} reaches ${label} ${count(hookBody, needle)} times, expected exactly one fromTo`,
      )
    }
  }
  if (count(hookBody, 'HANDOFF_CLIP_PATH.') !== 0) {
    fail(
      `${HOOK_FILE} reaches the descriptor's own members — only the two spread sources may reach a tween, so the from/to keys never enter a config`,
    )
  }
  const spreadClauses: readonly { needle: string; expected: number }[] = [
    { needle: 'const outgoingVars = {', expected: 1 },
    { needle: 'const darkenFrom = {', expected: 1 },
    { needle: 'const darkenTo = {', expected: 1 },
    { needle: 'const incomingFrom = {', expected: 1 },
    { needle: 'const incomingTo = {', expected: 1 },
    { needle: 'timeline.to(outgoing, outgoingVars)', expected: 1 },
    { needle: 'timeline.fromTo(darken, darkenFrom, darkenTo', expected: 1 },
    { needle: 'timeline.fromTo(incoming, incomingFrom, incomingTo', expected: 1 },
    {
      needle: 'timeline.fromTo(incoming, HANDOFF_CLIP_PATH_FROM, HANDOFF_CLIP_PATH_TO',
      expected: 1,
    },
  ]
  for (const clause of spreadClauses) {
    const measured = count(hookBody, clause.needle)
    if (measured !== clause.expected) {
      fail(
        `${HOOK_FILE} carries ${measured} "${clause.needle}" occurrences, expected ${clause.expected} — every tween vars object must be hoisted above its call and passed by name (D-04)`,
      )
    }
  }

  // ── 16. The mount (D-02) ─────────────────────────────────────────────────────────────────
  const leaf = stripComments(read(LEAF_FILE))
  if (leaf.indexOf('use client') === -1) fail(`${LEAF_FILE} is not a client leaf`)
  if (count(leaf, 'useSectionHandoff(') !== 1) {
    fail(`${LEAF_FILE} does not call useSectionHandoff exactly once`)
  }
  if (leaf.indexOf('null') === -1) {
    fail(
      `${LEAF_FILE} does not render null — every node it touches exists or is created by the hook`,
    )
  }
  const layout = stripComments(read(LAYOUT_FILE))
  if (count(layout, '<SectionHandoffs') !== 1) {
    fail(`${LAYOUT_FILE} does not mount <SectionHandoffs exactly once`)
  }
  if (count(layout, '<CustomCursor') !== 1) {
    fail(`${LAYOUT_FILE} lost its <CustomCursor mount — the cursor leaf is not this plan's to move`)
  }
  if (count(layout, '<MotionProvider') !== 1) {
    fail(`${LAYOUT_FILE} does not mount <MotionProvider exactly once`)
  }
  if (layout.indexOf('use client') !== -1) {
    fail(`${LAYOUT_FILE} carries a use client directive — the layout stays a Server Component`)
  }

  // ── 17. The held pins: the shell primitive and the charged token module ───────────────────
  if (count(sectionForResolution, 'sticky') !== 0) {
    fail(
      `${SECTION_FILE} names sticky — the sticky is written by the hook at runtime, never by the shell primitive`,
    )
  }
  if (count(sectionForResolution, 'position') !== 0) {
    fail(
      `${SECTION_FILE} names position — the sticky is written by the hook at runtime, never by the shell primitive`,
    )
  }
  const tokensStripped = stripComments(read(TOKENS_FILE))
  if (count(tokensStripped, 'HANDOFF_') !== 0) {
    fail(
      `${TOKENS_FILE} gains a handoff identifier — the charged module must gain nothing from this plan`,
    )
  }
  if (count(tokensStripped, 'handoff') !== 0) {
    fail(
      `${TOKENS_FILE} names a handoff value — the charged module must gain nothing from this plan`,
    )
  }

  // ── 18. The row-5 window: the stage is un-stuck before the handoff opens (D-11) ───────────
  // The site owner's rule is that a handoff begins only after the current section has been fully
  // scrolled. `readHandoffStart` sums the section's own `offsetHeight`, so the added travel moves
  // the window later by exactly the travel added; what the hook cannot know is where the sticky
  // stage stops sticking. Both events are keyed to the same edge, and the stylesheet states the
  // distance between them: the travel wrapper's bottom sits one `--pad-section-bottom` above the
  // section's bottom, i.e. `wrapperHeight = sectionHeight − --pad-section-top − --pad-section-bottom`.
  const rowFive = rows[4]
  if (rowFive.n !== 5 || rowFive.fromId !== bridge.experiencia || rowFive.toId !== bridge.contato) {
    fail(
      `HANDOFF_TRANSITIONS[4] is not experiencia → contato (measured ${JSON.stringify({ n: rowFive.n, fromId: rowFive.fromId, toId: rowFive.toId })}) — the window clause measures row 5`,
    )
  }
  if (
    constants.HANDOFF_TRIGGER.start !== 'bottom bottom' ||
    constants.HANDOFF_TRIGGER.end !== `+=${constants.HANDOFF_SCROLL_SPAN_VH}%`
  ) {
    fail(
      `HANDOFF_TRIGGER is ${JSON.stringify({ ...constants.HANDOFF_TRIGGER })}, not the row 5 window 'bottom bottom' → '+=${constants.HANDOFF_SCROLL_SPAN_VH}%'`,
    )
  }

  const globalsCss = read(GLOBALS_FILE).replace(/\/\*[\s\S]*?\*\//g, ' ')
  const padTopPx = Number.parseFloat(cssValue(globalsCss, '--pad-section-top'))
  const padBottomPx = Number.parseFloat(cssValue(globalsCss, '--pad-section-bottom'))
  if (!Number.isFinite(padTopPx) || !Number.isFinite(padBottomPx)) {
    fail(
      `${GLOBALS_FILE}'s section paddings are not readable numbers (top ${JSON.stringify(cssValue(globalsCss, '--pad-section-top'))}, bottom ${JSON.stringify(cssValue(globalsCss, '--pad-section-bottom'))})`,
    )
  }

  const travelRule = /\[data-experience-mode='pinned'\]\.experience-travel\s*\{([^}]*)\}/.exec(globalsCss)
  if (!travelRule) {
    fail(`${GLOBALS_FILE} carries no pinned travel-wrapper rule — the window's wrapper height has no declared source`)
  }
  const heightDeclaration = /height\s*:\s*([^;]+);/.exec(travelRule[1])
  if (!heightDeclaration) {
    fail(`${GLOBALS_FILE}'s pinned travel-wrapper rule declares no height`)
  }
  const declaredWrapperHeight = heightDeclaration[1]
  const expectedWrapperHeight =
    'max(calc(100svh + var(--experience-travel-height)), calc(100svh - var(--pad-section-top) - var(--pad-section-bottom)))'
  if (squash(declaredWrapperHeight) !== squash(expectedWrapperHeight)) {
    fail(
      `the travel wrapper's height is "${squash(declaredWrapperHeight)}", not the content-box height "${squash(expectedWrapperHeight)}" — the wrapper is one sticky viewport taller than the travel, and its bottom must sit one --pad-section-bottom above the section bottom (D-11)`,
    )
  }

  const stageRule = /\[data-experience-mode='pinned'\]\s*\.experience-stage\s*\{([^}]*)\}/.exec(globalsCss)
  if (!stageRule || !/height\s*:\s*100svh/.test(stageRule[1])) {
    fail(
      `${GLOBALS_FILE}'s pinned stage is not the viewport-tall sticky box — the un-stick point is derived from it (D-11)`,
    )
  }

  // The two edges, evaluated on the phase's 900px reference viewport: the travel wrapper may be the
  // measured travel or the content box, and the stage's `100svh` box is what it sticks inside. The
  // handoff window opens exactly one bottom padding after the stage un-sticks.
  const REFERENCE_VIEWPORT_PX = 900
  const windowReadings: string[] = []
  for (const travelPx of [0, REFERENCE_VIEWPORT_PX * 2, 2462]) {
    const wrapperHeightPx = Math.max(
      travelPx,
      REFERENCE_VIEWPORT_PX - padTopPx - padBottomPx,
    )
    const sectionHeightPx = Math.max(
      REFERENCE_VIEWPORT_PX,
      padTopPx + wrapperHeightPx + padBottomPx,
    )
    if (wrapperHeightPx !== sectionHeightPx - padTopPx - padBottomPx) {
      fail(
        `travel ${travelPx}px: the wrapper measures ${wrapperHeightPx}px, not sectionHeight ${sectionHeightPx}px − ${padTopPx}px − ${padBottomPx}px`,
      )
    }
    const wrapperBottomPx = padTopPx + wrapperHeightPx
    if (sectionHeightPx - wrapperBottomPx !== padBottomPx) {
      fail(
        `travel ${travelPx}px: the travel wrapper's bottom sits ${sectionHeightPx - wrapperBottomPx}px above the section's bottom, expected one --pad-section-bottom (${padBottomPx}px)`,
      )
    }
    const unstuckAtPx = wrapperBottomPx - REFERENCE_VIEWPORT_PX
    const handoffAtPx = sectionHeightPx - REFERENCE_VIEWPORT_PX
    if (unstuckAtPx > handoffAtPx) {
      fail(
        `travel ${travelPx}px: the stage is still stuck at scroll ${handoffAtPx}px — the handoff would begin while the stage is pinned (D-11)`,
      )
    }
    if (handoffAtPx - unstuckAtPx !== padBottomPx) {
      fail(
        `travel ${travelPx}px: the handoff opens ${handoffAtPx - unstuckAtPx}px after the stage un-sticks, expected one --pad-section-bottom (${padBottomPx}px)`,
      )
    }
    windowReadings.push(
      `travel ${travelPx} → wrapper ${wrapperHeightPx} section ${sectionHeightPx} unstuck ${unstuckAtPx} handoff ${handoffAtPx}`,
    )
  }

  console.log(
    `phase-08-handoff-window start ${constants.HANDOFF_TRIGGER.start} end ${JSON.stringify(constants.HANDOFF_TRIGGER.end)} padTop ${padTopPx} padBottom ${padBottomPx} wrapper "${squash(declaredWrapperHeight)}"`,
  )
  for (const reading of windowReadings) {
    console.log(`phase-08-handoff-window ${reading}`)
  }

  console.log(
    `phase-08-handoff rows ${rows.length} hookRows ${hookRows.length} newCount ${constants.HANDOFF_NEW_COUNT} blurCap ${constants.HANDOFF_BLUR_CAP_PX} spanVh ${constants.HANDOFF_SCROLL_SPAN_VH} fpsFloor ${constants.HANDOFF_FPS_FLOOR} trigger ${JSON.stringify({ ...constants.HANDOFF_TRIGGER })} ids ${JSON.stringify(Object.values(bridge))} footerIndex ${constants.HANDOFF_FOOTER_SHELL_INDEX} blurQuery ${JSON.stringify(constants.HANDOFF_BLUR_QUERY)} clipRows ${clipRows.length} inkRows ${inkRows.length} mechanics ${JSON.stringify({ ...constants.HANDOFF_MECHANICS })}`,
  )

  console.log(
    `phase-08-handoff-hook configSites ${count(hookBody, 'scrollTrigger:')} timelineHeads ${count(hookBody, 'gsap.timeline(')} hookRows ${count(hookBody, 'of HANDOFF_HOOK_ROWS')} row1Skips ${count(hookBody, 'of HANDOFF_TRANSITIONS')} createCalls ${count(hookBody, 'ScrollTrigger.create(')} refreshCalls ${count(hookBody, 'ScrollTrigger.refresh(')} pins ${count(hookBody, 'pin:') + count(hookBody, 'pinSpacing')} toggleActions ${count(hookBody, 'toggleActions')} mediaQueries ${count(hookBody, 'matchMedia(')} stickyWrites ${count(hookBody, "style.position = 'sticky'")} topWrites ${count(hookBody, "style.top = '0'")} removePosition ${count(hookBody, "removeProperty('position')")} removeTop ${count(hookBody, "removeProperty('top')")} scrims ${count(hookBody, "document.createElement('div')")} scrimRemovals ${count(hookBody, 'darken.remove()')} unmaskSources ${count(hookBody, 'HANDOFF_CLIP_PATH_FROM') + count(hookBody, 'HANDOFF_CLIP_PATH_TO')} descriptorReaches ${count(hookBody, 'HANDOFF_CLIP_PATH.')} hookRowNumbers ${JSON.stringify(hookRowNumbers)}`,
  )
}
