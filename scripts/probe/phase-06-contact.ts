/**
 * The conversion surface's committed evidence — CONTACT-01, CONTACT-02, CONTACT-03 (D-06, D-07,
 * C6, C12).
 *
 * Twelve clause groups, each an assertion the phase's own architecture depends on:
 *
 *    1. The two constants modules, required **in process** through the alias hook: the action count,
 *       `MS_PER_SECOND` in both, and the two declared objects deep-equal to their locked values —
 *       with `BACK_TO_TOP` carrying no landing correction.
 *    2. The email is the payload's own. The link's `href` is a literal `mailto:` prefix concatenated
 *       with the `email` prop and the address is a text node; no spec placeholder and no
 *       HTML-injection API survives in the tree — and the spec row's own bracketed placeholder is
 *       read at run time as the **positive control** that makes that negative clause non-vacuous.
 *    3. `overflow-wrap: anywhere` on the email link — the phase's one real text-overflow trap.
 *    4. The actions row is data-driven for its social half: the two outline anchors come from
 *       `visibleSocialLinks(...)`, the CV leaf is appended unconditionally, the spec row's action
 *       labels are read at run time and asserted **absent** from the tree, and the count matches the
 *       shipped payload's visible rows plus the button.
 *    5. The CV hook's failure path is unchanged, and the leaf re-implements no download logic.
 *    6. The two outline actions carry the tabnabbing pair.
 *    7. The footer's three chrome keys resolve in both message files, and the footer renders three
 *       mono lines with no heading and no separator.
 *    8. The back-to-top's three fallback properties: the unconditional `#top` href, the
 *       `preventDefault()` **after** the engine guard, and the parsed registry ease.
 *    9. The `--ease-ui` CSS mirror equals `EASES.ui.css` — the mirror cannot drift.
 *   10. The tertiary accounting: zero bare tertiary tokens in the contact tree, with the
 *       `-foreground` form present as the positive control.
 *   11. The colour-token prohibitions, with their positive controls.
 *   12. The trigger budget: no `ScrollTrigger` and no tertiary focus ring across the six files.
 *
 * Every expectation about copy is read out of `docs/mockup-spec.json` at run time. The spec's
 * `sections` collection is an **array of rows keyed by `id`**, so a dotted lookup
 * (`spec.sections.contato`) is `undefined` and would make this probe RED on correct code;
 * `find(row => row.id === '…')` is the only correct read. `components` is not an array, so it is
 * never walked with `find(...)`.
 *
 * It reads every file as **text** with `node:fs` and never imports a React leaf under `src/`
 * (Pitfall 10). The two modules it *does* require — the two section-local constants modules — are
 * directive-free and runtime-import-free, which is exactly why `tsconfig.probe.json`'s `include`
 * gains them (C9). It runs under `--conditions=react-server` for consistency with the majority of
 * the suite; the condition is inert here because no module it resolves differs between the two
 * resolution modes.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The Contato section — the surface CONTACT-01/02 assert on. */
const CONTACT_FILE = 'src/components/sections/contact.tsx'
/** The footer landmark — CONTACT-03's home. */
const FOOTER_FILE = 'src/components/sections/footer.tsx'
/** The section-local constants module for the conversion surface — required in process (C9). */
const CONTACT_CONSTANTS_FILE = 'src/components/sections/contact-constants.ts'
/** The section-local constants module for the footer — required in process (C9). */
const FOOTER_CONSTANTS_FILE = 'src/components/sections/footer-constants.ts'
/** The bespoke CV action leaf. */
const CV_ACTION_FILE = 'src/components/sections/contact-cv-action.tsx'
/** The back-to-top leaf. */
const BACK_TO_TOP_FILE = 'src/components/sections/back-to-top.tsx'
/** The reused download hook — its failure path is pinned, never re-implemented. */
const HOOK_FILE = 'src/hooks/use-cv-download.ts'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The ease registry — the `ui` member the CSS mirror must equal. */
const EASES_FILE = 'src/lib/motion/eases.ts'
/** The token surface the §3a variables and the email-hover block are declared in. */
const GLOBALS_FILE = 'src/globals.css'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'
/** The shipped social payload — read as text, because its type-only import is not compiled. */
const MOCK_SOCIALS_FILE = 'src/lib/mock/social-links.ts'
/** The two message files the footer's chrome keys are read out of. */
const MESSAGE_FILES: readonly string[] = ['messages/en.json', 'messages/pt-BR.json']

