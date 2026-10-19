# 01-05 Reconciliation Record

**Date:** 2026-10-16 · **Plan:** 01-05 (gap closure) · **Scope:** two source-document conflicts, recorded so a re-verification reads the resolution instead of re-deriving it. No placeholder string was changed; no copy decision was altered.

---

## Entry 1 — Placeholder character bound (`[ experiencia ]`)

**Conflict.** Plan 01-03 must-have truth #4 and `01-UI-SPEC.md` § `## UI Considerations` (long-text row, `7 section shells`) both state every Phase 1 string is **≤ 12 ASCII characters**. The string `[ experiencia ]` is 15 characters.

**Superseded:** the ≤12-character bound is **superseded for `[ experiencia ]`** by the binding `01-UI-SPEC.md` § `## Copywriting Contract` → "Shell placeholder copy (the actual contract)", which fixes `[ experiencia ]` verbatim for the cream shell and states its rows are "Exact strings … No variants, no translation, no casing rule".

**Resolution.** The copy table is the document's explicit, per-shell contract and is authoritative over the derived ≤12-character summary elsewhere in the same document and in plan 01-03. The observable intent behind the bound still holds: `[ experiencia ]` renders on one non-wrapping line in the `text-mono-tiny` role at the rendered size. The other five placeholders (`[ sobre ]`, `[ skills ]`, `[ projetos ]`, `[ contato ]`, `[ footer ]`) remain within the ≤12-character bound.

**No copy change was made.** The string ships byte-identical and is replaced by real copy in Phases 4–6 through the same roles. Amending plan 01-03's must-have text is out of scope (existing PLAN files are immutable here), so the authoritative-source route is the one recorded above.

---

## Entry 2 — Green-panel placeholder token

**Conflict.** `01-UI-SPEC.md` § `## Copywriting Contract` → "Shell placeholder copy (the actual contract)" gives the `skills` and `contato` placeholders the class `text-mono-tiny text-muted-foreground`, while `01-UI-SPEC.md` § `## Color` → "Contrast constraint" → "Locked rule" states `--muted-foreground` is **prohibited on green (2.03:1)** and that sub-24px secondary text on green uses `--tertiary-foreground`. `docs/CONVENTIONS.md` (b) likewise prohibits the dark-surface muted token on the green panels.

**Superseded:** the copy-table colour class for the `skills` and `contato` placeholders is **superseded by** the measured `01-UI-SPEC.md` § `## Color` → "Contrast constraint" → "Locked rule".

**Resolution.** Resolved in favour of the measured locked rule: it is explicit, derived from the literals, marked "Locked rule", and corroborated by the phase's published standard, whereas the table's colour class is a single column of a listing. Both green-shell placeholders render in the green surface's own text token, `text-tertiary-foreground`, at **5.03:1** (AA at any size). The colour of a placeholder is not "copy", so no string and no copy decision was altered. `01-UI-SPEC.md` is not edited — it is the signed contract artifact.
