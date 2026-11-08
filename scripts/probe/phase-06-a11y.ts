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
 *   2. **No eyebrow node survives.** Each headed section file carries zero `text-eyebrow` classes, and
 *      carries no `<h2>` whose id is not the section's own — so no node above the heading can become a
 *      second heading (A2). Re-expressed in v1.2 Phase 2 (D-05): this group used to assert the eyebrow
 *      opened with `<p` and carried `text-eyebrow`.
 *   3. **No separator and no eyebrow copy, the footer included.** `count(file, 'EYEBROW_SEPARATOR')`
 *      and `count(file, "t('eyebrow')")` are both zero in each headed section file and in
 *      `footer.tsx` — one rule for all four files, because the eyebrow is retired everywhere. The
 *      clause fails by file and by count, so a re-declared constant or a re-rendered copy is named.
 *   4. **The page's own invariants, re-asserted from the section side.** `src/app/[locale]/page.tsx`
 *      carries exactly one `await getResume()`, zero `SplitReveal`, zero `<Reveal`, zero client
 *      directive, and mounts all four sections exactly once each (D-09, D-10).
 *   5. **No pre-contract typography utility.** Zero size, weight, tracking or leading utilities over
 *      the four section files; the single permitted composition is `font-serif` + `italic` on an
 *      accent span, which is none of those four (UI-SPEC §Typography).
 *
 * The five plan 06-05 appended, over the tree the whole phase ships — re-expressed by plan 03-03
 * as positive statements about the horizontal shape:
 *
 *   6. **The ordered list's shape.** `experience.tsx` flattens the payload **once** and mounts
 *      `<ExperienceList>` **once**, passing the section's own `timelineLabel` as the list's label;
 *      `experience-list.tsx` renders exactly one `<ol>`, exactly one `<li>` template and exactly one
 *      per-role item attribute, and types no year — the payload is read, never typed (A4, EXP-02,
 *      D-04).
 *   7. **Seven siblings in one list.** The list file carries no second list and none of the retired
 *      nested machinery (`previousRoles` / `subRoles`), so all seven roles are siblings of one
 *      `<ol>` rather than a parent row with nested children. The list itself is never `aria-hidden`:
 *      it is the accessible content, and a hidden list would delete the fallback (D-09).
 *   8. **The rail's file carries no heading, and one rail root.** `experience-rail.tsx` contains no
 *      `<h2` and exactly one `data-timeline-rail` root, and the section's `rail` slot follows its
 *      `<h2 id="experiencia-heading">` in source order — so no heading can meet the rail at any
 *      width (A15).
 *   9. **The decoration is hidden; the rail is a control; the card is inert.** The track, the fill,
 *      the dots, the chips and the counter carry `aria-hidden`, and the rail's own decorative
 *      layers do too; the pinned layer and the rail root are **not** hidden, because the rail is a
 *      labelled `<nav>` of seven jump buttons and a hidden ancestor would make it unreachable. The
 *      rail never writes a state attribute: the stage owns `aria-current`, exactly as it owns the
 *      dot and chip states. The card carries no `tabIndex` and no interactive child, so the
 *      keyboard reaches the roles through the list (the content) and jumps through the rail (the
 *      control), never through the cards (A12, A11, D-09, T-03-08). Since the rail still carries
 *      `aria-hidden` on its decorative descendants, the "rail and fill are both decorative" count
 *      is re-expressed as "the fill, the dots, the chips, the track and the preview are hidden and
 *      the root is not". This clause used to assert the rail root `aria-hidden`; that assertion was
 *      the reason the rail could not be clicked with a screen reader.
 *  10. **The clip belongs to the viewport.** `overflow-hidden` sits on the clipping viewport and
 *      nowhere on the travel wrapper, the pinned layer, the section root or the shell root, so no
 *      ancestor of the sticky stage clips its containing block.
 *
 * The two plan 03-03 appended:
 *
 *  11. **List mode hides the pinned layer and nothing else.** Every rule keyed on the list mode that
 *      hides anything names `[data-experience-pinned]`; no such rule names `.experience-stage`, the
 *      heading slot or `.experience-list-slot`. A rule that hid the stage would delete the heading
 *      from the reduced-motion read, and one that hid the list slot would delete the fallback
 *      (D-08, D-09). This is a failure, not a warning.
 *  12. **The colour-token prohibitions, each with its positive control.** Zero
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

