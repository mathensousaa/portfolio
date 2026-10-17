---
phase: 02-typed-data-layer-api-contract
plan: 07
subsystem: api
tags:
  [
    error-boundary,
    rendered-surface-probe,
    red-before-green,
    design-contract,
    gap-closure,
    a11y-heading,
    token-driven-focus,
  ]

# Dependency graph
requires:
  - phase: 02-typed-data-layer-api-contract
    provides: '02-06 — `src/app/[locale]/error.tsx` (the zero-import locale-segment boundary) and `scripts/probe/phase-02-boundary.ts` (the rendered-boundary probe that loads it without the `react-server` condition); 02-01 — the probe harness (`tsconfig.probe.json` + `scripts/probe/run.cjs`) this plan extends'
provides:
  - 'src/app/[locale]/error.tsx — the locale segment''s failure surface, now headed (`text-card-title-md` `<h1>`), token-driven on focus (`ring-offset-background` beside `focus:ring-offset-2`), digest-only on diagnostics (raw error text no longer rendered) and carrying a plain `<a href="/">` home affordance — still zero import statements'
  - 'scripts/probe/phase-02-boundary.ts — the executed rendered-surface assertion: exactly one `<h1>` carrying the locked role, the ring-offset class pair plus the `globals.css` theme entry, a presence-gated digest across two renders, the absent raw message/URL, and the home anchor — still run without the `react-server` condition'
  - '.planning/phases/01-foundations-design-system/01-UI-SPEC.md — the additive Phase 2 addendum that closes the contract hole `:507`/`:584` opened, giving the next out-of-flow surface (404, empty, loading) a contract to meet'
affects:
  [
    02-05,
    phase-3,
    phase-4-hero,
    phase-5-sobre,
    phase-6-projetos,
    phase-7-experiencia,
    phase-8-contato,
  ]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 3232
  tasks: 2
  commits: 2
  # Measured at SUMMARY-write time over the persisted ledger (#3968).
  plan_head_before: 72d44452f6621266a8e259729bcecb7a95468d6c
  plan_head_after: 8d4e7891d1cf1155ca3e1361f5b31454681dcd25

# Tech tracking
tech-stack:
  added: []
  patterns:
    - 'RED-before-GREEN on a rendered surface: a new probe assertion is run against the *unfixed* component first and its failure output captured, so the assertion is proven load-bearing rather than passing on the happy path'
    - 'Rendered-markup assertions as the only gate that can see an absence — a missing heading, a missing colour class, a raw message and a missing anchor are all invisible to a source grep, which is exactly why they shipped'
    - 'A rule-scoped, reason-bearing ESLint bypass as a documented decision: the one `<a href="/">` carries an inline `@next/next/no-html-link-for-pages` disable because the rule''s remedy (`next/link`) is the import the zero-dependency boundary may not take'

key-files:
  created: []
  modified:
    - src/app/[locale]/error.tsx
    - scripts/probe/phase-02-boundary.ts
    - .planning/phases/01-foundations-design-system/01-UI-SPEC.md

