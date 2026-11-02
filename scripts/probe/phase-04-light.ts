/**
 * The one pointer light's committed evidence — `V12-LIGHT-01` / `V12-LIGHT-02`.
 *
 * Seven clause groups, each an assertion the phase's architecture depends on:
 *
 *   1. **The extent has one source.** The spec's `pageArchitecture.backgroundSequence` opens with a
 *      run of two equal surfaces (`dark`, `dark`) — the hero and Sobre — and `page.tsx` declares one
 *      `data-light-pair` container that opens before `<Section index={1}>`, holds sections 1 and 2,
 *      and closes before section 3. The pair is therefore derived from the spec, not hand-listed.
 *   2. **The gate is the pair.** `cursor-constants.ts` declares `LIGHT_FIELD_QUERY` exactly once,
 *      with the literal the container writes, and `custom-cursor.tsx` resolves the flag through
 *      `closest(` on it. Neither cursor file still names the hero title box: the old, narrower
 *      ancestry cannot survive a rename on one side only.
 *   3. **One tracked element, one mount, one stream.** `data-slot="cursor-glow"` occurs once under
 *      `src/` and in `cursor-glow.tsx`; `<CustomCursor` is mounted once; the files that register a
 *      `pointermove` listener are a closed five-file set, of which exactly two are the light's (the
 *      cursor's delegated stream and the title mask's own), and `page.tsx`, `cursor-glow.tsx` and
 *      every `about*.tsx` / `section.tsx` register none.
 *   4. **The title mask is untouched.** `hero-flashlight.tsx` keeps its one paired `pointermove`
 *      registration and its `data-hero-title-box` origin, and names neither the pair nor the field
 *      query — the field does not extend the mask, and the mask does not read the field.
 *   5. **Fallbacks.** The cursor keeps the provider's reduced-motion reader and opens exactly one
 *      `matchMedia`; `if (!enabled) return null` precedes the first `addEventListener` in the file,
 *      which is what makes "reduced motion attaches no pointer listener" true by construction; the
 *      glow carries no gate of its own.
 *   6. **The spec records the extent** in the same commit as the code: the glow row's `params.scope`
 *      names the hero and Sobre, its four numbers are still `HERO_GLOW`, and the mask's own row still
 *      says `mousemove on hero` — the two scopes stay distinct.
 *   7. **Append discipline and no new frame source.** The runner carries this probe exactly once and
 *      the cursor probe still exactly once; `requestAnimationFrame(` is still absent under `src/`.
 *
 * It reads files as **text** and requires `cursor-constants.ts` in process (already in
 * `tsconfig.probe.json`'s `include` for `phase-08-cursor.ts`). The spec is read as data at run time.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'

/** The page that declares the pair. */
const PAGE_FILE = 'src/app/[locale]/page.tsx'
/** The constants module the gate's selector lives in. */
const CONSTANTS_FILE = 'src/components/cursor/cursor-constants.ts'
/** The cursor layer that resolves the field. */
const CURSOR_FILE = 'src/components/cursor/custom-cursor.tsx'
/** The one tracked wash. */
const GLOW_FILE = 'src/components/cursor/cursor-glow.tsx'
/** The app root the cursor is mounted from. */
const LAYOUT_FILE = 'src/app/[locale]/layout.tsx'
/** The hero title mask, which this phase does not touch. */
const FLASHLIGHT_FILE = 'src/components/sections/hero-flashlight.tsx'
/** The shell primitive, which stays byte-untouched. */
const SECTION_FILE = 'src/components/sections/section.tsx'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'
/** The source tree the negative checks are scoped to. */
const SRC_DIR = 'src'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'

/** The frame source banned repo-wide (re-asserted here so this phase cannot add one). */
const FRAME_SOURCE = 'requestAnimationFrame('

/** The container's attribute, as `page.tsx` writes it. */
const PAIR_ATTRIBUTE = 'data-light-pair'

/**
 * The closed set of files that register a `pointermove` listener today, with the count each must
 * carry. A new listener anywhere under `src/` fails this clause by name — which is what "no
 * duplicate attached per section" means once the field is one stream.
 */
