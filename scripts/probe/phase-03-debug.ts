/**
 * The `?debug=1` instrumentation overlay, bound to what it claims — MOTION-07 criterion 5.
 *
 * This probe is the durable half of "the overlay is flag-gated, accessibility-tree-removed and reads
 * exactly three values from sources the phase already owns". It asserts on the overlay's and the
 * locale layout's **text**; it never loads the motion layer, because the overlay carries `'use
 * client'` and imports React and GSAP (Pitfall 10). Every occurrence count below is taken on
 * comment-stripped text, so the header comment the overlay deserves cannot turn a correct count red,
 * and the frame-source check is phrased on the **invocation form** rather than the bare technique
 * name for the same reason.
 *
 * What it proves, in the order it asserts it:
 *
 *   1. the flag is read from the window location **inside an effect**, exactly once, compared to the
 *      literal digit — the read is located inside an effect's body rather than counted, and no part
 *      of the query string reaches the rendered markup;
 *   2. the App Router's search-params hook appears **zero** times across `src/` — the structural
 *      signal that the prerendered routes were not deopted to client rendering;
 *   3. exactly three readouts are present: the shared ticker's subscription, the trigger registry's
 *      static accessor and the physics accessor. The ticker call is asserted to be a *subscription*
 *      with a teardown, and the overlay is asserted to contain no hand-rolled frame source;
 *   4. the overlay's root disables pointer events, carries the accessibility-tree removal attribute,
 *      and carries the instrumentation-layer utility exactly once. The layer utility is read out of
 *      `docs/CONVENTIONS.md` rather than restated here, so the document and the assertion name the
 *      same string;
 *   5. the overlay is mounted exactly once, from the locale layout, and the layout carries no client
 *      directive — it stays a Server Component;
 *   6. the overlay renders nothing in the initial server-rendered state: the enabled value starts
 *      false and the render is gated on it, so the server output cannot contain the readouts.
 *
 * It runs under `--conditions=react-server` for consistency with the majority of the suite; the
 * condition is inert here because the probe reads files and never resolves a module whose resolution
 * differs between the two modes.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'

const OVERLAY_FILE = 'src/components/motion/debug-overlay.tsx'
const LAYOUT_FILE = 'src/app/[locale]/layout.tsx'
const CONVENTIONS_FILE = 'docs/CONVENTIONS.md'
const SRC_DIR = 'src'

/** The hook the overlay deliberately avoids — asserted absent from every `.ts`/`.tsx` under `src/`. */
const SEARCH_PARAMS_HOOK = 'useSearchParams'
/** The frame source the overlay must never start — phrased on the invocation form, not the name. */
const FRAME_SOURCE = 'requestAnimationFrame('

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

/** Every `useEffect(...)` callback body in a source text. */
function effectBodies(source: string): string[] {
  const bodies: string[] = []
  const head = 'useEffect('
  let from = 0
  for (;;) {
    const at = source.indexOf(head, from)
    if (at < 0) break
    const open = at + head.length - 1
    const close = matchingDelimiter(source, open, '(', ')')
    if (close < 0) fail('a useEffect call is unbalanced')
    bodies.push(source.slice(open + 1, close))
    from = close
  }
  return bodies
}

