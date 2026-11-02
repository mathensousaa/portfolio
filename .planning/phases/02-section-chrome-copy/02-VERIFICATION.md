---
phase: 2
phase_name: Section Chrome & Copy
verified: 2026-11-02
status: passed
score: 4/4 success criteria verified
covered_files:
  - .planning/phases/02-section-chrome-copy/02-01-PLAN.md
  - .planning/phases/02-section-chrome-copy/02-01-SUMMARY.md
  - .planning/phases/02-section-chrome-copy/02-RENDERED-EVIDENCE.md
  - docs/mockup-spec.json
  - messages/en.json
  - messages/pt-BR.json
  - scripts/probe/phase-02-chrome.ts
  - scripts/probe/phase-04-about.ts
  - scripts/probe/phase-05-a11y.ts
  - scripts/probe/phase-06-a11y.ts
  - scripts/probe/phase-07-i18n.ts
  - scripts/probe/read-chrome.cjs
  - scripts/probe/run.cjs
  - src/components/sections/about.tsx
  - src/components/sections/contact.tsx
  - src/components/sections/experience.tsx
  - src/components/sections/footer.tsx
  - src/components/sections/projects.tsx
  - src/components/sections/skills.tsx
behavior_unverified: 0
overrides_applied: 0
gaps: []
covered_digest: "v3:sha256:3e0a7ee119bc6161d27debd3270e2e6dcd11a5798e3863da092859a63d090481"
---

# Phase 2: Section Chrome & Copy — Verification Report

**Phase Goal:** the sections lose their number-and-name eyebrows, and the pt-BR Projects heading
reads "Projetos selecionados" in that order.

**Verified:** 2026-11-02
**Status:** passed
**Method:** goal-backward against `ROADMAP.md` § Phase 2. The canonical chain was re-run from a
removed `.next` in one command, and every rendered value below comes from
`scripts/probe/read-chrome.cjs` against the two documents that build produced. Nothing is copied
from a SUMMARY.

## Goal Achievement

### Success Criteria

| # | Criterion (ROADMAP) | Status | Evidence |
|---|---------------------|--------|----------|
| 1 | No section renders an eyebrow line; the page carries zero `NN — name` strings in either locale | ✓ VERIFIED | `read-chrome.cjs` reports `nn-dash-name-matches 0` and five `text-eyebrow-in-region 0` rows in **both** documents. Sources: `phase-02-chrome` `separatorSites:0, copySites:0, messageKeys:0`; `phase-04-about` and `phase-05-a11y` each fail on any `EYEBROW_SEPARATOR` / `t('eyebrow')` / `text-eyebrow` in their section; `phase-06-a11y` reports `separators` and `eyebrowCopy` all `0` for projects, experience, contact and footer; `phase-07-i18n` reports `excluded 14` with the five `*.eyebrow` paths on it. |
| 2 | Every section still has exactly one heading, and each heading keeps the id the nav's anchor focus targets | ✓ VERIFIED | `phase-02-chrome` prints `headings {"sobre":"sobre-heading","skills":"skills-heading","projetos":"projetos-heading","experiencia":"experiencia-heading","contato":"contato-heading"}` and asserts one `<h2>` plus one `id="…-heading"` per file and all five mounts in `page.tsx`. `phase-06-a11y` reports `headings {projects:1, experience:1, contact:1, footer:0}`. Both documents carry `section-heading-ids 5/5`. The id is byte-equal to `navbar-link.tsx`'s `#<section>${ANCHOR_HEADING_SUFFIX}`. |
| 3 | The pt-BR Projects heading renders "Projetos" before "selecionados"; the English one is unchanged | ✓ VERIFIED | `read-chrome.cjs`: pt-BR `projetos-heading text "Projetos selecionados"`, `projetos-order ["Projetos","selecionados"]`; en `"Selected Projects"`, `["Selected","Projects"]`. `phase-02-chrome` prints both message pairs and asserts the JSX order inside the one `<h2 id="projetos-heading">` with exactly one `font-serif` span. |
| 4 | The canonical gate is green and `docs/mockup-spec.json` matches the shipped rows | ✓ VERIFIED | `✓ all 39 probes passed`; `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)` — unmoved. The spec diff is 3 insertions / 29 deletions: the five `sections[].eyebrow` rows and the five false prose rows left, `sections[].index`, its `anchor` column, the `eyebrow` typography role and the `eyebrow.reveal` primitive row stayed, and `phase-02-chrome` re-reads all five indices from the spec at run time. |

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | The eyebrow node is gone from all five sections | ✓ VERIFIED | Five `<p className="text-eyebrow …">` nodes deleted; `grep -rn "text-eyebrow" src/components/sections/` is empty while the eleven card/pill/nav/tile consumers remain. |
| 2 | Each removal took its dead constants | ✓ VERIFIED | Five `EYEBROW_SEPARATOR` declarations and `experience.tsx`'s `SECTION_INDEX` deleted; `phase-02-chrome` walks every file under `src/` (comment-stripped) and reports `separatorSites:0`. |
| 3 | The section index survives as data | ✓ VERIFIED | `phase-02-chrome` reads `sections[]` and prints `{"sobre":"01","skills":"02","projetos":"03","experiencia":"04","contato":"05"}`; `phase-07-dock` still compares `DOCK_SECTIONS[].index` to those rows. |
| 4 | Both locales lost the same five keys | ✓ VERIFIED | `phase-07-i18n` reports `parity true`, `keys 49`, `cover 49`, `excluded 14` — the five `*.eyebrow` paths sit on `EXCLUDED`, so a re-introduced key fails by name in either tree. |
| 5 | The type role survives | ✓ VERIFIED | `@utility text-eyebrow` untouched in `src/globals.css`; the served pt-BR document carries 94 markup carriers (a 6 / button 8 / span 62 / p 18), none inside a heading region. |
| 6 | The heading inversion was only the copy | ✓ VERIFIED | `projects.tsx` is unchanged by task 2; only `messages/pt-BR.json`'s two values moved. The probe pins the order, so a future JSX reorder still fails. |
| 7 | The spec's English Projects row was left alone | ✓ VERIFIED | `sections[id="projetos"].heading` still reads `Selected` / `Projects`, which is what the en document renders. |
| 8 | Nothing charged moved | ✓ VERIFIED | `src/lib/motion/tokens.ts` and every file under `src/lib/motion/` and `src/components/motion/` are byte-untouched; the byte line is unmoved at `61378 / 61440 / 62`; no `requestAnimationFrame(` under `src/`; the registered plugin set is still exactly `{ScrollTrigger, SplitText}`. |

