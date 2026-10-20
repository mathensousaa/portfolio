/**
 * The Phase 6 accessibility contract — the page move's shell shapes (A1, A2, A3, D-09, D-10, D-12)
 * and, appended by plan 06-05, the cross-section clauses only assertable once every section exists.
 *
 * Ten clause groups. The first five are the shell shapes plan 06-01 shipped, **byte-unchanged**:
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
 * The five plan 06-05 appended, over the tree the whole phase ships:
 *
 *   6. **The ordered list's shape.** `experience.tsx` maps the payload into one `<TimelineEntry>`
 *      per row and `timeline-entry.tsx` renders exactly one `<li data-timeline-entry>`, with the
 *      company's earlier roles **conditional** (a guard over `previousRoles.length`) and their
 *      nested `<ul>` inside that same `<li>` — never flattened to a seventh top-level entry
 *      (A4, EXP-02).
 *   7. **The rail's ancestor chain excludes the `<h2>`.** The `<h2 id="experiencia-heading">`
 *      precedes and is a **sibling** of `<Timeline>`, and `timeline.tsx` — which owns the rail —
 *      contains no `<h2` at all, so no heading can meet the rail at any width (A15, criterion 7).
 *   8. **The decorative layer set.** `aria-hidden` on the rail, the fill, the node, the image-slot
 *      placeholder and the arrow's icon; and no HTML-injection API in the image slot (A12, T-6-05).
 *   9. **No `tabIndex` on the node and no `ring-tertiary` anywhere.** The node's `focus` is a scroll
 *      trigger, never keyboard focus, and `--tertiary` is never a ring (A11).
 *  10. **The colour-token prohibitions, each with its positive control.** Zero
 *      `text-muted-foreground` across the cream and green trees, zero `text-muted-on-cream` on the
 *      green panel, with the permitted pairs asserted alongside so no negative clause is vacuous
 *      (A14, CONVENTIONS (b)).
 *
 * It reads every file as **text** with `node:fs` and imports nothing under `src/`, so the
 * `react-server` condition it is registered under is **inert** — no module it resolves differs
 * between the two resolution modes (the Phase 3/4/5 precedent).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, sep } from 'node:path'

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

/** The timeline leaf: the rail, its fill and the section's one scrubbed trigger. */
const TIMELINE_FILE = 'src/components/experience/timeline.tsx'
/** One timeline entry: the one `<li>` per company row and the company's conditional earlier roles. */
const TIMELINE_ENTRY_FILE = 'src/components/experience/timeline-entry.tsx'
/** One timeline node: decorative, unfocusable and never a ring. */
const TIMELINE_NODE_FILE = 'src/components/experience/timeline-node.tsx'
/** The card's arrow: the icon inside it is a decorative layer. */
const CARD_ARROW_FILE = 'src/components/projects/card-arrow.tsx'
/** The card's image slot: its tinted placeholder is a decorative layer. */
const IMAGE_SLOT_FILE = 'src/components/projects/project-image-slot.tsx'
/** The Contato section's bespoke CV action — the green panel's second leaf. */
const CONTACT_CV_FILE = 'src/components/sections/contact-cv-action.tsx'
/** The footer's back-to-top — a client leaf that renders **inside the footer**, not on green. */
const BACK_TO_TOP_FILE = 'src/components/sections/back-to-top.tsx'
/** The two contact/footer constants modules, which carry no colour class at all. */
const CONTACT_CONSTANTS_FILE = 'src/components/sections/contact-constants.ts'
const FOOTER_CONSTANTS_FILE = 'src/components/sections/footer-constants.ts'

/** The two directories this phase created, walked for the `ring-tertiary` ban. */
const PROJECTS_DIR = 'src/components/projects'
const EXPERIENCE_DIR = 'src/components/experience'

/** The six `src/components/sections/` files this phase added or rewrote, walked for the same ban. */
const PHASE_SECTION_FILES: readonly string[] = [
  PROJECTS_FILE,
  EXPERIENCE_FILE,
  CONTACT_FILE,
  FOOTER_FILE,
  CONTACT_CV_FILE,
  BACK_TO_TOP_FILE,
]

/**
 * The green panel's own tree — the surfaces where `--muted-foreground` measures 2.03:1.
 *
 * `BACK_TO_TOP_FILE` is deliberately **not** a member: it renders the footer's third line on
 * `--background`, where `06-UI-SPEC.md:327` mandates `--muted-foreground` at 7.63:1 (A14's scope is
 * the cream and green trees, and the back-to-top leaf is neither). Its `text-muted-on-cream`
 * prohibition below still reaches it, so the leaf is not unasserted.
 */
const GREEN_TREE: readonly string[] = [
  CONTACT_FILE,
  CONTACT_CV_FILE,
  CONTACT_CONSTANTS_FILE,
  FOOTER_CONSTANTS_FILE,
]

