# Phase 2: Section Chrome & Copy - Context

**Gathered:** 2026-11-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Two copy-and-chrome corrections, nothing else: **the `NN — name` eyebrow line leaves every section**,
and **the pt-BR Projects heading reads "Projetos" then "selecionados"**.

In scope: `src/components/sections/{about,skills,projects,experience,contact}.tsx`, the five
`*.eyebrow` keys in `messages/en.json` and `messages/pt-BR.json`, the `projects.heading` /
`projects.headingAccent` pt-BR pair, the eyebrow rows in `docs/mockup-spec.json`, and every probe
clause that pins the eyebrow or the Projects heading pair (`phase-04-about`, `phase-05-a11y`,
`phase-06-a11y`, `phase-07-i18n`, `scripts/probe/run.cjs`), plus one new probe.

Out of scope: the eyebrow **type role** (`@utility text-eyebrow` in `src/globals.css`) — it keeps
eleven consumers (experience card, list, mark, rail label, language switcher, card pill, project-card
number, nav item, category pills, skill tile). No layout, spacing, motion, nav or colour change. The
nav's anchor-focus mechanism is untouched. Nav collapse (3), pointer light (4) and folder cards (5)
are later phases.

</domain>

<decisions>
## Implementation Decisions

### The removal

- **D-01 — All five sections lose the eyebrow, including Sobre.** The roadmap's deliverable text says
  "Sobre carries none", but the shipped `about.tsx:51` renders `01 — sobre`. Success criterion 1 is
  the gate that governs ("No section renders an eyebrow line; the page carries zero `NN — name`
  strings in either locale"), and it agrees with `V12-COPY-01`'s observable. Removing four of five
  would leave `01 — sobre` on the page and fail the criterion. So: **five** removals, and the
  roadmap's parenthetical is read as a mis-statement of the shipped tree, not as an exemption.
- **D-02 — Each eyebrow goes with the constants that only it consumed.** The `<p className="text-eyebrow …">`
  node, the `t('eyebrow')` call, the per-section `export const EYEBROW_SEPARATOR = ' — '`, and
  `experience.tsx`'s `export const SECTION_INDEX = '04'` (its only consumer is the eyebrow template).
  A constant with no consumer is the defect this repo has fixed before; the section number survives as
  data in `docs/mockup-spec.json` `sections[].index` and in `DOCK_SECTIONS[].index`
  (`src/components/experience/experience-dock-constants.ts`), which `phase-07-dock.ts` already
  compares to the spec row. Nothing else holds an index it no longer reads.
- **D-03 — The `text-eyebrow` role survives.** It is a type role with eleven consumers across cards,
  pills, nav, tiles and the language switcher. Only the five section nodes stop carrying it. Deleting
  `@utility text-eyebrow` would break the project card's number, the experience card's company name
  and the nav item's labels — all far outside this phase.
- **D-04 — Both locales lose the key; absence is asserted, not assumed.** `about.eyebrow`,
  `skills.eyebrow`, `projects.eyebrow`, `experience.eyebrow`, `contact.eyebrow` are deleted from
  `messages/en.json` **and** `messages/pt-BR.json` in the same commit, so `phase-07-i18n.ts`'s
  key-set parity walk stays green. They are moved from that probe's `COVER` list to its `EXCLUDED`
  list, which is the positive form: a re-introduced `*.eyebrow` key reds the suite by name, and the
  list stays exhaustive in both directions.
- **D-05 — Every changed clause becomes a positive statement about the absence.** No clause is
  deleted. `phase-04-about.ts`'s eyebrow group, `phase-05-a11y.ts`'s clause 12 and
  `phase-06-a11y.ts`'s groups 2 and 3 are **re-expressed**: the five section files must carry zero
  `EYEBROW_SEPARATOR` occurrences, zero `t('eyebrow')` calls and zero `text-eyebrow` classes, the two
  message trees must carry zero `*.eyebrow` keys, and the spec must carry no `sections[].eyebrow` and
  no `eyebrow.reveal` animation row. Each re-expressed clause carries a comment naming what replaced
  it, and each can still fail (reintroduce the constant, the key, the class or the spec row).
- **D-06 — A new probe carries the cross-cutting assertions.** `scripts/probe/phase-02-chrome.ts`
  (label `chrome`, appended to `scripts/probe/run.cjs`, suite 38 → 39) walks `src/` and asserts the
  whole-tree absence of `EYEBROW_SEPARATOR`, asserts each of the six headed sections still has
  exactly one `<h2>` with its shipped id, asserts the spec's `sections[].index` values `01…05` and
  `DOCK_SECTIONS[].index` still agree with them, and pins the Projects heading pair in both locales
  with the DOM order. One probe, because these facts are about the whole tree rather than about one
  section.

### The heading

- **D-07 — pt-BR becomes `heading: "Projetos"`, `headingAccent: "selecionados"`.** That is the order
  the requirement names (`V12-COPY-03`), the roadmap goal, and the owner's reading. Casing follows the
  display-word convention the neighbouring pt-BR headings already use for the display half
  (`sobre`, `skills`, `experi`, `vamos` are lowercase, but `Projetos` is the section's proper name and
  is capitalised as the nav label is) and the lowercase accent half (`mim`, `& stack`, `ência`,
  `conversar?` → `selecionados`). English is untouched: `Selected` + `Projects`.
- **D-08 — The accent keeps its serif italic span; only the two message values move.** In
  `projects.tsx` the JSX already renders `{t('heading')}` then the `<span className="font-serif
  text-tertiary italic">{t('headingAccent')}</span>`. No JSX order change is needed — the inversion
  was purely the message values. The probe pins that fact (heading before headingAccent inside the one
  `<h2 id="projetos-heading">`) so a future JSX reorder cannot pass.
- **D-09 — The spec's Projetos `heading` row is not rewritten.** `sections[3].heading` reads
  `Selected` / `Projects` and matches the **English** document, which this phase leaves alone; the
  pt-BR pair is a translation the spec never carried. Rewriting it would turn a true row false for
  the locale it describes.

### The spec

- **D-10 — Every false eyebrow row leaves the spec, in the same commit as the code.**
  `sections[].eyebrow` (5 rows), `"eyebrows"` in the SplitText plugin `for` list and in its
  `interactionArchitecture` twin, `*.eyebrow` (5 entries) in `i18n.keysToAdd`, the mono usage
  `section eyebrows (01)…(05)`, the two colour usage phrases (`eyebrows on dark`;
  `experiência eyebrow + meta` → `experiência meta`), and the `codebaseMap` note for
  `split-reveal.tsx` ("headings, paragraphs, eyebrows"). The typography **role**
  `id: "eyebrow"` stays — its consumers are listed in D-03 — and `sections[].index` stays, because
  `phase-05-a11y`, `phase-07-dock` and `phase-07-glass` read it as data.
  **Amended during execution:** `interactionArchitecture.textSystem.primitives[eyebrow.reveal]`
  **stays**. It is not the section line's row — it mirrors the `SplitReveal` `eyebrow` variant, which
  still exists in the charged primitive, and `phase-03-primitives.ts` compares that union to the spec
  by **set equality**. Retiring the variant would edit `src/components/motion/split-reveal.tsx` and
  `src/lib/motion/tokens.ts` — charged paths — and move the pinned `61378` byte total, which D-11
  forbids. The row was already false to delete and is recorded in `02-01-SUMMARY.md`.

### The gate

- **D-11 — Nothing charged moves.** `src/lib/motion/tokens.ts` gains nothing, no GSAP plugin is added,
  no `requestAnimationFrame(` enters `src/`, and the byte line must print
  `phase-03-budget total 61378 ceiling 61440 headroom 62` unchanged. Every edit is a section file, a
  message file, a probe or the spec.
- **D-12 — The rendered read is the two prerendered documents.** Both locales are static, so
  `.next/server/app/en.html` and `.next/server/app/pt-BR.html` are the served text. The evidence file
  records, from those documents: the pt-BR Projects heading's text order, the English heading
  unchanged, and zero `text-eyebrow` inside any section heading region, plus the `NN — name` pattern
  absent. Recorded limit: it is the served document, not a hydrated paint — the eyebrow has no
  client-side renderer, so nothing can appear after hydration that is absent here.

### the agent's Discretion

The owner was unavailable. Every grey area above was resolved from `ROADMAP.md` + `REQUIREMENTS.md` +
the shipped code, and each resolution is a numbered decision. D-01 and D-09 are the two places where
the roadmap's prose and the tree disagree; both are recorded rather than silently chosen.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### The contract

- `.planning/ROADMAP.md` § Phase 2 — the goal, the deliverable and the four success criteria.
- `.planning/REQUIREMENTS.md` § Section Chrome & Copy — `V12-COPY-01`, `V12-COPY-02`, `V12-COPY-03`
  with their observables and proofs.
- `docs/mockup-spec.json` — `sections[]` (id, index, anchor, heading), `animations[eyebrow.reveal]`,
  `typography.roles[eyebrow]`, the SplitText plugin rows, `colors[].usage`, `i18n.keysToAdd`.

### The five sections

- `src/components/sections/about.tsx` — `01 — sobre`, `EYEBROW_SEPARATOR`, `#sobre-heading`.
- `src/components/sections/skills.tsx` — `02 — skills & stack`, `#skills-heading`.
- `src/components/sections/projects.tsx` — `03 — projetos`, `#projetos-heading`, the display/accent pair.
- `src/components/sections/experience.tsx` — `04 — experiência`, `SECTION_INDEX`, `#experiencia-heading`.
- `src/components/sections/contact.tsx` — `05 — contato`, `#contato-heading`.
- `src/components/sections/footer.tsx` — the recorded precedent of a section that declares no separator.

### The copy

- `messages/pt-BR.json` — `*.eyebrow` (5) and `projects.heading` / `projects.headingAccent`.
- `messages/en.json` — the same five keys; `projects.heading` / `headingAccent` stay `Selected` / `Projects`.

### The pins

- `scripts/probe/phase-04-about.ts` — clause group 1's eyebrow block and the messages block.
- `scripts/probe/phase-05-a11y.ts` — clause 12 and its printed `eyebrow {…}` group.
- `scripts/probe/phase-06-a11y.ts` — clause groups 2 and 3 (`HEADED_SHELLS`, `EYEBROW_SEPARATOR_LITERAL`).
- `scripts/probe/phase-06-contact.ts` — the footer's zero-separator clause (stays true).
- `scripts/probe/phase-07-dock.ts` — the dock's zero-`EYEBROW_SEPARATOR` clause and the `row.index` read.
- `scripts/probe/phase-07-i18n.ts` — `COVER` / `EXCLUDED`, the exhaustive coverage walk.
- `scripts/probe/run.cjs` — the suite manifest; the new probe is appended.
- `scripts/probe/phase-03-primitives.ts` — the page-surface `eyebrowWraps` tuple, read by `phase-04-about`;
  untouched, because it counts `variant="eyebrow"` wraps on `page.tsx`, not section nodes.

### The anchors

- `src/components/sections/header-constants.ts` — `ANCHOR_HEADING_SUFFIX`, `ANCHOR_FOCUS_TABINDEX`.
- `src/components/sections/navbar-link.tsx` — builds `#<section>-heading` from the suffix.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets

- `stripComments` / `count` / `openingTagAround` / `read` — the established probe primitives, already
  present in `phase-04-about.ts`, `phase-05-a11y.ts`, `phase-06-a11y.ts` and `phase-07-i18n.ts`; the
  new probe copies their shape rather than inventing an import.
- `DOCK_SECTIONS` in the experience dock constants — already carries `index` per section and is
  already compared to the spec row, so the spec's `sections[].index` data has a live consumer.
- `COVER` / `EXCLUDED` in `phase-07-i18n.ts` — the existing exhaustive-key mechanism; moving a key
  between the two lists is the sanctioned way to retire copy.

### Established Patterns

- Probes read files as text with `node:fs` and import nothing under `src/` (the Phase 3/4/5 precedent).
- Whole-line comments only; no `any`; no magic number outside a constants module.
- Every commit that deletes a pinned literal amends the pin in the same commit (`03-01`, `04-01`).
- `next build` type-checks `scripts/probe/**`, so a probe edit is never separable from a source edit
  that would fail its type check.

### Integration Points

- `scripts/probe/phase-02-chrome.ts` (new) → appended to `scripts/probe/run.cjs`'s `PROBES`.
- `scripts/probe/phase-07-i18n.ts` → `COVER` loses five keys, `EXCLUDED` gains them.
- `docs/mockup-spec.json` → read at run time by `phase-04-about`, `phase-05-a11y`, `phase-07-dock`,
  `phase-07-glass`, `phase-07-header`; the removed rows are read by none of them except the two
  amended clauses.

</code_context>

<specifics>
## Specific Ideas

The owner's framing, verbatim from `ROADMAP.md`: "The owner reads the eyebrows as redundant subtitles
above an already-named section, and the pt-BR Projects heading is inverted — 'Selecionados' carries
the display line and 'Projetos' the serif accent, which reads in the wrong order. English already
carries the right order." The target reading is **"Projetos selecionados"**, in that order, and the
page thereafter starts each section at its heading.

</specifics>

<deferred>
## Deferred Ideas

- **Retiring the `text-eyebrow` type role.** It has eleven surviving consumers; a type-scale
  consolidation is not this phase and would spend charged bytes if it touched the motion layer.
- **A visual rhythm pass after the eyebrow's removal.** Dropping one line changes the heading's
  distance from the section's top padding. The owner has not asked for a spacing change, and the
  spec's `--pad-section-top` is a shipped, probe-read value; recording the observation only.

</deferred>

---

*Phase: 2-section-chrome-copy*
*Context gathered: 2026-11-02*