### Probe clauses changed — and why

Constraint: never weaken a probe, re-express it in the same commit, and say what replaced it. Six
clauses were re-expressed; none was deleted; the suite went **38 → 39**.

| Probe · clause | Was | Now | Why it is not weaker |
|---|---|---|---|
| `phase-04-about` · group 1 (eyebrow) | The eyebrow text started with the spec's `01` + `EYEBROW_SEPARATOR`; the constant was declared exactly once; its literal was `' — '` | `count(about,'EYEBROW_SEPARATOR') === 0`, `count(about,"t('eyebrow')") === 0`, `count(about,'text-eyebrow') === 0` | The old triple proved one node with one constant; the new one proves there is none, which is V12-COPY-01's observable. Observed RED by appending the constant to `about.tsx`: `ABOUT-FAIL … still names the retired EYEBROW_SEPARATOR, measured 1`. |
| `phase-04-about` · messages block | `about.eyebrow` was required and compared to the spec's `sections[sobre].eyebrow` | the key must be **absent**; the converged spec row no longer exists | The comparison had to move or it would read `undefined`. The positive form fails on a re-introduced key in either tree. |
| `phase-05-a11y` · clause 12 | The eyebrow was a `<p>`, carried the role classes, and its template began with the spec's `02` + the constant | zero `EYEBROW_SEPARATOR` / `t('eyebrow')` / `text-eyebrow`, **and** `sections[skills].index === '02'` still required | The spec index is kept as a live reading, so the clause still guards data the dock consumes, and its printed group became `eyebrow {absent:true,specIndex:02}`. |
| `phase-06-a11y` · group 2 | Each headed section's eyebrow opened with `<p` and carried `text-eyebrow`; no second heading id | zero `text-eyebrow` per file; the "no second heading id" walk kept verbatim | The heading guard is unchanged; the eyebrow half is now an absence. |
| `phase-06-a11y` · group 3 | Exactly one `EYEBROW_SEPARATOR =` plus the `' — '` literal per headed file; zero in the footer | one loop over all four files (three shells + footer) asserting zero `EYEBROW_SEPARATOR` and zero `t('eyebrow')`; `separatorCounts` and `eyebrowCopy` both print | The footer's rule stopped being an exception and became the rule; a re-declared constant fails by file and count. |
| `phase-07-i18n` · COVER | the five `*.eyebrow` paths were coverage entries | they moved to `EXCLUDED`, which asserts absence and keeps the walk exhaustive | `COVER` shrinking alone would have gone silently green on a reintroduction; `EXCLUDED` reds it by name. |
| `phase-02-chrome` · new (39th probe) | — | Six clauses: whole-tree `EYEBROW_SEPARATOR` absence, `t('eyebrow')` absence, one `<h2>` + one id per section and five mounts, the spec indices with no `sections[].eyebrow`, the heading pair and its render order in both locales, and zero `*.eyebrow` message paths | Each clause throws a named message and each was exercised: the constant clause printed `CHROME-FAIL src/ still names the retired EYEBROW_SEPARATOR in 1 file(s): src/components/sections/about.tsx (1)`, and the heading clause printed `CHROME-FAIL messages/pt-BR.json's projects.heading is "Selecionados", expected "Projetos"` on the inverted pair. |

