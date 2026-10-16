---
phase: 02-typed-data-layer-api-contract
reviewed: 2026-10-16T21:02:04Z
depth: deep
review_scope: full sweep of the phase's authored surface — 20 files under src/ (commits 06f98ba … e0400d8) plus the 7 retained probe scripts, tsconfig.probe.json, .env.example and the .gitignore negation
files_reviewed: 30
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
  critical: 1
  warning: 3
  info: 7
  total: 11
severity_buckets:
  critical: 1
  major: 3
  minor: 7
  nit: 0
status: issues_found
---

# Phase 2: Code Review Report

**Reviewed:** 2026-10-16T21:02:04Z
**Depth:** deep
**Files Reviewed:** 30
**Status:** issues_found

## Summary

The data layer is structurally sound and unusually well-documented: the contract mirrors
`../portfolio-api/docs/tasks/phase-1-entities.md` column-for-column (verified below), the
`ResumeResponse` key set and order match the backend's own `getFullResume()` destructuring and
return (`phase-4-resume-and-seed.md:22,39`), `NEXT_PUBLIC_USE_MOCK` is parsed exactly as documented
(only the literal `'false'` selects the live branch), `.env.example`'s quoted values survive
`@next/env` (quoted `'false'` resolves to `false`, measured), only one `fetch(` call exists under
`src/`, and all six retained probes were re-executed from this tree and pass.

That said, the two guards this phase leans on for its own correctness story do not do what their
comments and the closed security register say they do, and both were confirmed by execution rather
than by reading:

1. **CR-01** — `isResumePayload` claims to prevent "the accessors would hand a page an absent value
   instead of a failure" and is a type predicate over the entire nine-key `ResumeResponse`, but its
   body checks one key. A 200 carrying `{"profile":{}}` resolves as a resume and the four selectors
   return `undefined` under non-optional array types. This falsifies closed high threat T-2-21
   ("an unvalidated body throws", "the branch rejects rather than resolves") and D-17's
   "there is no `undefined`-in-data state".
2. **WR-01** — `mergeSkillsWithPresentation` documents that an unresolved key "must fail loudly
   rather than render at the origin", and closed high threat T-2-28 asserts exactly that. Because the
   lookup is a prototype-chain bracket access compared against `undefined`, `Object.prototype`
   member names (`toString`, `constructor`, `hasOwnProperty`, `valueOf`) do **not** throw: the merge
   returns a view model whose `presentation` is a *function*, so `fill`/`x`/`y`/`rotation` are all
   `undefined` — the tile renders at the origin, which is the precise failure the throw exists to
   prevent.

Beyond those two, the review records one robustness gap on the live branch (no request timeout, so
a hung endpoint never becomes the rendered failure state criterion 2 claims), one reproducibility
gap (the "retained probe harness" has no committed runner — the `@/` resolver shim exists only
inside an inline `node -e` string in the SUMMARYs), and seven informational items. Nothing in the
contract, the mock dataset, the locale resolver or the env parse is wrong: every value that the
spec or the CV supplies is asserted against its source by a probe that was executed here.

**Verification performed for this review.** `npx tsc --noEmit` (green, exit 0);
`npx tsc -p tsconfig.probe.json` (green, exit 0); all six probes executed from the compiled output
with a reconstructed `module._resolveFilename` `@/` shim — `tracer-OK`, `presentation-OK`,
`content-OK`, `criteria-OK` (under `node --conditions=react-server`), `failure-OK` (under that
condition with `NEXT_PUBLIC_USE_MOCK=false NEXT_PUBLIC_API_URL=http://127.0.0.1:9`) and
`boundary-OK` (without it); an adversarial driver against the compiled `client.js` with a stubbed
`fetch` (CR-01) and against the compiled `tiles.js` with prototype-named skills (WR-01); an
`@next/env` round-trip over `.env.example`'s literal syntax; and a contract diff against
`../portfolio-api/docs/tasks/phase-1-entities.md` and `phase-4-resume-and-seed.md`.

