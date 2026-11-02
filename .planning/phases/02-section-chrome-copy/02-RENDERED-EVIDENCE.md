# Phase 2 — Rendered Evidence (Section Chrome & Copy)

**Read:** 2026-11-02, from the build the canonical gate above produced.
**Instruments:** `scripts/probe/read-chrome.cjs` (one pass over both prerendered documents, no browser).
**Documents:** `.next/server/app/en.html` (270 651 B) and `.next/server/app/pt-BR.html` (271 320 B).

Both locales are statically prerendered, so each document is the served text. The eyebrow was server
markup with no client renderer, so nothing can appear after hydration that is absent here.

## The two commands

```bash
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
```

```
Exit status: 0
✓ all 39 probes passed
phase-02-chrome eyebrow {separatorSites:0,copySites:0,messageKeys:0} headings {"sobre":"sobre-heading","skills":"skills-heading","projetos":"projetos-heading","experiencia":"experiencia-heading","contato":"contato-heading"} indices {"sobre":"01","skills":"02","projetos":"03","experiencia":"04","contato":"05"} projects {"en":{"heading":"Selected","headingAccent":"Projects"},"pt-BR":{"heading":"Projetos","headingAccent":"selecionados"}}
phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)
```

The first build after `rm -rf .next` exited **0 with no retry** — the known no-diagnostics flake did
not fire on this run.

```bash
node scripts/probe/read-chrome.cjs
```

```
document .next/server/app/en.html bytes 270651
  section-heading-ids 5/5
  sobre-heading text "about me"
  sobre-heading text-eyebrow-in-region 0
  skills-heading text "skills & stack"
  skills-heading text-eyebrow-in-region 0
  projetos-heading text "Selected Projects"
  projetos-heading text-eyebrow-in-region 0
  experiencia-heading text "experience"
  experiencia-heading text-eyebrow-in-region 0
  contato-heading text "let's talk?"
  contato-heading text-eyebrow-in-region 0
  text-eyebrow-in-document 169
  nn-dash-name-matches 0
  projetos-order ["Selected","Projects"]
document .next/server/app/pt-BR.html bytes 271320
  section-heading-ids 5/5
  sobre-heading text "sobre mim"
  sobre-heading text-eyebrow-in-region 0
  skills-heading text "skills & stack"
  skills-heading text-eyebrow-in-region 0
  projetos-heading text "Projetos selecionados"
  projetos-heading text-eyebrow-in-region 0
  experiencia-heading text "experiência"
  experiencia-heading text-eyebrow-in-region 0
  contato-heading text "vamos conversar?"
  contato-heading text-eyebrow-in-region 0
  text-eyebrow-in-document 169
  nn-dash-name-matches 0
  projetos-order ["Projetos","selecionados"]
```

## Criterion 1 — no section renders an eyebrow

| # | Fact | en | pt-BR | Evidence |
|---|------|----|-------|----------|
| 1 | `NN — name` matches in the document text (pattern `\b0[1-5]\s*(—\|–\|-)\s*[a-zà-ú]`, case-insensitive) | `0` | `0` | `nn-dash-name-matches 0` in both documents |
| 2 | `text-eyebrow` occurrences **inside** a section's `<h2>` region | `0` | `0` | five `…-in-region 0` rows per document |
| 3 | `text-eyebrow` occurrences in the document | `169` | `169` | see the note below |
| 4 | `EYEBROW_SEPARATOR` occurrences under `src/` | `0` | `0` | `phase-02-chrome … separatorSites:0` |
| 5 | `t('eyebrow')` occurrences under `src/` | `0` | `0` | `phase-02-chrome … copySites:0` |
| 6 | `*.eyebrow` keys in either message tree | — | — | `phase-07-i18n` `excluded 14`, `cover 49`, parity `true` |
| 7 | `sections[]` rows carrying an `eyebrow` property | — | — | `phase-04-about` + `phase-02-chrome` clause 4 |

**Note on row 3 — the role survives, the line does not.** `text-eyebrow` is a type role with eleven
consumers outside the section chrome. In the pt-BR document the 169 raw occurrences resolve to **94
markup carriers** by tag — `a` 6, `button` 8, `span` 62, `p` 18 — plus the remaining occurrences in the
RSC flight payload and the emitted stylesheet. The carriers are the nav's six items, the eight category
pills, the 27 skill-tile labels, the four project cards' numbers and pills, and the experience card /
list company labels (`p` 18 = 4 card numbers + 7 cards + 7 list rows). **None is inside a section
heading region** (row 2), which is the distinction this phase makes: the `01 — about` line is gone;
the role that drew it still draws the labels it always drew.

## Criterion 2 — one heading per section, ids intact

| # | Fact | Value |
|---|------|-------|
| 8 | Section heading ids present in each document | `5/5` in both |
| 9 | The five ids | `sobre-heading`, `skills-heading`, `projetos-heading`, `experiencia-heading`, `contato-heading` |
| 10 | `<h2>` count per section component | exactly `1` for each of the five (`phase-02-chrome` clause 3) |
| 11 | Spec `sections[].index` surviving as data | `sobre 01`, `skills 02`, `projetos 03`, `experiencia 04`, `contato 05` |
| 12 | The nav's focus target derivation | `navbar-link.tsx` builds `#<section>-heading` from `ANCHOR_HEADING_SUFFIX`; the ids above are byte-equal to it |

## Criterion 3 — the Projects heading reads in order

| # | Fact | en | pt-BR |
|---|------|----|-------|
| 13 | `projects.heading` | `Selected` | `Projetos` |
| 14 | `projects.headingAccent` | `Projects` | `selecionados` |
| 14 | Rendered heading text | `Selected Projects` | `Projetos selecionados` |
| 15 | Rendered token order | `["Selected","Projects"]` | `["Projetos","selecionados"]` |
| 16 | Serif accent spans inside `#projetos-heading` | `1` | `1` |

English is unchanged from the shipped pair. Portuguese carries the display face on `Projetos` and the
serif italic accent on `selecionados`.

## Criterion 4 — the spec matches the shipped rows

| # | Fact | Value |
|---|------|-------|
| 17 | Spec diff | `32` lines: `3` insertions, `29` deletions — `sections[*].eyebrow` (5), the two colour usage phrases, the mono usage, the SplitText `for` entry, the `codebaseMap` note and the five `i18n.keysToAdd` entries |
| 18 | Rows deliberately kept | `sections[].index`, `sections[].anchor`, `typography.roles[id="eyebrow"]`, `interactionArchitecture.textSystem.primitives[id="eyebrow.reveal"]` |
| 19 | Why `eyebrow.reveal` stays | it mirrors the `SplitReveal` `eyebrow` variant, which `phase-03-primitives.ts` compares to the spec by **set equality**; retiring the variant would edit the charged `src/components/motion/split-reveal.tsx` and `src/lib/motion/tokens.ts` and move the pinned `61378` byte total |

## Limits of this read

- It is the **served document**, not a hydrated paint. The eyebrow had no client renderer, so this is
  not a gap for criterion 1; it *would* be one for any client-rendered chrome.
- It is one build on one machine at the default viewport. The eyebrow's presence never depended on
  width, but the read makes no claim about narrow widths.
- Row 1's pattern is a heuristic for `NN — name`. Row 2 and rows 4-6 are the exact predicates; the
  pattern is the human-readable corroboration.
