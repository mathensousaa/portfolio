/**
 * The animated-property rule, asserted as a declared allowlist with a closed, reason-bearing
 * exception list — MOTION-07 criterion 6.
 *
 * **Why an allowlist and not a search for four geometry words.** A search for `width`, `height`,
 * `top` and `left` over `src/` cannot pass on correct code: the phase's own constant module
 * legitimately holds a scroll-trigger position string containing one of those words, and a search
 * cannot express the semantic qualifier "inside a tween config". The allowlist form is also *total*
 * — it catches `margin`, `padding` and `inset`, not just the four named words — and it makes the
 * property set reviewable, which is what the rule is really about.
 *
 * **The extraction is explicit.** Every tween-config object literal under `src/` is found by
 * locating tween-call heads (`gsap.to` / `gsap.from` / `gsap.fromTo` / `gsap.set` / `gsap.timeline`,
 * plus a timeline variable's own `.to` / `.from` / `.fromTo`), taking the balanced argument list,
 * and reading the top-level keys of each object literal in it — including, where present, the keys
 * of a nested scroll-trigger config object. This is a small documented parser, never a regular
 * expression over whole files.
 *
 * **Three declarations, each asserted:**
 *
 *   1. the three motion-layer paths, as a literal list — the walk must cover all three, and a
 *      declared path that exists on disk must yield at least one file, so a silently empty path
 *      cannot make the motion-layer clause vacuous;
 *   2. the animated-property allowlist (the transform family and its members, the transform-origin
 *      and SVG-origin positioning keys, opacity, the visibility shorthand and filter, and the
 *      clip-path property) alongside the non-property tween-config key set (timing, easing,
 *      repetition, playback, invalidation, the lifecycle callbacks, the will-change hint, and the
 *      scroll-trigger and timeline-nesting keys) — both are data here, nothing is inferred;
 *   3. the exception list — exactly two entries, each with its path and a one-line reason.
 *
 * **The assertions.** Zero violating property keys across the three motion-layer paths (the
 * phase-owned half, which hardens as Plans 03–05 land files); and, tree-wide, the set of files
 * containing a key that is neither an allowed property nor a non-property config key must be
 * **exactly equal** to the declared exception list — set equality, not containment, so the exception
 * list cannot silently grow to swallow a new violation and a stale entry cannot survive a fix.
 *
 * **Honest scope.** This phase ships no progress bar and no dock, so what it delivers is the
 * *assertion machinery* plus the token that names the technique; the rule itself binds Phases 4–8.
 *
 * It reads files as text and NEVER loads the motion layer (Pitfall 10). No evaluation, no dynamic
 * import, and no import of anything under `src/`.
 *
 * It runs under `--conditions=react-server` for consistency with the majority of the suite; the
 * condition is inert here because the probe reads files and never resolves a module whose resolution
 * differs between the two modes.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, sep } from 'node:path'

/** The declared motion-layer path set — a literal list of exactly three. */
const MOTION_LAYER_PATHS: readonly string[] = [
  'src/lib/motion',
  'src/components/motion',
  'src/providers/motion-provider.tsx',
]

/** The whole tree the tree-wide clause walks. */
const SRC_DIR = 'src'

/**
 * The animated-property allowlist: the transform shorthand, its translate/percent/rotate/scale/skew
 * members, the transform-origin and SVG-origin positioning keys, opacity, the visibility shorthand
 * and filter, and the clip-path property.
 */
const ANIMATED_PROPERTY_ALLOWLIST: readonly string[] = [
  'transform',
  'x',
  'y',
  'z',
  'xPercent',
  'yPercent',
  'translate',
  'translateX',
  'translateY',
  'translate3d',
  'rotate',
  'rotation',
  'rotationX',
  'rotationY',
  'rotationZ',
  'rotateX',
  'rotateY',
  'rotateZ',
  'scale',
  'scaleX',
  'scaleY',
  'scale3d',
  'skew',
  'skewX',
  'skewY',
  'transformPerspective',
  'perspective',
  'transformOrigin',
  'svgOrigin',
  'transform-origin',
  'svg-origin',
  'opacity',
  'autoAlpha',
  'visibility',
  'filter',
  'clipPath',
  'clip-path',
]