key-decisions:
  - 'The boundary''s heading ships `text-card-title-md` composed with `text-primary`, and its subject string is the lowercase ASCII source string `the content could not load` — chosen to be neither on the UI review''s generic-label blocklist (`Submit|Click Here|No data|No results|went wrong|try again|error occurred`) nor a name for any infrastructure.'
  - 'The leak fix is a removal, not a substitution-with-a-hidden-property: the paragraph that rendered the raw error text is deleted, and the `digest` is rendered in a paragraph that exists only when `error.digest` is present, in `text-mono-tiny text-muted-foreground`. The omitted property''s name is not spelled anywhere in the file (comments included), which is why the file''s own gate is a zero count.'
  - 'The one `<a href="/">` home affordance carries an inline, rule-scoped `// eslint-disable-next-line @next/next/no-html-link-for-pages -- next/link is an import; this file stays dependency-free`, because `next/core-web-vitals` arms the rule as an `error` and `.husky/pre-commit` runs `next lint --fix` project-wide; the bypass is exactly one rule on exactly one line, with the reason inline so it stays reviewable.'
  - 'The requested "brand accent class" is declined on the contract rather than on effort: `01-UI-SPEC.md:277-289` closes the `--tertiary` permit list at six uses, none of which is an error heading or an error control, and `:288-289` bars `--tertiary` from hairlines, borders and any focus ring — so this surface takes no accent and the brand signal is the home affordance instead.'
  - 'Task 2 (the SPEC addendum) does not gate `G-02-3`: Task 1 closes the gap in full on its own. The addendum exists so the same contract hole does not swallow the next out-of-flow surface, and it is a separate commit so the rendered fix''s diff stays one component plus one probe.'
  - 'The extended probe reads `src/globals.css` through `process.cwd()` (the runner sets every child process''s cwd to the repository root) and sets no `process.env`, keeping the ring-offset assertion differential — class pair on the element plus the theme entry the colour class resolves through — rather than a computed-style read the static renderer cannot make.'

patterns-established:
  - 'An absence is a defect: the phase''s probe suite now observes the boundary''s *quality* clauses (heading, focus colour, digest gating, home link), so a future edit that removes any of them fails a committed, executable gate'
  - 'The design contract names the surfaces it delegates: `01-UI-SPEC.md` now specifies the error surface (heading level, reused roles, surface tokens, focus rule, copy rule, home affordance), so the next 404/empty/loading state inherits a contract instead of re-inventing one'

requirements-completed: [DATA-03]

# Coverage metadata (#1602) — one entry per shipped deliverable. Drives DETERMINISTIC UAT routing.
coverage:
  - id: D1
    description: 'The locale segment''s failure state is headed, token-driven on focus, digest-only on diagnostics and offers a way home — asserted on rendered markup, and every new assertion was demonstrated RED before the fix'
    requirement: DATA-03
    verification:
      - kind: integration
        ref: 'scripts/probe/phase-02-boundary.ts#run — renders the boundary twice via createElement + renderToStaticMarkup (with and without a digest), asserting the marker, exactly one `<h1>` carrying `text-card-title-md`, both ring-offset classes plus the `globals.css` `--color-background: var(--background)` entry, the presence-gated digest, the absent raw message/URL, and the `href="/"` anchor; prints boundary-probe-ok'
        status: pass
      - kind: other
        ref: "command: tsc --noEmit + next lint + next build + npm run probe all exit 0 after clearing .next; grep gates: zero imports, zero 'error.message', >=1 heading, role/offset/digest classes, href=\"/\", the eslint bypass, data-error-boundary, reset; probe source has no process.env"
        status: pass
    human_judgment: true
    rationale: "The rendered-markup proof is automated, but it is a *static* render: it observes class attributes, not computed styles, so it cannot see the ring paint. The final confirmation that no white band paints is the UAT re-read (`/gsd-verify-work 02`) in a browser — an in-situ read the boundary, still unreachable from shipped routes (the recorded D-18/D-19 consequence), makes possible but this plan does not perform. Not performed here; recorded as not performed, never as passed."
  - id: D2
    description: 'The design contract names the error surface: a dated addendum specifying the heading rule, the reused roles (no addition to the 13-role scale), the surface tokens with the unchanged `--tertiary` list, the ring-offset colour rule with its measured reason, the no-raw-message + presence-gated-digest rule, and the home affordance'
    requirement: DATA-03
    verification:
      - kind: other
        ref: "command: grep gates over 01-UI-SPEC.md for 'Phase 2 addendum', 'ring-offset-background', 'text-card-title-md', 'I18N-01', 'is **never** used for', 'no role is added', 'digest'; and git log -1 --format=%H -- 01-UI-SPEC.md shows a commit carrying exactly one file"
        status: pass
    human_judgment: false

