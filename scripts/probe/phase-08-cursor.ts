/**
 * The custom cursor's committed evidence — CURSOR-01, CURSOR-02, CURSOR-03 (D-01 … D-08b).
 *
 * Fourteen clause groups, each an assertion the phase's own architecture depends on:
 *
 *    1. **The closed 7-state machine.** `CURSOR_STATES`' key set is exactly the spec's
 *       `cursorSystem.states[].name` read at run time, and every row's `ringScale`/`dotOpacity` is
 *       the spec's own number — with the spec's omitted `dot` resolved to `0`, matching its explicit
 *       `dot: 0` on `link` and `nav`.
 *    2. **The dot's and ring's geometry**, each captured out of the spec's `elements[]` strings at
 *       run time: 8px / lerp 1 and 28px / lerp 0.14 / 1.5px. This is the retired hero ring's
 *       needle set, re-landed on the element that now owns it.
 *    3. **The low-end gate**, captured out of `fallbackMatrix.cursorSystem.lowEnd` at run time
 *       ("never mounts if frames < 50fps for 1s"). This is the retired ring gate's needle set.
 *    4. **The moved glow and the moved pointer gate**: `POINTER_QUERY` and the 520px glow's four
 *       numbers, each asserted against the spec row that states it.
 *    5. **The three labels.** `CURSOR_LABEL_KEYS`' three keys resolve to non-empty strings in
 *       **both** message files, the `cursor` block's key set is exactly `drag|view|open` in both,
 *       and each file's parsed top-level key count is the probe's own declared list of the shipped
 *       fourteen siblings **plus one** — a derived count, never a bare literal.
 *    6. **The declared-but-unapplied tracking.** `CURSOR_LABEL_TRACKING` is the spec's `0.06em`
 *       and **no** tracking utility appears in the cursor's source, because the `text-mono-tiny`
 *       role's own `0.04em` wins (conflict #6).
 *    7. **Both inversion paths.** `CURSOR_BLEND` is the spec's `difference` string and
 *       `CURSOR_FALLBACK_BG`'s three keys are the three `data-bg` values the shell primitive emits.
 *    8. **The source shape.** One `matchMedia(`, one delegated `pointerover`/`pointerout` pair with
 *       its paired removals, one shared-ticker subscription with its paired removal, the provider's
 *       reduced-motion reader, and zero `mousemove` / `fetch(` / `catch` / `tabIndex`.
 *    9. **The hoist-and-spread rule.** `CURSOR_TWEEN_KEYS` is spread into the reveal's vars, and no
 *       `gsap.` call's argument list carries a bare `x` / `y` / `scale` / `autoAlpha` key — so
 *       `phase-03-props.ts`'s positive allowlist stays untouched.
 *   10. **Exactly one owner of the cursor layer.** The tree-wide `z-80` occurrence count is exactly
 *       one, the glow carries zero stacking utilities, and the deleted hero-only overlay is absent.
 *   11. **`hero-constants.ts` lost what moved and nothing else** — zero `HERO_RING`, zero `RING_FPS_`,
 *       and neither of the two moved identifiers still declared there.
 *   12. **The `phase-04-hero.ts` amendment landed in the same commit**: its clauses name the two
 *       cursor files, its layout clause names `<CustomCursor`, its glow needles survive, its ring
 *       needles are gone and its retired gate array is gone.
 *   13. **The mount.** `layout.tsx` mounts `<CustomCursor` once, inside `<MotionProvider>`, with no
 *       client directive.
 *   14. **The declared carriers.** The enumerated `data-cursor` set exists, each declaration names a
 *       key of `CURSOR_STATES`, the declaring file set is closed, and every non-default state except
 *       `link` has a declaring element — the half of the machine that can be missing while every
 *       other clause stays green (CR-01).
 *
 * Every expectation about the spec is read out of `docs/mockup-spec.json` at run time. The spec's
 * `cursorSystem.states` is an **array of rows**, so it is walked and never dotted into.
 *
 * It reads every file as **text** with `node:fs` and never imports a React leaf under `src/`
 * (Pitfall 10). The one module it *requires* in process — `cursor-constants.ts` — is directive-free
 * and runtime-import-free, which is exactly why `tsconfig.probe.json`'s `include` gains it (C9).
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'

/** The cursor's constants module — required in process (C9). */
const CONSTANTS_FILE = 'src/components/cursor/cursor-constants.ts'
/** The layer-80 root. */
const CURSOR_FILE = 'src/components/cursor/custom-cursor.tsx'
/** The re-parented glow. */
const GLOW_FILE = 'src/components/cursor/cursor-glow.tsx'
/** The retired hero-only overlay, which must not exist. */
const DELETED_OVERLAY_FILE = 'src/components/sections/hero-pointer-overlay.tsx'
/** The hero's section-local constants — the module the move emptied. */
const HERO_CONSTANTS_FILE = 'src/components/sections/hero-constants.ts'
/** The amended Phase 4 probe — the clause groups A1–A6 land here. */
const HERO_PROBE_FILE = 'scripts/probe/phase-04-hero.ts'
/** The app root the cursor is mounted from. */
const LAYOUT_FILE = 'src/app/[locale]/layout.tsx'
/** The shell primitive that writes the `data-bg` values the fallback is keyed on. */
const SECTION_FILE = 'src/components/sections/section.tsx'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'
/** The probe program's own include list. */
const TSCONFIG_FILE = 'tsconfig.probe.json'
/** The two locale documents the labels are read out of. */
const MESSAGE_FILES: readonly string[] = ['messages/en.json', 'messages/pt-BR.json']
/** The source tree the negative checks are scoped to. */
const SRC_DIR = 'src'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'

