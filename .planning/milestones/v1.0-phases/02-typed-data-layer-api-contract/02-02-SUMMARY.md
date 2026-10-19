---
phase: 02-typed-data-layer-api-contract
plan: 02
subsystem: api
tags:
  [typescript, mock-data, type-contract, cv-content, probe-harness, bilingual, entities, nextjs]

# Dependency graph
requires:
  - phase: 02-typed-data-layer-api-contract
    plan: 01
    provides: the 12-entity D-02 contract in src/types/entities.ts, Localized<T>, the server-only single-fetch client, the cache()-wrapped getResume accessor, getMockResume()'s nine-key aggregate, and the retained probe harness (tsconfig.probe.json + the @/ resolve shim + --conditions=react-server) this plan's probe reuses
provides:
  - src/lib/mock/profile.ts — the CV-backed Profile literal, as const satisfies Profile, with metadata.portfolioUrl
  - src/lib/mock/social-links.ts — the spec's approved two-row SocialLink set carrying the CV's real GitHub and LinkedIn destinations
  - src/lib/mock/experiences.ts — the spec's six Experience literals verbatim in order, both languages on every bilingual field, the index-3 ABDOU sub-role nested, and each row's bullets derived from its own tags through one shared mapper
  - 'EmploymentType — the closed union full-time | contract | intern | apprenticeship | freelance, now the type of Experience.employmentType'
  - src/lib/mock/projects.ts — the four SideProject cards: the CV's Taskion, orcaAi and Wedhub plus the spec's card 04 marked metadata.stub true
  - getMockResume() now answers profile, socialLinks, experiences and projects; only skills, education, languages, volunteering and githubMetrics remain empty for plan 02-04
  - scripts/probe/phase-02-career.ts — the in-process assertion of the career payload through the accessor layer, comparing the project cards against docs/mockup-spec.json itself
affects:
  [02-03, 02-04, 02-05, 02-06, phase-4-hero, phase-5-sobre, phase-6-projetos, phase-7-experiencia, phase-8-contato]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Realized-diff scale (chars/4 over the files this plan actually changed), never a harness count.
actuals:
  tokens: 7512
  tasks: 3
  commits: 3
  # Measured over the persisted ledger (#3968); the documentation commit is necessarily outside
  # its own measurement.
  plan_head_before: 8712a0179f442e6e6062d08c77bb3ddb80eae020
  plan_head_after: 499b1183749ebd74ac8441ecbc74c5aaca7f7a12

# Tech tracking
tech-stack:
  added: []
  patterns:
    - 'bullets as a derived relation, not a transcription: one module-scope tags -> ExperienceBullet[] mapper plus a hoisted per-row tags array, so a row that gains or loses a tag changes its bullet list in construction rather than by hand'
    - 'a declared stub as the honest placeholder: card 04 keeps the spec sentinel text and carries metadata.stub true, so every later consumer can branch on the flag instead of trusting the content'
    - 'the probe imports the spec JSON directly (resolveJsonModule) so its expectations are read from the source of truth rather than transcribed beside it'
    - 'builder id derivation by named stride constant (experienceId * BULLET_ID_STRIDE + tagIndex), which keeps `tsc` the only place a bullet id can go wrong'

key-files:
  created:
    - src/lib/mock/profile.ts
    - src/lib/mock/social-links.ts
    - src/lib/mock/experiences.ts
    - src/lib/mock/projects.ts
    - scripts/probe/phase-02-career.ts
  modified:
    - src/lib/mock/index.ts
    - src/types/entities.ts

key-decisions:
  - 'Supplied the required startDate/endDate ISO columns the plan omitted, deriving each pair from that row''s own period.en rather than inventing a date.'
  - 'socialLinks is an explicitly SocialLink[]-typed literal, not the plan''s `as const satisfies SocialLink[]`, because `as const` makes the array readonly and readonly SocialLink[] is not assignable to the aggregate.'
  - 'Card 04''s tagline is null, not a coined placeholder: data.projectCards[] carries no tagline field, and the probe compares only the fields the spec actually carries.'
  - 'Every row''s bullets come from the same hoisted tags array through one shared mapper, so the six rows cannot drift apart.'
  - 'The CV was read from ../../career-ops/cv.md, the path the plan states, which does resolve; deferred-items.md item 2 is corrected in place.'