/**
 * The non-property tween-config keys: timing, easing, repetition, playback, invalidation, the
 * lifecycle callbacks (with their parameter companions), the will-change hint, and the scroll-trigger
 * and timeline-nesting keys. These are configuration, not animated properties.
 *
 * The ScrollTrigger callback family (`onEnter`, `onEnterBack`, `onLeave`, `onLeaveBack`,
 * `onToggle`, `onRefresh`, `onRefreshInit`, `onScrubComplete`, `onSnapComplete`, `onAfterInit`,
 * `onKill`) is listed beside the GSAP tween callbacks because a nested `scrollTrigger` config is
 * read by this probe as a config object, and a trigger's own lifecycle callbacks are exactly as
 * non-property as a tween's. `experience-stage.tsx` starts the card entrance from `onEnter`.
 */
const NON_PROPERTY_CONFIG_KEYS: readonly string[] = [
  'duration',
  'delay',
  'ease',
  'stagger',
  'repeat',
  'repeatDelay',
  'repeatRefresh',
  'yoyo',
  'paused',
  'overwrite',
  'immediateRender',
  'runBackwards',
  'smoothChildTiming',
  'keyframes',
  'invalidateOnRefresh',
  'once',
  'onStart',
  'onUpdate',
  'onEnter',
  'onEnterBack',
  'onLeave',
  'onLeaveBack',
  'onToggle',
  'onRefresh',
  'onRefreshInit',
  'onScrubComplete',
  'onSnapComplete',
  'onAfterInit',
  'onKill',
  'onComplete',
  'onRepeat',
  'onReverseComplete',
  'onInterrupt',
  'onStartParams',
  'onUpdateParams',
  'onCompleteParams',
  'onRepeatParams',
  'onReverseCompleteParams',
  'onInterruptParams',
  'callbackScope',
  'willChange',
  'will-change',
  'scrollTrigger',
  'trigger',
  'start',
  'end',
  'scrub',
  'pin',
  'pinSpacing',
  'toggleActions',
  'toggleClass',
  'markers',
  'anticipatePin',
  'fastScrollEnd',
  'snap',
  'containerAnimation',
  'horizontal',
  'position',
  'at',
  'id',
  'data',
  'defaults',
  'startAt',
  'endAt',
  'parent',
]

/**
 * The exception list — exactly two entries, each a pre-existing tween whose violation is declared
 * debt rather than a new breach. The set-equality assertion below is what stops this list growing.
 */
const EXCEPTIONS: readonly { path: string; reason: string }[] = [
  {
    path: 'src/components/ui/text-fill.tsx',
    reason:
      'the SVG clip-rectangle fill component: its tween drives a clip rectangle height (an SVG clip geometry animation, not a box layout animation), pre-dating this phase and owned by the entrance-sequence rework in the next phase',
  },
  {
    path: 'src/components/ui/number-ticker.tsx',
    reason:
      'the counter component: its tween target is a local numeric proxy object feeding a text formatter, not a DOM element geometry',
  },
]

const ANIMATED_PROPERTIES = new Set(ANIMATED_PROPERTY_ALLOWLIST)
const NON_PROPERTY_KEYS = new Set(NON_PROPERTY_CONFIG_KEYS)

/** @throws always — a named assertion failure, so the RED output reads as evidence. */
function fail(message: string): never {
  throw new Error(message)
}

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8')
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

/** One key of an object literal, with the raw source of its value. */
type ObjectEntry = { key: string; value: string }