/** The six files this plan's contact/footer surface is scoped to. */
const OWNED_FILES: readonly string[] = [
  CONTACT_FILE,
  FOOTER_FILE,
  CONTACT_CONSTANTS_FILE,
  FOOTER_CONSTANTS_FILE,
  CV_ACTION_FILE,
  BACK_TO_TOP_FILE,
]

/** The spec's `sections[5].content.email` placeholder — the positive control for clause 2. */
const SPEC_EMAIL_PLACEHOLDER = '[seu@email.com]'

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
 * Re-implemented rather than imported (the `phase-03-budget.ts` precedent). Whole-line only, so a
 * JSDoc line naming a banned form cannot turn a negative clause red — which is why every comment in
 * this plan's files is written on its own line, never as a trailing comment on a code line.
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
  if (!match) fail(`${GLOBALS_FILE} does not declare ${name}`)
  return match[1].trim()
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as {
    sections?: readonly {
      id?: string
      content?: { email?: string; actions?: readonly { label?: string; variant?: string }[] }
    }[]
  }

  const contatoRow = spec.sections?.find((row) => row.id === 'contato')
  if (!contatoRow || !contatoRow.content) {
    fail(`${SPEC_JSON} carries no sections row with id "contato"`)
  }
  const specContent = contatoRow.content
  const specActions = specContent.actions ?? []
  const specOutlineLabels = specActions
    .filter((action) => action.variant === 'outline')
    .map((action) => action.label ?? '')
  if (specOutlineLabels.length !== 2) {
    fail(`${SPEC_JSON}'s contato actions do not carry exactly two outline rows`)
  }
  const specSolidLabels = specActions
    .filter((action) => action.variant === 'solid')
    .map((action) => action.label ?? '')

  // ── 1. The constants, required in process (C9) ────────────────────────────────────────────
  const contactConstants =
    require('@/components/sections/contact-constants') as typeof import('@/components/sections/contact-constants')
  const footerConstants =
    require('@/components/sections/footer-constants') as typeof import('@/components/sections/footer-constants')

  if (contactConstants.CONTACT_ACTION_COUNT !== 3) {
    fail(
      `${CONTACT_CONSTANTS_FILE}'s CONTACT_ACTION_COUNT is ${contactConstants.CONTACT_ACTION_COUNT}, expected 3`,
    )
  }
  for (const [file, value] of [
    [CONTACT_CONSTANTS_FILE, contactConstants.MS_PER_SECOND],
    [FOOTER_CONSTANTS_FILE, footerConstants.MS_PER_SECOND],
  ] as const) {
    if (value !== 1000) fail(`${file}'s MS_PER_SECOND is ${value}, expected 1000`)
  }
  assertDeepEqual(`${CONTACT_CONSTANTS_FILE}'s EMAIL_HOVER`, contactConstants.EMAIL_HOVER, {
    underlineFromPx: 3,
    underlineToPx: 5,
    durationMs: 150,
    reducedMs: 120,
  })
  assertDeepEqual(`${FOOTER_CONSTANTS_FILE}'s BACK_TO_TOP`, footerConstants.BACK_TO_TOP, {
    target: 0,
    durationS: 1.6,
    ease: 'handoff',
  })
  if ('offset' in (footerConstants.BACK_TO_TOP as Record<string, unknown>)) {
    fail(`${FOOTER_CONSTANTS_FILE}'s BACK_TO_TOP carries a landing correction — #top needs none`)
  }
  if (contactConstants.CONTACT_ACTIONS.length !== specActions.length) {
    fail(
      `${CONTACT_CONSTANTS_FILE}'s CONTACT_ACTIONS carries ${contactConstants.CONTACT_ACTIONS.length} descriptors, not the spec row's ${specActions.length}`,
    )
  }

  // ── 2. The email is the payload's own, never a spec placeholder (D-06, T-6-03) ───────────
  const contact = stripComments(read(CONTACT_FILE))
  if (contact.indexOf('mailto:${email}') === -1) {
    fail(`${CONTACT_FILE} does not build the href from a literal mailto: prefix plus the email prop`)
  }
  if (contact.indexOf('{email}') === -1) {
    fail(`${CONTACT_FILE} does not render the address as a text node`)
  }
  for (const needle of [SPEC_EMAIL_PLACEHOLDER, 'TODO', 'dangerouslySetInnerHTML', 'innerHTML']) {
    if (contact.indexOf(needle) !== -1) {
      fail(`${CONTACT_FILE} carries ${needle} — the address is a text node built from the payload (T-6-03)`)
    }
  }
  if (specContent.email !== SPEC_EMAIL_PLACEHOLDER) {
    fail(
      `${SPEC_JSON}'s contato content.email is ${JSON.stringify(specContent.email)}, not the bracketed placeholder ${JSON.stringify(SPEC_EMAIL_PLACEHOLDER)} — the positive control is stale`,
    )
  }
  for (const file of OWNED_FILES) {
    const stripped = stripComments(read(file))
    for (const needle of [SPEC_EMAIL_PLACEHOLDER, 'TODO']) {
      if (stripped.indexOf(needle) !== -1) {
        fail(`${file} carries ${needle} — no spec placeholder survives the contact tree`)
      }
    }
  }

  // ── 3. `overflow-wrap: anywhere` on the email link (Pitfall 11) ───────────────────────────
  if (
    contact.indexOf('[overflow-wrap:anywhere]') === -1 &&
    contact.indexOf('overflow-wrap: anywhere') === -1
  ) {
    fail(
      `${CONTACT_FILE}'s email link does not set overflow-wrap: anywhere — the 28-character address would widen the page at 320px`,
    )
  }

  // ── 4. The actions row is data-driven for its social half (D-07, T-6-02) ──────────────────
  if (contact.indexOf('visibleSocialLinks(') === -1) {
    fail(`${CONTACT_FILE} does not read the two outline actions out of visibleSocialLinks(...)`)
  }
  if (contact.indexOf('<ContactCvAction') === -1) {
    fail(`${CONTACT_FILE} does not append the CV leaf to the actions row`)
  }
  for (const label of [...specOutlineLabels, ...specSolidLabels]) {
    for (const file of OWNED_FILES) {
      if (stripComments(read(file)).indexOf(label) !== -1) {
        fail(`${file} hardcodes the spec's action label ${JSON.stringify(label)} — the labels come from the payload`)
      }
    }
  }
  const mockSocials = stripComments(read(MOCK_SOCIALS_FILE))
  const visibleSocials = matches(mockSocials, /isVisible:\s*true/g)
  if (visibleSocials === 0) {
    fail(`${MOCK_SOCIALS_FILE} ships no visible social row — the shipped-count clause would be vacuous`)
  }
  if (contactConstants.CONTACT_ACTION_COUNT !== visibleSocials + 1) {
    fail(
      `CONTACT_ACTION_COUNT is ${contactConstants.CONTACT_ACTION_COUNT}, not the shipped payload's ${visibleSocials} visible socials plus the CV button`,
    )
  }
  if (stripComments(read(CV_ACTION_FILE)).indexOf("t('downloadCv')") === -1) {
    fail(`${CV_ACTION_FILE} does not read the CV label from its own contact.downloadCv key`)
  }

  // ── 5. The CV hook's failure path is unchanged, and never re-implemented (T-6-25) ─────────
  const hook = stripComments(read(HOOK_FILE))
  if (count(hook, "window.open(config.path, '_blank')") !== 1) {
    fail(`${HOOK_FILE}'s catch → window.open fallback call site has moved or been duplicated`)
  }
  if (hook.indexOf('catch (') === -1) {
    fail(`${HOOK_FILE} carries no catch block — the fallback path is the one failure path this phase adds`)
  }
  const cvAction = stripComments(read(CV_ACTION_FILE))
  for (const needle of ['document.createElement', 'window.open', 'disabled']) {
    if (cvAction.indexOf(needle) !== -1) {
      fail(`${CV_ACTION_FILE} re-implements download logic or a pending state (${needle}) — the hook owns it`)
    }
  }

  // ── 6. The two outline actions carry the tabnabbing pair (T-6-09) ─────────────────────────
  const targetCount = count(contact, 'target="_blank"')
  const relCount = count(contact, 'rel="noreferrer"')
  if (targetCount < 1) {
    fail(`${CONTACT_FILE} carries no target="_blank" — the two outline actions open a new context`)
  }
  if (relCount < targetCount) {
    fail(
      `${CONTACT_FILE} carries ${relCount} rel="noreferrer" for ${targetCount} new-tab target(s) — an external action could keep a window.opener handle`,
    )
  }

  // ── 7. The footer's three chrome keys and its three lines (A3) ────────────────────────────
  for (const file of MESSAGE_FILES) {
    const messages = JSON.parse(read(file)) as { footer?: Record<string, unknown> }
    const footer = messages.footer
    if (!footer) fail(`${file} carries no footer block`)
    for (const key of ['copyright', 'domain', 'backToTop'] as const) {
      const value = footer[key]
      if (typeof value !== 'string' || value.length === 0) {
        fail(`${file}'s footer.${key} is not a non-empty string`)
      }
    }
  }
  const footer = stripComments(read(FOOTER_FILE))
  const backToTop = stripComments(read(BACK_TO_TOP_FILE))
  const footerLines = count(footer, 'text-mono-tiny') + count(footer, '<BackToTop')
  if (footerLines !== 3) {
    fail(`${FOOTER_FILE} renders ${footerLines} mono line(s), expected exactly 3 (A3)`)
  }
  if (count(footer, 'text-muted-foreground') !== 2 || count(backToTop, 'text-muted-foreground') !== 1) {
    fail(`${FOOTER_FILE} + ${BACK_TO_TOP_FILE} do not carry the footer's muted token on each of the three lines`)
  }
  if (count(footer, '<h2') !== 0) {
    fail(`${FOOTER_FILE} carries a heading — shell 7 is a landmark, not a headed section (A3)`)
  }
  if (count(footer, 'EYEBROW_SEPARATOR =') !== 0) {
    fail(`${FOOTER_FILE} declares a separator it has no eyebrow to use`)
  }

  // ── 8. The back-to-top's three fallback properties (CONTACT-03, T-6-26) ───────────────────
  if (backToTop.indexOf('href="#top"') === -1) {
    fail(`${BACK_TO_TOP_FILE}'s href is not the unconditional #top — the native jump is the fallback`)
  }
  const guard = backToTop.indexOf('if (!lenis) return')
  const prevent = backToTop.indexOf('preventDefault()')
  if (guard === -1 || prevent === -1 || prevent < guard) {
    fail(`${BACK_TO_TOP_FILE} calls preventDefault() before the engine guard — the control would be dead`)
  }
  if (backToTop.indexOf('gsap.parseEase(EASES[BACK_TO_TOP.ease].gsap)') === -1) {
    fail(`${BACK_TO_TOP_FILE} does not parse the registry ease through gsap.parseEase`)
  }
  if (/(?:power\d|expo\.|circ\.|back\.|elastic|bounce)/.test(backToTop)) {
    fail(`${BACK_TO_TOP_FILE} names a raw ease string — the ease is a registry key (D-05)`)
  }

  // ── 9. The `--ease-ui` mirror and the `EMAIL_HOVER` pair cannot drift (C6, WR-05) ──────────
  const css = stripComments(read(GLOBALS_FILE))
  const declaredEaseUi = cssValue(css, '--ease-ui')
  const registryMatch = /ui:\s*\{[^}]*css:\s*'([^']+)'/.exec(stripComments(read(EASES_FILE)))
  if (!registryMatch) fail(`${EASES_FILE} declares no css member for the ui ease`)
  if (declaredEaseUi !== registryMatch[1]) {
    fail(
      `${GLOBALS_FILE}'s --ease-ui is "${declaredEaseUi}", not the registry's EASES.ui.css "${registryMatch[1]}" — the mirror has drifted`,
    )
  }

  // `EMAIL_HOVER` is the TypeScript twin of the stylesheet's §3a variables, so each member is
  // compared against its own stylesheet home rather than against a copy of itself (WR-05). The
  // resting width has one home in the `text-email-link` utility, and `underlineFromPx` is asserted
  // equal to it — so none of the four members is a second, unguarded home.
  assertDeepEqual(
    `${CONTACT_CONSTANTS_FILE}'s EMAIL_HOVER.underlineToPx vs --email-underline-hover-width`,
    `${contactConstants.EMAIL_HOVER.underlineToPx}px`,
    cssValue(css, '--email-underline-hover-width'),
  )
  assertDeepEqual(
    `${CONTACT_CONSTANTS_FILE}'s EMAIL_HOVER.durationMs vs --email-hover-duration`,
    `${contactConstants.EMAIL_HOVER.durationMs}ms`,
    cssValue(css, '--email-hover-duration'),
  )
  assertDeepEqual(
    `${CONTACT_CONSTANTS_FILE}'s EMAIL_HOVER.reducedMs vs --micro-hover-duration-reduced`,
    `${contactConstants.EMAIL_HOVER.reducedMs}ms`,
    cssValue(css, '--micro-hover-duration-reduced'),
  )
  {
    const utility = /@utility text-email-link \{([^}]*)\}/.exec(css)
    if (!utility) fail(`${GLOBALS_FILE} declares no text-email-link utility`)
    if (!utility[1].includes(`${contactConstants.EMAIL_HOVER.underlineFromPx}px`)) {
      fail(
        `${GLOBALS_FILE}'s text-email-link utility does not carry the resting ${contactConstants.EMAIL_HOVER.underlineFromPx}px underline — EMAIL_HOVER.underlineFromPx has drifted from its one home`,
      )
    }
  }

  // ── 10. The tertiary accounting for the conversion surface (C12, §3c) ─────────────────────
  const bareTertiarySurface = /\b(?:bg|border)-tertiary(?!-)/g
  const bareTertiaryText = /\btext-tertiary(?!-)/g
  for (const file of OWNED_FILES) {
    const stripped = stripComments(read(file))
    const surfaces = matches(stripped, bareTertiarySurface)
    if (surfaces !== 0) {
      fail(
        `${file} carries ${surfaces} bare bg-tertiary / border-tertiary use(s) — the solid action is ink on green, so permit #4 stays unconsumed`,
      )
    }
  }
  for (const file of [CONTACT_FILE, FOOTER_FILE]) {
    const bare = matches(stripComments(read(file)), bareTertiaryText)
    if (bare !== 0) {
      fail(`${file} carries ${bare} bare text-tertiary use(s) — the surface token is the -foreground form`)
    }
  }
  if (matches(contact, /\btext-tertiary-foreground/g) < 1) {
    fail(`${CONTACT_FILE} carries no text-tertiary-foreground — the scoped negative clauses would be vacuous`)
  }

  // ── 11. The colour-token prohibitions (A14, CONVENTIONS (b)) ──────────────────────────────
  // The prohibition is surface-scoped, not tree-scoped: the dark-surface muted token is prohibited
  // on the cream and green panels, and the footer's own leaf renders on `--background`, where the
  // token measures 7.63:1 and is mandated. So the green-tree scope is the Contato file, the CV leaf
  // and the two constants modules — the back-to-top leaf is the footer's, not the green panel's.
  for (const file of [CONTACT_FILE, CV_ACTION_FILE, CONTACT_CONSTANTS_FILE, FOOTER_CONSTANTS_FILE]) {
    const stripped = stripComments(read(file))
    if (stripped.indexOf('text-muted-foreground') !== -1) {
      fail(`${file} uses text-muted-foreground on the green panel — CONVENTIONS (b) prohibits it (A14)`)
    }
  }
  for (const file of OWNED_FILES) {
    if (stripComments(read(file)).indexOf('text-muted-on-cream') !== -1) {
      fail(`${file} uses text-muted-on-cream — the green panel prohibits it at 1.76:1 (A14)`)
    }
  }
  if (footer.indexOf('text-muted-foreground') === -1) {
    fail(`${FOOTER_FILE} does not carry the footer's own muted token`)
  }

  // ── 12. The trigger budget and the focus-ring rule ────────────────────────────────────────
  for (const file of OWNED_FILES) {
    const stripped = stripComments(read(file))
    if (stripped.indexOf('ScrollTrigger.create(') !== -1) {
      fail(`${file} creates a ScrollTrigger — the contact surface's budget is zero new triggers`)
    }
    if (stripped.indexOf('ring-tertiary') !== -1) {
      fail(`${file} uses ring-tertiary — --tertiary is never a focus ring (A11)`)
    }
  }

  // ── The runner carries exactly one contact entry ──────────────────────────────────────────
  const runner = read(RUNNER_FILE)
  if (count(runner, 'phase-06-contact.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-06-contact.ts entry (append, never replace)`)
  }

  console.log(
    `phase-06-contact email mailto textNode overflowWrap actions ${contactConstants.CONTACT_ACTION_COUNT} (${visibleSocials} social + 1 cv) outline ${specOutlineLabels.length} noreferrer ${relCount} footerKeys 3 footerLines ${footerLines} backToTop #top duration ${footerConstants.BACK_TO_TOP.durationS} easeUi ${declaredEaseUi} bg-tertiary 0 triggers 0`,
  )
}