/** The green panel plus its two leaves — the scope of the `text-muted-on-cream` prohibition. */
const GREEN_TREE_WITH_LEAVES: readonly string[] = [...GREEN_TREE, BACK_TO_TOP_FILE]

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
 * The occurrences of `needle` whose next character is **not** a hyphen.
 *
 * The trailing boundary is what keeps a permitted `-foreground` form from matching a bare token
 * count, and what stops an over-long token from counting as the token it starts with. An
 * `indexOf` walk rather than a regex, because the needles carry regex-significant characters
 * (`phase-05-a11y.ts:158-166`'s precedent).
 */
function bareOccurrences(text: string, needle: string): number {
  let at = 0
  let found = 0
  while ((at = text.indexOf(needle, at)) !== -1) {
    if (text.charAt(at + needle.length) !== '-') found++
    at += needle.length
  }
  return found
}

/**
 * Every `.ts` / `.tsx` file under `dir`, as a POSIX-separated repo-relative path.
 *
 * Sorted, so a failure names a stable file and a re-run reads identically.
 */
function sourceFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...sourceFiles(full))
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full.split(sep).join('/'))
  }
  return out.sort()
}

/**
 * The offset of an opening tag whose name is **exactly** `tag`.
 *
 * A plain `indexOf('<Timeline')` also matches `<TimelineEntry`, so the character after the name is
 * required to end it — a boundary check, never an assumption about how the call site is formatted.
 */