/** The fourteen top-level siblings the two message files shipped before this phase. */
const SHIPPED_MESSAGE_SIBLINGS: readonly string[] = [
  'metadata',
  'hero',
  'about',
  'skills',
  'projects',
  'experience',
  'contact',
  'footer',
  'header',
  'common',
  'navigation',
  'navbar',
  'dock',
  'a11y',
]

/** The frame source banned repo-wide. */
const FRAME_SOURCE = 'requestAnimationFrame('

/** The four hoisted tween keys no `gsap.` call's argument list may carry bare. */
const HOISTED_KEYS: readonly string[] = ['x', 'y', 'scale', 'autoAlpha']

/** The tracking utility a section never declares (CONVENTIONS (c), conflict #6). */
const TRACKING_UTILITY = /tracking-(tighter|tight|normal|wide|wider|widest)|tracking-\[/

/** The three closed fallback keys the shell primitive's `data-bg` values resolve to. */
const FALLBACK_KEYS: readonly string[] = ['dark', 'green', 'cream']

/**
 * The enumerated `data-cursor` carriers — the declaring half of the 7-state machine (CR-01).
 *
 * `stateForTarget` reads the attribute off the nearest declaring **ancestor**, so a state whose
 * trigger element declares nothing is dead at runtime while every map, geometry and selector clause
 * above stays green. This list is the closed set: each entry is a file, the state it declares, and
 * how many declarations it must carry. `link` is deliberately absent — the spec's own trigger is
 * `a, button, [data-cursor='link']`, so the interactive fallback supplies it and no file needs to
 * declare it.
 */
const CURSOR_CARRIERS: readonly { file: string; state: string; min: number }[] = [
  { file: 'src/components/sections/navbar-link.tsx', state: 'nav', min: 1 },
  { file: 'src/components/skills/gravity-box.tsx', state: 'drag', min: 1 },
  { file: 'src/components/projects/project-card.tsx', state: 'view', min: 1 },
  { file: 'src/components/projects/project-image-slot.tsx', state: 'media', min: 1 },
  { file: 'src/components/sections/about-portrait.tsx', state: 'media', min: 1 },
  { file: 'src/components/sections/contact.tsx', state: 'text', min: 1 },
]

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
 * Whole-line only, so a JSDoc line naming a retired identifier or a banned form cannot turn a
 * negative clause red — which is why every comment this phase adds is written on its own line,
 * never as a trailing comment.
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

function assertDeepEqual(label: string, actual: unknown, expected: unknown): void {
  const a = JSON.stringify(actual)
  const e = JSON.stringify(expected)
  if (a !== e) fail(`${label}: expected ${e}, measured ${a}`)
}

/** The declared value of a CSS custom property, read out of comment-stripped stylesheet text. */
function cssValue(css: string, name: string): string {
  const match = new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(css)
  if (!match) fail(`src/globals.css does not declare ${name}`)
  return match[1].trim()
}

/** The single capture of a pattern against a spec string, or a named failure. */
function capture(source: string | undefined, pattern: RegExp, label: string): string {
  if (typeof source !== 'string') fail(`the spec's ${label} is not a string`)
  const match = pattern.exec(source)
  if (!match) fail(`could not read ${label} out of the spec's own string "${source}"`)
  return match[1]
}

function skipString(text: string, start: number): number {
  const quote = text[start]
  let i = start + 1
  while (i < text.length) {
    if (text[i] === '\\') {
      i += 2
      continue
    }
    if (text[i] === quote) return i + 1
    i++
  }
  return i
}

function skipBlockComment(text: string, start: number): number {
  const end = text.indexOf('*/', start + 2)
  return end < 0 ? text.length : end + 2
}

function skipLineComment(text: string, start: number): number {
  const end = text.indexOf('\n', start)
  return end < 0 ? text.length : end
}

/** The index of the delimiter matching the one at `openIndex`, or -1. */
function matchingDelimiter(text: string, openIndex: number, open: string, close: string): number {
  let depth = 0
  let i = openIndex
  while (i < text.length) {
    const ch = text[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(text, i)
      continue
    }
    if (ch === '/' && text[i + 1] === '*') {
      i = skipBlockComment(text, i)
      continue
    }
    if (ch === '/' && text[i + 1] === '/') {
      i = skipLineComment(text, i)
      continue
    }
    if (ch === open) {
      depth++
      i++
      continue
    }
    if (ch === close) {
      depth--
      if (depth === 0) return i
      i++
      continue
    }
    i++
  }
  return -1
}

/** Every `gsap.quickTo(` / `gsap.to(` call's argument text in a source file. */
function tweenCallArguments(source: string): string[] {
  const out: string[] = []
  const head = /\bgsap\s*\.\s*(?:quickTo|to)\s*\(/g
  let match: RegExpExecArray | null
  while ((match = head.exec(source)) !== null) {
    const openParen = match.index + match[0].length - 1
    const close = matchingDelimiter(source, openParen, '(', ')')
    if (close < 0) continue
    out.push(source.slice(openParen + 1, close))
  }
  return out
}

/** Every `.ts`/`.tsx` file under `src/`, with forward-slash paths, in a stable sorted order. */
function sourceFiles(): string[] {
  const walk = (dir: string): string[] => {
    if (!existsSync(dir)) return []
    const out: string[] = []
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name)
      if (entry.isDirectory()) out.push(...walk(full))
      else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full.split(sep).join('/'))
    }
    return out
  }
  return walk(SRC_DIR).sort()
}

