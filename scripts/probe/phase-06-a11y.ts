/**
 * The Phase 6 shell shapes — the page move's enforcement surface (A1, A2, A3, D-09, D-10, D-12).
 *
 * Five clause groups, over the tree plan 06-01 shipped:
 *
 *   1. **One `<h2>` per headed shell.** `src/components/sections/projects.tsx`,
 *      `experience.tsx` and `contact.tsx` each carry exactly one `<h2>` and exactly one
 *      `id="<section>-heading"` — the element Phase 1 shipped, moved and re-classed together,
 *      never deleted. `src/components/sections/footer.tsx` carries **zero** `<h2>` and exactly
 *      one `<footer>`: shell 7 is a landmark, not a headed section (A1, A3).
 *   2. **The eyebrow is a `<p>`.** Each headed section's eyebrow node opens with `<p` and carries
 *      `text-eyebrow`, and the file carries no `<h2>` whose id is not the section's own — so a
 *      long eyebrow can never become a second heading (A2).
 *   3. **`EYEBROW_SEPARATOR` once per file and the exact literal.** `count(file, 'EYEBROW_SEPARATOR =') === 1`
 *      in each headed section file and the exact three-character literal (space, em dash, space)
 *      present in each; `footer.tsx` declares none, because the footer has no eyebrow (D-12).
 *   4. **The page's own invariants, re-asserted from the section side.** `src/app/[locale]/page.tsx`
 *      carries exactly one `await getResume()`, zero `SplitReveal`, zero `<Reveal`, zero client
 *      directive, and mounts all four sections exactly once each (D-09, D-10).
 *   5. **No pre-contract typography utility.** Zero size, weight, tracking or leading utilities over
 *      the four section files; the single permitted composition is `font-serif` + `italic` on an
 *      accent span, which is none of those four (UI-SPEC §Typography).
 *
 * It reads every file as **text** with `node:fs` and imports nothing under `src/`, so the
 * `react-server` condition it is registered under is **inert** — no module it resolves differs
 * between the two resolution modes (the Phase 3/4/5 precedent).
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The Projetos section: the eyebrow `03`, the moved heading and the stack container. */
const PROJECTS_FILE = 'src/components/sections/projects.tsx'
/** The Experiência section: the eyebrow `04`, the moved heading and the `<ol>` timeline. */
const EXPERIENCE_FILE = 'src/components/sections/experience.tsx'
/** The Contato section: the eyebrow `05`, the moved heading and the email link. */
const CONTACT_FILE = 'src/components/sections/contact.tsx'
/** The footer: the `<footer>` landmark, three lines and no heading. */
const FOOTER_FILE = 'src/components/sections/footer.tsx'
/** The page: the one aggregate read and the four mounts, carrying no reveal wrapper at all. */
const PAGE_FILE = 'src/app/[locale]/page.tsx'

/** The three headed shells, paired with the heading id Phase 1 shipped for each. */
const HEADED_SHELLS: readonly (readonly [string, string])[] = [
  [PROJECTS_FILE, 'projetos-heading'],
  [EXPERIENCE_FILE, 'experiencia-heading'],
  [CONTACT_FILE, 'contato-heading'],
]

/** The locked eyebrow separator literal: space, em dash, space. */
const EYEBROW_SEPARATOR_LITERAL = ' — '

/** A pre-contract size utility. The `\b` form keeps `text-lg` out of `text-card-title-lg`. */
const SIZE_UTILITY = /\btext-(?:xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)\b/
/** A pre-contract weight utility. `font-serif` is not a weight and does not match. */
const WEIGHT_UTILITY = /\bfont-(?:thin|light|normal|medium|semibold|bold|extrabold|black)\b/
/** A pre-contract tracking utility. */
const TRACKING_UTILITY = /\btracking-(?:tighter|tight|normal|wide)\b/
/** A pre-contract leading utility. */
const LEADING_UTILITY = /leading-/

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
 * Re-implemented rather than imported (the `phase-03-budget.ts:126-151` precedent). Whole-line only,
 * so a JSDoc line explaining why a pre-contract utility is banned cannot turn the negative clauses
 * red; a trailing comment appended to a code line is therefore never written in this tree.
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

/** The opening tag carrying `anchor`, so a marker's own element is asserted rather than assumed. */
function openingTagAround(source: string, anchor: string): string {
  const at = source.indexOf(anchor)
  if (at < 0) fail(`the source carries no ${anchor} to scope an assertion to`)
  const start = source.lastIndexOf('<', at)
  const end = source.indexOf('>', at)
  if (start < 0 || end < 0) fail(`the ${anchor} anchor is not inside an opening tag`)
  return source.slice(start, end + 1)
}