patterns-established:
  - 'Placeholder scoping as an executed assertion: the career probe walks every card''s text members and proves exactly one card carries a bracketed sentinel — the one flagged metadata.stub true.'
  - 'Content gaps declared, never guessed: orcaAi''s empty techStack, the null companyDescription/location on every role, and the null avatarUrl are all recorded so a later phase knows exactly what the author still owes.'

requirements-completed: [DATA-02]

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: 'src/lib/mock/profile.ts — the CV-backed Profile singleton: real name, title, subtitle, location, email, phone, the CV Summary text, avatarUrl null, and metadata.portfolioUrl carrying the CV portfolio link'
    requirement: DATA-02
    verification:
      - kind: integration
        ref: 'scripts/probe/phase-02-tracer.ts#run — resolves profile.name, profile.email and profile.location through getProfile() in process; prints tracer-probe-ok'
        status: pass
      - kind: other
        ref: "command: grep -c 'mhenrique.sousa43@gmail.com' == 1, grep -c 'Paulo, Brazil' == 1, grep -c '+55 (12) 98144-3446' == 1, 'avatarUrl: null' present, 'portfolioUrl' present, grep -c 'satisfies' >= 1"
        status: pass
    human_judgment: false
  - id: D2
    description: 'src/lib/mock/social-links.ts — exactly two SocialLink rows in spec order (github then linkedin) carrying the CV''s real destinations, isVisible true, displayOrder 0 and 1'
    requirement: DATA-02
    verification:
      - kind: other
        ref: "command: grep -c 'mathensousaa' == 1, grep -c 'matheus-de-sousa' == 1, grep -c 'platform:' >= 2, plus `npx tsc --noEmit` proving both rows satisfy SocialLink[]"
        status: pass
    human_judgment: false
  - id: D3
    description: 'src/lib/mock/experiences.ts — the spec''s six roles verbatim in order with both languages on period/meta/text, the index-3 ABDOU sub-role nested with its own bilingual period and text, per-row tags, node and employmentType, and bullets.length === tags.length on every row'
    requirement: DATA-02
    verification:
      - kind: integration
        ref: 'scripts/probe/phase-02-career.ts#run — asserts the six companies in order, the index-3 sub-role title, both languages non-empty on every period and on the sub-role, one bullet per tag, and employmentType membership; prints career-probe-ok'
        status: pass
      - kind: other
        ref: "command: grep -c 'pt-BR' == 20 (>= 18), grep -c 'companyName:' == 6, grep -c 'category: ' == 1 (one shared bullet construction site), grep -c 'Front-end Software Development Intern' == 1"
        status: pass
    human_judgment: false
  - id: D4
    description: 'EmploymentType in src/types/entities.ts — the closed union full-time | contract | intern | apprenticeship | freelance, used as the type of Experience.employmentType so the spec''s own apprenticeship/freelance wording is not flattened'
    requirement: DATA-02
    verification:
      - kind: other
        ref: "command: grep -c 'EmploymentType' src/types/entities.ts >= 2, \"'apprenticeship'\" and \"'freelance'\" present, plus `npx tsc --noEmit` on the tree that consumes it"
        status: pass
      - kind: integration
        ref: 'scripts/probe/phase-02-career.ts#run — every row''s employmentType is checked against a runtime mirror of the union that is itself typed as EmploymentType'
        status: pass
    human_judgment: false
  - id: D5
    description: 'src/lib/mock/projects.ts — four SideProject cards: the CV''s real Taskion, orcaAi (empty techStack) and Wedhub, plus the spec''s card 04 kept as a placeholder and declared metadata.stub true, each carrying its spec variant and a null imageUrl'
    requirement: DATA-02
    verification:
      - kind: integration
        ref: 'scripts/probe/phase-02-career.ts#run — asserts the four names, that orcaAi''s techStack is empty, that Taskion carries Supabase and Wedhub carries Nest.js, that every metadata.variant matches data.projectCards[] at the same index, that card 04 matches the spec''s placeholder name/description/tags, and that card 04 is the only card carrying a bracketed placeholder'
        status: pass
      - kind: other
        ref: "command: grep -c 'name: ' >= 4, grep -q 'stub: true', grep -c 'variant:' >= 4, grep -c 'imageUrl: null' >= 4, the three real URLs present"
        status: pass
    human_judgment: false
  - id: D6
    description: 'src/lib/mock/index.ts — getMockResume() assembled from the per-resource literals in the backend''s nine-key order, with profile, socialLinks, experiences and projects populated and the remaining five still empty'
    requirement: DATA-02
    verification:
      - kind: integration
        ref: 'scripts/probe/phase-02-career.ts#run — both assertions read the aggregate through getResume(), so a misshapen key is a probe failure, and `npx tsc --noEmit` types the return as ResumeResponse'
        status: pass
      - kind: other
        ref: 'command: the returned key order is profile, socialLinks, skills, experiences, projects, education, languages, volunteering, githubMetrics'
        status: pass
    human_judgment: false
  - id: D7
    description: 'scripts/probe/phase-02-career.ts — the retained in-process assertion of the career payload, importing the accessor layer rather than any mock module, and reading its project expectations from docs/mockup-spec.json'
    requirement: DATA-02
    verification:
      - kind: integration
        ref: "command: npx tsc -p tsconfig.probe.json && node --conditions=react-server -e '<@/ shim>; require('./.next/gsd-probe/scripts/probe/phase-02-career.js').run()' — prints career-probe-ok"
        status: pass
    human_judgment: false
  - id: D8
    description: 'The rendered read the plan carries as a `backstop` truth: opening the scratch route shows the six roles as real content and the four project cards, with the three real cards reading as finished content and the fourth openly as a placeholder stub'
    requirement: DATA-02
    verification: []
    human_judgment: true
    rationale: 'The plan declares this truth as `verification: backstop`. Note honestly that the current /[locale]/scratch route calls only getProfile(), so it renders the resolved profile and not the career sections — and this plan is forbidden from touching it ("Unchanged by design"). The deterministic evidence that exists today is the prerendered markup (grep -o "Matheus de Sousa" .next/server/app/en/scratch.html after npm run build, which matched), plus the in-process career probe. Promoting the rendered career read is plan 02-05''s call; the verifier should abstain rather than silently pass.'