/** The Projetos section: the moved heading and the stack container. */
const PROJECTS_FILE = 'src/components/sections/projects.tsx'
/** The Experiência section: the moved heading and the `<ol>` timeline. */
const EXPERIENCE_FILE = 'src/components/sections/experience.tsx'
/** The Contato section: the moved heading and the email link. */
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

/** The rail: the hairline, its fill, the seven dots, chips and derived labels. */
const TIMELINE_FILE = 'src/components/experience/experience-rail.tsx'
/** The reading path: one `<li>` per flattened role, the reduced-motion and below-`md` fallback. */
const TIMELINE_ENTRY_FILE = 'src/components/experience/experience-list.tsx'
/** One card: the company mark, the company, the role and its derived time line. */
const TIMELINE_NODE_FILE = 'src/components/experience/experience-card.tsx'
/** The company mark: the borderless logo and the bordered monogram avatar. */
const EXPERIENCE_MARK_FILE = 'src/components/experience/experience-mark.tsx'
/** The stage: the travel wrapper, the sticky stage, the pinned layer and the trigger. */
const STAGE_FILE = 'src/components/experience/experience-stage.tsx'
/** The card's arrow: the icon inside it is a decorative layer. */
const CARD_ARROW_FILE = 'src/components/projects/card-arrow.tsx'
/** The sheet the list-mode and clip clauses read as text. */
const GLOBALS_FILE = 'src/globals.css'
/** The shell primitive — the positive control for the "no ancestor clips" clause. */
const SHELL_FILE = 'src/components/sections/section.tsx'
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

/**
 * Drops the stylesheet's block comments.
 *
 * `stripComments` is line-oriented and would leave a CSS comment's continuation lines in the text,
 * where the words "list" and "mode" could be read as a selector. A block strip is the shape the
 * selector clauses need, and the `phase-03-experience.ts` precedent.
 */
function stripCssComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, ' ')
}

/**
 * Every declaration block that follows an occurrence of a selector fragment, in source order.
 *
 * A flat read, not a cascade simulation: the clauses assert the presence and the declared values of
 * the rules they name, which is what "the stylesheet carries this rule" means.
 */