`phase-06-contact.ts`'s footer clause and `phase-07-dock.ts`'s separator clause were left
**byte-untouched**: both already assert a zero count and both still fail if one is declared again.

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `src/components/sections/{about,skills,projects,experience,contact}.tsx` | no eyebrow node, no separator, one `<h2>` with its id | ✓ | five removals; one `<h2>` each; ids byte-identical |
| `src/components/sections/footer.tsx` | no reference to a constant that no longer exists | ✓ | the comment now describes the footer itself |
| `messages/en.json`, `messages/pt-BR.json` | five keys removed per tree; pt-BR heading in order | ✓ | `parity true`, 49 keys both trees |
| `docs/mockup-spec.json` | the false eyebrow rows gone, the index column kept | ✓ | 3 insertions, 29 deletions |
| `scripts/probe/phase-02-chrome.ts` | the 39th probe | ✓ | registered in `run.cjs`, label `chrome` |
| `.planning/phases/02-section-chrome-copy/02-RENDERED-EVIDENCE.md` | both locales read from the served text | ✓ | 19 numbered facts + the commands + the limits |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `phase-02-chrome` | `navbar-link.tsx` | `#<section>-heading` from `ANCHOR_HEADING_SUFFIX` | ✓ WIRED | the five ids the probe asserts are the ones the nav appends to a href |
| `phase-02-chrome` | `docs/mockup-spec.json` | `sections[].index` read at run time | ✓ WIRED | printed as `{"sobre":"01",…}`; `phase-07-dock` reads the same column |
| `phase-07-i18n` | both message trees | `COVER` / `EXCLUDED` | ✓ WIRED | `excluded 14`, `cover 49`, exhaustive in both directions |
| `read-chrome.cjs` | `.next/server/app/{en,pt-BR}.html` | the gate's own build | ✓ WIRED | 270 651 B / 271 320 B, read after the chain |

### Probe Execution

| Probe | Result |
|---|---|
| `phase-02-chrome` | `eyebrow {separatorSites:0,copySites:0,messageKeys:0} headings {…5 ids…} indices {01…05} projects {en Selected/Projects, pt-BR Projetos/selecionados}` |
| `phase-03-primitives` | green, unamended — the `eyebrow.reveal` primitive row stayed, so the variant-set equality holds |
| `phase-03-budget` | `total 61378 ceiling 61440 headroom 62 (own files 8)` |
| `phase-04-about`, `phase-05-a11y`, `phase-06-a11y`, `phase-06-contact`, `phase-07-dock`, `phase-07-i18n` | green with the re-expressed clauses |
| suite | `✓ all 39 probes passed` |

### Requirements Coverage

| Requirement | Source Plan | Status | Evidence |
|---|---|---|---|
| V12-COPY-01 | 02-01 | ✓ SATISFIED | criterion 1, truths 1-2, 4-5 |
| V12-COPY-02 | 02-01 | ✓ SATISFIED | criterion 2, truth 3 |
| V12-COPY-03 | 02-01 | ✓ SATISFIED | criterion 3, truths 6-7 |

## Gaps

None open. Two recorded notes rather than gaps:

1. **`interactionArchitecture.textSystem.primitives[eyebrow.reveal]` stays in the spec.** It mirrors
   the `SplitReveal` variant union, which `phase-03-primitives` compares by set equality; retiring the
   variant would edit charged files and move the pinned byte total. Recorded in `02-CONTEXT.md` D-10
   and in `02-01-SUMMARY.md`.
2. **The eyebrow's removal shortens each section's top matter by one line.** No spacing change was
   asked for and the padding tokens are shipped and probe-read, so nothing was adjusted.

## Evidence

Canonical chain from a removed build, one command:

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
```

`tsc` (both programs) and `lint` exited 0 with no diagnostics; the build compiled and prerendered both
locales. **The first build after `rm -rf .next` exited 0 — the known no-diagnostics flake did not fire
on this run.** The probe run ended:

```
phase-02-chrome eyebrow {separatorSites:0,copySites:0,messageKeys:0} headings {"sobre":"sobre-heading","skills":"skills-heading","projetos":"projetos-heading","experiencia":"experiencia-heading","contato":"contato-heading"} indices {"sobre":"01","skills":"02","projetos":"03","experiencia":"04","contato":"05"} projects {"en":{"heading":"Selected","headingAccent":"Projects"},"pt-BR":{"heading":"Projetos","headingAccent":"selecionados"}}
phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)
✓ all 39 probes passed
```

Rendered reads of the two prerendered documents:

```
document .next/server/app/en.html      projetos-heading "Selected Projects"      nn-dash-name-matches 0  text-eyebrow-in-region 0×5  ids 5/5
document .next/server/app/pt-BR.html   projetos-heading "Projetos selecionados" nn-dash-name-matches 0  text-eyebrow-in-region 0×5  ids 5/5
```

## VERIFICATION COMPLETE

**Status:** `passed` — 4/4 success criteria, 8/8 observable truths, 0 gaps, 0 behaviour unverified.