const POINTERMOVE_OWNERS: readonly { file: string; count: number }[] = [
  { file: CURSOR_FILE, count: 1 },
  { file: FLASHLIGHT_FILE, count: 1 },
  { file: 'src/components/magnetic-button.tsx', count: 1 },
  { file: 'src/components/skills/gravity-box.tsx', count: 1 },
  { file: 'src/hooks/use-proximity-magnify.ts', count: 1 },
]

/** The files that must register none — the two sections' own content and the tracked wash. */
const NO_POINTERMOVE_FILES: readonly string[] = [
  PAGE_FILE,
  SECTION_FILE,
  GLOW_FILE,
  'src/components/sections/about.tsx',
  'src/components/sections/about-portrait.tsx',
  'src/components/sections/about-cta.tsx',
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
 * Drops **whole** comment lines only, so a JSDoc line naming a retired identifier cannot turn a
 * negative clause red — and every comment this phase adds is written on its own line.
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

/** The spec's animation rows, keyed by id, never dotted into. */
type AnimationRow = { id: string; trigger?: string; params?: Record<string, string> }

function animationById(animations: AnimationRow[], id: string): AnimationRow {
  const row = animations.find((animation) => animation.id === id)
  if (!row) fail(`${SPEC_JSON} carries no animations row with id "${id}"`)
  return row
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as {
    animations?: AnimationRow[]
    pageArchitecture?: { backgroundSequence?: string[] }
  }
  const sequence = spec.pageArchitecture?.backgroundSequence
  if (!Array.isArray(sequence) || sequence.length !== 7) {
    fail(`${SPEC_JSON}'s pageArchitecture.backgroundSequence is not the seven-entry sequence`)
  }

  // ── 1. The extent has one source: the spec's leading run, declared once in page.tsx ────────
  const leadingSurface = sequence[0]
  let pairLength = 0
  while (pairLength < sequence.length && sequence[pairLength] === leadingSurface) {
    pairLength += 1
  }
  if (pairLength !== 2) {
    fail(
      `${SPEC_JSON}'s backgroundSequence opens with a run of ${pairLength} same-surface shell(s), expected 2 — the light field's extent is that run, so a change here is a decision about the pair`,
    )
  }
  const page = stripComments(read(PAGE_FILE))
  if (count(page, PAIR_ATTRIBUTE) !== 1) {
    fail(
      `${PAGE_FILE} carries ${count(page, PAIR_ATTRIBUTE)} ${PAIR_ATTRIBUTE} declarations, expected exactly one — the field's extent has one home`,
    )
  }
  // The marker must be an *opening* container tag, not a self-closing one: an empty marker would
  // satisfy a count while never being an ancestor of either shell, so the pointer could never be
  // inside it.
  const containerLiteral = `<div ${PAIR_ATTRIBUTE}>`
  if (count(page, containerLiteral) !== 1) {
    fail(
      `${PAGE_FILE} does not open exactly one ${containerLiteral} — the pair must be a real container around the two shells, not a marker beside them`,
    )
  }
  const open = page.indexOf(PAIR_ATTRIBUTE)
  const firstMount = page.indexOf('<Section index={1}>')
  const secondMount = page.indexOf('<Section index={2}>')
  const thirdMount = page.indexOf('<Section index={3}>')
  const close = page.indexOf('</div>', open)
  if (
    open < 0 ||
    firstMount < 0 ||
    secondMount < 0 ||
    thirdMount < 0 ||
    close < 0 ||
    !(open < firstMount && firstMount < secondMount && secondMount < close && close < thirdMount)
  ) {
    fail(
      `${PAGE_FILE}'s ${PAIR_ATTRIBUTE} container does not enclose exactly <Section index={1}> and <Section index={2}> (open ${open}, section1 ${firstMount}, section2 ${secondMount}, close ${close}, section3 ${thirdMount}) — the pair is the spec's leading run and nothing else`,
    )
  }

  // ── 2. The gate is the pair, and the old hero-only ancestry is gone ────────────────────────
  const constantsSource = stripComments(read(CONSTANTS_FILE))
  const constants = require('@/components/cursor/cursor-constants') as typeof import('@/components/cursor/cursor-constants')
  if (count(constantsSource, 'export const LIGHT_FIELD_QUERY') !== 1) {
    fail(
      `${CONSTANTS_FILE} does not declare LIGHT_FIELD_QUERY exactly once — the field's extent has one home`,
    )
  }
  if (constants.LIGHT_FIELD_QUERY !== `[${PAIR_ATTRIBUTE}]`) {
    fail(
      `${CONSTANTS_FILE}'s LIGHT_FIELD_QUERY is ${JSON.stringify(constants.LIGHT_FIELD_QUERY)}, not the literal ${JSON.stringify(`[${PAIR_ATTRIBUTE}]`)} that ${PAGE_FILE} writes`,
    )
  }
  const cursor = stripComments(read(CURSOR_FILE))
  if (!cursor.includes(`closest(LIGHT_FIELD_QUERY)`)) {
    fail(
      `${CURSOR_FILE} does not resolve the field through closest(LIGHT_FIELD_QUERY) — the gate must be the declared pair`,
    )
  }
  for (const file of [CONSTANTS_FILE, CURSOR_FILE, GLOW_FILE]) {
    if (stripComments(read(file)).includes('data-hero-title-box')) {
      fail(
        `${file} still names data-hero-title-box — the hero title box is the mask's origin, not the light field's extent`,
      )
    }
  }
  if (sourceFiles().some((file) => stripComments(read(file)).includes('HERO_GLOW_QUERY'))) {
    fail(`HERO_GLOW_QUERY survives under src/ — the old, hero-only extent must not have a second home`)
  }

  // ── 3. One tracked element, one mount, one stream, and a closed listener set ───────────────
  const glowNodes = sourceFiles()
    .map((file) => ({ file, hits: count(stripComments(read(file)), 'data-slot="cursor-glow"') }))
    .filter((hit) => hit.hits > 0)
  if (glowNodes.length !== 1 || glowNodes[0].file !== GLOW_FILE || glowNodes[0].hits !== 1) {
    fail(
      `the tracked wash must be exactly one node in ${GLOW_FILE} — measured ${glowNodes
        .map((hit) => `${hit.file}:${hit.hits}`)
        .join(', ') || 'none'}`,
    )
  }
  if (count(stripComments(read(LAYOUT_FILE)), '<CustomCursor') !== 1) {
    fail(`${LAYOUT_FILE} does not mount <CustomCursor exactly once — the field is mounted once for the pair`)
  }
  for (const owner of POINTERMOVE_OWNERS) {
    const measured = count(stripComments(read(owner.file)), "addEventListener('pointermove'")
    if (measured !== owner.count) {
      fail(
        `${owner.file} registers ${measured} pointermove listener(s), expected ${owner.count} — the light's stream is one per effect and the set is closed`,
      )
    }
  }
  for (const file of NO_POINTERMOVE_FILES) {
    if (count(stripComments(read(file)), "addEventListener('pointermove'") !== 0) {
      fail(
        `${file} registers a pointermove listener — neither of the pair's sections, nor the tracked wash, may attach one`,
      )
    }
  }

  // ── 4. The title mask is untouched: its own scope, its own origin, no field of its own ─────
  const flashlight = stripComments(read(FLASHLIGHT_FILE))
  for (const [needle, expected] of [
    ["addEventListener('pointermove'", 1],
    ["removeEventListener('pointermove'", 1],
    ['data-hero-title-box', 1],
    [PAIR_ATTRIBUTE, 0],
    ['LIGHT_FIELD_QUERY', 0],
  ] as const) {
    const measured = count(flashlight, needle)
    if (measured !== expected) {
      fail(
        `${FLASHLIGHT_FILE} must carry "${needle}" exactly ${expected} time(s), measured ${measured} — the mask keeps its hero scope and does not read the field`,
      )
    }
  }

  // ── 5. Fallbacks: no listener can exist while `enabled` is false ───────────────────────────
  for (const [needle, expected] of [
    ['usePrefersReducedMotion()', 1],
    ['matchMedia(', 1],
  ] as const) {
    const measured = count(cursor, needle)
    if (measured !== expected) {
      fail(
        `${CURSOR_FILE} must carry "${needle}" exactly ${expected} time(s), measured ${measured} — the reduced-motion value is the provider's and the pointer gate is the leaf's only matchMedia`,
      )
    }
  }
  const stream = cursor.indexOf("addEventListener('pointermove'")
  const owningEffect = cursor.lastIndexOf('useEffect(', stream)
  const effectGuard = cursor.indexOf('if (!enabled) return', owningEffect)
  if (stream < 0) {
    fail(`${CURSOR_FILE} no longer attaches the one pointermove stream the field rides`)
  }
  if (owningEffect < 0 || effectGuard < 0 || effectGuard > stream) {
    fail(
      `${CURSOR_FILE}'s pointermove stream is not behind the disabled early return — reduced motion would register a listener the guard cannot prevent`,
    )
  }
  if (count(cursor, 'if (!enabled) return null') !== 1) {
    fail(
      `${CURSOR_FILE} must carry exactly one "if (!enabled) return null" — the render gate is what keeps the field out of the tree under reduce`,
    )
  }
  const glow = stripComments(read(GLOW_FILE))
  for (const needle of ['matchMedia(', 'addEventListener(']) {
    if (count(glow, needle) !== 0) {
      fail(`${GLOW_FILE} carries "${needle}" — the wash has no gate of its own, the cursor's is the gate`)
    }
  }
  if (!cursor.includes('visible={inField}')) {
    fail(`${CURSOR_FILE} does not pass the field flag to the wash — the wash's visibility has one source`)
  }

  // ── 6. The spec records the extent, and the two scopes stay distinct ───────────────────────
  const animations = spec.animations ?? []
  const glowRow = animationById(animations, 'hero.glowCursor')
  const scope = glowRow.params?.scope
  if (typeof scope !== 'string' || !/hero/i.test(scope) || !/sobre/i.test(scope)) {
    fail(
      `${SPEC_JSON}'s hero.glowCursor row carries no scope naming both the hero and Sobre — the extent is recorded with the code`,
    )
  }
  const glowParams = glowRow.params ?? {}
  const size = /(\d+)px/.exec(glowParams.size ?? '')?.[1]
  const alpha = /tertiary\/([\d.]+)/.exec(glowParams.background ?? '')?.[1]
  const stop = /transparent\s+(\d+)%/.exec(glowParams.background ?? '')?.[1]
  const declared = { ...constants.HERO_GLOW }
  if (
    Number(size) !== declared.sizePx ||
    Number(alpha) !== declared.alpha ||
    Number(stop) !== declared.stopPercent
  ) {
    fail(
      `${SPEC_JSON}'s hero.glowCursor numbers ${JSON.stringify({ size, alpha, stop })} no longer match ${CONSTANTS_FILE}'s HERO_GLOW ${JSON.stringify(declared)}`,
    )
  }
  const maskRow = animationById(animations, 'hero.flashlight.pointer')
  if (maskRow.trigger !== 'mousemove on hero') {
    fail(
      `${SPEC_JSON}'s hero.flashlight.pointer trigger is ${JSON.stringify(maskRow.trigger)}, not "mousemove on hero" — the mask's scope is hero-local and distinct from the field's`,
    )
  }

  // ── 7. Append discipline, and no new frame source ──────────────────────────────────────────
  if (count(read(RUNNER_FILE), 'phase-04-light.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-04-light.ts entry (append, never replace)`)
  }
  if (count(read(RUNNER_FILE), 'phase-08-cursor.ts') !== 1) {
    fail(`${RUNNER_FILE} lost its phase-08-cursor.ts entry — entries are appended, never replaced`)
  }
  const frameOffenders = sourceFiles()
    .map((file) => ({ file, hits: count(stripComments(read(file)), FRAME_SOURCE) }))
    .filter((hit) => hit.hits > 0)
  if (frameOffenders.length > 0) {
    fail(
      `a hand-rolled frame source appears under src/ — the field rides the shared ticker: ${frameOffenders
        .map((hit) => `${hit.file}:${hit.hits}`)
        .join(', ')}`,
    )
  }

  console.log(
    `phase-04-light pair ${JSON.stringify(sequence.slice(0, pairLength))} fieldQuery ${JSON.stringify(
      constants.LIGHT_FIELD_QUERY,
    )} glowNodes ${glowNodes[0]?.hits ?? 0} mounts 1 pointermoveOwners ${JSON.stringify(
      POINTERMOVE_OWNERS.map((owner) => owner.file.split('/').pop()),
    )} fieldListenersInSections 0 maskScope ${JSON.stringify(maskRow.trigger)} scope ${JSON.stringify(
      scope.slice(0, 42),
    )} frameSources ${frameOffenders.length}`,
  )
}