export async function run(): Promise<void> {
  // ── 1. One <h2> per headed shell, and zero in the footer landmark ────────────────────────
  const headingCounts: Record<string, number> = {}

  for (const [file, id] of HEADED_SHELLS) {
    const source = stripComments(read(file))
    const headings = count(source, '<h2')
    headingCounts[file] = headings
    if (headings !== 1) {
      fail(`${file} carries ${headings} <h2> element(s), expected exactly 1 (A1)`)
    }
    const idCount = count(source, `id="${id}"`)
    if (idCount !== 1) {
      fail(`${file} carries ${idCount} id="${id}" element(s), expected exactly 1 — the shipped anchor is moved, never renamed (A1)`)
    }
  }

  {
    const footer = stripComments(read(FOOTER_FILE))
    headingCounts[FOOTER_FILE] = count(footer, '<h2')
    if (headingCounts[FOOTER_FILE] !== 0) {
      fail(`${FOOTER_FILE} carries a heading — shell 7 is a landmark, not a headed section (A3)`)
    }
    const landmarks = count(footer, '<footer')
    if (landmarks !== 1) {
      fail(`${FOOTER_FILE} carries ${landmarks} <footer> element(s), expected exactly 1 (A3)`)
    }
  }

  // ── 2. The eyebrow is a <p>, and no second heading can exist ─────────────────────────────
  for (const [file, id] of HEADED_SHELLS) {
    const source = stripComments(read(file))

    const eyebrow = openingTagAround(source, '${EYEBROW_SEPARATOR}')
    if (!eyebrow.startsWith('<p')) {
      fail(`${file}'s eyebrow is not a <p> — the section may carry exactly one heading (A2)`)
    }
    if (!eyebrow.includes('text-eyebrow')) {
      fail(`${file}'s eyebrow node does not carry the text-eyebrow role class (A2)`)
    }

    for (const match of source.matchAll(/<h2[^>]*\bid="([^"]+)"/g)) {
      if (match[1] !== id) {
        fail(`${file} carries a second heading id="${match[1]}" — the eyebrow must never become a heading (A2)`)
      }
    }
  }

  // ── 3. EYEBROW_SEPARATOR once per headed file plus the exact literal; none in the footer ──
  const separatorCounts: Record<string, number> = {}

  for (const [file] of HEADED_SHELLS) {
    const source = stripComments(read(file))
    separatorCounts[file] = count(source, 'EYEBROW_SEPARATOR =')
    if (separatorCounts[file] !== 1) {
      fail(`${file} must declare EYEBROW_SEPARATOR exactly once, measured ${separatorCounts[file]} (D-12)`)
    }
    if (count(source, `'${EYEBROW_SEPARATOR_LITERAL}'`) < 1) {
      fail(`${file} is missing the locked separator literal (space, em dash, space) (D-12)`)
    }
  }

  {
    const footer = stripComments(read(FOOTER_FILE))
    separatorCounts[FOOTER_FILE] = count(footer, 'EYEBROW_SEPARATOR =')
    if (separatorCounts[FOOTER_FILE] !== 0) {
      fail(`${FOOTER_FILE} declares an EYEBROW_SEPARATOR it has no eyebrow to use (D-12)`)
    }
  }

  // ── 4. The page's own invariants, re-asserted from the section side ──────────────────────
  const page = stripComments(read(PAGE_FILE))
  const pageCounts = {
    getResume: count(page, 'await getResume()'),
    splitReveal: count(page, 'SplitReveal'),
    reveal: count(page, '<Reveal'),
    directive: count(page, 'use client'),
  }

  if (pageCounts.getResume !== 1) {
    fail(`${PAGE_FILE} must await getResume() exactly once, measured ${pageCounts.getResume} — no second call and no sixth accessor (D-10)`)
  }
  if (pageCounts.splitReveal !== 0) {
    fail(`${PAGE_FILE} still references SplitReveal ${pageCounts.splitReveal} time(s) (D-09)`)
  }
  if (pageCounts.reveal !== 0) {
    fail(`${PAGE_FILE} carries a generic Reveal wrap — one ScrollTrigger per section (D-09)`)
  }
  if (pageCounts.directive !== 0) {
    fail(`${PAGE_FILE} carries a client directive — it stays a directive-free Server Component (D-10)`)
  }
  for (const mount of ['<Projects', '<Experience', '<Contact', '<Footer']) {
    const mounted = count(page, mount)
    if (mounted !== 1) {
      fail(`${PAGE_FILE} mounts ${mount} ${mounted} time(s), expected exactly 1`)
    }
  }

  // ── 5. No pre-contract typography utility ────────────────────────────────────────────────
  for (const file of [PROJECTS_FILE, EXPERIENCE_FILE, CONTACT_FILE, FOOTER_FILE]) {
    const source = stripComments(read(file))
    if (SIZE_UTILITY.test(source)) {
      fail(`${file} declares a pre-contract size utility — the type roles carry all sizes (UI-SPEC §Typography)`)
    }
    if (WEIGHT_UTILITY.test(source)) {
      fail(`${file} declares a pre-contract weight utility — the type roles carry all weights (UI-SPEC §Typography)`)
    }
    if (TRACKING_UTILITY.test(source)) {
      fail(`${file} declares a pre-contract tracking utility — the type roles carry all tracking (UI-SPEC §Typography)`)
    }
    if (LEADING_UTILITY.test(source)) {
      fail(`${file} declares a pre-contract leading utility — the type roles carry all leading (UI-SPEC §Typography)`)
    }
  }

  console.log(
    `phase-06-a11y headings ${JSON.stringify(headingCounts)} separators ${JSON.stringify(separatorCounts)} page ${JSON.stringify(pageCounts)}`,
  )
}