# Metrics
duration: ~28 min
completed: 2026-10-17
status: complete
---

# Phase 2 Plan 07: The Error Boundary's Rendered Quality and the Contract Hole It Shipped Through Summary

**UAT gap `G-02-3` is closed: the locale-segment failure state is now a *headed* document (one `text-card-title-md` `<h1>`), its focus offset resolves through the page's own `--background` instead of Tailwind's `#fff` initial value, the visitor reads the production-safe `digest` instead of the raw error text that named the internal request URL, and it offers a plain `<a href="/">` way home — with every one of those clauses now failing a committed, executable probe the moment it is removed, the assertions having been run RED against the unfixed component first.**

## Performance

- **Duration:** ~28 min (approximate — the exact start timestamp was not captured)
- **Completed:** 2026-10-17
- **Tasks:** 2
- **Files created/modified:** 3 (0 created, 3 modified)

**Estimate calibration (ADR-2629).** The plan estimated `tokens: 10000` for 2 tasks (confidence
`low`). The realized diff is 12,931 diff-characters ≈ **3,232 tokens** on the same chars/4 scale — a
~3× over-estimate, far closer than this phase's earlier plans (02-01: 3,712 vs 50,000; 02-06: 2,126
vs 32,000). The estimate billed the plan's *reading* (13 `context` references plus 13 `read_first`
files) on the *writing* scale `estimateTokens` measures; the gap narrowed here only because the
`low`-confidence estimate was already smaller.

## Accomplishments

- **The three code omissions that produced the gap are closed, markup-only.** `src/app/[locale]/error.tsx`
  gains a `text-card-title-md text-primary` `<h1>` as the error document's heading (the boundary
  *replaces* the page, so this is the document's only heading, satisfying the accessibility floor's
  "exactly one `<h1>`" as one, not zero); `ring-offset-background` beside the existing
  `focus:ring-offset-2`; the raw error paragraph replaced by a presence-gated `error.digest` in
  `text-mono-tiny`; and a plain `<a href="/">` home affordance with `rounded-full` on the control.
- **The file still declares zero import statements** and keeps its `'use client'` directive, its
  `data-error-boundary` marker, its `role="alert"` wrapper, its `<main>` landmark and its
  `reset`-wired button.
- **The phase's gate can now see an absence.** `scripts/probe/phase-02-boundary.ts` asserts all six
  statements on rendered markup, and each of the four new ones was demonstrated failing against the
  *unfixed* component (the RED output is recorded verbatim below) — so the assertions are shown to be
  load-bearing rather than passing on the happy path, exactly as `T-2-41` requires.
- **The design contract names the surface it previously delegated.** `01-UI-SPEC.md` gains an additive,
  dated Phase 2 addendum so the next out-of-flow state (404, empty, loading) inherits a contract — the
  recurrence prevention for the SPEC condition of the root cause (`T-2-42`).
- **`npm run probe` reports `✓ all 7 probes passed`** on the final tree, with `npx tsc --noEmit`,
  `npm run lint` and `npm run build` green after a cleared `.next`.

## RED-before-GREEN evidence (the anti-vacuity record)

The extended probe was run against the **unfixed** component first, per the task's step order. The
printed output was:

```
tracer-ok
career-ok
presentation-ok
content-ok
criteria-ok
failure-ok
BOUNDARY-FAIL the rendered boundary must carry exactly one <h1> (the error document has no other heading), found 0: <main class="flex min-h-svh flex-col items-center justify-center gap-6 bg-background px-6 py-24 text-center text-foreground"><div data-error-boundary="true" role="alert" class="flex max-w-prose flex-col items-center gap-6"><p class="text-muted-foreground">the resume request could not reach the API (http://127.0.0.1:9/api/v1/resume)</p><button type="button" class="rounded-sm border border-border px-4 py-2 text-foreground transition-colors hover:bg-muted focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none">Try again</button></div></main>
✗ 1/7 probe(s) failed: boundary
```

