---
phase: 06-projetos-experi-ncia-contato
plan: "01"
subsystem: ui
tags:
  - nextjs
  - react
  - server-components
  - next-intl
  - tailwind-v4
  - accessibility
  - probes

# Dependency graph
requires:
  - phase: 02-motion-scaffold-reveal-primitives
    provides: the typed data layer and the frozen five-accessor surface, `getResume()`'s aggregate
      (`projects`, `experiences`, `profile`, `socialLinks`), `visibleSocialLinks`, `Profile.email`
  - phase: 03-motion-scaffold-reveal-primitives
    provides: the one-provider motion layer, the `Reveal` / `SplitReveal` primitives, the probe runner
      and the `phase-03-primitives` / `phase-03-budget` pins this plan amends and preserves
  - phase: 04-hero-v2-sobre
    provides: the section-composition precedent (a directive-free Server Component owning its own
      reveals), the section-local constants precedent, the uncharged-path budget routing, the
      `phase-04-about` page-surface pin and the `phase-04-data` page-identity HOLD
  - phase: 05-skills-physics-section
    provides: the four-server-section triad applied once, the `05-budget-baseline.txt` precedent, and
      the recorded practice of amending both page-surface pins in one commit

provides:
  - "`src/components/sections/{projects,experience,contact,footer}.tsx` — four new directive-free
    Server Components fed by the page's one `await getResume()`, each owning its eyebrow, its moved
    `<h2>` and (for the footer) its `<footer>` landmark"
  - "`src/globals.css`'s §3a Phase 6 block — 39 named theme variables, uncharged, with no new palette
    colour and no new `--shadow-*` token; `--ease-ui` declared as the CSS mirror of `EASES.ui.css`"
  - "the `projects.*` / `experience.*` / `contact.*` / `footer.*` chrome namespaces in both message files"
  - "the `page.tsx` move: four placeholder blocks replaced by four section mounts, with the
    `SplitReveal` import removed and the page carrying no reveal wrapper at all"
  - "both committed page-surface pins amended in ONE commit — `phase-03-primitives.ts`'s tuple
    `4/3/1/0` → `0/0/0/0` and `phase-04-about.ts`'s four meta-regexes, kept as equalities"
  - "`scripts/probe/phase-06-a11y.ts` — the move's shell-shape enforcement surface — appended to
    `run.cjs`'s `PROBES` (20 → 21)"
  - "`.planning/phases/06-projetos-experi-ncia-contato/06-budget-baseline.txt` — verified as the
    phase-start byte line"

affects:
  - 06-02 (the sticky stack, the card component, the pills, the tinted image slot, `projects-constants.ts`)
  - 06-03 (the rail, the fill, the node states, the scrubbed trigger, the ABDOU sub-role, `experience-constants.ts`)
  - 06-04 (the actions row, the CV button, the back-to-top client leaf, `contact-` / `footer-constants.ts`)
  - 06-05 (the rendered evidence R-1…R-8 at 1440 px / 1023 px / 320 px)
  - phases 7-8 (the nav/dock reads of the moved heading ids; the motion budget on the charged paths)

actuals:
  tokens: 10731
  tasks: 2
  commits: 2
  # MEASURED from the plan ledger at SUMMARY-write time (#3968). The plan-metadata commit that
  # follows is deliberately separate.
  plan_head_before: ba535cf3f3efe5737b709a41f9092daa35d67415
  plan_head_after: 35e9852d964f99036a4f0c72c8225ab8921cdca7

tech-stack:
  added: []
  patterns:
    - "Four Server Components mounted from one page, each owning its own eyebrow/heading and its own
      reveal, so the page surface reaches zero reveal wrappers while every section still animates"
    - "Both mutually-constraining committed probe pins amended in a single commit, kept as equalities"
    - "A phase-local, baseline-relative budget assertion: capture the byte line once, then assert the
      total has not moved — never an absolute total literal"
    - "`color-mix(in oklab, …)` tints over `--primary-foreground` / `--primary` so a new visual value
      enters without adding a palette colour"

