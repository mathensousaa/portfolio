/**
 * The ≤60 KB motion budget, measured from declared artifacts, and the import clause that bounds what
 * those bytes cover — MOTION-07 criterion 6 (D-15).
 *
 * Two clauses, and both must be present, because the first bounds a number and the second bounds
 * what that number covers. A byte total with no import clause is not the claim the criterion makes:
 * clause 2 is what makes clause 1 mean "the motion layer's bytes" rather than "some bytes".
 *
 * **Clause 1 — the byte total.** The budget figure is read from `docs/mockup-spec.json`
 * (`interactionArchitecture.performanceBudget.jsBudget`) at run time and parsed with one documented
 * expression; no kilobyte literal appears in this file. The total is the gzip-9 sum, through Node's
 * `zlib.gzipSync` with a fixed compression level and no external binary, of:
 *
 *   - the five declared artifact paths recorded in `03-01-SUMMARY.md` — every one of them must
 *     exist, because a skipped artifact silently shrinks the total and turns a failing budget green;
 *   - the concatenation of every file under the three motion-layer paths, read in a stable sorted
 *     order so the number is reproducible.
 *
 * **The comment-stripping normalisation (a disclosed scope decision).** The own-module contribution
 * is measured *after* block and line comments are removed, because the concatenation is a stand-in
 * for what the bundler minifies and a minifier does not ship comments — charging them would charge
 * bytes no browser downloads. Both numbers are printed: the normalised requirement and the raw
 * figure as a diagnostic, so the gap between them is visible to a reviewer.
 *
 * **The honest bound.** This method measures the *published* artifacts, not the bundler's emitted
 * output, because the build output carries no source maps and a whole built chunk also contains
 * React and everything else. The number below is therefore never the shipped bundle size; it is a
 * bounded measurement of the motion layer's declared inputs.
 *
 * **Clause 2 — the import allowlist.** The module specifiers the motion layer's own source declares
 * — every `import` / `export … from` / dynamic-import specifier in the files under
 * `src/lib/motion/**`, `src/components/motion/**` and `src/providers/motion-provider.tsx`, excluding
 * relative paths, the `@/` alias and `node_modules`' own sources — must be a subset of the declared
 * seven-entry allowlist. A transitive walk into `node_modules` is deliberately out of scope:
 * following a specifier would traverse React's internals and stop measuring the motion layer's own
 * declarations. The last two allowlist entries are *pre-existing* dependencies, not new ones — the
 * provider's mandated store-subscription implementation imports `react`, and `SplitReveal`'s closed
 * variant set is built with `class-variance-authority` (CONVENTIONS (a)) — so an allowlist without
 * them would be red on the correct implementation.
 *
 * It reads files as text and reads dependency artifacts from disk; it NEVER loads the motion layer,
 * React or GSAP (Pitfall 10). No evaluation and no dynamic import.
 *
 * It runs under `--conditions=react-server` for consistency with the majority of the suite; the
 * condition is inert here because the probe reads files and never resolves a module whose resolution
 * differs between the two modes.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'

/** The five declared artifact paths (`03-01-SUMMARY.md`). All must exist. */
const DECLARED_ARTIFACTS: readonly string[] = [
  'node_modules/lenis/dist/lenis.min.js',
  'node_modules/gsap/dist/gsap.min.js',
  'node_modules/gsap/dist/ScrollTrigger.min.js',
  'node_modules/gsap/dist/SplitText.min.js',
  'node_modules/@gsap/react/dist/index.js',
]

/** The three motion-layer paths whose own bytes are summed and whose imports are collected. */
const MOTION_LAYER_PATHS: readonly string[] = [
  'src/lib/motion',
  'src/components/motion',
  'src/providers/motion-provider.tsx',
]

/**
 * The seven module specifiers the motion layer may name: the phase's one gated install (`lenis`),
 * the tween stack already pinned (`gsap`, its two plugins, `@gsap/react`) and the two pre-existing
 * packages the mandated implementation imports (`react`, `class-variance-authority`).
 */
const IMPORT_ALLOWLIST: readonly string[] = [
  'lenis',
  'gsap',
  'gsap/ScrollTrigger',
  'gsap/SplitText',
  '@gsap/react',
  'react',
  'class-variance-authority',
]

/** A fixed compression level, so the number is reproducible. */
const GZIP_LEVEL = 9

/** @throws always — a named assertion failure, so the RED output reads as evidence. */
function fail(message: string): never {
  throw new Error(message)
}

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8')
}