**Deliberate deviations re-checked and deliberately not re-litigated.** Numeric `SkillCategory.id`
vs the spec's string slug and the omitted `isVisible` (`.planning/WINDOWS.md` items 2–3, both
correct against the backend's `int PK` / no `is_visible` column — verified in the entity tables);
`projects.ts` card 04's `tagline: null` and bracketed placeholder; the scratch route's deletion; the
`grep`-false-positive family in plan verify expressions (`deferred-items.md` items 4 and 6). The
`error.tsx` copy/typography/focus-ring/heading findings belong to `02-UI-REVIEW.md` and are
cross-referenced, not duplicated.

---

## Critical Issues

### CR-01: `isResumePayload` is an unsound type predicate — a partial body resolves as a typed resume and the selectors return `undefined`

**File:** `src/lib/api/client.ts:32-40` (the guard), `:64-70` (its use), consumed at
`src/lib/api/accessors.ts:20-50`

**Issue:** The guard is declared `value is ResumeResponse` — a predicate over the whole nine-key
aggregate — but its body checks a single property:

```ts
const { profile } = value as Record<string, unknown>
return typeof profile === 'object' && profile !== null
```

`fetchResume` then does `return payload` (line 70), and the four selectors destructure keys the
payload was never checked for (`accessors.ts:21,34,41,48`) and return them under **non-optional**
return types (`Promise<Experience[]>`, `Promise<SkillCategory[]>`, `Promise<SideProject[]>`).

Confirmed by execution against the compiled module (stubbed `fetch` returning
`{ ok: true, status: 200, json: async () => ({ profile: { id: 1, name: 'x' } }) }`):

```
[BUG2] fetched: http://example.test/api/v1/resume
[BUG2] getResume() resolved with keys: [ 'profile' ]
[BUG2] getExperiences() -> undefined undefined
[BUG2] getSkills() -> undefined undefined
```

The same holds for `{"profile":{…},"skills":null}` or `{"profile":{…},"experiences":"nope"}`: the
guard passes, the predicate lies, and the first Phase 4–6 section that calls `.map()` or `.length`
on the result throws a `TypeError` from inside React's render — so the visitor gets a redacted
framework message instead of the typed `DataLayerError` this module promises.

This is not a stylistic nit: it falsifies three artefacts this phase relies on.
`client.ts:28-31` states the guard exists so "the accessors [do not] hand a page an absent value
instead of a failure (D-17)". `02-SECURITY.md:51` closes **high** threat T-2-21 as "an unvalidated
body throws" and "the branch rejects rather than resolves". `02-05-SUMMARY.md:377` records DATA-03's
branch decision as "the failure probe proves the other branch fails safely". The failure probe only
proves the *connection-refused* case; a 200 with a well-formed-but-incomplete body is the case the
guard was written for and it does not catch it.

**Fix:** check every key the accessors actually read, not one:

```ts
/** The eight array keys the selectors slice. `profile` is checked separately. */
const RESUME_ARRAY_KEYS = [
  'socialLinks', 'skills', 'experiences', 'projects',
  'education', 'languages', 'volunteering', 'githubMetrics',
] as const

function isResumePayload(value: unknown): value is ResumeResponse {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const record = value as Record<string, unknown>

  if (typeof record.profile !== 'object' || record.profile === null) {
    return false
  }

  return RESUME_ARRAY_KEYS.every((key) => Array.isArray(record[key]))
}
```