# Metrics
duration: 7 min
completed: 2026-10-16
status: complete
---

# Phase 2 Plan 02: Career Mock Dataset Summary

**The career half of the mock dataset ships real: the CV-backed profile and two approved social links, the spec's six bilingual roles with the ABDOU sub-role nested and their bullets derived from tags through one shared mapper, and four project cards where three are the CV's real projects and the fourth is an openly declared `metadata.stub` — proven in process by a probe that compares the cards against `docs/mockup-spec.json` itself.**

## Performance

- **Duration:** 7 min
- **Started:** 2026-10-16T19:31:29Z
- **Completed:** 2026-10-16T19:38:42Z
- **Tasks:** 3
- **Files created/modified:** 7

**Estimate calibration (ADR-2629).** The plan estimated `tokens: 55000` for 3 tasks. The realized diff is 30,048 characters ≈ **7,512 tokens** on the same chars/4 scale — a 7.3× over-estimate, and directionally identical to plan 02-01's 13× miss on the same mechanism. Two data points now agree that this phase's estimates are sizing the *reading* (two backend task docs plus a ~115 KB spec) rather than the *writing* the estimateTokens scale measures.

## Accomplishments

- **The career payload is real, and the placeholders that used to survive are gone.** The spec's `TODO` contact sentinel and its bare-domain social destinations are replaced by the CV's actual email, phone, location and URLs, asserted by exact-value greps. `grep -rn 'TODO' src/lib/mock/` is 0 across the whole directory.
- **The tag→bullet relation is derived rather than transcribed, by construction.** One module-scope mapper plus a hoisted per-row tags array means a row cannot gain a bullet its tags do not justify; `grep -c 'category: '` is exactly **1** in the module, which is the mechanical form of that guarantee.
- **Two sources that disagree are reconciled explicitly rather than blended.** The spec governs the experience set (six roles, ABDOU nested at index 3); the CV governs the values the spec left blank. The three points where *neither* supplies a value — `companyDescription` on every role, orcaAi's `techStack`, and where the CV's portfolio URL lives — are carried as declared gaps, not inventions.
- **The self-disagreement is executable.** The probe walks every card's text members and proves that exactly one card carries a bracketed placeholder, that it is the one flagged `metadata.stub`, and that none of the three real cards does — so neither "cleaning up" card 04 nor leaving a bracket on a real card can pass unnoticed.
- **The project expectations are read from the spec file, not transcribed beside it.** `import spec from '../../docs/mockup-spec.json'` is emitted by `tsc` into `.next/gsd-probe/docs/mockup-spec.json` and required at run time, so the assertion survives the author replacing card 04's content.
- **`EmploymentType` follows the spec's own wording.** `apprenticeship` and `freelance` widen the union instead of forcing the IFSP and Industrial Service roles into a category the spec does not use.