function gzipBytes(input: Buffer): number {
  return gzipSync(input, { level: GZIP_LEVEL }).length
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

/** Removes block and line comments while respecting string literals. */
function stripComments(text: string): string {
  let out = ''
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      const end = skipString(text, i)
      out += text.slice(i, end)
      i = end
      continue
    }
    if (ch === '/' && text[i + 1] === '*') {
      i = skipBlockComment(text, i)
      out += ' '
      continue
    }
    if (ch === '/' && text[i + 1] === '/') {
      i = skipLineComment(text, i)
      continue
    }
    out += ch
    i++
  }
  return out
}

function walkDir(dir: string): string[] {
  if (!existsSync(dir)) return []
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkDir(full))
    else out.push(full.split(sep).join('/'))
  }
  return out
}

/** Every file under the three motion-layer paths, in a stable sorted order. */
function motionLayerFiles(): string[] {
  const files: string[] = []
  for (const path of MOTION_LAYER_PATHS) {
    if (!existsSync(path)) continue
    if (/\.(ts|tsx)$/.test(path)) files.push(path)
    else files.push(...walkDir(path))
  }
  return files.sort()
}

/** The budget figure, parsed from the spec's own sentence with one documented expression. */
function budgetCeilingBytes(): { ceiling: number; sentence: string } {
  const parsed = JSON.parse(read(SPEC_JSON)) as {
    interactionArchitecture: { performanceBudget: { jsBudget: string } }
  }
  const sentence = parsed.interactionArchitecture.performanceBudget.jsBudget
  const match = /(\d+)\s*KB/i.exec(sentence)
  if (!match) {
    fail(`could not parse a kilobyte figure out of the spec's budget sentence: "${sentence}"`)
  }
  return { ceiling: Number(match[1]) * 1024, sentence }
}

/** Every `from`, side-effect `import` and dynamic-import specifier the source declares. */
function extractSpecifiers(source: string): string[] {
  const out: string[] = []
  const patterns = [
    /\bfrom\s+['"]([^'"]+)['"]/g,
    /\bimport\s+['"]([^'"]+)['"]/g,
    /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  ]
  for (const pattern of patterns) {
    let match: RegExpExecArray | null
    while ((match = pattern.exec(source)) !== null) out.push(match[1])
  }
  return out
}

export async function run(): Promise<void> {
  const { ceiling, sentence } = budgetCeilingBytes()

  // Clause 1 — the byte total.
  let thirdParty = 0
  for (const artifact of DECLARED_ARTIFACTS) {
    if (!existsSync(artifact)) {
      fail(
        `the declared artifact is missing: ${artifact} — every declared artifact must exist, because a skipped one silently shrinks the total and turns a failing budget green`,
      )
    }
    const bytes = gzipBytes(readFileSync(artifact))
    thirdParty += bytes
    console.log(`phase-03-budget artifact ${artifact} ${bytes}`)
  }

  const ownFiles = motionLayerFiles()
  if (ownFiles.length === 0) {
    fail(`the motion-layer walk found no files across ${MOTION_LAYER_PATHS.join(', ')}`)
  }

  const ownRaw = ownFiles.map((file) => readFileSync(file, 'utf8')).join('\n')
  const ownNormalised = ownFiles.map((file) => stripComments(readFileSync(file, 'utf8'))).join('\n')
  const ownRawBytes = gzipBytes(Buffer.from(ownRaw, 'utf8'))
  const ownNormalisedBytes = gzipBytes(Buffer.from(ownNormalised, 'utf8'))

  const total = thirdParty + ownNormalisedBytes
  const headroom = ceiling - total

  console.log(`phase-03-budget spec sentence "${sentence}"`)
  console.log(`phase-03-budget third-party subtotal ${thirdParty}`)
  console.log(`phase-03-budget own normalised ${ownNormalisedBytes} (raw ${ownRawBytes})`)
  console.log(
    `phase-03-budget total ${total} ceiling ${ceiling} headroom ${headroom} (own files ${ownFiles.length})`,
  )

  if (total > ceiling) {
    fail(
      `the motion layer's byte total exceeds the budget: total ${total}, ceiling ${ceiling}, over by ${total - ceiling} bytes (headroom ${headroom})`,
    )
  }

  // Clause 2 — the import allowlist.
  const specifiers = new Set<string>()
  for (const file of ownFiles) {
    for (const specifier of extractSpecifiers(stripComments(readFileSync(file, 'utf8')))) {
      specifiers.add(specifier)
    }
  }

  const external = [...specifiers]
    .filter((specifier) => !specifier.startsWith('.') && !specifier.startsWith('@/'))
    .sort()
  const outOfAllowlist = external.filter((specifier) => !IMPORT_ALLOWLIST.includes(specifier))

  console.log(`phase-03-budget external specifiers ${JSON.stringify(external)}`)

  if (outOfAllowlist.length > 0) {
    fail(
      `the motion layer declares module specifiers outside the allowlist: ${outOfAllowlist.join(', ')} — allowlist {${IMPORT_ALLOWLIST.join(', ')}}`,
    )
  }
}