The assertion that produced it is `assertHeading` — "the rendered boundary must carry exactly one
`<h1>` … found 0" — and the rendered markup in the same line shows the raw request URL being rendered
to the visitor, which the `assertNoInternals` assertion would also have caught. Post-fix, the run
prints:

```
tracer-ok
career-ok
presentation-ok
content-ok
criteria-ok
failure-ok
boundary-ok
✓ all 7 probes passed
```

## Task Commits

Each task was committed atomically:

1. **Task 1: The rendered failure surface — heading, token-driven focus offset, digest instead of internals, home affordance, and the probe assertions that can see them** - `880cb68` (fix)
2. **Task 2: The error-surface contract row — the SPEC hole the three omissions shipped through** - `8d4e789` (docs)

**Plan metadata:** this SUMMARY, `STATE.md`, `ROADMAP.md` and `REQUIREMENTS.md` commit together as
the plan's documentation commit.

_Measured commit count for this plan's task range: `git rev-list --count 72d4445..8d4e789` = **2**._

## Files Created/Modified

- `src/app/[locale]/error.tsx` — **modified.** The locale segment's error boundary. Added: an
  `<h1 className="text-card-title-md text-primary">the content could not load</h1>` as the `role="alert"`
  wrapper's first child; a `{error.digest ? <p className="text-mono-tiny text-muted-foreground">{error.digest}</p> : null}`
  paragraph; `ring-offset-background` on the control; `rounded-full` replacing `rounded-sm`; a plain
  `<a href="/" className="text-mono-tiny text-muted-foreground underline">home</a>` behind a one-line
  justified ESLint bypass. Removed: the `<p>{error.message}</p>` render. Still **zero import
  statements**. Comments rewritten so the omitted property's name appears nowhere.
- `scripts/probe/phase-02-boundary.ts` — **modified.** Extended from a marker-only check to six
  rendered-markup assertions, rendering the boundary twice (with/without a digest) and reading
  `src/globals.css` through `process.cwd()`. Named constants for the role, the two offset classes, the
  sentinel digest, the home href and the theme entry. Sets no `process.env`. Keeps its no-`react-server`
  mode and its separation from `phase-02-failure.ts`.
- `.planning/phases/01-foundations-design-system/01-UI-SPEC.md` — **modified (additive).** The
  `Error state` row of the `## Copywriting Contract` table gains one sentence pointing at the shipped
  boundary and the addendum; a new `### Phase 2 addendum — the error surface (2026-10-17)` subsection
  records the six rules. No type role added to the 13-role scale, no change to the accent reserved
  list, no renumbering.

## Decisions Made

- **Heading role and subject string.** `text-card-title-md` (locked card-title role) composed with
  `text-primary` (cream headings on dark, `01-UI-SPEC.md:299`); the subject is the lowercase ASCII
  source string `the content could not load`, deliberately off the UI review's generic-label blocklist.
- **The leak fix is a removal, not a masked substitution.** The raw-error paragraph is deleted and the
  `digest` is rendered only when present; the omitted property's name appears nowhere in the file, so
  the file's own gate can be a zero count.
- **One rule-scoped, reason-bearing ESLint bypass.** `next/core-web-vitals` arms
  `@next/next/no-html-link-for-pages` as an `error` and `.husky/pre-commit` runs `next lint --fix`
  project-wide; the rule's remedy is `next/link`, the import the zero-dependency boundary may not take.
  The anchor therefore carries exactly one inline disable on exactly one line, with the reason after
  `--`. The href is kept as the literal `href="/"` (not a JSX expression container) so the source gate
  reports on the property it means.
- **The wrap-around `bg-background`/`text-foreground` and `focus:ring-2`/`focus:ring-ring` are kept**;
  only the missing colour class (`ring-offset-background`) and the off-system radius were changed —
  the width utility is legitimate, the omission was the defect.
