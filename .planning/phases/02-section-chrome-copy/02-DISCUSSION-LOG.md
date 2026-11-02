# Phase 2: Section Chrome & Copy - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-02
**Phase:** 2-section-chrome-copy
**Areas discussed:** Eyebrow scope, Constant disposal, Locale key retirement, Pin re-expression,
Heading casing and order, Spec row disposition, Charged-path safety, Rendered evidence form

---

## Eyebrow scope

The roadmap's deliverable says "Sobre carries none", but `about.tsx:51` renders `01 — sobre`.

| Option | Description | Selected |
|--------|-------------|----------|
| Remove all five | Obey success criterion 1 and `V12-COPY-01`'s observable — zero `NN — name` strings | ✓ |
| Remove four | Follow the deliverable's parenthetical literally, leaving `01 — sobre` on the page | |
| Remove four and amend the criterion | Rewrite the roadmap to match the parenthetical | |

**User's choice:** none — the owner was unavailable; resolved from the two authoritative documents.
**Notes:** Criterion 1 and the requirement's observable both say "no section". The parenthetical is a
mis-statement of the shipped tree. Recorded as D-01.

---

## Constant disposal

| Option | Description | Selected |
|--------|-------------|----------|
| Delete the five separators and `SECTION_INDEX` | No consumer survives; a dead constant is the defect this repo has fixed before | ✓ |
| Keep them for a future eyebrow | Dead code with no reader | |
| Hoist one shared separator | Still no consumer | |

**User's choice:** none — resolved from the repo's own precedent (`footer.tsx`'s recorded "declares
no `EYEBROW_SEPARATOR`" note, and the `dock-constants.ts` no-import state after 04-01).
**Notes:** The section number survives as data in `docs/mockup-spec.json` `sections[].index` and in
`DOCK_SECTIONS[].index`, which `phase-07-dock.ts` compares to the spec row. Recorded as D-02.

---

## Locale key retirement

| Option | Description | Selected |
|--------|-------------|----------|
| Delete from both trees, move `COVER` → `EXCLUDED` | Absence becomes an assertion; a re-introduced key reds the suite by name | ✓ |
| Delete from both trees, delete the `COVER` entries | Silent — the exhaustive walk still passes if the key returns | |
| Keep the keys, render nothing | Orphaned copy, and `keysToAdd` in the spec would still list them | |

**User's choice:** none.
**Notes:** `phase-07-i18n.ts`'s `EXCLUDED` list already carries retired copy (`dock.progress`,
`experience.hint`), so the mechanism exists. Recorded as D-04.

---

## Pin re-expression

| Option | Description | Selected |
|--------|-------------|----------|
| Re-express every clause positively against the absence | Same commit as the removal; a comment names what replaced what | ✓ |
| Delete the eyebrow clauses | Loses the only guard against a reintroduced eyebrow | |
| Widen the clauses to tolerate either state | Cannot fail — a weakened probe | |

**User's choice:** none.
**Notes:** The hard constraint forbids weakening a probe. `phase-04-about`'s group 1, `phase-05-a11y`'s
clause 12 and `phase-06-a11y`'s groups 2-3 are re-expressed; a new whole-tree probe carries the
cross-cutting facts. Recorded as D-05 and D-06.

---

## Heading casing and order

| Option | Description | Selected |
|--------|-------------|----------|
| `Projetos` + `selecionados` | Matches the requirement, the roadmap goal and the nav label | ✓ |
| `projetos` + `selecionados` | Lowercase display word like `sobre`/`experi`, but the section's own name is capitalised in nav | |
| `Projetos` + `Selecionados` | Two capitals read as a sentence, not the section's display/accent pair | |

**User's choice:** none.
**Notes:** The accent half is lowercase like every neighbouring accent (`mim`, `& stack`, `ência`,
`conversar?`). The JSX order is already correct — only the two message values were inverted.
Recorded as D-07 and D-08.

---

## Spec row disposition

| Option | Description | Selected |
|--------|-------------|----------|
| Seven eyebrow rows leave; keep `sections[].index` and the type role | Only rows that are now false are touched | ✓ |
| Leave the spec alone | Violates success criterion 4 and makes `phase-04-about`'s spec comparison vacuous | |
| Rewrite the Projetos heading row to the pt-BR pair | Turns a true row (the English mockup) false for its own locale | |

**User's choice:** none.
**Notes:** `phase-05-a11y`, `phase-07-dock`, `phase-07-glass` and `phase-07-header` read
`sections[].index`/`anchor` as data, so the index column stays. Recorded as D-09 and D-10.

---

## Charged-path safety

| Option | Description | Selected |
|--------|-------------|----------|
| Nothing charged moves; byte line asserted at 61378 / 62 | Every edit is a section file, message file, probe or spec | ✓ |
| Land the removal in the motion layer | 62 B of headroom is not a budget, it is a ceiling already met | |

**User's choice:** none.
**Notes:** `src/lib/motion/tokens.ts` is byte-untouched; no plugin, no `requestAnimationFrame(`.
Recorded as D-11.

---

## Rendered evidence form

| Option | Description | Selected |
|--------|-------------|----------|
| The two prerendered documents | `.next/server/app/{en,pt-BR}.html` is the served text for both locales | ✓ |
| A Playwright run | Stronger only if the eyebrow had a client renderer — it does not | |

**User's choice:** none.
**Notes:** The eyebrow is server markup with no client renderer, so the served document is the whole
truth for both criteria. The recorded limit is that this is the served text, not a hydrated paint.
Recorded as D-12.

---

## the agent's Discretion

The owner was unavailable for the whole phase. All eight areas were resolved from `ROADMAP.md`,
`REQUIREMENTS.md` and the shipped code, and each resolution is a numbered decision in `02-CONTEXT.md`.

## Deferred Ideas

- Retiring the `text-eyebrow` type role (eleven surviving consumers).
- A spacing/rhythm pass after the eyebrow's removal (not asked for; the padding tokens are shipped
  and probe-read).