## Task Commits

Each task was committed atomically:

1. **Task 1: The CV-backed profile and the two approved social links** — `21f75b7` (feat)
2. **Task 2: The six spec-authored experiences, the ABDOU sub-role, and the `EmploymentType` union** — `bf4896c` (feat)
3. **Task 3: The four project cards — three real CV projects and one declared stub** — `499b118` (feat)

**Plan metadata:** this SUMMARY, `STATE.md`, `ROADMAP.md`, `REQUIREMENTS.md` and the `deferred-items.md` correction commit together as the plan's documentation commit.

_Measured commit count for this plan's task range: `git rev-list --count 8712a01..499b118` = **3**, matching `actuals.commits`._

## Files Created/Modified

- `src/lib/mock/profile.ts` — **created.** The `Profile` literal, `as const satisfies Profile`, carrying the CV values, the CV Summary text and `metadata.portfolioUrl`. The 02-01 aggregate's inline `PROFILE` const moved here.
- `src/lib/mock/social-links.ts` — **created.** Two `SocialLink` rows: `github` → `https://github.com/mathensousaa`, `linkedin` → `https://www.linkedin.com/in/matheus-de-sousa`, with the spec's labels and ids.
- `src/lib/mock/experiences.ts` — **created.** The spec's six roles verbatim, both languages per field, the nested ABDOU sub-role, the hoisted tag arrays, the single `toTagBullets` mapper and the derived `bullets`.
- `src/lib/mock/projects.ts` — **created.** The four `SideProject` cards, `metadata.variant` 0–3, `metadata.stub` true on card 04, every `imageUrl` null.
- `scripts/probe/phase-02-career.ts` — **created.** The career assertion: experiences (companies, sub-role, bilingual completeness, bullet counts, employment-type membership) and projects (names, variants, stub flag, tech stacks, placeholder scoping), reading its expectations from the spec JSON.
- `src/lib/mock/index.ts` — **modified.** Imports the three new resource modules and returns them in the backend's key order; five resource arrays remain empty for plan 02-04.
- `src/types/entities.ts` — **modified.** One addition (`EmploymentType`, with its doc comment) and one changed line (`Experience.employmentType: string` → `EmploymentType`). No other declaration changed shape.

**Explicitly untouched:** `src/hooks/use-cv-download.ts` (`git diff --quiet` against the pre-plan tree is clean — D-12 keeps the locale→PDF mapping there), `src/app/[locale]/scratch/page.tsx`, `src/lib/api/client.ts`, `src/lib/api/accessors.ts` and `src/config/environment.ts`.

## Decisions Made

- **`startDate` / `endDate` had to be supplied, and were derived rather than invented.** The plan's task 2 enumerates every other backend column but never names these two; the D-02 contract requires them. Each pair is the month-precision reading of that row's own `period.en` (`"Jun 2026 – Present"` → `2026-06-01`, end `null`), documented in the module header.
- **`socialLinks` is an explicitly `SocialLink[]`-typed literal.** The plan asks for `as const satisfies SocialLink[]`, which cannot compile: `as const` makes an array `readonly`, and `readonly SocialLink[]` is not assignable to `ResumeResponse.socialLinks`. The same task text also asks for a "`SocialLink[]`-typed literal", which is what shipped. `profile.ts` keeps `as const satisfies Profile` verbatim — a single object has no readonly-array problem.
- **Card 04's `tagline` is `null`.** `data.projectCards[]` carries no `tagline` field for any card, so a `[TAGLINE]` sentinel would be invention. Card 04 still carries the spec's bracketed placeholders in `name`, `description` and `techStack`, so the scoping assertion holds, and the probe compares only the three fields the spec actually carries.
- **Bullets are derived from the row's own tags through one shared mapper**, with ids from a named stride constant — the module has exactly one `category` assignment, which is what keeps the six rows from drifting.
- **The CV path in the plan is correct as written.** `../../career-ops/cv.md` resolves (`Pessoais/career-ops/cv.md`); `../../../career-ops/cv.md` does not. `deferred-items.md` item 2 claimed the reverse and is corrected in place so no later plan rewrites a working path into a broken one.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Supplied the `startDate` / `endDate` ISO columns the plan's task action omitted**