function cssBlocks(css: string, selector: string): string[] {
  const blocks: string[] = []
  let from = 0

  for (;;) {
    const at = css.indexOf(selector, from)
    if (at === -1) return blocks

    const open = css.indexOf('{', at)
    const close = open === -1 ? -1 : css.indexOf('}', open)
    if (open === -1 || close === -1) return blocks

    blocks.push(css.slice(open + 1, close))
    from = close + 1
  }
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

  // ── 2. No eyebrow node, and no second heading can exist ──────────────────────────────────
  // Re-expressed against the absence (v1.2 Phase 2, D-05). This group used to assert that each
  // headed section's eyebrow opened with `<p` and carried `text-eyebrow` — the guard that a long
  // eyebrow could never become a second heading. The eyebrow is retired from every section, so the
  // same reading is asserted at zero per file, and the heading-id walk below is kept verbatim: a
  // second heading is still the failure A2 names, whatever node would turn into one.
  for (const [file, id] of HEADED_SHELLS) {
    const source = stripComments(read(file))

    if (count(source, 'text-eyebrow') !== 0) {
      fail(`${file} still carries an eyebrow node's text-eyebrow role class — no section has an eyebrow (A2)`)
    }

    for (const match of source.matchAll(/<h2[^>]*\bid="([^"]+)"/g)) {
      if (match[1] !== id) {
        fail(`${file} carries a second heading id="${match[1]}" — no node above the heading may become one (A2)`)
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

  // ── 3. No separator and no eyebrow copy in any section file, the footer included ──────────
  // Re-expressed against the absence (v1.2 Phase 2, D-05). These two clauses used to require exactly
  // one `EYEBROW_SEPARATOR =` declaration plus its locked `' — '` literal in each headed file and
  // zero in the footer. The constant and the copy are both retired, so one loop now asserts a zero
  // count for every section file including the footer — the footer's rule is no longer an exception,
  // and a re-declared constant or a re-rendered `t('eyebrow')` fails by file and by count.
  const separatorCounts: Record<string, number> = {}
  const eyebrowCopyCounts: Record<string, number> = {}

  for (const file of [...HEADED_SHELLS.map(([headed]) => headed), FOOTER_FILE]) {
    const source = stripComments(read(file))
    separatorCounts[file] = count(source, 'EYEBROW_SEPARATOR')
    if (separatorCounts[file] !== 0) {
      fail(`${file} still names the retired EYEBROW_SEPARATOR, measured ${separatorCounts[file]} (D-12)`)
    }
    eyebrowCopyCounts[file] = count(source, "t('eyebrow')")
    if (eyebrowCopyCounts[file] !== 0) {
      fail(`${file} still renders the retired eyebrow copy, measured ${eyebrowCopyCounts[file]} (A2)`)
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
  const mark = stripComments(read(EXPERIENCE_MARK_FILE))
  const slot = stripComments(read(IMAGE_SLOT_FILE))
  const arrow = stripComments(read(CARD_ARROW_FILE))

  // ── 6. The ordered list's shape — one flatten, one mount, one <ol>, one item template ────
  const listShape = {
    flatten: count(experience, 'flattenExperienceRoles('),
    mountsList: count(experience, '<ExperienceList'),
    listLabel: count(experience, "label={t('timelineLabel')}"),
    orderedLists: count(entry, '<ol'),
    listItems: count(entry, '<li'),
    itemAttribute: count(entry, 'data-experience-item'),
    listMarker: count(entry, 'data-experience-list'),
    companyMaps: count(experience, 'experiences.map('),
    typedDates: (entry.match(/\b(?:19|20)\d{2}\b/g) ?? []).length,
  }

  if (listShape.flatten !== 1) {
    fail(
      `${EXPERIENCE_FILE} calls flattenExperienceRoles( ${listShape.flatten} time(s) — the payload is flattened once and both layouts read that one array (D-02)`,
    )
  }
  if (listShape.mountsList !== 1) {
    fail(
      `${EXPERIENCE_FILE} mounts <ExperienceList> ${listShape.mountsList} time(s) — the list is mounted exactly once (A4)`,
    )
  }
  if (listShape.listLabel !== 1) {
    fail(
      `${EXPERIENCE_FILE} does not pass its own timelineLabel to the list — the reading path is labelled from the section's copy (A4)`,
    )
  }
  if (listShape.orderedLists !== 1) {
    fail(
      `${TIMELINE_ENTRY_FILE} renders ${listShape.orderedLists} <ol> element(s) — the reading path is exactly one ordered list (A4)`,
    )
  }
  if (listShape.listItems !== 1) {
    fail(
      `${TIMELINE_ENTRY_FILE} carries ${listShape.listItems} <li> openings, expected exactly 1 — the seven rows come from one template (A4)`,
    )
  }
  if (listShape.itemAttribute !== 1) {
    fail(
      `${TIMELINE_ENTRY_FILE} carries ${listShape.itemAttribute} per-role item attribute(s), expected exactly 1 — the one template is what every row is (A4)`,
    )
  }
  if (listShape.listMarker !== 1) {
    fail(`${TIMELINE_ENTRY_FILE} carries ${listShape.listMarker} data-experience-list marker(s), expected exactly 1`)
  }
  if (listShape.companyMaps !== 0) {
    fail(
      `${EXPERIENCE_FILE} maps companies ${listShape.companyMaps} time(s) — the list and the track read the flattened roles, never the company rows (D-02)`,
    )
  }
  if (listShape.typedDates !== 0) {
    fail(
      `${TIMELINE_ENTRY_FILE} types a year — every date is derived from the role's ISO dates (D-04)`,
    )
  }

  {
    // The list's own <ol> must enclose every <li>: from the `<ol` opening tag, count `<li` against
    // `</li>` and require the balance to be closed before the list's own close. A list rendered
    // beside its items — or a flattened sub-role beside the outer `<li>` — would leave the count
    // unbalanced, which is the shape A4 measures.
    const listStart = entry.indexOf('<ol')
    const listEnd = entry.indexOf('</ol>')
    if (listStart < 0 || listEnd < 0) fail(`${TIMELINE_ENTRY_FILE} renders no closed <ol> (A4)`)
    const listRegion = entry.slice(listStart, listEnd)
    if (count(listRegion, '<li') < 1) {
      fail(`${TIMELINE_ENTRY_FILE}'s <ol> encloses no <li> — the list would render empty (A4)`)
    }
    if (count(listRegion, '</li>') < count(listRegion, '<li')) {
      fail(`${TIMELINE_ENTRY_FILE}'s <li> elements are not closed inside the <ol> (A4)`)
    }
  }

  // ── 6b. Seven siblings in one list, and the list is never hidden ─────────────────────────
  const siblings = {
    nestedLists: count(entry, '<ul') + count(entry, 'role="list"'),
    retiredMachinery: count(entry, 'previousRoles') + count(entry, 'subRoles'),
    listHidden: count(entry, 'aria-hidden'),
    labelProp: count(entry, 'aria-label={label}'),
    rowsMapped: count(entry, 'roles.map('),
  }

  if (siblings.nestedLists !== 0) {
    fail(
      `${TIMELINE_ENTRY_FILE} renders a nested list — all seven roles are siblings in one <ol> (A4, EXP-02)`,
    )
  }
  if (siblings.retiredMachinery !== 0) {
    fail(
      `${TIMELINE_ENTRY_FILE} still carries the retired nested-role machinery — the payload is one flat array (A4)`,
    )
  }
  if (siblings.rowsMapped !== 1) {
    fail(
      `${TIMELINE_ENTRY_FILE} maps the flattened roles ${siblings.rowsMapped} time(s) — one <li> per role comes from one \`roles.map(\` call (A4, EXP-02)`,
    )
  }
  if (siblings.labelProp !== 1) {
    fail(
      `${TIMELINE_ENTRY_FILE} does not label the <ol> from the section's copy — the accessible name comes from the prop (A4)`,
    )
  }
  if (siblings.listHidden !== 0) {
    fail(
      `${TIMELINE_ENTRY_FILE} hides the ordered list — the list IS the accessible content and the fallback (D-08, D-09)`,
    )
  }

  // ── 7. The rail's file carries no heading, and the heading stays outside the pinned layer ──
  // The pinned layer's internal order is now part of the contract (owner request): the rail slot
  // comes first and the clipping viewport second, so the timeline reads above the cards it indexes.
  // The old proxy ("nothing after the pinned marker names a heading") cannot survive that order,
  // because the viewport sits after the marker and contains the heading slot's siblings. It is
  // replaced by three positional assertions that can each fail: the heading slot is BEFORE the
  // pinned layer, the list mount is AFTER it, and the rail precedes the viewport inside it.
  const stage = stripComments(read(STAGE_FILE))
  const pinnedAt = stage.indexOf('data-experience-pinned')
  const headingSlotAt = stage.indexOf('{heading}')
  const listSlotAt = stage.indexOf('{list}')
  const railSlotAt = stage.indexOf('{rail}')
  const viewportAt = stage.indexOf('experience-viewport')
  const railParentage = {
    headingOffset: experience.indexOf('<h2'),
    stageOffset: tagOffset(experience, '<ExperienceStage'),
    pinnedOffset: pinnedAt,
    headingSlotAt,
    listSlotAt,
    railSlotAt,
    viewportAt,
    railHeadings: count(timeline, '<h2'),
    stageHeadings: count(stage, '<h2'),
    railMarker: count(timeline, 'data-timeline-rail'),
    pinnedMarkers: count(stage, 'data-experience-pinned'),
  }

  if (railParentage.headingOffset < 0) {
    fail(`${EXPERIENCE_FILE} carries no <h2> — the section has exactly one heading (A15)`)
  }
  if (railParentage.stageOffset < 0) {
    fail(`${EXPERIENCE_FILE} carries no <ExperienceStage> mount (A15)`)
  }
  const railPropOffset = experience.indexOf('rail={')
  if (railPropOffset < 0) {
    fail(`${EXPERIENCE_FILE} does not pass a rail slot to the stage (A15)`)
  }
  if (railParentage.headingOffset > railPropOffset) {
    fail(
      `${EXPERIENCE_FILE} places its <h2> after the rail slot — the heading is the stage's first slot (A15)`,
    )
  }
  if (railParentage.railHeadings !== 0) {
    fail(
      `${TIMELINE_FILE} carries ${railParentage.railHeadings} <h2> — the rail lives in a file with no heading (A15)`,
    )
  }
  if (railParentage.stageHeadings !== 0) {
    fail(
      `${STAGE_FILE} carries ${railParentage.stageHeadings} <h2> — the heading is a slot the section passes in, never markup the stage owns (D-09)`,
    )
  }
  if (railParentage.railMarker !== 1) {
    fail(
      `${TIMELINE_FILE} carries ${railParentage.railMarker} data-timeline-rail marker(s) — the rail and the heading never share a file (A15)`,
    )
  }
  if (railParentage.pinnedMarkers !== 1) {
    fail(
      `${STAGE_FILE} carries ${railParentage.pinnedMarkers} data-experience-pinned marker(s) — exactly one pinned layer exists (D-08)`,
    )
  }
  if (headingSlotAt < 0 || headingSlotAt > pinnedAt) {
    fail(
      `${STAGE_FILE} renders the heading slot at or after the pinned layer — the heading must never sit inside the layer the list mode hides (D-08, D-09)`,
    )
  }
  if (listSlotAt < 0 || listSlotAt < pinnedAt) {
    fail(
      `${STAGE_FILE} renders the list mount at or before the pinned layer — the list is the fallback and never part of the hidden subtree (D-08, D-09)`,
    )
  }
  if (railSlotAt < 0 || viewportAt < 0 || railSlotAt === viewportAt) {
    fail(
      `${STAGE_FILE} does not carry both the rail slot and the .experience-viewport inside the pinned layer — the pinned layer's two children cannot be read`,
    )
  }
  if (railSlotAt > viewportAt) {
    fail(
      `${STAGE_FILE} renders the clipping viewport before the rail slot — the rail is the pinned layer's first child and reads above the cards`,
    )
  }

  // ── 8. The decorative layer set is aria-hidden, and the slot writes no HTML ───────────────
  const pinnedTag = openingTagAround(stage, 'data-experience-pinned')
  const trackTag = openingTagAround(stage, 'ref={trackRef}')
  const railRootTag = openingTagAround(timeline, 'data-timeline-rail')
  const fillTag = openingTagAround(timeline, 'data-timeline-fill')
  const dotTag = openingTagAround(timeline, 'data-experience-dot')
  const chipTag = openingTagAround(timeline, 'data-experience-chip')
  const counterTag = openingTagAround(experience, 'data-experience-counter')
  const decorative = {
    pinnedLayer: count(pinnedTag, 'aria-hidden'),
    track: count(trackTag, 'aria-hidden'),
    railRoot: count(railRootTag, 'aria-hidden'),
    railFill: count(fillTag, 'aria-hidden'),
    dots: count(dotTag, 'aria-hidden'),
    chips: count(chipTag, 'aria-hidden'),
    counter: count(counterTag, 'aria-hidden'),
    railAndFill: count(timeline, 'aria-hidden'),
    mark: count(mark, 'aria-hidden'),
    imageSlot: count(slot, 'aria-hidden'),
    arrowIcon: count(arrow, 'aria-hidden'),
    injectionApis: count(slot, 'innerHTML') + count(slot, 'dangerouslySetInnerHTML'),
  }

  // The decorative layers: each is hidden exactly once. The two **containers** are deliberately
  // absent from this list — the pinned layer holds the rail control, and the rail root IS that
  // control's landmark, so hiding either would make the seven buttons unreachable.
  for (const [label, observed, where] of [
    ['the track', decorative.track, STAGE_FILE],
    ['the fill', decorative.railFill, TIMELINE_FILE],
    ['the dots', decorative.dots, TIMELINE_FILE],
    ['the chips', decorative.chips, TIMELINE_FILE],
    ['the counter', decorative.counter, EXPERIENCE_FILE],
  ] as const) {
    if (observed !== 1) {
      fail(
        `${where} does not mark ${label} aria-hidden exactly once — every decorative layer is hidden so the list is the content (A12, D-09, T-03-08)`,
      )
    }
  }
  for (const [label, observed, where] of [
    ['the pinned layer', decorative.pinnedLayer, STAGE_FILE],
    ['the rail root', decorative.railRoot, TIMELINE_FILE],
  ] as const) {
    if (observed !== 0) {
      fail(
        `${where} marks ${label} aria-hidden — the rail's jump buttons live inside it, so a hidden ancestor would make the one control unreachable (A12, D-09)`,
      )
    }
  }
  if (decorative.railAndFill < 2) {
    fail(
      `${TIMELINE_FILE} marks ${decorative.railAndFill} layer(s) aria-hidden — the rail's own decoration (fill, preview, dots, chips) is still hidden (A12)`,
    )
  }
  if (decorative.mark < 1) {
    fail(`${EXPERIENCE_MARK_FILE} is not aria-hidden — the company mark is a decorative layer (A12)`)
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

  // ── 8b. The rail is a labelled control of real buttons, and the stage owns its state ───────
  // The rail used to be decoration: this clause is the replacement for that reading. A `nav` whose
  // name comes from the section's copy, one `<button type="button">` template with the role index
  // as its own attribute, the same attribute read by the stage's delegated click, and `aria-current`
  // written by the stage (never by the rail) are the four facts that make the jump a control rather
  // than a second reading of the roles.
  const railControl = {
    navRoot: railRootTag.startsWith('<nav') ? 1 : 0,
    namedRoot: count(railRootTag, 'aria-label={label}'),
    buttons: count(timeline, '<button'),
    buttonType: count(timeline, 'type="button"'),
    itemWriter: count(timeline, '[EXPERIENCE_RAIL_ITEM_ATTR]'),
    nameSeparator: count(timeline, '${RAIL_ITEM_NAME_SEPARATOR}'),
    railLabelProp: count(experience, "label={t('railLabel')}"),
    stageItemReader: count(stage, 'EXPERIENCE_RAIL_ITEM_ATTR'),
    stageCurrentWriter: count(stage, "setAttribute('aria-current'"),
    railStateWriter: count(timeline, 'aria-current') + count(timeline, 'TIMELINE_STATE_ATTR'),
  }

  for (const [label, observed] of [
    ['the rail root is a <nav>', railControl.navRoot],
    ['the rail nav carries the section label', railControl.namedRoot],
    ['the rail renders one <button> template', railControl.buttons],
    ['the button declares type="button"', railControl.buttonType],
    ['the button writes the role index', railControl.itemWriter],
    ['the button composes its name from the declared separator', railControl.nameSeparator],
    ['the section passes its railLabel to the rail', railControl.railLabelProp],
    ['the stage reads the rail index', railControl.stageItemReader > 0 ? 1 : 0],
    ['the stage writes aria-current', railControl.stageCurrentWriter],
  ] as const) {
    if (observed !== 1) {
      fail(
        `${EXPERIENCE_FILE} / ${TIMELINE_FILE} / ${STAGE_FILE}: ${label} — measured ${observed}, expected exactly 1. The rail is a control and the stage is its one state owner (A11, D-09)`,
      )
    }
  }
  if (railControl.railStateWriter !== 0) {
    fail(
      `${TIMELINE_FILE} writes a state attribute ${railControl.railStateWriter} time(s) — the stage is the one write site, so the rail's current node cannot flip ahead of the scroll (D-05)`,
    )
  }

  // ── 9. No card or list row is focusable; the rail is, by design; and no file names a ring ──
  // The control's keyboard path is the rail's seven buttons in their natural order, plus the list's
  // own reading order. Neither takes an explicit `tabIndex`: a zero would create the same tab stop
  // the browser already gives it, and a negative one would remove the control. The card and the
  // list rows stay untabbable, exactly as before.
  const focus = {
    cardTabIndex: count(node, 'tabIndex'),
    cardInteractive: count(node, '<button') + count(node, '<a '),
    listTabIndex: count(entry, 'tabIndex'),
    railTabIndex: count(timeline, 'tabIndex'),
    ringTertiary: 0,
    ringFilesWalked: 0,
  }

  if (focus.cardTabIndex !== 0) {
    fail(
      `${TIMELINE_NODE_FILE} carries ${focus.cardTabIndex} tabIndex — a card is never focusable (A11)`,
    )
  }
  if (focus.cardInteractive !== 0) {
    fail(
      `${TIMELINE_NODE_FILE} carries ${focus.cardInteractive} interactive child(ren) — the card is inert and the keyboard path is the list (A11, D-09)`,
    )
  }
  if (focus.listTabIndex !== 0 || focus.railTabIndex !== 0) {
    fail(
      `${TIMELINE_ENTRY_FILE} / ${TIMELINE_FILE} carry an explicit tabIndex — the list's rows stay untabbable and the rail's buttons take their natural order (A11)`,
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

  // ── 10. The clip belongs to the viewport, and to no ancestor of the sticky stage ─────────
  const globals = stripCssComments(read(GLOBALS_FILE))
  const OVERFLOW_CLIP = /(?:^|[;\s])overflow(?:-x|-y)?\s*:\s*(?:hidden|clip)/
  const viewportTag = openingTagAround(stage, 'ref={viewportRef}')
  const clip = {
    viewportTag: count(viewportTag, 'overflow-hidden'),
    stage: count(stage, 'overflow-hidden'),
    travel: OVERFLOW_CLIP.test(cssBlocks(globals, '.experience-travel').join('\n')) ? 1 : 0,
    pinned: OVERFLOW_CLIP.test(cssBlocks(globals, '[data-experience-pinned]').join('\n')) ? 1 : 0,
    section: count(experience, 'overflow-hidden') + count(experience, 'overflow: hidden'),
    shell: OVERFLOW_CLIP.test(stripComments(read(SHELL_FILE))) ? 1 : 0,
  }

  if (clip.viewportTag !== 1) {
    fail(
      `${STAGE_FILE}'s clipping viewport does not own the horizontal clip — the track would widen the page (V2-EXP-05)`,
    )
  }
  if (clip.stage !== 1) {
    fail(
      `${STAGE_FILE} carries ${clip.stage} overflow-hidden use(s), expected exactly the viewport's one`,
    )
  }
  for (const [label, observed] of [
    ['the travel wrapper', clip.travel],
    ['the pinned layer', clip.pinned],
    ['the section root', clip.section],
    ['the shell root', clip.shell],
  ] as const) {
    if (observed !== 0) {
      fail(
        `${label} clips its overflow — a clipping ancestor of the sticky stage destroys its containing block (D-01)`,
      )
    }
  }

  // ── 11. List mode hides the pinned layer and nothing else ────────────────────────────────
  const HIDING = /(?:display\s*:\s*none|visibility\s*:\s*hidden)/
  const cssRules = [...globals.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((match) => ({
    selector: match[1].trim(),
    body: match[2],
  }))
  const listModeHiding = cssRules.filter(
    (rule) =>
      /data-experience-mode/.test(rule.selector) && /list/.test(rule.selector) && HIDING.test(rule.body),
  )

  if (listModeHiding.length === 0) {
    fail(
      `${GLOBALS_FILE} carries no list-mode rule that hides the pinned layer — the fallback has no declared layout (D-08)`,
    )
  }
  for (const rule of listModeHiding) {
    if (!/data-experience-pinned/.test(rule.selector)) {
      fail(
        `a list-mode rule hides more than the pinned layer: ${rule.selector} — hiding the stage would delete the heading and hiding the list slot would delete the fallback (D-08, D-09)`,
      )
    }
    for (const forbidden of ['.experience-stage', 'experience-list-slot', 'heading', 'data-experience-list']) {
      if (rule.selector.includes(forbidden)) {
        fail(
          `a list-mode rule names ${forbidden}: ${rule.selector} — only [data-experience-pinned] is hidden in list mode (D-08, D-09)`,
        )
      }
    }
  }

  // ── 12. The colour prohibitions, each with its positive control ───────────────────────────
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
      'experience-card.tsx text-muted-on-cream': bareOccurrences(node, 'text-muted-on-cream'),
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
    `phase-06-a11y headings ${JSON.stringify(headingCounts)} separators ${JSON.stringify(separatorCounts)} eyebrowCopy ${JSON.stringify(eyebrowCopyCounts)} page ${JSON.stringify(pageCounts)} list ${JSON.stringify(listShape)} siblings ${JSON.stringify(siblings)} rail ${JSON.stringify(railParentage)} decorative ${JSON.stringify(decorative)} railControl ${JSON.stringify(railControl)} focus ${JSON.stringify(focus)} clip ${JSON.stringify(clip)} listModeHiding ${listModeHiding.length} colours ${JSON.stringify(colours)}`,
  )
}