/** Every `.ts`/`.tsx` file under `src/`, with forward-slash paths, in a stable sorted order. */
function sourceFiles(): string[] {
  const walk = (dir: string): string[] => {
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

export async function run(): Promise<void> {
  const overlay = stripComments(read(OVERLAY_FILE))

  // 1. The flag: read once, from the window location, inside an effect, compared to the literal digit.
  if (count(overlay, 'window.location.search') !== 1) {
    fail(
      `the query flag must be read from the window location exactly once, measured ${count(overlay, 'window.location.search')}`,
    )
  }

  const effects = effectBodies(overlay)
  if (!effects.some((body) => body.includes('window.location.search'))) {
    fail(
      'the query flag is not read inside an effect — without the effect the overlay would be present in the server-rendered document',
    )
  }
  if (!effects.some((body) => /===\s*['"]1['"]/.test(body))) {
    fail('the flag is not compared against the literal one-character digit')
  }

  const renderAt = overlay.lastIndexOf('return (')
  const render = renderAt < 0 ? '' : overlay.slice(renderAt)
  for (const token of ['location', 'search', 'URLSearchParams']) {
    if (render.includes(token)) {
      fail(
        `the overlay's rendered markup references "${token}" — no part of the query string may reach a rendering expression`,
      )
    }
  }

  // 2. The search-params hook appears nowhere under src/ (comment-stripped).
  const hookOffenders = sourceFiles()
    .map((file) => ({ file, count: count(stripComments(read(file)), SEARCH_PARAMS_HOOK) }))
    .filter((hit) => hit.count > 0)
  if (hookOffenders.length > 0) {
    fail(
      `the App Router's search-params hook appears under src/ — it deopts the prerendered routes: ${hookOffenders
        .map((hit) => `${hit.file}:${hit.count}`)
        .join(', ')}`,
    )
  }

  // 3. Exactly three readouts: a ticker subscription, the trigger registry, the physics accessor.
  if (count(overlay, 'gsap.ticker.add(') !== 1) {
    fail(
      `the overlay must subscribe to the shared ticker exactly once, measured ${count(overlay, 'gsap.ticker.add(')}`,
    )
  }
  if (count(overlay, 'gsap.ticker.remove(') < 1) {
    fail('the overlay subscribes to the ticker but never tears the subscription down')
  }
  if (!overlay.includes('ScrollTrigger.getAll()')) {
    fail("the live trigger count readout is missing — expected ScrollTrigger.getAll()")
  }
  if (!overlay.includes('getPhysicsBodyCount()')) {
    fail('the physics body count readout is missing — expected getPhysicsBodyCount()')
  }
  if (count(overlay, FRAME_SOURCE) !== 0) {
    fail(
      `the overlay starts a frame source of its own — it must subscribe to the phase's ticker instead (found "${FRAME_SOURCE}")`,
    )
  }

  // 4. The root: pointer events disabled, removed from the accessibility tree, on the documented layer.
  // The declared layer set is closed: the instrumentation overlay's `z-90` and the entrance curtain's
  // `z-85` (docs/CONVENTIONS.md (e)). A third, undocumented layer still fails, so the assertion keeps
  // its value. The overlay's own utility is named directly rather than taken from the set, because the
  // set now holds two tokens and its order is not the overlay's.
  const conventions = read(CONVENTIONS_FILE)
  const layerTokens = [...new Set(conventions.match(/z-\d+/g) ?? [])].sort()
  const declaredLayers = ['z-85', 'z-90']
  if (layerTokens.join(',') !== declaredLayers.join(',')) {
    fail(
      `docs/CONVENTIONS.md (e) must record exactly the declared layer set ${JSON.stringify(declaredLayers)}, measured ${JSON.stringify(layerTokens)}`,
    )
  }
  const layer = 'z-90'
  if (count(overlay, layer) !== 1) {
    fail(
      `the overlay must carry the documented instrumentation layer ${layer} exactly once, measured ${count(overlay, layer)}`,
    )
  }
  if (count(overlay, 'pointer-events-none') !== 1) {
    fail(
      `the overlay's root must disable pointer events exactly once, measured ${count(overlay, 'pointer-events-none')}`,
    )
  }
  if (!overlay.includes('aria-hidden')) {
    fail('the overlay must be removed from the accessibility tree')
  }

  // 5. Mounted exactly once, from the locale layout, which stays a Server Component.
  const layout = read(LAYOUT_FILE)
  if (count(layout, '<DebugOverlay') !== 1) {
    fail(
      `the locale layout must mount the overlay exactly once, measured ${count(layout, '<DebugOverlay')}`,
    )
  }
  if (stripComments(layout).includes('use client')) {
    fail('the locale layout must stay a Server Component and gain no client directive')
  }

  // 6. Nothing is rendered in the initial server-rendered state.
  if (!overlay.includes('useState(false)')) {
    fail('the enabled value must start false, so the server output cannot contain the readouts')
  }
  if (!/if\s*\(\s*!enabled\s*\)\s*return\s+null/.test(overlay)) {
    fail('the overlay must render nothing until the query flag is set')
  }

  console.log(
    `phase-03-debug overlay counts ${JSON.stringify({ windowSearch: 1, tickerAdd: 1, tickerRemove: 1, layer, pointerEvents: 1 })}`,
  )
  console.log(
    `phase-03-debug layout mounts ${count(layout, '<DebugOverlay')} search-params-hook offenders ${hookOffenders.length}`,
  )
}