function tagOffset(source: string, tag: string): number {
  let at = source.indexOf(tag)
  while (at >= 0) {
    if (!/[A-Za-z0-9]/.test(source.charAt(at + tag.length))) return at
    at = source.indexOf(tag, at + tag.length)
  }
  return -1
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

  {
    // The Experiência heading is the spec's **single word** `experi` + the serif italic accent
    // `ência` → `experiência` (`06-UI-SPEC.md:729`). Projetos (`Selected Projects`) and Contato
    // (`vamos conversar?`) are two words and legitimately take the space; only this section is one
    // word, so a JSX space literal between the two interpolations would render the broken word
    // `experi ência` / `experi ence` (CR-01). The heading's own region is what is scoped, so the
    // two-word sections stay unasserted.
    const experienceSource = stripComments(read(EXPERIENCE_FILE))
    const headingAt = experienceSource.indexOf('id="experiencia-heading"')
    if (headingAt < 0) {
      fail(`${EXPERIENCE_FILE} carries no experiencia-heading to scope the single-word clause (CR-01)`)
    }
    const headingClose = experienceSource.indexOf('</h2>', headingAt)
    if (headingClose < 0) fail(`${EXPERIENCE_FILE}'s experiencia-heading is never closed (CR-01)`)
    const heading = experienceSource.slice(headingAt, headingClose)
    if (heading.indexOf("{' '}") !== -1 || heading.indexOf('{" "}') !== -1) {
      fail(
        `${EXPERIENCE_FILE}'s experiencia-heading separates the spec's single word with a JSX space literal — it must render the one word, not "experi ence" (CR-01, 06-UI-SPEC.md:729)`,
      )
    }
    if (heading.indexOf('headingAccent') === -1) {
      fail(
        `${EXPERIENCE_FILE}'s experiencia-heading does not render the accent half — the single-word clause would be vacuous (CR-01)`,
      )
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

  const experience = stripComments(read(EXPERIENCE_FILE))
  const entry = stripComments(read(TIMELINE_ENTRY_FILE))
  const timeline = stripComments(read(TIMELINE_FILE))
  const node = stripComments(read(TIMELINE_NODE_FILE))
  const slot = stripComments(read(IMAGE_SLOT_FILE))
  const arrow = stripComments(read(CARD_ARROW_FILE))

  // ── 6. The ordered list's shape ──────────────────────────────────────────────────────────
  const listShape = {
    mapsPayload: count(experience, 'experiences.map('),
    mountsEntry: count(experience, '<TimelineEntry'),
    entryAttributes: count(entry, 'data-timeline-entry'),
    earlierRoleGuard: count(entry, 'previousRoles.length > 0 ?'),
    earlierRoleRead: count(entry, 'previousRole.title'),
    nestedUlInsideLi: 0,
  }

  if (listShape.mapsPayload !== 1) {
    fail(
      `${EXPERIENCE_FILE} maps the payload ${listShape.mapsPayload} time(s) — one <TimelineEntry> per row comes from one \`experiences.map(\` call (A4, EXP-02)`,
    )
  }
  if (listShape.mountsEntry !== 1) {
    fail(
      `${EXPERIENCE_FILE} mounts <TimelineEntry> ${listShape.mountsEntry} time(s) — the map's body is the only site (A4)`,
    )
  }
  if (listShape.entryAttributes !== 1) {
    fail(
      `${TIMELINE_ENTRY_FILE} carries ${listShape.entryAttributes} data-timeline-entry attribute(s), expected exactly 1 — the sub-role is never a seventh top-level entry (A4)`,
    )
  }
  if (listShape.earlierRoleRead !== 1) {
    fail(`${TIMELINE_ENTRY_FILE} does not read the earlier role's title — it renders from the payload (A4)`)
  }
  if (listShape.earlierRoleGuard < 1) {
    fail(
      `${TIMELINE_ENTRY_FILE} renders the earlier roles without a guard over previousRoles — a single-role company must render none (A4)`,
    )
  }

  {
    // The nested <ul> must sit **inside the entry's own <li>**, never beside it. The outer <li>
    // encloses a nested <li>, so only a depth walk can answer that: from the entry's own opening
    // tag, count `<li` openings against `</li>` closings and stop at the one that returns to zero.
    const entryStart = entry.indexOf('<li')
    if (entryStart < 0) fail(`${TIMELINE_ENTRY_FILE} renders no <li> at all (A4)`)
    let depth = 0
    let at = entryStart
    let end = -1
    for (;;) {
      const nextOpen = entry.indexOf('<li', at + 1)
      const nextClose = entry.indexOf('</li>', at + 1)
      if (nextClose < 0) fail(`${TIMELINE_ENTRY_FILE}'s outer <li> is never closed (A4)`)
      if (nextOpen >= 0 && nextOpen < nextClose) {
        depth++
        at = nextOpen
        continue
      }
      if (depth === 0) {
        end = nextClose
        break
      }
      depth--
      at = nextClose
    }
    const entryRegion = entry.slice(entryStart, end)
    if (!entryRegion.includes('<ul')) {
      fail(
        `${TIMELINE_ENTRY_FILE}'s nested <ul> is not inside the entry's own <li> — the sub-role is flattened (A4)`,
      )
    }
    listShape.nestedUlInsideLi = 1
  }

  // ── 7. The rail's ancestor chain excludes the <h2> ────────────────────────────────────────
  const railParentage = {
    headingOffset: experience.indexOf('<h2'),
    timelineOffset: tagOffset(experience, '<Timeline'),
    timelineEnclosesHeading: 0,
    timelineHeadings: count(timeline, '<h2'),
    railMarker: count(timeline, 'data-timeline-rail'),
  }

  if (railParentage.headingOffset < 0) {
    fail(`${EXPERIENCE_FILE} carries no <h2> — the section has exactly one heading (A15)`)
  }
  if (railParentage.timelineOffset < 0) {
    fail(`${EXPERIENCE_FILE} carries no <Timeline> mount (A15)`)
  }
  if (railParentage.headingOffset > railParentage.timelineOffset) {
    fail(
      `${EXPERIENCE_FILE} places its <h2> after <Timeline> — the rail could meet the heading (A15)`,
    )
  }

  {
    const closeAt = experience.indexOf('</Timeline>', railParentage.timelineOffset)
    if (closeAt < 0) fail(`${EXPERIENCE_FILE}'s <Timeline> is never closed (A15)`)
    const region = experience.slice(railParentage.timelineOffset, closeAt)
    if (region.includes('<h2')) {
      fail(
        `${EXPERIENCE_FILE}'s <Timeline> encloses the <h2> — the rail's ancestor chain would reach a heading (A15)`,
      )
    }
    railParentage.timelineEnclosesHeading = 0
  }

  if (railParentage.timelineHeadings !== 0) {
    fail(
      `${TIMELINE_FILE} carries ${railParentage.timelineHeadings} <h2> — the rail lives in a file with no heading (A15)`,
    )
  }
  if (railParentage.railMarker !== 1) {
    fail(
      `${TIMELINE_FILE} carries ${railParentage.railMarker} data-timeline-rail marker(s) — the rail and the heading never share a file (A15)`,
    )
  }

  // ── 8. The decorative layer set is aria-hidden, and the slot writes no HTML ───────────────
  const decorative = {
    railAndFill: count(timeline, 'aria-hidden'),
    node: count(node, 'aria-hidden'),
    imageSlot: count(slot, 'aria-hidden'),
    arrowIcon: count(arrow, 'aria-hidden'),
    injectionApis: count(slot, 'innerHTML') + count(slot, 'dangerouslySetInnerHTML'),
  }

  if (decorative.railAndFill < 2) {
    fail(
      `${TIMELINE_FILE} marks ${decorative.railAndFill} layer(s) aria-hidden — the rail and the fill are both decorative (A12)`,
    )
  }
  if (decorative.node < 1) {
    fail(`${TIMELINE_NODE_FILE} is not aria-hidden — the node is a decorative layer (A12)`)
  }
  if (decorative.imageSlot < 1) {
    fail(`${IMAGE_SLOT_FILE}'s placeholder is not aria-hidden — the tinted slot is a decorative layer (A12)`)
  }
  if (decorative.arrowIcon < 1) {
    fail(`${CARD_ARROW_FILE}'s icon is not aria-hidden — the arrow glyph is a decorative layer (A12)`)
  }
  if (decorative.injectionApis !== 0) {
    fail(
      `${IMAGE_SLOT_FILE} reaches an HTML-injection API ${decorative.injectionApis} time(s) — the placeholder label is a text node (T-6-05)`,
    )
  }

  // ── 9. The node is unfocusable, and no file this phase owns names a tertiary ring ─────────
  const focus = { nodeTabIndex: count(node, 'tabIndex'), ringTertiary: 0, ringFilesWalked: 0 }

  if (focus.nodeTabIndex !== 0) {
    fail(
      `${TIMELINE_NODE_FILE} carries ${focus.nodeTabIndex} tabIndex — the node's focus is a scroll trigger, never keyboard focus (A11)`,
    )
  }

  for (const file of [
    ...sourceFiles(PROJECTS_DIR),
    ...sourceFiles(EXPERIENCE_DIR),
    ...PHASE_SECTION_FILES,
  ]) {
    const source = stripComments(read(file))
    const rings = bareOccurrences(source, 'ring-tertiary')
    focus.ringTertiary += rings
    focus.ringFilesWalked++
    if (rings > 0) {
      fail(`${file} carries a bare ring-tertiary — --tertiary is never a focus ring (A11)`)
    }
  }

  // ── 10. The colour prohibitions, each with its positive control ───────────────────────────
  const creamTree = [EXPERIENCE_FILE, ...sourceFiles(EXPERIENCE_DIR)]
  const colours = {
    mutedForegroundCream: 0,
    mutedForegroundGreen: 0,
    mutedOnCreamGreen: 0,
    controls: {} as Record<string, number>,
  }

  for (const file of creamTree) {
    const source = stripComments(read(file))
    const muted = bareOccurrences(source, 'text-muted-foreground')
    colours.mutedForegroundCream += muted
    if (muted > 0) {
      fail(
        `${file} names text-muted-foreground on the cream panel — 2.03:1, prohibited (A14, CONVENTIONS (b))`,
      )
    }
  }

  for (const file of GREEN_TREE) {
    const source = stripComments(read(file))
    const muted = bareOccurrences(source, 'text-muted-foreground')
    colours.mutedForegroundGreen += muted
    if (muted > 0) {
      fail(
        `${file} names text-muted-foreground on the green panel — 2.03:1, prohibited (A14, CONVENTIONS (b))`,
      )
    }
  }

  for (const file of GREEN_TREE_WITH_LEAVES) {
    const source = stripComments(read(file))
    const onCream = bareOccurrences(source, 'text-muted-on-cream')
    colours.mutedOnCreamGreen += onCream
    if (onCream > 0) {
      fail(
        `${file} names text-muted-on-cream on the green panel — 1.76:1, prohibited (A14, CONVENTIONS (b))`,
      )
    }
  }

  {
    // Every negative clause above is paired with the permitted pair it could be confused with, so
    // a scope that silently reads nothing cannot pass. The footer's own leaf is the control that
    // keeps the cream/green prohibitions from being read as a tree-wide ban (A14).
    const contact = stripComments(read(CONTACT_FILE))
    const footer = stripComments(read(FOOTER_FILE))
    colours.controls = {
      'timeline-entry.tsx text-muted-on-cream': bareOccurrences(entry, 'text-muted-on-cream'),
      'experience.tsx text-muted-on-cream': bareOccurrences(experience, 'text-muted-on-cream'),
      'contact.tsx text-tertiary-foreground': bareOccurrences(contact, 'text-tertiary-foreground'),
      'footer.tsx text-muted-foreground': bareOccurrences(footer, 'text-muted-foreground'),
    }
    for (const [label, observed] of Object.entries(colours.controls)) {
      if (observed < 1) {
        fail(
          `the positive control ${label} reads ${observed} — the paired negative clause would be vacuous (A14)`,
        )
      }
    }
  }

  console.log(
    `phase-06-a11y headings ${JSON.stringify(headingCounts)} separators ${JSON.stringify(separatorCounts)} page ${JSON.stringify(pageCounts)} list ${JSON.stringify(listShape)} rail ${JSON.stringify(railParentage)} decorative ${JSON.stringify(decorative)} focus ${JSON.stringify(focus)} colours ${JSON.stringify(colours)}`,
  )
}