/** The top-level keys of an object literal body, with each key's value span. */
function objectEntries(body: string): ObjectEntry[] {
  const marks: { key: string; keyEnd: number; start: number }[] = []
  let i = 0
  let depth = 0
  while (i < body.length) {
    const ch = body[i]
    if (ch === '/' && body[i + 1] === '*') {
      i = skipBlockComment(body, i)
      continue
    }
    if (ch === '/' && body[i + 1] === '/') {
      i = skipLineComment(body, i)
      continue
    }
    if (ch === '{' || ch === '[' || ch === '(') {
      depth++
      i++
      continue
    }
    if (ch === '}' || ch === ']' || ch === ')') {
      depth--
      i++
      continue
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      if (depth === 0) {
        const end = skipString(body, i)
        const after = /^\s*:/.exec(body.slice(end))
        if (after) {
          marks.push({ key: body.slice(i + 1, end - 1), keyEnd: end + after[0].length, start: i })
          i = end + after[0].length
          continue
        }
      }
      i = skipString(body, i)
      continue
    }
    if (depth === 0) {
      const match = /^([A-Za-z_$][\w$]*)\s*:/.exec(body.slice(i))
      if (match) {
        marks.push({ key: match[1], keyEnd: i + match[0].length, start: i })
        i += match[0].length
        continue
      }
    }
    i++
  }
  return marks.map((mark, index) => ({
    key: mark.key,
    value: body.slice(mark.keyEnd, index + 1 < marks.length ? marks[index + 1].start : body.length),
  }))
}

/** The top-level object literals in a text, at brace depth zero. */
function topLevelObjectBodies(text: string): string[] {
  const bodies: string[] = []
  let depth = 0
  let i = 0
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
    if (ch === '{') {
      const close = matchingDelimiter(text, i, '{', '}')
      if (close < 0) break
      if (depth === 0) bodies.push(text.slice(i + 1, close))
      i = close + 1
      continue
    }
    if (ch === '[' || ch === '(') {
      depth++
      i++
      continue
    }
    if (ch === ']' || ch === ')') {
      depth--
      i++
      continue
    }
    i++
  }
  return bodies
}

/** The top-level keys of a value that is itself an object literal, or an empty list. */
function objectValueKeys(value: string): string[] {
  const trimmed = value.trim()
  if (!trimmed.startsWith('{')) return []
  const close = matchingDelimiter(trimmed, 0, '{', '}')
  if (close < 0) return []
  return objectEntries(trimmed.slice(1, close)).map((entry) => entry.key)
}

/** The keys of every tween-config object literal in a source text. */
function tweenConfigKeys(source: string): string[] {
  const keys: string[] = []

  const heads: number[] = []
  const gsapCall = /\bgsap\s*\.\s*(?:to|from|fromTo|set|timeline)\s*\(/g
  let match: RegExpExecArray | null
  while ((match = gsapCall.exec(source)) !== null) heads.push(match.index + match[0].length - 1)

  // A timeline variable's own method calls — bound from `gsap.timeline(` in the same file, so a
  // bare `Array.from(` can never be mistaken for a tween call.
  const timelineVars: string[] = []
  const binding = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*gsap\s*\.\s*timeline\s*\(/g
  while ((match = binding.exec(source)) !== null) timelineVars.push(match[1])
  for (const name of timelineVars) {
    const methodCall = new RegExp(`\\b${name}\\s*\\.\\s*(?:to|from|fromTo)\\s*\\(`, 'g')
    while ((match = methodCall.exec(source)) !== null) heads.push(match.index + match[0].length - 1)
  }

  for (const openParen of heads) {
    const close = matchingDelimiter(source, openParen, '(', ')')
    if (close < 0) continue
    const args = source.slice(openParen + 1, close)
    for (const body of topLevelObjectBodies(args)) {
      for (const entry of objectEntries(body)) {
        keys.push(entry.key)
        for (const inner of objectValueKeys(entry.value)) keys.push(inner)
      }
    }
  }

  return keys
}

/** A key that is neither an allowed animated property nor a non-property config key. */
function isViolatingKey(key: string): boolean {
  return !ANIMATED_PROPERTIES.has(key) && !NON_PROPERTY_KEYS.has(key)
}

function isSourceFile(name: string): boolean {
  return /\.(ts|tsx)$/.test(name)
}

function walkDir(dir: string): string[] {
  if (!existsSync(dir)) return []
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkDir(full))
    else if (isSourceFile(entry.name)) out.push(full.split(sep).join('/'))
  }
  return out
}