key-files:
  created:
    - src/components/sections/projects.tsx
    - src/components/sections/experience.tsx
    - src/components/sections/contact.tsx
    - src/components/sections/footer.tsx
    - scripts/probe/phase-06-a11y.ts
  modified:
    - src/app/[locale]/page.tsx
    - src/globals.css
    - messages/en.json
    - messages/pt-BR.json
    - scripts/probe/phase-03-primitives.ts
    - scripts/probe/phase-04-about.ts
    - scripts/probe/run.cjs

key-decisions:
  - "The four chrome namespaces are named in **English** (`projects` / `experience` / `contact` /
    `footer`), not D-04's Portuguese parenthetical — the tree's existing namespaces are all English
    section names and the UI-SPEC uses the English form throughout (its conflict #11 reading). The
    reading is recorded in each section's header comment."
  - "`Contact` takes the plan's mandated prop type `{ email: string; socialLinks: SocialLink[] }` but
    destructures only `email`, because the actions row that consumes `socialLinks` lands in plan
    06-04. The page still passes both props, so the call site and the prop contract are exactly as
    the plan specifies; this only avoids an unused binding for one plan."
  - "The `experience.tsx` entry's internal line rhythm is a named section-local constant
    (`ENTRY_LINE_GAP_PX`, applied as an inline `style.gap`) because the UI-SPEC fixes the timeline's
    row gap but gives an entry's internal rhythm no token. Plan 06-03 moves it into
    `timeline-entry.tsx`."
  - "`--projects-stack-height` (960px) is declared in `globals.css` as the documented
    **assembled-footprint** constant only. Nothing in this plan renders it as a height; plan 06-02's
    container takes `min-height: calc(var(--project-card-height) * var(--project-card-count))`."
  - "`--ease-ui` is a declared mirror of `EASES.ui.css`, not a second source: a CSS `transition`
    cannot read a TS object, so plan 06-04's probe asserts the two strings are equal."
  - "Task 1's stack and timeline containers are minimal-but-real slices that prove the data path
    (number + title + serif description per card; company + role + period + meta per role). They
    carry the `data-project-stack` / `data-timeline` hooks the later plans fill, so neither is an
    architectural gap."

patterns-established:
  - "A page-surface probe pin may be read by a second probe by regex, which makes the two mutually
    constraining: amending one alone leaves the suite RED on a correct tree, so they move in one commit"
  - "Whole-line comments only in files a whole-line-stripping probe reads, so prose explaining a ban
    can never turn a negative clause red"

requirements-completed:
  - PROJ-01
  - EXP-01
  - CONTACT-01
  - CONTACT-03

coverage:
  - id: D1
    description: "`page.tsx` renders `<Projects>` / `<Experience>` / `<Contact>` / `<Footer>` inside `<Section index={4..7}>`, carries zero `SplitReveal`, zero `Reveal`, zero client directive and exactly one `await getResume()`, and no placeholder string survives"
    requirement: PROJ-01
    verification:
      - kind: unit
        ref: "the plan's page-move clause — one await, four mounts, zero reveal wraps, zero placeholders, three shipped heading ids, one separator each"
        status: pass
      - kind: unit
        ref: "scripts/probe/phase-04-data.ts — getResumeCalls 1, clientDirectives 0, the order-sensitive `<Hero>` prop pair intact"
        status: pass
      - kind: unit
        ref: "scripts/probe/phase-06-a11y.ts — page {\"getResume\":1,\"splitReveal\":0,\"reveal\":0,\"directive\":0}"
        status: pass
    human_judgment: false
  - id: D2
    description: "The three headed shells carry exactly one `<h2>` with the id Phase 1 shipped and a `<p>` eyebrow interpolating the spec's own index literal; the footer carries zero `<h2>` inside its own `<footer>` landmark"
    requirement: PROJ-01
    verification:
      - kind: unit
        ref: "scripts/probe/phase-06-a11y.ts — headings {projects:1,experience:1,contact:1,footer:0}, separators {1,1,1,0}, eyebrow is a `<p>` in each headed file"
        status: pass
    human_judgment: false
  - id: D3
    description: "The four sections render real content from the aggregate's own slices — the Projetos year-range sentinel, the four card numbers/titles/descriptions, the six roles with their bilingual period and meta lines, the Contato `mailto:` link whose text is `Profile.email`, and the footer's copyright/domain/back-to-top"
    requirement: EXP-01
    verification:
      - kind: unit
        ref: "the build clause — `.next/server/app/{en,pt-BR}.html` carry the three heading ids and `matheusousa.dev`, and carry none of the four placeholders"
        status: pass
      - kind: unit
        ref: "the messages clause — all four namespaces with every chrome key a non-empty string and no key naming payload data"
        status: pass
    human_judgment: false
  - id: D4
    description: "Both committed page-surface pins are amended in ONE commit with the page move and neither is loosened — `phase-03-primitives.ts`'s tuple is `0/0/0/0`, `phase-04-about.ts`'s four regexes and labels read `!== 0`, and no retired literal survives in either file's code"
    requirement: PROJ-01
    verification:
      - kind: unit
        ref: "the pin-amendment clause — A1 and A2 both amended in this commit; the retired `!== 4` / `!== 3` / `!== 1` forms survive nowhere in code"
        status: pass
      - kind: unit
        ref: "scripts/probe/phase-03-primitives.ts — demo surface {\"splitWraps\":0,\"headingWraps\":0,\"eyebrowWraps\":0,\"revealWraps\":0}; scripts/probe/phase-04-about.ts — pageSurface 0/0/0/0"
        status: pass
    human_judgment: false
  - id: D5
    description: "The phase-start motion-budget baseline is captured as a file and the byte line's `total` is unmoved from it, with `src/lib/motion/tokens.ts` gaining nothing and no file landing in a charged path"
    requirement: CONTACT-01
    verification:
      - kind: unit
        ref: "the budget clause — 21 probes green; `phase-03-budget total 61355 ceiling 61440 headroom 85`, equal to `06-budget-baseline.txt`"
        status: pass
      - kind: unit
        ref: "the css-vars clause — all 39 §3a variables present, `--ease-ui` equals `EASES.ui.css` exactly, and `tokens.ts` names none of this phase's values"
        status: pass
    human_judgment: false
  - id: D6
    description: "`scripts/probe/phase-06-a11y.ts` enforces the move's shell shapes and `run.cjs`'s `PROBES` array grew 20 → 21 by appending, with every earlier entry byte-unchanged"
    requirement: CONTACT-03
    verification:
      - kind: unit
        ref: "the probe-run clause — `a11y-ok`; the registry clause — 21 entries, every earlier entry in order"
        status: pass
      - kind: unit
        ref: "npm run probe — `✓ all 21 probes passed`"
        status: pass
    human_judgment: false
  - id: D7
    description: "At 320px the four shells fit with no horizontal overflow and the email link wraps mid-token — the UI-SPEC's one `backstop` row (overflow × all, row 33)"
    requirement: CONTACT-01
    verification: []
    human_judgment: true
    rationale: "A 320px overflow read is a browser layout fact unreachable from a Node probe: `overflow-wrap: anywhere` and `scrollWidth <= clientWidth` need a viewport. The source half is asserted here (`[overflow-wrap:anywhere]` on the link); the rendered half is plan 06-05's `06-RENDERED-EVIDENCE.md` R-6."

# Metrics
duration: 10min
completed: 2026-10-18
status: complete
---

# Phase 6 Plan 01: Projetos, Experiência & Contato — the page move Summary

**Four real Server Component sections replace the page's last three placeholders and its footer, with both mutually-constraining probe pins amended to `0/0/0/0` in a single commit and the suite green at 21 probes**

## Performance

- **Duration:** 10 min
- **Started:** 2026-10-18T21:25:48Z (`ba535cf`)
- **Completed:** 2026-10-18T21:35:54Z (`35e9852`)
- **Tasks:** 2
- **Files modified:** 12 (5 created, 7 modified)

## Accomplishments

- **The phase's architectural proof landed on its thinnest path.** `page.tsx`'s four inline
  placeholder blocks (`:34-63`) are gone; in their place are `<Section index={4..7}>` wrappers
  around `<Projects projects={projects} />`, `<Experience experiences={experiences} />`,
  `<Contact email={profile.email} socialLinks={socialLinks} />` and `<Footer />`. The page still
  awaits `getResume()` **exactly once**, keeps the order-sensitive `<Hero profile={profile}
  socialLinks={socialLinks} />` shape, stays directive-free, and now carries **no reveal wrapper at
  all** — which is what makes the page-surface tuple `0/0/0/0`.
- **The two-probe amendment trap was exercised, not discovered.** `phase-03-primitives.ts`'s
  page-surface clause moved its four literals to `0/0/0/0` (condition, `fail(...)` prose and comment
  block together), and `phase-04-about.ts` clause 6 — which asserts that file's own literals by
  regex — moved its four `[RegExp, string]` pairs, its clause comment, its header record at `:25-28`
  and its cosmetic `pageSurface` log string. Both landed in `81d2ae3`, the same commit as the move.
  Neither was loosened: the tuple is still an equality, the `eyebrowWraps` / `revealWraps` captures
  are retained, and the retired `!== 4` / `!== 3` / `!== 1` forms survive nowhere in code.
- **The value homes landed beneath the sections.** `src/globals.css` gained the 39 §3a Phase 6
  variables as one additive `@theme inline` block — the card and stack geometry, the three
  `--project-image-tint-*` tints, the card-hover set, the timeline rail/node/entry set, the email and
  action and footer gaps. **No new palette colour and no new `--shadow-*` token**: each tint and the
  rail track is `--primary-foreground` or `--primary` at a spec alpha through
  `color-mix(in oklab, …)`. `--ease-ui` mirrors `EASES.ui.css` exactly.
- **The data path is proven end to end.** The four card numbers are derived
  (`displayOrder * stride + 1`, zero-padded), card 04's bracketed sentinels render verbatim because
  its payload row carries `metadata.stub`, the six roles render their bilingual `period` / `meta`
  through the section's own locale narrowing, and the Contato link's text node is `Profile.email`
  with a literal `mailto:` prefix.
- **The move has a committed enforcement surface.** `scripts/probe/phase-06-a11y.ts` asserts one
  `<h2>` per headed shell with its shipped id and zero in the footer landmark, the eyebrow as a `<p>`
  with no second heading possible, `EYEBROW_SEPARATOR` declared exactly once per headed file with the
  exact literal and none in the footer, the page's identity invariants from the section side, and
  zero pre-contract size / weight / tracking / leading utility. `run.cjs` was appended to, never
  replaced: **20 → 21**.
- **The byte line did not move.** `phase-03-budget total 61355 ceiling 61440 headroom 85` is equal to
  `.planning/phases/06-projetos-experi-ncia-contato/06-budget-baseline.txt`. No file landed in a
  charged path; `src/lib/motion/tokens.ts` names none of this phase's values.

## Task Commits

Each task was committed atomically:

1. **Task 1: One path from the aggregate to four real sections on the page — and both probe pins amended in the same commit** — `81d2ae3` (feat)
2. **Task 2: The move's enforcement surface — `phase-06-a11y.ts`'s shell-shape half and the `run.cjs` append** — `35e9852` (test)

**Plan metadata:** (this SUMMARY's own commit)

## Files Created/Modified

**Created**

- `src/components/sections/projects.tsx` — the eyebrow `03 — projetos`, the moved `<h2 id="projetos-heading">`
  with its `font-serif text-tertiary italic` accent, the year-range sentinel, and the minimal-but-real
  stack container (`data-project-stack`) rendering four cards from the payload
- `src/components/sections/experience.tsx` — the eyebrow `04 — experiência`, the moved
  `<h2 id="experiencia-heading">`, the hint, and the `<ol aria-label>` timeline (`data-timeline`) with
  six `<li data-timeline-entry>` roles; every secondary line is `text-muted-on-cream` and the company
  line is `text-green-deep`
- `src/components/sections/contact.tsx` — the eyebrow `05 — contato`, the moved
  `<h2 id="contato-heading">` whose accent takes **no** colour change, and the `text-email-link`
  `mailto:` anchor carrying `[overflow-wrap:anywhere]`
- `src/components/sections/footer.tsx` — the `<footer>` landmark, its `data-footer-row`, and the
  three `text-mono-tiny` lines including the unconditional `href="#top"` back-to-top anchor
- `scripts/probe/phase-06-a11y.ts` — the five shell-shape clause groups, reading files as text and
  importing nothing under `src/`

**Modified**

- `src/app/[locale]/page.tsx` — four mounts replace four placeholders; the `SplitReveal` import is
  removed; the header comment now records that the page carries no reveal wrapper
- `src/globals.css` — the §3a Phase 6 `@theme inline` block (39 variables)
- `messages/en.json`, `messages/pt-BR.json` — the four English-named chrome namespaces
- `scripts/probe/phase-03-primitives.ts` — clause 11's tuple, `fail(...)` prose and comment block
- `scripts/probe/phase-04-about.ts` — clause 6's four pairs and comment, the header record at
  `:25-28`, and the `pageSurface` log string
- `scripts/probe/run.cjs` — one appended `PROBES` entry after `pile-fallback`

## Decisions Made

- **The chrome namespaces are English** (`projects` / `experience` / `contact` / `footer`) rather than
  D-04's Portuguese parenthetical — the UI-SPEC's conflict #11 reading, recorded in each section's
  header comment and in this SUMMARY in the same commit that adds the keys.
- **`Contact` destructures only `email`** while keeping the plan's mandated prop type
  `{ email: string; socialLinks: SocialLink[] }`. The actions row that consumes `socialLinks` lands in
  06-04; the page still passes both props, so the call site and the prop contract are unchanged.
- **The `experience.tsx` entry rhythm is a named local constant** (`ENTRY_LINE_GAP_PX`, applied as an
  inline `style.gap`): the UI-SPEC fixes the timeline's row gap (`--timeline-entry-gap`) but gives an
  entry's internal rhythm no token, and CONVENTIONS (c) forbids the bare literal. 06-03 moves it.
- **`--projects-stack-height` is declared but not rendered as a height.** It stays the documented
  assembled-footprint constant; the container's own flow height is 06-02's
  `calc(var(--project-card-height) * var(--project-card-count))` — the UI-SPEC's one structural trap.
- **The stack and timeline containers are deliberately minimal-but-real**, carrying the
  `data-project-stack` / `data-timeline` hooks that 06-02 and 06-03 fill, so neither is an
  architectural gap.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The plan's inline page-move clause counted `socialLinks={socialLinks}` globally**
- **Found during:** Task 1 (the page move)
- **Issue:** The plan's fourth `<automated>` clause asserted
  `count(page, 'socialLinks={socialLinks}') === 1`. The plan's own `<action>` mandates
  `<Contact email={profile.email} socialLinks={socialLinks} />`, so the mandated tree carries that
  string **twice** (once on `<Hero>`, once on `<Contact>`) and the clause was RED on correct code.
- **Fix:** Scoped the assertion to the `<Hero>` element — `const heroTag = (page.match(/<Hero[^>]*>/) || [])[0]` —
  then counted both props inside that tag and checked their order there. This is the clause's stated
  intent ("the hero prop shape", "the pin is order-sensitive"), and it is the same shape
  `phase-04-data.ts:135-137` already uses. **No production code was changed to satisfy a bad count**;
  the correct code was kept and the clause was fixed.
- **Files modified:** none (the clause lives in `06-01-PLAN.md`'s `<verify>` block; `PLAN.md` itself
  was **not** edited, so the planning artifact is unchanged and this record is the audit trail)
- **Verification:** the corrected clause prints `the page move is complete: one await, four sections,
  zero reveal wraps, zero placeholders, three headings with their shipped ids and one separator each`
  and exits 0, both before and after the commit
- **Committed in:** n/a (clause-only; the code it guards is in `81d2ae3`)

### Deliberate, recorded micro-divergences (not auto-fixes)

- `Contact` destructures `{ email }` rather than `{ email, socialLinks }` (see Decisions).
- `experience.tsx` applies `ENTRY_LINE_GAP_PX` through an inline `style.gap` rather than a Tailwind
  arbitrary value, because the value is a named TS constant and Tailwind cannot see a dynamic class.

---

**Total deviations:** 1 auto-fixed (1 bug in a plan-side verification clause)
**Impact on plan:** None on the shipped code. The clause fix removes a false RED that would otherwise
have made the plan unverifiable as written; the mandated call site and every acceptance criterion are
unchanged.

## Issues Encountered

- **A JSDoc block in `phase-06-a11y.ts` closed itself early.** The first draft's `stripComments`
  docblock spelled the four comment prefixes as `` `//`, `/*`, `*` or `*/` `` — the embedded `*/`
  terminated the block comment and the compiler reported 20 syntax errors from line 127. Reworded to
  describe the prefixes in prose ("the two slash characters, the block-comment opener, a leading
  asterisk, the block-comment closer"). Caught by `npx tsc -p tsconfig.probe.json` before the commit.
- **The `06-budget-baseline.txt` file already existed.** `plan-phase` had seeded it (commit `9edc8ba`)
  with exactly the byte line this phase measures, so the baseline clause's `existsSync` guard left it
  untouched and then re-validated its single-line format. Idempotent by design; no duplicate write and
  no diff. Recorded rather than re-captured.
- **`git status --cached` is not a valid option** on this git build; used `git diff --cached
  --name-status` instead. Cosmetic, no effect on the staged set.

## Verification (run for real, in this environment)

Canonical clean-build chain, in order:

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build \
  && npx tsc -p tsconfig.probe.json && npm run probe
```

- `tsc --noEmit` — clean. `npm run lint` — `✔ No ESLint warnings or errors`.
- `npm run build` — green; `/[locale]` prerenders `/pt-BR` and `/en` (37.3 kB, 214 kB first-load JS).
- Both prerendered documents carry `id="projetos-heading"`, `id="experiencia-heading"`,
  `id="contato-heading"` and `matheusousa.dev`, and carry **none** of `[ projetos ]` /
  `[ experiencia ]` / `[ contato ]` / `[ footer ]`.
- `npm run probe` — **`✓ all 21 probes passed`**.

Observed values recorded (all HOLDs green, none regressed):

| Probe | Observed |
|---|---|
| `phase-03-primitives` | `demo surface {"splitWraps":0,"headingWraps":0,"eyebrowWraps":0,"revealWraps":0}` |
| `phase-04-about` | `pageSurface 0/0/0/0` |
| `phase-04-data` | `getResumeCalls 1 clientDirectives 0` |
| `phase-03-raf` | `plugins ["ScrollTrigger","SplitText"]` |
| `phase-03-props` | tree-wide violating files — exactly the two declared entries (`number-ticker.tsx`, `text-fill.tsx`) |
| `phase-03-budget` | `total 61355 ceiling 61440 headroom 85` |
| `phase-06-a11y` | `headings {projects:1,experience:1,contact:1,footer:0} separators {1,1,1,0} page {"getResume":1,"splitReveal":0,"reveal":0,"directive":0}` |

**Budget — baseline vs observed:** baseline
`phase-03-budget total 61355 ceiling 61440 headroom 85` (`.planning/phases/06-projetos-experi-ncia-contato/06-budget-baseline.txt`);
observed `phase-03-budget total 61355 ceiling 61440 headroom 85 (own files 8)`. **Unmoved** — zero
charged bytes spent, as D-01's routing rule requires.

`git diff --stat ba535cf..HEAD -- src/components/ui docs/CONVENTIONS.md package.json pnpm-lock.yaml`
is **empty**: `src/components/ui/` (57 files), `docs/CONVENTIONS.md`, `package.json` and
`pnpm-lock.yaml` are byte-untouched. `tsconfig.probe.json` is untouched by this plan (each constants
module joins its `include` in the commit that adds the module — plans 06-02/03/04).

## Known Stubs

Two **fillable functionality stubs**, both deliberate and both with the hook the filling plan needs —
neither prevents this plan's goal from being achieved:

| Stub | File | Reason |
|---|---|---|
| The stack container renders number + title + serif description only — no sticky offsets, no arrow, no pills, no image slot | `src/components/sections/projects.tsx` (`data-project-stack`) | Plan **06-02** fills it inside the existing hook. The plan's `<action>` states this boundary explicitly and records it as a fillable stub needing no architectural change. |
| The timeline container renders company + role + period + meta only — no rail, no nodes, no scrubbed trigger, no ABDOU sub-role | `src/components/sections/experience.tsx` (`data-timeline`) | Plan **06-03** fills it inside the existing hook. Same recorded boundary. |

Also declared-but-not-yet-rendered chrome keys, added so the key exists before the plan that renders
it (the plan's own instruction, and the `experience.presentLabel` precedent):

| Key | Rendered by |
|---|---|
| `projects.imagePlaceholder`, `projects.openProject` | plan 06-02 |
| `experience.presentLabel` | phase 7's sweep (the shipped periods are complete strings from the payload) |
| `contact.downloadCv`, `contact.actionsLabel` | plan 06-04 |

No `TODO` / `FIXME` marker, no `innerHTML`, and no fabricated content was introduced. `WINDOWS.md` was
not appended to: this environment has no `gsd_run` on `PATH` and the Code Mode `gsd` tool surface
exposes only `gsd_invoke_command` / `gsd_read_state` / `gsd_write_state`, so the
`windows append` verb is unavailable — the same limitation Phase 5 recorded. The two stubs above are
the would-be entries and are recorded here instead.

## Threat Flags

None. No new network endpoint, auth path, file-access pattern or schema change was introduced. The
one new cross-boundary surface is the `mailto:` `href` built from `Profile.email` (already the
data layer's own value) and the `#top` anchor, both of which are static. `messages/*.json` remains a
one-way static boundary with no key naming payload data (asserted).

## Next Phase Readiness

- **06-02 is unblocked.** `data-project-stack`, the four `--project-card-offset-*` variables, the card
  geometry set and the three tint tokens are all in place; the container's flow height is the one
  thing 06-02 must not conflate with `--projects-stack-height`.
- **06-03 is unblocked.** `data-timeline`, the `<ol aria-label>`, the rail/node/entry variables and
  `--ease-ui` are in place.
- **06-04 is unblocked.** `Contact` already receives `socialLinks`; `data-back-to-top` and the three
  footer chrome keys exist.
- **One thing to carry forward:** the plan's own inline page-move clause (deviation 1) counted
  `socialLinks={socialLinks}` globally and was RED on the mandated tree. Any later plan re-running
  that literal clause verbatim will hit the same false RED — scope it to the `<Hero>` element.

---

## Self-Check: PASSED

Every file this SUMMARY claims exists, and every commit it names is an ancestor of `HEAD`:

```
FOUND: src/components/sections/projects.tsx
FOUND: src/components/sections/experience.tsx
FOUND: src/components/sections/contact.tsx
FOUND: src/components/sections/footer.tsx
FOUND: scripts/probe/phase-06-a11y.ts
FOUND: .planning/phases/06-projetos-experi-ncia-contato/06-budget-baseline.txt
FOUND: .planning/phases/06-projetos-experi-ncia-contato/06-01-SUMMARY.md
FOUND: 81d2ae3
FOUND: 35e9852
```

---

*Phase: 06-projetos-experi-ncia-contato*
*Completed: 2026-10-18*