Element-level shape stays unvalidated — that is the D-14 boundary ("proven to fail safely, not
proven against real data") — but a section can no longer receive `undefined` under an array type.
If a full contract guard is preferred later, `zod@^4` is already a dependency.

---

## Warnings

### WR-01: `mergeSkillsWithPresentation` resolves its key through the prototype chain, so a prototype-named skill silently renders at the origin instead of throwing

**File:** `src/lib/presentation/tiles.ts:134-146` (lookup at `:137`, test at `:139`); the same
hazard is present in the probe at `scripts/probe/phase-02-presentation.ts:95,116`

**Issue:** `TILE_PRESENTATION` is a plain object literal typed `Record<string, TilePresentation>`,
and the merge decides "no entry" with `presentation === undefined`. A bracket lookup on a plain
object falls through to `Object.prototype`, so a key naming one of its members resolves to a
*functions* and is never `undefined`:

```ts
const presentation: TilePresentation | undefined = TILE_PRESENTATION[key]
if (presentation === undefined) { throw new Error(...) }
```

Confirmed by execution against the compiled module with `{ name, icon: null }` skills:

```
[BUG1] name="toString"       -> NO THROW; presentation typeof = function; fill=undefined; x=undefined
[BUG1] name="constructor"    -> NO THROW; presentation typeof = function; fill=undefined; x=undefined
[BUG1] name="hasOwnProperty" -> NO THROW; presentation typeof = function; fill=undefined; x=undefined
[BUG1] name="valueOf"        -> NO THROW; presentation typeof = function; fill=undefined; x=undefined
[BUG1] name="RealUnknownTile" -> threw: mergeSkillsWithPresentation: no presentation entry for key "RealUnknownTile"
```

so `fill`, `x`, `y` and `rotation` all read as `undefined` and the tile is positioned at (0, 0) —
verbatim the behaviour the docstring at `tiles.ts:126-133` and closed **high** threat T-2-28
(`02-SECURITY.md:57`, "throws a named error when a key has no entry instead of dropping the tile or
defaulting to the origin") rule out. The mock's 27 keys are all safe, so the mock path cannot show
it; the live branch's keys come from `skill.icon ?? skill.name`, i.e. from backend data, and
Phase 5 consumes this helper.

**Fix:** test ownership, not `undefined`:

```ts
if (!Object.hasOwn(TILE_PRESENTATION, key)) {
  throw new Error(
    `mergeSkillsWithPresentation: no presentation entry for key "${key}" (skill "${skill.name}")`,
  )
}

const presentation = TILE_PRESENTATION[key]
```

`Object.hasOwn` is ES2022 and green under this repo's `lib` (`esnext`). Equivalent alternatives: key
the table with `Object.create(null)`, or hold it in a `Map`. Apply the same change to the probe's
`key in TILE_PRESENTATION` (`phase-02-presentation.ts:95,116`) — there the 27 spec keys are safe, so
it is hardening rather than a live defect.

### WR-02: the live branch has no request timeout, so an unresponsive API never becomes the rendered failure state

**File:** `src/lib/api/client.ts:58`

**Issue:** `const response = await fetch(RESUME_URL)` passes no `signal`. Node's `fetch` has no
default timeout and Next.js applies none, so the two failure shapes are not equivalent: a
*connection-refused* endpoint rejects promptly and the error boundary renders (which is what
`phase-02-failure.ts` measures against port 9), while an endpoint that accepts the TCP connection
and then never responds — a plausible shape for a service behind a proxy, a paused container, or a
black-holed route — blocks the Server Component render indefinitely. In that state criterion 2's
"D-19: the assertion is the rendered error state, not a log line" never occurs: the visitor waits,
and there is no `DataLayerError` for the boundary to render.

**Fix:** bound the request with a named constant (CONVENTIONS (c)):

```ts
/** The live branch must fail visibly, so the request is bounded rather than left to hang. */
const REQUEST_TIMEOUT_MS = 5000

const response = await fetch(RESUME_URL, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
```

The existing `catch` already normalises the resulting `TimeoutError` into a `DataLayerError`; word
the wrapped detail as a timeout ("the resume request did not complete within 5000 ms") since
"could not reach the API" would be inaccurate for it (see IN-07).

### WR-03: the "retained probe harness" has no committed runner — the `@/` resolver shim exists only inside a SUMMARY command string

**File:** `scripts/probe/*.ts` (all seven), `package.json:5-11`, `tsconfig.probe.json`

**Issue:** Every probe exports `async function run()` and nothing in the repository calls it.
`scripts/` contains only the seven `.ts` files, `package.json`'s scripts are
`dev`/`build`/`start`/`lint`/`prepare`, and the only recorded invocation is an inline string in the
plans and SUMMARYs, e.g. `02-05-SUMMARY.md:138`:

```
npx tsc -p tsconfig.probe.json && node --conditions=react-server -e '<@/ shim>; require('./.next/gsd-probe/scripts/probe/phase-02-criteria.js').run()'
```

The `<@/ shim>` is elided in every reference — the actual `module._resolveFilename` override that
maps `@/x` to `.next/gsd-probe/src/x` is nowhere in the tree. (It was reconstructible for this
review, which is how all six probes were re-run, but only by guessing the mapping from
`02-01-PLAN.md:237`.) This directly weakens the phase's central evidence claim: `02-05-SUMMARY.md:96`
argues "a probe that can be re-run on the shipped tree is worth more than a rendered read on a tree
that no longer exists" — the probes are durable, but the ability to run them is not.

**Fix:** commit the runner and wire it as a script, so the probes are runnable from a clean clone:

```js
// scripts/probe/run.cjs — install the @/ resolver, then dispatch one probe by name.
const Module = require('module')
const path = require('path')
const root = process.cwd()
const resolve = Module._resolveFilename
Module._resolveFilename = function (request, ...rest) {
  return request.startsWith('@/')
    ? resolve.call(this, path.join(root, '.next/gsd-probe/src', request.slice(2)), ...rest)
    : resolve.call(this, request, ...rest)
}
require(`./phase-02-${process.argv[2]}.js`).run().then(
  () => console.log(`${process.argv[2]}-ok`),
  (error) => { console.error(error); process.exitCode = 1 },
)
```

```json
"probe": "tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs"
```

---

## Info

### IN-01: the typed error's message is a user-visible string, so `DataLayerError`'s format is a UI contract

**File:** `src/lib/api/client.ts:17-25` with `src/app/[locale]/error.tsx:39`

**Issue:** Cross-reference, not a new defect: `02-UI-REVIEW.md` priority fix 1 and
`02-SECURITY.md:101-106` both cover `error.tsx` rendering `{error.message}`, which for a
`DataLayerError` is `` `${detail} (${url})` ``. The engineering consequence neither records is the
coupling: because that template is rendered, changing `DataLayerError`'s message format is a UI
change, and the `digest` — the one production-safe handle, typed at `error.tsx:26` — is dropped.
**Fix:** when the boundary is revised (Phase 7 owns its copy), render `digest` instead of
`error.message` and treat the error-message template as internal.

### IN-02: the boundary probe asserts only the marker string, not that any failure content renders

**File:** `scripts/probe/phase-02-boundary.ts:33-37`

**Issue:** The probe's whole assertion is `markup.includes('data-error-boundary')`. That can fail
(the marker could be deleted) so it is not vacuous, but it is satisfied by an empty `<div>` carrying
the attribute — it cannot detect the regression the surface exists to prevent, i.e. the message,
`role="alert"` or the reset control disappearing. The other five probes assert content, not
presence.
**Fix:** assert the visible contract too, e.g. `markup.includes('role="alert"')`,
`markup.includes(EXPECTED_URL)` (the error message the probe already constructs) and
`markup.includes('<button')`.

### IN-03: `ResumeResponse` carries no CV/resume field, so D-12's "`ResumeResponse` surfaces the CV download" is not met by the contract

**File:** `src/types/entities.ts:202-212` with `src/hooks/use-cv-download.ts:5-14`

**Issue:** `02-CONTEXT.md:100-103` (D-12) says `ResumeResponse` surfaces the CV download and the spec
marks `data.resume.href` as `"TODO"` with the note "wire to ResumeResponse / static PDF in
/public". The shipped contract has no such field and the plan explicitly forbids adding one
(`02-02-PLAN.md:172`: "do not create a second PDF mapping, a new PDF, or a download accessor"), so
the download is reachable only through the hook's hardcoded locale→path map. That reading is
defensible and recorded, so this is not a code defect against the plans — but D-12's literal wording
is unmet, and a later phase reading only CONTEXT would look for the field.
**Fix:** record the reinterpretation where D-12 lives (or add the field when the download is wired),
so the contract's absence is a decision rather than a gap.

### IN-04: mock tables are inconsistently mutable, and the mutable ones are process-wide shared singletons

**File:** `src/lib/mock/social-links.ts:13`, `src/lib/mock/experiences.ts:56`,
`src/lib/mock/projects.ts:19` (declared `: T[]`) vs `src/lib/mock/education.ts:15`,
`languages.ts:13`, `volunteering.ts:13`, `github-metrics.ts:17`, `skills.ts:34` and
`src/lib/presentation/nav.ts:25` (declared `as const satisfies T[]`)

**Issue:** Two styles for the same kind of export. The `: T[]` modules are mutable arrays exported
from module scope and returned by reference on every call (`getMockResume()` builds a fresh object
but shares every array), so a section that sorts or splices one in place mutates the dataset for the
life of the process — while the presentation layer holds itself to the opposite standard
(`tiles.ts:130-132`, asserted non-mutating by `phase-02-presentation.ts:160-170`). Nothing is
actually mutating them today.
**Fix:** use `as const satisfies T[]` (or an explicit `readonly T[]`) for all nine resource tables,
or return copies from `getMockResume()`.

### IN-05: `accessors.ts` omits the `server-only` marker the phase's own pattern map mandates, and three client exports have no consumer

**File:** `src/lib/api/accessors.ts:1-10`, `src/lib/api/client.ts:8-10`,
`scripts/probe/phase-02-failure.ts:24-25`

**Issue:** `02-PATTERNS.md:465-467` requires `import 'server-only'` at the top of *every*
`src/lib/api/*` module so a client import fails at build time. Only `client.ts:1` carries it; the
accessors are protected transitively (they import `fetchResume`). There is no hole today, but the
guardrail the pattern describes is implicit in one file rather than stated. Separately,
`API_PATH_PREFIX` and `RESUME_PATH` (`client.ts:8-9`) are exported and imported by nothing, while
`phase-02-failure.ts:24-25` re-declares `/api/v1/resume` because the plan forbids that probe from
importing the transport module — a deliberate duplication that now exists in two places.
**Fix:** add `import 'server-only'` to `accessors.ts`; either drop the two unused exports or note
why they are public.

### IN-06: four experience rows claim `node: 'active'` while three of them carry an `endDate`

**File:** `src/lib/mock/experiences.ts:81,112,143,182` (vs `:94,125,156`)

**Issue:** Only CI&T is a current role (`endDate: null`); 8 Figure Agency, Vello and ABDOU all have
an `endDate` yet still ship `node: 'active'`, so a timeline that renders the node state from this
field shows four live nodes for three finished roles. The values are **spec-verbatim** — verified
directly: `docs/mockup-spec.json` `data.experiences.items[*].node` is
`active, active, active, active, past, past` — so this is not a transcription error and D-08
requires copying the spec. Recorded so Phase 7's timeline resolves it (node state from `endDate`, or
from the spec) instead of inheriting a silent contradiction between `node` and `endDate`.
**Fix:** decide the semantic owner of `node` when the experience section is built; if `endDate`
should win, derive `node` rather than ship it.

### IN-07: a non-JSON 200 body is reported as "could not reach the API"

**File:** `src/lib/api/client.ts:71-77`

**Issue:** The catch-all converts *any* non-`DataLayerError` into
`'the resume request could not reach the API'`. That message is right for a socket-level failure and
wrong for the two cases that already reached the API: `response.json()` throwing on a malformed or
HTML body (a 200 from a proxy/captive portal is the common shape), and a body that fails the guard
(handled earlier, at `:66-68`). Debugging a real deployment then starts from a false premise.
**Fix:** distinguish the parse failure explicitly, e.g. wrap the `response.json()` call and throw
`new DataLayerError(RESUME_URL, 'the API answered with a body that is not JSON')`.

---

## Category coverage statement (explicit)

- **Bugs — issues found.** CR-01 (the boundary guard's unsound predicate, proven by execution),
  WR-01 (prototype-chain key resolution in the merge, proven by execution), WR-02 (unbounded live
  request), IN-06 (`node`/`endDate` contradiction), IN-07 (misclassified failure). No defect was
  found in the contract's field names, types or nullability, in `ResolveLocalized`, in the
  `NEXT_PUBLIC_USE_MOCK` parse, in the aggregate's key set/order, in the 27 tile positions, or in
  the mock content's fidelity to the spec/CV.
- **Security — one critical and one major issue found, both already-declared mitigations that do not
  hold.** Closed **high** threat T-2-21 ("an unvalidated body throws") is defeated by CR-01; closed
  **high** threat T-2-28 ("instead of … defaulting to the origin") is defeated by WR-01. Both are
  mitigated by input the live branch would receive from a network peer, and both were confirmed by
  executing the shipped code. Otherwise the surface is clean: exactly one `fetch(` under `src/`,
  `server-only` on the transport module, no injection sink (`eval`/`dangerouslySetInnerHTML`/shell),
  no hardcoded secret (the only env reads are the three `NEXT_PUBLIC_*`/`GA_ID` constants, all
  defaulted), no authn/authz surface, and the one information-disclosure path (the API URL reaching
  `error.message` → the DOM) is documented and accepted at `02-SECURITY.md:101-106` — subject to
  IN-01's coupling note.
- **Code quality — issues found.** WR-03 (evidence that cannot be re-run from the tree), IN-02
  (presence-only probe assertion), IN-03 (decision/contract divergence), IN-04 (inconsistent
  mutability + shared singletons), IN-05 (implicit module guardrail, unused exports). Convention
  compliance is otherwise good: no `?:` and no `any` anywhere under `src/types/`, `metadata` is
  `Record<string, unknown>` in all three places it appears, named constants are used for the path
  prefix, the switch parse, the tile box/size and the bullet-id stride, and the UI-SPEC's
  typography/spacing findings on `error.tsx` are owned by `02-UI-REVIEW.md`.

## What this review explicitly cleared (checked and rejected)

- **Contract fidelity to the authority.** Every column of `phase-1-entities.md` §1.1–1.9 was
  compared against `src/types/entities.ts`: nullability matches for `subtitle`, `phone`,
  `avatarUrl`, `metadata`, `icon` (×2), `companyDescription`, `companyLogoUrl`, `location`,
  `endDate`, `scopeLine`, `parentId`, `tagline`, `description`, `imageUrl`, `url`, `githubUrl`,
  `institutionLogoUrl`, `endYear`, `flagIcon`, `organizationLogoUrl`, `description`; `techStack` is
  `string[]` (Postgres array); `metricValue` is `unknown` (jsonb); `Language` correctly carries **no**
  `isVisible` (the backend's `languages` table has no `is_visible` column) and `SkillCategory`
  correctly carries none either — the two `WINDOWS.md` deviations are faithful, not sloppy.
- **The aggregate's key set and order** match `getFullResume()`'s destructuring and return verbatim
  (`phase-4-resume-and-seed.md:22,39`), and both probes assert it independently.
- **`NEXT_PUBLIC_USE_MOCK`'s parse is right in both directions.** `USE_MOCK` is
  `process.env.NEXT_PUBLIC_USE_MOCK !== 'false'` (`environment.ts:8`), so unset, `''`, `'1'`,
  `'FALSE'` and malformed values all stay on the mock branch — the safe default. `.env.example`'s
  `KEY = 'value'` spacing is not a hazard: an `@next/env` round-trip over the literal file syntax
  yields `NEXT_PUBLIC_USE_MOCK === 'false'` (quotes stripped), so a human who copies the example and
  edits it to `'false'` does flip the branch. `USE_MOCK` is also read once at module scope, so two
  renders in one process cannot disagree (DATA-03).
- **`.env.example` is tracked** (`git ls-files` lists it; the `!.env.example` negation at
  `.gitignore:` after `.env*` works).
- **The single-fetch invariant holds:** `grep -rn 'fetch(' src/` → one hit
  (`client.ts:58`); zero under `src/components/` and `src/app/`; `server-only` on `client.ts:1`;
  `getResume` the only `cache(` site; four `await getResume()` projections.
- **`resolveLocalized` is correct as designed.** Its no-fallback behaviour is deliberate and the
  presentation probe's anti-fallback read (`phase-02-presentation.ts:246-264`) genuinely fails if a
  fallback is introduced — the assertion is weak against the *current* implementation but is a real
  contract test.
- **The six probes are runnable and each can fail.** All six were compiled (`tsc -p
  tsconfig.probe.json`, exit 0) and executed here; `phase-02-content.ts` compares against
  `docs/mockup-spec.json` rather than a transcription, so its 27-tile set equality, per-category
  counts (5/3/7/4/4/4), per-index slug/label/order and the merge over the real 27 all track the
  source. No probe was found that could not fail (IN-02 records the one whose assertion is narrower
  than it appears).
- **`error.tsx`'s UI defects are out of this review's scope** and are owned by `02-UI-REVIEW.md`
  (copy, typography, `rounded-sm`, the un-tokenized `ring-offset` halo, the heading-less document).
  They are not re-listed here.

---

_Reviewed: 2026-10-16T21:02:04Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: deep_
