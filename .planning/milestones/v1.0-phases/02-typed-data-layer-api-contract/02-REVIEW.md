---
phase: 02-typed-data-layer-api-contract
reviewed: 2026-10-17T11:49:02Z
depth: deep
review_scope: >-
  Re-review pass. Delta under test: gap-closure plan 02-07 (`880cb68`, `8d4e789`) — `src/app/[locale]/error.tsx`
  (headed, token-driven, digest-only boundary), `scripts/probe/phase-02-boundary.ts` (six rendered-markup
  assertions) and the additive `01-UI-SPEC.md` Phase 2 addendum. The full authored surface was re-walked:
  20 files under `src/`, the 7 retained probes, the probe runner, `tsconfig.probe.json`, `.env.example` and
  the `.gitignore` negation. `01-UI-SPEC.md` is a planning artifact and is therefore not listed in
  `files_reviewed_list` (per the workflow's planning-artifact exclusion), but its addendum was reviewed in
  full and is reported in the body.
files_reviewed: 31
files_reviewed_list:
  - ".env.example"
  - ".gitignore"
  - "scripts/probe/phase-02-boundary.ts"
  - "scripts/probe/phase-02-career.ts"
  - "scripts/probe/phase-02-content.ts"
  - "scripts/probe/phase-02-criteria.ts"
  - "scripts/probe/phase-02-failure.ts"
  - "scripts/probe/phase-02-presentation.ts"
  - "scripts/probe/phase-02-tracer.ts"
  - "scripts/probe/run.cjs"
  - "src/app/[locale]/error.tsx"
  - "src/config/environment.ts"
  - "src/lib/api/accessors.ts"
  - "src/lib/api/client.ts"
  - "src/lib/i18n/localized.ts"
  - "src/lib/mock/education.ts"
  - "src/lib/mock/experiences.ts"
  - "src/lib/mock/github-metrics.ts"
  - "src/lib/mock/index.ts"
  - "src/lib/mock/languages.ts"
  - "src/lib/mock/profile.ts"
  - "src/lib/mock/projects.ts"
  - "src/lib/mock/skills.ts"
  - "src/lib/mock/social-links.ts"
  - "src/lib/mock/volunteering.ts"
  - "src/lib/presentation/nav.ts"
  - "src/lib/presentation/tiles.ts"
  - "src/types/entities.ts"
  - "src/types/index.ts"
  - "src/types/localized.ts"
  - "tsconfig.probe.json"
findings:
  critical: 0
  warning: 3
  info: 8
  total: 11
status: issues_found
---

# Phase 2: Code Review Report

**Reviewed:** 2026-10-17T11:49:02Z
**Depth:** deep
**Files Reviewed:** 31
**Status:** issues_found

## Summary

This is a re-review of the phase's authored surface, triggered by gap-closure plan 02-07. The delta is
small and it holds up: the three defects `G-02-3` was raised for are closed in source, in the compiled
stylesheet and in the probe, and **no new critical defect was found in the changed surface**. The three
warnings and eight informational items below are a narrow residual in a fixed guard, two tooling gaps
around the phase's own harness, and the previously reported informational items re-confirmed.

**Prior findings — re-confirmed vs. already fixed (all measures re-run on this tree):**

| Prior | Verdict | Evidence measured here |
|---|---|---|
| `CR-01` guard checks only `profile` | **FIXED** | `{"profile":{}}` now rejects — executed against the compiled client: `DataLayerError: the API answered with a body that is not a resume`. The eight arrays are strictly checked (`Array.isArray` on each). A narrower hole in the same guard survives → **WR-04** |
| `WR-01` prototype-chain key lookup | **FIXED** | `tiles.ts:144` is `Object.hasOwn(TILE_PRESENTATION, key)`; `presentation-ok` in a full `npm run probe` run |
| `WR-02` unbounded live request | **FIXED** | `client.ts:96` carries `AbortSignal.timeout(RESUME_TIMEOUT_MS)`; measured here at **10004 ms** against a signal-honouring non-answering stub, message `the resume request did not answer within 10000ms (…)`. The branch is still ungated → **WR-06** |
| `WR-03` no committed probe runner | **FIXED** | `scripts/probe/run.cjs` + `"probe": "node scripts/probe/run.cjs"`; it compiles with `tsc -p tsconfig.probe.json` itself and re-runs all seven. Measured: `✓ all 7 probes passed` |
| `IN-01` `DataLayerError.message` is a UI contract | **RESOLVED** | the raw message is no longer rendered anywhere: `grep -rn "error\.message" src/` hits only `src/components/ui/field.tsx:200` (a form-errors island, unrelated). The boundary renders `error.digest` instead, so the message template is internal again |
| `IN-02` boundary probe asserted presence only | **MOSTLY RESOLVED** | five of the six clauses it named are now asserted on rendered markup (heading + role, ring-offset pair, digest gating, no internals, home href). `role="alert"` — named in the original finding — is still asserted nowhere → **IN-02** is re-reported, narrowed to that one clause |
| `IN-03` `ResumeResponse` has no CV field | **re-confirmed** | still 9 keys, no CV/href member; `use-cv-download.ts:5-14` still owns a hardcoded locale→path map |
| `IN-04` inconsistent mock mutability | **re-confirmed** | three `: T[]` tables (`social-links.ts:13`, `experiences.ts:56`, `projects.ts:19`) vs six `as const satisfies T[]` |
| `IN-05` `server-only` + unused exports | **re-confirmed** | `server-only` only on `client.ts:1`; `API_PATH_PREFIX`/`RESUME_PATH` imported nowhere (now also `RESUME_TIMEOUT_MS`) |
| `IN-06` `node: 'active'` with an `endDate` | **re-confirmed** | `experiences.ts:81,112,143,182` are `active`, and `:94,125,156` of those three carry an `endDate` |
| `IN-07` non-JSON 200 misreported | **re-confirmed** | executed: a 200 with `text/html` body yields `the resume request could not reach the API (…)` |

**Verification performed for this review (all re-run on this tree, not read from artifacts).**
`npx tsc --noEmit` → exit 0; `npm run build` → exit 0 (8/8 static pages, `/[locale]` SSG for `pt-BR`/`en`);
`npm run probe` → `✓ all 7 probes passed`; `npm run lint` → clean; `npx eslint src scripts` → **5 errors**
(WR-05); `npx prettier --check` on the changed files (IN-09); `npx eslint
--report-unused-disable-directives-severity error "src/app/[locale]/error.tsx"` → clean, proving the
line-scoped bypass is load-bearing rather than a dead comment; an adversarial driver against the compiled
`client.js` with a stubbed `fetch` (CR-01 fixed, `profile: []` accepted → WR-04, the TimeoutError branch →
WR-06, the non-JSON 200 → IN-07); a grep of the freshly built stylesheet for the classes the boundary probe
asserts; a diff of `8d4e789` against `01-UI-SPEC.md`; and a cross-check of `01-VERIFICATION.md`'s
`covered_files`.

**Newly resolved, not re-listed as findings.** `IN-01` and `IN-02` (above). Both stay in
`02-REVIEW-DISPOSITION.md` as `open` because that ledger only moves a row when a decision is recorded —
flagging it here so the disposition step can close `IN-01` and re-scope `IN-02`.

**Deliberately not re-litigated (validated, not re-reported).**

- **The `ring-offset` fix is real in the artefact that matters.** The probe asserts class strings, which
  cannot by itself prove the utility is emitted. Checked independently against the freshly built
  stylesheet (`.next/static/css/d5a5f4e579bd9ba2.css`, identical content hash after a clean rebuild):
  `.ring-offset-background{--tw-ring-offset-color:var(--background)}` and
  `.focus\:ring-offset-background:focus{…}` and `ring-offset-2:focus` are all present, so both halves of the
  asserted pair resolve to real CSS and the "white band" clause holds.
- **The addendum's "exactly one `<h1>`" claim is true, not merely asserted.** The document's survival set is
  `src/app/[locale]/layout.tsx`, which renders no heading; the only other `<h1>` in `src/` is
  `hero.tsx:11`, which lives in `page.tsx` — the subtree the boundary replaces. So the probe's isolated
  render does reflect the error document.
- **`01-UI-SPEC.md`'s edit really is additive and really is digest-neutral.** `8d4e789` touches one file,
  replaces one row line and appends one dated subsection; no role is added to the 13-role scale; zero
  `tertiary` references exist in `error.tsx`; and `01-VERIFICATION.md`'s `covered_files` list (read in full)
  does **not** include `01-UI-SPEC.md`, so the SUMMARY's claim that Phase 1's verification cannot be staled
  by this edit is accurate.
- **The line-scoped ESLint bypass is not a vacuous comment.** With
  `reportUnusedDisableDirectives` at `warn` in this config (confirmed via `--print-config`), forcing it to
  `error` produces no diagnostic, so `@next/next/no-html-link-for-pages` genuinely fires on
  `error.tsx:64` and the bypass is the reason `next lint` is green.
- **`error.tsx` still declares zero imports** (`grep -c '^import'` → 0) and depends on nothing, as its
  header claims; the boundary probes still split correctly by resolution mode (no `process.env` read in
  `phase-02-boundary.ts`; no `server-only` chain in its import graph).
- **The UI-owned `error.tsx` findings are cross-referenced, not duplicated.** The unlabelled digest, the
  locale-switching `href="/"`, `py-24`/`max-w-prose`, `Try again` on the generic-label blocklist, the
  42px control and the missing role-class gates on the digest/anchor are owned by `02-UI-REVIEW.md`
  (priorities 1–3 and its Pillar 4/5 findings). One of them is independently relevant here and is folded
  into `IN-08`'s fix suggestion rather than re-reported.

---

## Warnings

### WR-04: the `CR-01` guard still accepts an array for `profile`, so `getProfile()` can resolve with `[]` under `Promise<Profile>`

**File:** `src/lib/api/client.ts:65-78` (the guard), its use at `:104-106`, consumed at
`src/lib/api/accessors.ts:20-24`

**Issue:** `CR-01`'s fix closed the eight-array half of the guard completely, but the `profile` half is still
`typeof profile === 'object' && profile !== null` — and `typeof [] === 'object'`. A 200 body whose `profile`
is an array therefore satisfies a predicate declared `value is ResumeResponse`, and `getProfile()` hands a
page an array under a non-optional `Promise<Profile>`.

Confirmed by execution against the compiled module (stubbed `fetch`, `NEXT_PUBLIC_USE_MOCK=false`):

```
[RESOLVED] profile={} + 8 arrays (control)          -> keys=[...9 keys] profileIsArray=false
[RESOLVED] profile=[] + 8 arrays (ADVERSARIAL)      -> keys=[...9 keys] profileIsArray=true
[REJECTED] profile={} only (partial, must reject)   -> DataLayerError: … not a resume
```

The guard's own docstring (`:56-63`) states the contract it fails to enforce — "`profile` as a non-null
object" — and `02-SECURITY.md`'s closed **high** threat T-2-21 rests on the branch rejecting rather than
resolving. Note the blast radius is genuinely narrow, which is why this is a warning and not a critical: an
*empty object* `profile` is already an accepted shape by design (the failure probe's positive control at
`phase-02-failure.ts:40` uses `profile: {}`), and an array behaves the same way for property access — so
the practical difference is that a Phase-4 section reading `profile.name` gets `undefined` from a value
whose type says otherwise, without any failure surfacing. It is the same class of defect as `CR-01`, one key
wide, not a new one.

**Fix:** exclude arrays explicitly — the guard is the only place this is cheap:

```ts
if (typeof profile !== 'object' || profile === null || Array.isArray(profile)) {
  return false
}
```

Optionally assert it in `phase-02-failure.ts`'s `MALFORMED_BODIES` (`{ label: 'an array profile', body: {
profile: [], ...FULL_AGGREGATE-with-empty-arrays } }`), which is the same shape the table already uses.

### WR-05: the committed probe runner fails the repository's ESLint configuration, and the gate every plan and hook runs cannot see `scripts/` at all

**File:** `scripts/probe/run.cjs:29-32,144` (added by `8b31271`), with `eslint.config.mjs:12-14`,
`package.json:10`, `.husky/pre-commit`

**Issue:** `npx eslint src scripts` exits 1 with five `@typescript-eslint/no-require-imports` errors, all in
`run.cjs`:

```
scripts/probe/run.cjs
  29:23  error  A `require()` style import is forbidden  @typescript-eslint/no-require-imports
  30:12  error  A `require()` style import is forbidden  @typescript-eslint/no-require-imports
  31:16  error  A `require()` style import is forbidden  @typescript-eslint/no-require-imports
  32:14  error  A `require()` style import is forbidden  @typescript-eslint/no-require-imports
  144:17 error  A `require()` style import is forbidden  @typescript-eslint/no-require-imports