/** Every `.ts`/`.tsx` file under `src/`, with forward-slash paths, in a stable sorted order. */
function sourceFiles(): string[] {
  return walkDir(SRC_DIR).sort()
}

/** The violating keys per file, for the files that carry at least one. */
function violationsIn(files: readonly string[]): { file: string; keys: string[] }[] {
  return files
    .map((file) => ({
      file,
      keys: tweenConfigKeys(stripComments(read(file))).filter(isViolatingKey),
    }))
    .filter((hit) => hit.keys.length > 0)
}

function assertSetEquals(label: string, actual: readonly string[], expected: readonly string[]): void {
  const got = [...new Set(actual)].sort()
  const want = [...new Set(expected)].sort()
  const missing = want.filter((name) => !got.includes(name))
  const extra = got.filter((name) => !want.includes(name))
  if (missing.length > 0 || extra.length > 0) {
    fail(
      `${label}: expected exactly {${want.join(', ')}}, measured {${got.join(', ')}}` +
        (missing.length > 0 ? ` — missing ${missing.join(', ')}` : '') +
        (extra.length > 0 ? ` — unexpected ${extra.join(', ')}` : ''),
    )
  }
}

/**
 * The three declared motion-layer paths, walked. A declared path that exists on disk must yield at
 * least one file; a path not yet created is reported rather than silently dropped, and hardens into
 * a requirement the moment it exists.
 */
function motionLayerFiles(): string[] {
  if (MOTION_LAYER_PATHS.length !== 3) {
    fail(`the declared motion-layer path set must hold exactly three paths, declared ${MOTION_LAYER_PATHS.length}`)
  }

  const files: string[] = []
  for (const path of MOTION_LAYER_PATHS) {
    const present = existsSync(path)
    const found = present ? (statSync(path).isDirectory() ? walkDir(path) : [path]) : []

    if (present && found.length === 0) {
      fail(
        `the declared motion-layer path ${path} exists but the walk found no files in it — a silently empty path would make the motion-layer clause vacuous`,
      )
    }
    if (!present) {
      console.log(`phase-03-props declared motion-layer path not yet created (Plan 03, wave 3): ${path}`)
    }
    files.push(...found)
  }

  if (files.length === 0) {
    fail(`the motion-layer walk found no files at all across ${MOTION_LAYER_PATHS.join(', ')}`)
  }

  return files.sort()
}

/** The declared scope: exactly two exception entries, each non-empty and each bearing a reason. */
function assertDeclaredScope(): void {
  if (EXCEPTIONS.length !== 2) {
    fail(`the exception list must hold exactly two entries, declared ${EXCEPTIONS.length}`)
  }
  for (const exception of EXCEPTIONS) {
    if (exception.path.trim().length === 0 || exception.reason.trim().length === 0) {
      fail(`each exception entry must carry a path and a reason: ${JSON.stringify(exception)}`)
    }
  }
}

export async function run(): Promise<void> {
  assertDeclaredScope()

  const motionLayer = motionLayerFiles()

  const motionViolations = violationsIn(motionLayer)
  if (motionViolations.length > 0) {
    fail(
      `the motion layer animates a property outside the allowlist: ${motionViolations
        .map((hit) => `${hit.file} (${hit.keys.join(', ')})`)
        .join('; ')}`,
    )
  }

  const treeViolations = violationsIn(sourceFiles())
  const violatingFiles = treeViolations.map((hit) => hit.file)
  const declared = EXCEPTIONS.map((exception) => exception.path)

  assertSetEquals('the violating-file set vs the declared exception list', violatingFiles, declared)

  console.log(
    `phase-03-props motion-layer files ${JSON.stringify(motionLayer)} — zero violating keys`,
  )
  console.log(
    `phase-03-props tree-wide violating files ${JSON.stringify(treeViolations.map((hit) => ({ file: hit.file, keys: hit.keys })))}`,
  )
}