/** The spec slice this probe reads, as data. */
type CursorSpec = {
  interactionArchitecture?: {
    cursorSystem?: {
      elements?: readonly { id?: string; size?: string; border?: string; follow?: string }[]
      states?: readonly { name?: string; ringScale?: number; dot?: number }[]
      labels?: { i18nKeys?: readonly string[] }
      inversion?: { primary?: string; fallback?: string }
    }
    fallbackMatrix?: readonly { system?: string; lowEnd?: string }[]
  }
  animations?: readonly { id?: string; description?: string; params?: Record<string, string> }[]
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as CursorSpec
  const cursorSystem = spec.interactionArchitecture?.cursorSystem
  if (!cursorSystem) fail(`${SPEC_JSON} carries no interactionArchitecture.cursorSystem block`)
  const specStates = cursorSystem.states ?? []
  if (specStates.length !== 7) {
    fail(`${SPEC_JSON}'s cursorSystem.states does not carry seven rows, measured ${specStates.length}`)
  }

  const constants = require('@/components/cursor/cursor-constants') as typeof import('@/components/cursor/cursor-constants')

  // ── 1. The closed 7-state machine (CURSOR-01) ─────────────────────────────────────────────
  assertDeepEqual(
    `${CONSTANTS_FILE}'s CURSOR_STATES key set vs the spec's cursorSystem.states[].name`,
    Object.keys(constants.CURSOR_STATES).sort(),
    specStates.map((row) => row.name).sort(),
  )
  for (const row of specStates) {
    const name = row.name as keyof typeof constants.CURSOR_STATES
    const declared = constants.CURSOR_STATES[name]
    if (declared.ringScale !== row.ringScale) {
      fail(
        `${CONSTANTS_FILE}'s CURSOR_STATES.${name}.ringScale is ${declared.ringScale}, not the spec row's ${row.ringScale}`,
      )
    }
    const expectedDot = row.dot ?? 0
    if (declared.dotOpacity !== expectedDot) {
      fail(
        `${CONSTANTS_FILE}'s CURSOR_STATES.${name}.dotOpacity is ${declared.dotOpacity}, not ${expectedDot} (the spec row's own dot, or the resolved default 0)`,
      )
    }
  }
  const labelBearing: readonly string[] = ['drag', 'view', 'media']
  for (const name of labelBearing) {
    const declared = constants.CURSOR_STATES[name as keyof typeof constants.CURSOR_STATES]
    if (declared.dotOpacity !== 0) {
      fail(
        `${CONSTANTS_FILE}'s CURSOR_STATES.${name}.dotOpacity is ${declared.dotOpacity} — the three label-bearing states resolve to the spec's omitted-dot default 0`,
      )
    }
  }

  // ── 2. The dot's and ring's geometry, captured from the spec's elements[] (CURSOR-01) ──────
  const elements = cursorSystem.elements ?? []
  const dotRow = elements.find((row) => row.id === 'dot')
  const ringRow = elements.find((row) => row.id === 'ring')
  if (!dotRow || !ringRow) {
    fail(`${SPEC_JSON}'s cursorSystem.elements does not carry both a dot and a ring row`)
  }
  const dotSize = capture(dotRow.size, /(\d+)px/, 'cursorSystem.elements[dot].size')
  const dotLerp = capture(dotRow.follow, /lerp ([\d.]+)/, 'cursorSystem.elements[dot].follow')
  const ringSize = capture(ringRow.size, /(\d+)px/, 'cursorSystem.elements[ring].size')
  const ringLerp = capture(ringRow.follow, /lerp ([\d.]+)/, 'cursorSystem.elements[ring].follow')
  const ringBorder = capture(ringRow.border, /([\d.]+)px/, 'cursorSystem.elements[ring].border')
  assertDeepEqual(
    `${CONSTANTS_FILE}'s CURSOR_DOT vs cursorSystem.elements[dot]`,
    { sizePx: constants.CURSOR_DOT.sizePx, lerp: constants.CURSOR_DOT.lerp },
    { sizePx: Number(dotSize), lerp: Number(dotLerp) },
  )
  assertDeepEqual(
    `${CONSTANTS_FILE}'s CURSOR_RING vs cursorSystem.elements[ring]`,
    {
      sizePx: constants.CURSOR_RING.sizePx,
      lerp: constants.CURSOR_RING.lerp,
      borderPx: constants.CURSOR_RING.borderPx,
    },
    { sizePx: Number(ringSize), lerp: Number(ringLerp), borderPx: Number(ringBorder) },
  )

  // ── 3. The low-end gate, captured from fallbackMatrix.cursorSystem.lowEnd (conflict #18) ───
  const lowEndRow = (spec.interactionArchitecture?.fallbackMatrix ?? []).find(
    (row) => row.system === 'cursorSystem',
  )
  if (!lowEndRow) fail(`${SPEC_JSON}'s fallbackMatrix carries no cursorSystem row`)
  const fpsFloor = capture(lowEndRow.lowEnd, /(\d+)fps/, 'fallbackMatrix.cursorSystem.lowEnd floor')
  const fpsSample = capture(lowEndRow.lowEnd, /for (\d+)s/, 'fallbackMatrix.cursorSystem.lowEnd window')
  if (constants.CURSOR_FPS_FLOOR !== Number(fpsFloor)) {
    fail(
      `${CONSTANTS_FILE}'s CURSOR_FPS_FLOOR is ${constants.CURSOR_FPS_FLOOR}, not the spec cell's ${fpsFloor}`,
    )
  }
  if (constants.CURSOR_FPS_SAMPLE_MS !== Number(fpsSample) * 1000) {
    fail(
      `${CONSTANTS_FILE}'s CURSOR_FPS_SAMPLE_MS is ${constants.CURSOR_FPS_SAMPLE_MS}, not the spec cell's ${Number(fpsSample) * 1000}`,
    )
  }

  // ── 4. The moved pointer gate and the moved glow (A5, permit #6) ──────────────────────────
  const constantsSource = stripComments(read(CONSTANTS_FILE))
  if (constantsSource.indexOf('export const POINTER_QUERY') === -1) {
    fail(`${CONSTANTS_FILE} does not declare POINTER_QUERY — the pointer gate has one home`)
  }
  if (constants.POINTER_QUERY !== '(hover: hover) and (pointer: fine)') {
    fail(
      `${CONSTANTS_FILE}'s POINTER_QUERY is ${JSON.stringify(constants.POINTER_QUERY)}, not the literal (hover: hover) and (pointer: fine)`,
    )
  }
  const glowRow = (spec.animations ?? []).find((row) => row.id === 'hero.glowCursor')
  if (!glowRow) fail(`${SPEC_JSON} carries no animations row with id "hero.glowCursor"`)
  if (typeof glowRow.description !== 'string') {
    fail(`${SPEC_JSON}'s hero.glowCursor row carries no description — its offset is stated there`)
  }
  const glowParams = glowRow.params ?? {}
  const glowSize = capture(glowParams.size, /(\d+)px/, 'hero.glowCursor.params.size')
  const glowAlpha = capture(glowParams.background, /tertiary\/([\d.]+)/, 'hero.glowCursor.params.background alpha')
  const glowStop = capture(glowParams.background, /transparent\s+(\d+)%/, 'hero.glowCursor.params.background stop')
  const glowOffset = capture(glowRow.description, /offset\s+(-?\d+)px/, 'hero.glowCursor.description offset')
  assertDeepEqual(
    `${CONSTANTS_FILE}'s HERO_GLOW vs animations[hero.glowCursor]`,
    { ...constants.HERO_GLOW },
    {
      sizePx: Number(glowSize),
      offsetPx: Number(glowOffset),
      alpha: Number(glowAlpha),
      stopPercent: Number(glowStop),
    },
  )
  if (constantsSource.indexOf('export const HERO_GLOW') === -1) {
    fail(`${CONSTANTS_FILE} does not declare HERO_GLOW — the re-parented glow reads its one home`)
  }

  // ── 5. The three labels, in both message files (D-07, I18N-02, conflict #5) ───────────────
  assertDeepEqual(
    `${CONSTANTS_FILE}'s CURSOR_LABEL_KEYS values vs the spec's labels.i18nKeys`,
    Object.values(constants.CURSOR_LABEL_KEYS).sort(),
    [...(cursorSystem.labels?.i18nKeys ?? [])].sort(),
  )
  for (const file of MESSAGE_FILES) {
    const parsed = JSON.parse(read(file)) as Record<string, unknown>
    const block = parsed.cursor as Record<string, string> | undefined
    if (!block) fail(`${file} carries no cursor block`)
    assertDeepEqual(
      `${file}'s cursor block key set`,
      Object.keys(block).sort(),
      ['drag', 'open', 'view'],
    )
    for (const [key, value] of Object.entries(block)) {
      if (typeof value !== 'string' || value.trim().length === 0) {
        fail(`${file}'s cursor.${key} is not a non-empty string`)
      }
    }
    for (const key of Object.values(constants.CURSOR_LABEL_KEYS)) {
      const leaf = key.slice('cursor.'.length)
      if (typeof block[leaf] !== 'string' || block[leaf].trim().length === 0) {
        fail(`${file} does not resolve the label key ${key} to a non-empty string`)
      }
    }
    const siblings = Object.keys(parsed)
    if (siblings.length !== SHIPPED_MESSAGE_SIBLINGS.length + 1) {
      fail(
        `${file} carries ${siblings.length} top-level siblings, expected ${SHIPPED_MESSAGE_SIBLINGS.length} shipped plus one — no v2 polish key may enter either file`,
      )
    }
    const extra = siblings.filter(
      (name) => !SHIPPED_MESSAGE_SIBLINGS.includes(name) && name !== 'cursor',
    )
    if (extra.length > 0) {
      fail(`${file} gained an unexpected top-level sibling: ${extra.join(', ')}`)
    }
  }

  // ── 6. The declared-but-unapplied tracking (C8, conflict #6) ─────────────────────────────
  if (constants.CURSOR_LABEL_TRACKING !== '0.06em') {
    fail(
      `${CONSTANTS_FILE}'s CURSOR_LABEL_TRACKING is ${JSON.stringify(constants.CURSOR_LABEL_TRACKING)}, not the spec's 0.06em`,
    )
  }
  const cursorSource = stripComments(read(CURSOR_FILE))
  if (TRACKING_UTILITY.test(cursorSource)) {
    fail(
      `${CURSOR_FILE} declares a tracking utility — the spec's 0.06em is declared and asserted but never applied, because the text-mono-tiny role's own 0.04em wins (conflict #6)`,
    )
  }

  // ── 7. Both inversion paths (D-06, CURSOR-02) ─────────────────────────────────────────────
  if (constants.CURSOR_BLEND !== 'difference') {
    fail(`${CONSTANTS_FILE}'s CURSOR_BLEND is ${JSON.stringify(constants.CURSOR_BLEND)}, not the spec's difference`)
  }
  if (cursorSource.indexOf('mix-blend-difference') === -1) {
    fail(`${CURSOR_FILE} does not carry the mix-blend-difference utility — the primary inversion path`)
  }
  const sectionSource = stripComments(read(SECTION_FILE))
  const surfaceBlock = /const SURFACES[^=]*=\s*\{([\s\S]*?)\n\}/.exec(sectionSource)
  if (!surfaceBlock) fail(`${SECTION_FILE} no longer declares a SURFACES map — the fallback keys cannot be read`)
  const surfaceKeys = [...surfaceBlock[1].matchAll(/(?:^|\n)\s{2}([A-Za-z]+):/g)].map((match) => match[1])
  assertDeepEqual(
    `${CONSTANTS_FILE}'s CURSOR_FALLBACK_BG key set vs ${SECTION_FILE}'s SURFACES keys`,
    Object.keys(constants.CURSOR_FALLBACK_BG).sort(),
    [...surfaceKeys].sort(),
  )
  assertDeepEqual(
    'the closed fallback key set',
    Object.keys(constants.CURSOR_FALLBACK_BG).sort(),
    [...FALLBACK_KEYS].sort(),
  )
  if (cursorSource.indexOf('elementFromPoint') === -1) {
    fail(`${CURSOR_FILE} does not carry the elementFromPoint fallback path — the phase ships both`)
  }
  if (cursorSource.indexOf('ring.style.color') === -1) {
    fail(
      `${CURSOR_FILE} does not write the fallback colour as a raw style write — color is on neither probe allowlist`,
    )
  }

  // ── 8. The source shape: one delegated pair, one ticker, no per-frame React (D-05, T-08-04) ─
  if (count(cursorSource, 'matchMedia(') !== 1) {
    fail(
      `${CURSOR_FILE} opens ${count(cursorSource, 'matchMedia(')} matchMedia queries — the pointer gate is the only one it owns, because the reduced-motion reader is the provider's`,
    )
  }
  for (const [needle, expected] of [
    ["addEventListener('pointerover'", 1],
    ["removeEventListener('pointerover'", 1],
    ["addEventListener('pointerout'", 1],
    ["removeEventListener('pointerout'", 1],
    ['gsap.ticker.add(', 1],
    ['gsap.ticker.remove(', 1],
    ['usePrefersReducedMotion()', 1],
    ['mousemove', 0],
    ['fetch(', 0],
    ['catch', 0],
    ['tabIndex', 0],
    [FRAME_SOURCE, 0],
  ] as const) {
    const measured = count(cursorSource, needle)
    if (measured !== expected) {
      fail(
        `${CURSOR_FILE} must carry "${needle}" exactly ${expected} time(s) — measured ${measured} (T-08-04: one delegated pair with paired removals; T-08-05: no per-frame React and no hand-rolled frame source)`,
      )
    }
  }
  if (count(stripComments(read(GLOW_FILE)), 'gsap.ticker.') !== 0) {
    fail(`${GLOW_FILE} subscribes to the ticker itself — the cursor owns the one subscription`)
  }
  if (cursorSource.indexOf('isCursorStateName') === -1) {
    fail(
      `${CURSOR_FILE} does not gate the attribute value through isCursorStateName — the lookup must be closed (T-08-02)`,
    )
  }
  if (count(constantsSource, 'Object.hasOwn') !== 1) {
    fail(
      `${CONSTANTS_FILE} does not build isCursorStateName on Object.hasOwn — a prototype member could otherwise satisfy the guard`,
    )
  }

  // ── 9. The hoist-and-spread rule (D-04, C3) ──────────────────────────────────────────────
  if (cursorSource.indexOf('CURSOR_TWEEN_KEYS') === -1) {
    fail(`${CURSOR_FILE} never names CURSOR_TWEEN_KEYS — every new tween key is hoisted and spread (D-04)`)
  }
  for (const file of [CURSOR_FILE, GLOW_FILE]) {
    const source = stripComments(read(file))
    for (const args of tweenCallArguments(source)) {
      for (const key of HOISTED_KEYS) {
        if (new RegExp(`(?:^|[{,\\s])${key}\\s*:`).test(args)) {
          fail(
            `${file} carries a bare "${key}:" key inside a gsap call's argument list — the key is drawn from CURSOR_TWEEN_KEYS and spread, never written as a literal`,
          )
        }
      }
    }
  }

  // ── 10. Exactly one owner of the cursor layer (D-08b, conflict #2) ────────────────────────
  const z80 = sourceFiles()
    .map((file) => ({
      file,
      hits: matches(stripComments(read(file)), /(^|[^a-zA-Z-])z-80(?![-\w])/g),
    }))
    .filter((hit) => hit.hits > 0)
  const z80Total = z80.reduce((total, hit) => total + hit.hits, 0)
  if (z80Total !== 1) {
    fail(
      `the tree carries ${z80Total} z-80 occurrences, expected exactly one — the cursor root is the layer's single owner: ${z80
        .map((hit) => `${hit.file}:${hit.hits}`)
        .join(', ')}`,
    )
  }
  if (z80[0].file !== CURSOR_FILE) {
    fail(`the one z-80 owner is ${z80[0].file}, not ${CURSOR_FILE}`)
  }
  if (matches(stripComments(read(GLOW_FILE)), /(^|[^a-zA-Z-])z-\d+/g) !== 0) {
    fail(`${GLOW_FILE} carries a stacking utility — it is a child of the cursor root and inherits its context`)
  }
  if (existsSync(join(process.cwd(), DELETED_OVERLAY_FILE))) {
    fail(
      `${DELETED_OVERLAY_FILE} still exists — the hero-only overlay is deleted whole, and its ring with it`,
    )
  }
  if (constantsSource.indexOf('--cursor-view-fill') === -1 && cursorSource.indexOf('--cursor-view-fill') === -1) {
    fail(`${CURSOR_FILE} does not consume --cursor-view-fill — the token would be tree-shaken away`)
  }
  const globalsCss = stripComments(read('src/globals.css'))
  if (cssValue(globalsCss, '--cursor-label-duration') !== '160ms') {
    fail(`src/globals.css's --cursor-label-duration is not the spec's 160ms`)
  }

  // ── 11. hero-constants.ts lost what moved and nothing else (A5) ──────────────────────────
  const heroConstants = stripComments(read(HERO_CONSTANTS_FILE))
  for (const needle of ['HERO_RING', 'RING_FPS_', 'HERO_GLOW', 'POINTER_QUERY']) {
    if (heroConstants.indexOf(needle) !== -1) {
      fail(
        `${HERO_CONSTANTS_FILE} still names ${needle} — the moved values live in ${CONSTANTS_FILE} and the retired ones are gone`,
      )
    }
  }
  for (const needle of ['HERO_FLASHLIGHT', 'breathDurationMs:', 'idleStillnessGateMs:', 'MS_PER_SECOND']) {
    if (heroConstants.indexOf(needle) === -1) {
      fail(`${HERO_CONSTANTS_FILE} lost ${needle} — the hero's own geometry is byte-untouched by this phase`)
    }
  }

  // ── 12. The phase-04-hero.ts amendment landed in this commit (A1–A6, C2) ─────────────────
  const heroProbe = stripComments(read(HERO_PROBE_FILE))
  for (const needle of [CURSOR_FILE, GLOW_FILE, '<CustomCursor', 'the glow size', 'the glow offset']) {
    if (heroProbe.indexOf(needle) === -1) {
      fail(`${HERO_PROBE_FILE} does not carry "${needle}" — the amendment is not complete`)
    }
  }
  for (const needle of ['HERO_RING', 'RING_FPS_', 'ringGateTokens', 'the ring size', 'the ring border', 'the ring offset', 'hero-pointer-overlay']) {
    if (heroProbe.indexOf(needle) !== -1) {
      fail(
        `${HERO_PROBE_FILE} still carries "${needle}" — the retired ring's needles and the deleted file are gone from this probe`,
      )
    }
  }

  // ── 13. The mount (D-01, D-08) ───────────────────────────────────────────────────────────
  const layout = stripComments(read(LAYOUT_FILE))
  if (count(layout, '<CustomCursor') !== 1) {
    fail(`${LAYOUT_FILE} does not mount <CustomCursor exactly once`)
  }
  if (count(layout, '<MotionProvider') !== 1) {
    fail(`${LAYOUT_FILE} does not mount <MotionProvider exactly once — the cursor reads its reduced-motion value from inside it`)
  }
  if (count(layout, '<HeroPointerOverlay') !== 0) {
    fail(`${LAYOUT_FILE} still mounts the deleted overlay`)
  }
  if (layout.indexOf('use client') !== -1) {
    fail(`${LAYOUT_FILE} carries a client directive — the app root stays a Server Component`)
  }

  // ── 14. The declared carriers — the half of the machine that can silently be missing (CR-01) ─
  // `stateForTarget` resolves through the nearest declaring ancestor, so a state whose trigger
  // element declares nothing is dead at runtime while every clause above stays green: the map, the
  // geometry, the selector string and the message keys are all correct, and the cursor has exactly
  // one visual state. This group asserts the carriers exist, that the declaring set is closed, and
  // that every non-default state except `link` (the interactive fallback's own row) has one.
  const declaredStates = new Set<string>()
  for (const carrier of CURSOR_CARRIERS) {
    const source = stripComments(read(carrier.file))
    const literal = `${constants.CURSOR_STATE_ATTR}="${carrier.state}"`
    const hits = count(source, literal)
    if (hits < carrier.min) {
      fail(
        `${carrier.file} carries ${hits} ${literal} declaration(s), expected at least ${carrier.min} — a state with no declaring element resolves to the map's default row at runtime and is unreachable, whatever the map says`,
      )
    }
    if (!Object.hasOwn(constants.CURSOR_STATES, carrier.state)) {
      fail(`${carrier.file} declares "${carrier.state}", which is not a key of ${CONSTANTS_FILE}'s CURSOR_STATES`)
    }
    declaredStates.add(carrier.state)
  }
  const carrierFiles = sourceFiles().filter(
    (file) => count(stripComments(read(file)), `${constants.CURSOR_STATE_ATTR}="`) > 0,
  )
  const declaredFiles = CURSOR_CARRIERS.map((carrier) => carrier.file)
  for (const file of carrierFiles) {
    if (!declaredFiles.includes(file)) {
      fail(
        `${file} declares a ${constants.CURSOR_STATE_ATTR}="…" carrier but is not one of the enumerated carriers — the declaring set is closed, so a new carrier is a reviewed decision rather than an accident`,
      )
    }
  }
  if (carrierFiles.length !== declaredFiles.length) {
    fail(
      `the enumerated ${constants.CURSOR_STATE_ATTR}="…" carrier set is ${carrierFiles.length} file(s), expected ${declaredFiles.length}: ${carrierFiles.join(', ')}`,
    )
  }
  for (const name of Object.keys(constants.CURSOR_STATES)) {
    if (name === 'default' || name === 'link') continue
    if (!declaredStates.has(name)) {
      fail(
        `no carrier declares "${name}" — every non-default state except "link" (which the interactive fallback supplies from ${constants.CURSOR_TARGET_SELECTOR}) needs a declaring element on its own trigger surface`,
      )
    }
  }

  // ── The runner and the probe program carry this probe exactly once ────────────────────────
  if (count(read(RUNNER_FILE), 'phase-08-cursor.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-08-cursor.ts entry (append, never replace)`)
  }
  if (count(read(TSCONFIG_FILE), CONSTANTS_FILE) !== 1) {
    fail(`${TSCONFIG_FILE} does not include ${CONSTANTS_FILE} exactly once — the probe requires it in process`)
  }

  console.log(
    `phase-08-cursor states ${JSON.stringify(Object.keys(constants.CURSOR_STATES))} ringScales ${JSON.stringify(
      specStates.map((row) => row.ringScale),
    )} dot ${constants.CURSOR_DOT.sizePx}/${constants.CURSOR_DOT.lerp} ring ${constants.CURSOR_RING.sizePx}/${constants.CURSOR_RING.lerp}/${constants.CURSOR_RING.borderPx} fpsFloor ${constants.CURSOR_FPS_FLOOR} sampleMs ${constants.CURSOR_FPS_SAMPLE_MS} glow ${JSON.stringify({ ...constants.HERO_GLOW })} labels ${JSON.stringify(Object.values(constants.CURSOR_LABEL_KEYS))} blend ${constants.CURSOR_BLEND} fallback ${JSON.stringify(Object.keys(constants.CURSOR_FALLBACK_BG))} z80Owners ${z80Total} tracking ${constants.CURSOR_LABEL_TRACKING} carriers ${JSON.stringify([...declaredStates].sort())} carrierFiles ${carrierFiles.length}`,
  )
}