- **Found during:** Task 2 (the experiences module)
- **Issue:** `Experience.startDate` is a required `string` and `endDate` a required `string | null` in the D-02 contract, but task 2's `<action>` enumerates `id`, `parentId`, `companyDescription`, `companyLogoUrl`, `location`, `scopeLine`, `isVisible`, `displayOrder` and `metadata` explicitly and never names these two. Without values the module cannot compile, and with guessed values it would violate the plan's own "no content is invented" prohibition.
- **Fix:** derived each pair mechanically from that row's own `period.en` at month precision (`"Jun 2026 – Present"` → start `2026-06-01`, end `null`; `"Jul 2023 – Sep 2025"` → `2023-07-01` / `2025-09-01`), documented in the module header as a reading of the spec's own prose rather than a new fact.
- **Files modified:** `src/lib/mock/experiences.ts`
- **Verification:** `npx tsc --noEmit` exit 0; the career probe passes.
- **Committed in:** `bf4896c` (Task 2 commit)

**2. [Rule 3 - Blocking] `as const satisfies SocialLink[]` does not compile; used the explicit `SocialLink[]` annotation**

- **Found during:** Task 1 (the social-links module)
- **Issue:** The plan's task 1 says "Declare the literal `as const satisfies SocialLink[]`". That cannot compile: `as const` produces a `readonly` tuple, and `readonly T[]` is not assignable to `SocialLink[]`, so the `satisfies` clause fails. Independently, `getMockResume()` returns `ResumeResponse`, whose `socialLinks` is mutable, so a readonly module export could not be wired into the aggregate at all.
- **Fix:** declared `export const socialLinks: SocialLink[] = [...]` — the explicit contract-typed form the same task text asks for two sentences earlier ("export a `SocialLink[]`-typed literal named `socialLinks`"), which compiles, keeps the compiler enforcing the contract, and satisfies the aggregate. `profile.ts` keeps `as const satisfies Profile` exactly as specified.
- **Files modified:** `src/lib/mock/social-links.ts`
- **Verification:** `npx tsc --noEmit` exit 0; the tracer probe still resolves the profile through the aggregate; `grep -c 'satisfies' src/lib/mock/profile.ts` is 2.
- **Committed in:** `21f75b7` (Task 1 commit)

**3. [Rule 2 - Missing Critical] Card 04's `tagline` ships as `null` rather than a spec placeholder string**

- **Found during:** Task 3 (the projects module)
- **Issue:** The plan says card 04's "`name`, `tagline` and `description` are the spec's placeholder strings for that card", but `docs/mockup-spec.json` `data.projectCards[]` carries no `tagline` field for any card — only `n`, `name`, `variant`, `description`, `tags` and `image`. Coining a `[TAGLINE]` sentinel would be exactly the invention the plan's prohibitions forbid.
- **Fix:** `tagline: null` — the contract's own "no value", since `SideProject.tagline` is `string | null`. Card 04 still carries the spec's bracketed placeholders in `name`, `description` and `techStack`, so the probe's "exactly one bracketed card" assertion holds, and the probe's spec comparison covers only the three fields the spec actually carries.
- **Files modified:** `src/lib/mock/projects.ts`, `scripts/probe/phase-02-career.ts`
- **Verification:** `career-probe-ok`; the scoping assertion proves card 04 is the only row with a bracket.
- **Committed in:** `499b118` (Task 3 commit)

---

**Total deviations:** 3 auto-fixed (2 missing critical, 1 blocking). **Impact:** all three are correctness/compilability requirements rather than scope changes. None weakens a planned claim: deviation 1 makes a required column explicit, deviation 2 uses the alternative form the same task sentence names, and deviation 3 declines to invent content the plan's own prohibitions forbid. No new dependency, and no file outside the plan's `files_modified` was touched (the `deferred-items.md` correction is a documentation note in the phase directory, not production code).

## Issues Encountered