```

This is masked by two facts, and both are worth stating because they are the reason it shipped:

1. `npm run lint` is `next lint` with no directory arguments. Next's default set is `app`, `pages`,
   `components`, `lib`, `src` — so `scripts/` is **never linted**. Every "lint green" claim in the phase
   (`02-07-SUMMARY.md:84,140,331`, `02-05-SUMMARY.md`) is true and structurally blind to the entire probe
   harness, `run.cjs` included.
2. `eslint.config.mjs` (predating this phase — last touched in `0c33e53`/`ecb0bdf`) carries no `ignores`
   block, so `npx eslint .` cannot stand in for it either: it walks `.next/` and reports **14,809 errors
   across 116 generated files**. Of the 117 offending files, exactly one is source: `run.cjs`.

The prose in `run.cjs:1-26` explaining why each probe needs its own process is good documentation, and the
probe *sources* are type-checked (`tsconfig.json`'s `include: ["**/*.ts"]` pulls in 7 files under
`scripts/probe/`, verified with `tsc --noEmit --listFiles`). The lint gap is the tooling hole, not a design
one — but the phase's own evidence-bearing code is the least-gated code in the repository, and the first
`eslint .` in CI (which needs the `.next` ignore regardless) fails on a file this phase added.

**Fix:** two changes, in order of preference — (a) give the config a home for Node scripts and for build
output:

```js
const eslintConfig = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts"] },
  ...compat.extends("next/core-web-vitals", "next/typescript", "prettier"),
  {
    files: ["scripts/**/*.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
];
```

then widen the script — `"lint": "next lint && eslint scripts"` (or `eslint .` once the ignores above
land). Or (b) rename `run.cjs` → `run.mjs` and use ESM `import`s, which satisfies the rule as configured
with no config change (it would need `createRequire` or top-level `await import` for the dynamic probe
load at `:144`, so (a) is cheaper).

### WR-06: the `WR-02` timeout classification has no committed assertion — its only evidence is a manual measurement

**File:** `src/lib/api/client.ts:114-119` (the added branch), with `scripts/probe/phase-02-failure.ts`
(the probe that owns this branch) and `scripts/probe/run.cjs:56-61`

**Issue:** `WR-02`'s fix added a second classification to the catch — `error.name === 'TimeoutError'` →
`the resume request did not answer within ${RESUME_TIMEOUT_MS}ms` — and its disposition cites "measured at
10009ms against a real non-responding server". That measurement is not in the tree:
`grep -rn "Timeout|timeout|AbortSignal" scripts/` returns **zero** hits, and
`phase-02-failure.ts`'s five cases are three malformed 200s, one full 200, and one connection-refused
(the dead port). So the one branch this fix exists to add is the one branch no committed probe can fail.

I re-verified the branch works — the fix is real, not a claim: with a stub that honours `init.signal` and
never answers, `fetchResume()` rejects after **10004 ms** with
`DataLayerError: the resume request did not answer within 10000ms (http://127.0.0.1:9/api/v1/resume)`.
The gap is the *gate*, and it is the same class the phase treats as load-bearing everywhere else
(`T-2-41`: "a clause with no executable gate is the vacuity class this phase exists to eliminate") and the
same class `WR-03` was raised for. A future edit that collapses the two `detail` branches back into one
string — the exact regression `WR-02`'s commentary at `client.ts:114-115` warns against — is invisible.

**Fix:** add a sixth case to `phase-02-failure.ts` that covers the classification deterministically,
without paying 10 s of probe wall-clock. The catch matches on the error's `name`, so a stub that rejects
with a correctly-named error exercises the branch the abort produces:

```ts
// Case 6: the timeout classification. `AbortSignal.timeout` rejects with a DOMException whose name is
// `TimeoutError`; stubbing that name covers the branch without waiting RESUME_TIMEOUT_MS.
globalThis.fetch = (async () => {
  throw Object.assign(new Error('The operation was aborted due to timeout'), { name: 'TimeoutError' })
}) as typeof globalThis.fetch

const timedOut = await callLiveBranch()
assertTypedRejection('a hung endpoint', timedOut)

if (!(timedOut as { rejection: Error }).rejection.message.includes('did not answer within')) {
  throw new Error('a TimeoutError must be reported as a timeout, not as an unreachable API')
}
```

(If the end-to-end abort is preferred, keep the real `AbortSignal.timeout` but make `RESUME_TIMEOUT_MS`
injectable so the probe does not add 10 s to every `npm run probe`.)

---

## Info

### IN-02: the boundary probe still does not assert `role="alert"` — the one clause of the original presence-only finding that no assertion covers

**File:** `scripts/probe/phase-02-boundary.ts:159-184` (the six assertions) with
`src/app/[locale]/error.tsx:47`

**Issue:** The original `IN-02` said the probe's whole assertion was
`markup.includes('data-error-boundary')` and that it "cannot detect the regression the surface exists to
prevent, i.e. the message, `role="alert"` or the reset control disappearing". Four of those five clauses are
now covered — the message is covered by `assertNoInternals` (inverted), the digest by
`assertDigestPresence`, the control by `assertRingOffset` (which fails when no `<button>` matches at all),
the marker unchanged — and `assertHeading`/`assertHomeAffordance` add two more. `role="alert"` is not
covered by anything: `grep -rn "role=" scripts/probe/` returns zero hits.

That attribute is not decoration. `role="alert"` is the boundary's implicit `aria-live="assertive"`, and
it is the only mechanism by which a screen-reader user is told the document changed when the page is
replaced by a failure state — which is precisely the "failure must be a *rendered* state, not just a
rendered DOM" claim `D-17`/`D-19` and the addendum's rule 1 both lean on. Deleting it keeps every gate
green, which is the vacuity class the fix was built to eliminate.

**Fix:** one line, in the same shape as the existing assertions:

```ts
/** The failure must be announced, not merely painted (`error.tsx:47`). */
const ALERT_ROLE = 'role="alert"'

function assertAlertRole(markup: string): void {
  if (!markup.includes(ALERT_ROLE)) {
    fail(`the rendered boundary must announce the failure with ${ALERT_ROLE}: ${markup}`)
  }
}
```

### IN-03: `ResumeResponse` carries no CV/resume field, so `D-12`'s "`ResumeResponse` surfaces the CV download" is not met by the contract

**File:** `src/types/entities.ts:202-212` with `src/hooks/use-cv-download.ts:5-14`

**Issue:** Unchanged from the prior pass. `02-CONTEXT.md:100-103` (`D-12`) says the aggregate surfaces the
CV download; the shipped contract has nine keys and no href/filename member, so the download is reachable
only through the hook's hardcoded locale→path map. The plan explicitly forbids adding a field
(`02-02-PLAN.md:172`), so this is a recorded decision rather than a code defect against the plans — but
`D-12`'s literal wording stays unmet, and a later phase reading only `CONTEXT` will look for the field.

**Fix:** record the reinterpretation where `D-12` lives (or add the field when the download is wired and
the two locales' PDFs are known to exist).

### IN-04: mock tables are inconsistently mutable, and the mutable ones are process-wide shared singletons

**File:** `src/lib/mock/social-links.ts:13`, `experiences.ts:56`, `projects.ts:19` (declared `: T[]`) vs
`education.ts:15,38`, `languages.ts:13,28`, `volunteering.ts:13,23`, `github-metrics.ts:17`, `skills.ts:34,373`,
`profile.ts:20,33` and `src/lib/presentation/nav.ts:25,35` (declared `as const satisfies T`)

**Issue:** Unchanged. Two styles for the same kind of export. The `: T[]` modules are mutable arrays at
module scope, returned by reference on every call (`getMockResume()` builds a fresh object but shares every
array), so a section that sorts or splices one in place mutates the dataset for the life of the process —
while the presentation layer holds itself to the opposite standard (`tiles.ts:131-132`, asserted
non-mutating by `phase-02-presentation.ts`). Nothing mutates them today.

**Fix:** use `as const satisfies T[]` (or an explicit `readonly T[]`) for the three mutable tables, or
return copies from `getMockResume()`.

### IN-05: `accessors.ts` omits the `server-only` marker the phase's own pattern map mandates, and four client exports have no consumer

**File:** `src/lib/api/accessors.ts:1-3`, `src/lib/api/client.ts:8-10,19`,
`scripts/probe/phase-02-failure.ts:34-35`

**Issue:** `02-PATTERNS.md:465-467` requires `import 'server-only'` at the top of *every* `src/lib/api/*`
module so a client import fails at build time. Only `client.ts:1` carries it (verified: the only
non-comment hit under `src/`); the accessors are protected transitively, not by their own marker.
Separately, three exports have no importer anywhere: `API_PATH_PREFIX`, `RESUME_PATH` (used internally at
`:10`) and `RESUME_TIMEOUT_MS` (used at `:96,118`) — while `phase-02-failure.ts:35` re-declares
`/api/v1/resume` because the plan forbids that probe from importing the transport module, so the path now
exists in two places.

**Fix:** add `import 'server-only'` to `accessors.ts`; drop the unimported exports (keep `RESUME_URL` and
the class) or note why they are public.

### IN-06: four experience rows claim `node: 'active'` while three of them carry an `endDate`

**File:** `src/lib/mock/experiences.ts:81,112,143,182` (vs `:94,125,156`)

**Issue:** Unchanged, still spec-verbatim. Only CI&T is a current role (`endDate: null`, `:66`); 8 Figure
Agency, Vello and ABDOU carry an `endDate` yet still ship `node: 'active'`, so a timeline rendering node
state from this field shows four live nodes for three finished roles. The values match
`docs/mockup-spec.json` (`data.experiences.items[*].node` = `active, active, active, active, past, past`),
so this is faithful to the source, not a transcription error.

**Fix:** decide the semantic owner of `node` when the experience section is built; if `endDate` wins,
derive `node` rather than ship both.

### IN-07: a non-JSON 200 body is reported as "could not reach the API"

**File:** `src/lib/api/client.ts:116-119`

**Issue:** Re-confirmed by execution: a 200 whose body is HTML (a proxy or captive portal answering for the
API) makes `response.json()` throw a `SyntaxError`, which the catch-all classifies as
`the resume request could not reach the API`. The request *did* reach an API; the classification sends
debugging in the wrong direction. (The new TimeoutError branch shows the classification can be sharpened
cheaply.)

**Fix:** wrap the parse and reject with its own detail, e.g. `throw new DataLayerError(RESUME_URL, 'the API
answered with a body that is not JSON')` around `response.json()`.

### IN-08: the third clause of `assertDigestPresence` is unreachable — it can never be the clause that fails

**File:** `scripts/probe/phase-02-boundary.ts:119-135` (the clause at `:130-134`)

**Issue:** The function's three checks are, in order: `digestMarkup.includes(SENTINEL_DIGEST)` must be true,
`cleanMarkup.includes(SENTINEL_DIGEST)` must be false, and then `digestMarkup === cleanMarkup` must be
false. The third is logically implied by the first two — if one string contains a value the other does
not, the strings cannot be equal — so it is unreachable: it can never produce the failure message it
carries, and its presence suggests a differential check more independent than it is. The comment above it
("the digest is presence-gated, not unconditional") describes what the first two clauses already prove.

**Fix:** either delete the clause, or make it observe something the other two cannot — e.g. assert the
digest's rendered shape (which would also close `02-UI-REVIEW.md`'s Pillar 4 gap that no gate watches the
digest's role class):

```ts
const DIGEST_ROLE = 'text-mono-tiny'
const expectedDigest = `<p class="${DIGEST_ROLE} text-muted-foreground">${SENTINEL_DIGEST}</p>`

if (!digestMarkup.includes(expectedDigest)) {
  fail(`the digest must render inside the annotation role, alone in its paragraph: ${digestMarkup}`)
}
```

### IN-09: three committed probe files do not satisfy the repository's own Prettier configuration, and nothing checks them

**File:** `scripts/probe/run.cjs`, `scripts/probe/phase-02-criteria.ts`,
`scripts/probe/phase-02-failure.ts` (with `.prettierrc`, `package.json:13-17`)

**Issue:** `npx prettier --check` on the changed surface reports three files unformatted:

```
[warn] scripts/probe/phase-02-criteria.ts
[warn] scripts/probe/phase-02-failure.ts
[warn] scripts/probe/run.cjs
[warn] Code style issues found in 3 files.
```

`error.tsx` and `phase-02-boundary.ts` are clean, so the 02-07 delta is conformant — this is pre-existing
drift in the harness. It persists because Prettier is enforced only by the `lint-staged` rule
`"src/**/*.{ts,js,jsx,tsx}"`, and no `format`/`format:check` script exists, so `scripts/` is never
formatted and never verified. Eight files is a small surface for a rule the repo already ships.

**Fix:** `npx prettier --write "scripts/**/*"` once, and extend the `lint-staged` pattern to
`"{src,scripts}/**/*.{ts,tsx,cjs}"` (or add `"format:check": "prettier --check ."` and run it in the
pre-commit hook beside `tsc --noEmit`).

---

## Category coverage statement (explicit)

- **Bugs — one narrow defect found, and it is in code the last pass scored as fixed.** `WR-04` (a proven,
  executable counterexample to the `CR-01` guard's own documented `profile` clause). `WR-06` is a
  verification gap around a fix that demonstrably works. Nothing else was found: the contract's field
  names, types and nullability are unchanged and still match `phase-1-entities.md`; the aggregate's key set
  and order still match the backend's `getFullResume()`; `NEXT_PUBLIC_USE_MOCK`'s parse is unchanged and
  still safe-by-default; `resolveLocalized`, the 27 tile positions and the nine selector projections are
  unchanged; and the 02-07 delta introduced no defect in `error.tsx` (zero imports, zero literals, zero
  `tertiary` use, digest-only diagnostics, `href="/"` behind a load-bearing one-line bypass).
- **Security — no critical, no warning, one residual validation gap.** `WR-04` is the only trust-boundary
  item: it re-opens one clause of closed **high** threat T-2-21 for the `profile` key alone, at
  essentially the same blast radius the deliberately-loose `D-14` boundary already accepts for
  `profile: {}`. Everything else on the surface holds: exactly one `fetch(` under `src/` (`client.ts:96`),
  `server-only` on the transport module, no injection sink (`eval`/`dangerouslySetInnerHTML`/shell), no
  hardcoded secret (the only env reads are `GA_ID`, `NEXT_PUBLIC_BASE_URL`, `NEXT_PUBLIC_USE_MOCK`,
  `NEXT_PUBLIC_API_URL`, all defaulted), no authn/authz surface, no path-traversal surface (the one
  `readFileSync` is a fixed relative path under `process.cwd()`), and the raw error text — which named the
  internal request URL — **no longer renders**, which is a net security improvement over the prior pass.
- **Code quality — issues found, all low severity.** `WR-05` (a new committed file fails the repo's ESLint
  config, and `next lint` cannot see `scripts/` at all), `IN-02` (one contract attribute still ungated),
  `IN-08` (an unreachable assertion in the new probe), `IN-09` (Prettier drift in the harness), plus
  `IN-03`–`IN-07` re-confirmed. Convention compliance in the changed surface is good: named constants for
  every asserted string in the probe, a rule-scoped bypass with an inline reason, and `error.tsx` still
  free of imports and literals.

## What this review explicitly cleared (checked and rejected)

- **The 02-07 delta has no new defect.** `git show --stat 880cb68` touches only `error.tsx` and the
  boundary probe; `8d4e789` only `01-UI-SPEC.md`; `src/app/[locale]/layout.tsx` is untouched and the
  build, typecheck, lint and all seven probes pass on this tree.
- **The probe's ring-offset assertion is not vacuous** — verified against the compiled stylesheet, not
  just the class string (see the Summary).
- **The probe's "exactly one `<h1>`" claim is factually true of the rendered document**, not only of the
  isolated boundary render (see the Summary).
- **The probe is honest about its own blind spot.** It asserts markup, not computed style; the SUMMARY
  records the in-situ browser read as *not performed* rather than passed (`02-07-SUMMARY.md:87,274-277`),
  and `02-UI-REVIEW.md` performed the compiled-stylesheet read this pass. No overclaim found.
- **The six assertions can each fail.** Each was traced to a source clause it depends on, and the SUMMARY
  records the RED output from running the extended probe against the unfixed component
  (`02-07-SUMMARY.md:147-156`), which matches the component's pre-fix markup in `880cb68`. The one
  exception is the redundant third clause of `assertDigestPresence`, recorded as `IN-08`.
- **`02-07-SUMMARY.md`'s verification claims are accurate as written.** `tsc --noEmit`, `npm run lint`,
  `npm run build` and `npm run probe` all exit 0 here. The `lint` claim's *scope* is the issue, not its
  truth (`WR-05`).
- **The `01-UI-SPEC.md` addendum's six rules match the shipped component** — heading role and level,
  reused roles with no addition to the 13-role scale, the surface tokens, the ring-offset colour rule, the
  digest-only copy rule, and the home affordance all correspond to what `error.tsx` renders.
- **`error.tsx`'s UI defects are out of this review's scope** and are owned by `02-UI-REVIEW.md` (the
  unlabelled digest, the locale-switching home link, the generic `Try again` label, `py-24`/`max-w-prose`,
  the control's edge contrast, the missing role-class gates). They are cross-referenced, not re-listed.

---

_Reviewed: 2026-10-17T11:49:02Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: deep_