- **Task 2 is a separate `docs` commit and does not gate the gap.** Task 1 closes `G-02-3` in full; the
  addendum is recurrence prevention and stays separable in history.
- **The addendum required no verification-digest action:** `01-UI-SPEC.md` is not in
  `01-VERIFICATION.md`'s `covered_files` (confirmed by reading that frontmatter), so the additive edit
  cannot stale Phase 1's verification.

## Deviations from Plan

None - plan executed exactly as written.

The component's diffs and the probe's assertions followed the plan's `<action>` step for step; the
RED step was performed before the fix as ordered; the document edit was additive plus one appended
sentence as specified. No deviation rules were triggered.

## Deliberate exclusions (stated so they are not re-raised)

**Clause (b) — the LOCALISED reset label — remains deferred, not implemented.** It is a disclosed
Phase-7 deferral recorded at `.planning/WINDOWS.md` entry #4 (`kind: stub`, `status: open`) and owned
by `D-06` / `I18N-01`: a `next-intl` import would need a provider `scripts/probe/phase-02-boundary.ts`
deliberately does not mount. The reset control still reads the hardcoded English `Try again`, and the
plan deliberately introduces **two further English source strings** (the heading's `the content could
not load` and the link's `home`) of the same class — both are Phase-7 i18n carry-overs.

**The requested "brand accent class" is declined on the contract.** `02-UAT.md`'s `missing:` list asks
for "a brand accent class and a plain `<a>` home link". The accent half is refused, not dropped:
`01-UI-SPEC.md:277-289` closes the `--tertiary` permit list at six uses — none of which is an error
heading or an error control — and `:288-289` bars `--tertiary` from hairlines, borders and any focus
ring. So this surface applies no accent token and the brand signal is the home affordance instead. The
declined element was considered and refused, not quietly omitted.

**Also not in scope** (repeated from the plan for a reader checking the SUMMARY alone): the control's
42px height against `--touch-target` (`01-UI-SPEC.md:642-643` scopes that rule from Phase 4);
`src/components/language-switcher.tsx:46`'s identical missing offset class (a pre-existing Phase-1 file
outside this phase's file set); and `global-error.tsx` (Phase 1's root-layout concern).

## Issues Encountered

- **The commits were made on `main`.** The executor protocol's Step 0 asserts HEAD is not a protected
  branch and offers `git.allow_default_branch_commits: true` as the override; this repo sets neither
  that key nor any other, and `main` is the configured base branch. But the orchestrator dispatched a
  **sequential executor on the main working tree** with the `<project_root_pin>` guard (which per
  `worktree-path-safety.md` accompanies non-worktree dispatch), `.planning/config.json` sets
  `workflow.use_worktrees: false` with `branching_strategy: none`, and all six prior plans of this
  phase committed on `main` (HEAD before this plan was `72d4445`, a `fix(02)` plan-revision commit on
  `main`). So `main` is this project's working branch by configuration, not a drift; commits were made
  there and hooks ran normally (no `--no-verify`). **Flagged for the orchestrator:** if the intent is
  that future plans carry the override, add `git.allow_default_branch_commits: true` to
  `.planning/config.json`. No recovery action was taken and no ref was rewritten.
- **`npx tsc -p tsconfig.probe.json` must stay ordered after `npm run build`** — reconfirmed: `next build`
  wipes `.next/`, and `.next/gsd-probe` lives inside it. The full chain was run in the order
  `rm -rf .next` → `tsc --noEmit` → `lint` → `build` → `probe`, end-to-end, on the final tree.
- **The UAT re-read was not performed.** The in-situ browser confirmation (no white band paints on
  focus) is the one thing this plan makes possible but does not do — the boundary is still unreachable
  from shipped routes (the recorded D-18/D-19 consequence). It is recorded as **not performed**, never
  as passed.

## Known Stubs

| Stub | File | Reason |
| ---- | ---- | ------ |
| Heading subject string `the content could not load` | `src/app/[locale]/error.tsx` | English source string pending Phase 7's chrome i18n sweep (`D-06` / `I18N-01`); a `next-intl` import would need a provider the boundary probe deliberately does not mount, and this file must stay dependency-free. Same class as WINDOWS #4. |
| Home link word `home` | `src/app/[locale]/error.tsx` | Same deferral as above — chrome copy is Phase 7's; the link is a plain `<a>` because the locale-preserving `Link` is an import this file may not take. |
| Reset control label `Try again` | `src/app/[locale]/error.tsx` | **Pre-existing** deferral, unchanged by this plan: `.planning/WINDOWS.md` entry #4 (`kind: stub`, `status: open`), owned by `D-06` / `I18N-01` (Phase 7). |

The three strings are recorded against the existing `.planning/WINDOWS.md` entry #4 rather than as new
ledger entries, per the plan's instruction — no second ledger row was opened. No other stub,
placeholder or unwired data source was introduced. The no-op `reset` in
`scripts/probe/phase-02-boundary.ts` is a test fixture, not shipped application code.

## Threat Flags

None — the plan's `<threat_model>` (T-2-40, T-2-41, T-2-42, T-2-SC) covers exactly the surface this
plan introduces. No new endpoint, auth path, file-access pattern or schema change was added beyond it,
and **no package-manager install ran** (D-20), so T-2-SC's no-install posture is intact.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

`G-02-3` is closed from this plan's side; the phase's third UAT gap now has a committed rendered gate.

- **The boundary's rendered quality is gated, not asserted in prose.** A future edit that removes the
  heading, the offset colour class, the digest gate or the home link fails
  `scripts/probe/phase-02-boundary.ts`.
- **The next out-of-flow surface has a contract.** `01-UI-SPEC.md`'s Phase 2 addendum specifies the
  error surface's heading rule, reused roles, tokens, focus rule and copy rule; the same hole applies
  to 404/empty/loading states and they can now meet it.
- **The in-situ UAT re-read is the remaining human check** (`/gsd-verify-work 02`): the boundary is
  unreachable from shipped routes until Phases 4–6 wire the data layer, so the browser confirmation
  that no white focus band paints is carried as the one `backstop` truth and was **not performed**.

No blockers.

---

*Phase: 02-typed-data-layer-api-contract*
*Completed: 2026-10-17*

## Self-Check: PASSED

- All 3 modified files exist on disk (`[ -f ]` verified): `src/app/[locale]/error.tsx`,
  `scripts/probe/phase-02-boundary.ts`, `.planning/phases/01-foundations-design-system/01-UI-SPEC.md`.
- Both task commits exist and are ancestors of HEAD: `880cb68` (task 1), `8d4e789` (task 2).
- Measured commit count over the persisted ledger: `git rev-list --count 72d4445..8d4e789` = **2**,
  matching `actuals.commits`.
- Plan-level verification re-run on the final tree: `rm -rf .next` then `npx tsc --noEmit` exit 0,
  `npm run lint` clean, `npm run build` exit 0, `npm run probe` → `✓ all 7 probes passed`.
- Every task acceptance criterion re-checked after the last edit: the boundary has zero `import`
  statements, zero occurrences of `error.message`, exactly one `<h1>` carrying `text-card-title-md`,
  both `focus:ring-offset-2` and `ring-offset-background`, a presence-gated `error.digest`, a literal
  `href="/"` with the one-line `@next/next/no-html-link-for-pages` bypass, `rounded-full`, and its
  `data-error-boundary` / `role="alert"` / `reset` / client directive all intact; the probe asserts the
  six statements, reads no `process.env` and keeps its no-`react-server` mode; the UI-SPEC edit is
  additive with the accent list's `is **never** used for` intact and its own commit carrying exactly one
  file.
- `git diff --quiet -- 'src/app/[locale]/layout.tsx'` clean (D-21) and `02-UAT.md` unmodified.