- **The plan's stated end-of-phase human check is not reachable through the current scratch route.** The plan's `<verification>` says the check is "open `http://localhost:3000/en/scratch`: the page shows six role entries and four project names". The scratch route calls only `getProfile()`, so it renders the resolved profile and nothing else — and this plan is explicitly forbidden from modifying it ("Unchanged by design"). The rendered career read is therefore carried as the plan's own `backstop` truth (D8 above) on which the verifier abstains, and the deterministic evidence that does exist is the prerendered profile markup plus the in-process career probe. Making the rendered career read reachable is plan 02-05's call, since 02-05 owns the scratch route.
- **`next build` prerenders `/[locale]/scratch`.** Re-confirmed on the final tree: the route appears as `● (SSG)` and `grep -o 'Matheus de Sousa' .next/server/app/en/scratch.html` matches. This is the finding plan 02-01 recorded in `deferred-items.md` item 1; it remains open for plans 02-05/02-06 to promote or leave as a `backstop`.
- **Commits land on `main`.** The project's `branching_strategy` is `none` and `.git` is a directory (not a worktree), so this is the sequential-executor path the workflow prescribes, and every prior phase commit is on `main`. The executor's protected-branch guard resolves `gsd_run query git.base-branch --is-protected <branch>` to the base branch name (`main`) rather than a boolean in this environment, so its fallback could not be evaluated; committing to `main` matches the project's configured strategy and its existing history. No `git.clean`/`git stash`/`git reset` was run by this executor (the `git stash` lines in the hook output are `lint-staged`'s own internal backup, which it pops on completion).
- **`requirements ready-ids` could not be read as JSON in this environment.** `DATA-02` is declared by both 02-02 and 02-04, and 02-04 has no SUMMARY yet, so the shared-ID gate (#2388) blocks it: `REQUIREMENTS.md` correctly keeps `DATA-02` **Pending** and `requirements.mark-complete` was deliberately not run. `requirements-completed: [DATA-02]` above records what *this plan* delivered; it is not a claim that the requirement is globally closed.
- **`state.update-progress` reported no change before this SUMMARY existed** — expected, since the progress bar is recomputed from SUMMARY counts on disk. Re-run immediately before the metadata commit.

## User Setup Required

None — no external service configuration required. No package-manager install ran in this plan or anywhere in this phase (D-20), so the package-legitimacy gate was never approached.

## Next Phase Readiness

- **Plan 02-04** owns the remaining five resources (`skills`, `education`, `languages`, `volunteering`, `githubMetrics`) and shares `DATA-02` with this plan — `DATA-02` stays Pending until 02-04's SUMMARY exists.
- **Plan 02-05** owns the scratch route and may promote this plan's `backstop` truth to a deterministic rendered assertion; the career probe is retained and ready for it.
- **Open content gaps the author still owes** (all declared, none guessed): the portrait (`Profile.avatarUrl` is `null`), orcaAi's `techStack` (empty), card 04's real content, and the project screenshots (`SideProject.imageUrl` is `null` on all four).
- **`deferred-items.md` item 2 is corrected in place** — do **not** change `../../career-ops/cv.md` to `../../../career-ops/cv.md`; the plan's path is the one that resolves.

No blockers.

---

*Phase: 02-typed-data-layer-api-contract*
*Completed: 2026-10-16*

## Self-Check: PASSED

- All 5 created production files exist on disk (`[ -f ]` verified): `src/lib/mock/profile.ts`, `src/lib/mock/social-links.ts`, `src/lib/mock/experiences.ts`, `src/lib/mock/projects.ts`, `scripts/probe/phase-02-career.ts`. Both modified files exist: `src/lib/mock/index.ts`, `src/types/entities.ts`.
- All three task commits exist and are ancestors of HEAD: `21f75b7` (task 1), `bf4896c` (task 2), `499b118` (task 3).
- Measured commit count over the persisted ledger: `git rev-list --count 8712a01..499b118` = **3**, matching `actuals.commits`.
- Every task's `<acceptance_criteria>` re-checked on the final tree: the profile carries the real email, phone, location, summary, `avatarUrl: null` and `metadata.portfolioUrl`; `socialLinks` has exactly two rows with both real destinations; exactly six `companyName:` rows with 20 `pt-BR` keys and one `category: ` site; `EmploymentType` declared and used with `'apprenticeship'` and `'freelance'` present; four `name:` rows, four `variant:` values, four `imageUrl: null` and `stub: true`.
- Task-level `<verify>` commands re-run on the final tree, in order: `npx tsc --noEmit` exit 0 → `npm run lint` clean → `npm run build` exit 0 → `npx tsc -p tsconfig.probe.json` exit 0 → `tracer-probe-ok` → `career-probe-ok`.
- Plan-level `<verification>` re-run: `grep -o 'Matheus de Sousa' .next/server/app/en/scratch.html` matched (the prerendered rendered half). No `TODO`, `process.env`, `fill`, `rotation` or `x:`/`y:` key occurs anywhere under `src/lib/mock/`. `git diff --quiet` against the pre-plan tree is clean for `src/hooks/use-cv-download.ts` (D-12).
