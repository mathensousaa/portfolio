---
phase: 02-typed-data-layer-api-contract
plan: 03
subsystem: ui
tags:
  [typescript, presentation-layer, view-model, tile-layout, i18n, localized, nav-content, probe-harness, server-components]

# Dependency graph
requires:
  - phase: 01-foundations-design-system
    provides: the Next.js 15 / React 19 scaffold, the `@/` path alias, `docs/CONVENTIONS.md` and the husky `tsc --noEmit` + `next lint` gate this plan's tree must survive on every commit
  - phase: 02-typed-data-layer-api-contract
    provides: the 12-entity contract and `Localized<T>` from src/types/, `Locale`/`LOCALES` from src/i18n/locales, and the retained commonjs probe harness (tsconfig.probe.json + the `@/` shim + `--conditions=react-server`) this plan's comparator runs on
provides:
  - src/lib/presentation/tiles.ts — TileFill, TilePresentation, TileViewModel, the 27-entry TILE_PRESENTATION map, TILE_ORDER, BOX_WIDTH/TILE_SIZE and the single mergeSkillsWithPresentation helper
  - src/lib/i18n/localized.ts — resolveLocalized<T>, the only place a Localized<T> is indexed (D-07)
  - src/lib/presentation/nav.ts — NavItem and NAV_ITEMS, the spec's four bilingual nav items as frontend content (D-05's nav clause)
  - scripts/probe/phase-02-presentation.ts — the executed comparator of the presentation map and the nav content against docs/mockup-spec.json, plus the merge and resolver assertions
  - the structural proof of success criterion 6 — no fill/x/y/rotation field exists under src/lib/mock/ or src/types/
affects:
  [02-05, 02-06, phase-5-skills-physics-section, phase-7-header-i18n-and-metadata, phase-8-custom-cursor-cross-section-motion]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Realized-diff scale (chars/4 over the diff actually written), never a harness token count.
actuals:
  tokens: 4931
  tasks: 2
  commits: 2
  # Measured at SUMMARY-write time over the persisted ledger (#3968); the trailing
  # documentation commit is necessarily outside its own measurement.
  plan_head_before: 0b0dc1733cfa88447322737e02bcd9193bbc0cb9
  plan_head_after: 34308061f9ee26986b3b46ff9850bf84ccc0dedd

# Tech tracking
tech-stack:
  added: []
  patterns:
    - 'layout as a UI-only lookup table keyed off the approved spec: the API type carries data, the presentation map carries position, and one pure helper is the only bridge between them — so the same Skill[] payload can feed a different layout by swapping one object'
    - 'join key resolved as skill.icon ?? skill.name, because the contract field is `icon` and the spec''s `slug` is nullable for its five concept tiles — one resolution site, and an unknown key throws a named Error rather than rendering at the origin'
    - 'one pure resolver for every bilingual content field (resolveLocalized over Record<Locale, T>), with no silent locale fallback: exhaustiveness is a compile-time guarantee, so a runtime fallback would only ever hide a missing translation'
    - 'a probe that compares against the source spec JSON rather than a transcription — expectations cannot drift from docs/mockup-spec.json because they are read from it'
    - 'bilingual frontend content that is deliberately NOT a next-intl message key: D-06 keeps chrome in messages/*.json and D-05 classifies nav labels as Localized<T> content'

key-files:
  created:
    - src/lib/presentation/tiles.ts
    - src/lib/presentation/nav.ts
    - src/lib/i18n/localized.ts
    - scripts/probe/phase-02-presentation.ts
  modified: []

key-decisions:
  - 'D-13''s literal join key (`slug`) was implemented as `skill.icon ?? skill.name`: the contract''s field is `icon`, the spec''s `slug` is null for the five concept tiles (AWS, RAG, Agents, CI/CD, LLMs) and non-unique across sources, so the map is keyed by the spec''s `slug` where one exists and by the spec''s `label` where it does not. D-13''s intent (one pure helper, no component merge, layout out of the API type) is preserved rather than its spelling, and the deviation is recorded in the module header and in the plan''s must_haves.assumptions.'
  - 'The probe asserts a fresh return array and an unmutated input by identity, not by deep-equality: `mergeSkillsWithPresentation` returns `skills.map(...)`, so a reference comparison catches a future edit that switches to in-place mutation.'
  - 'The probe''s locale-sensitivity assertion is anchored to the spec''s `home` label rather than to every fixture: the spec''s `skills` label is identical in both locales (`Skills` / `Skills`), so a per-fixture "the two locales differ" assertion would fail on correct data.'
  - 'No client hook was created. D-07 permits a useLocale-backed variant "only for client leaves that genuinely resolve content in the browser"; this phase has no such leaf, so adding one would ship an unused client surface and bundle cost.'

patterns-established:
  - 'Presentation/view-model modules are server-side and directive-free, so a CommonJS probe exercises them with no browser and no server'
  - 'A negative grep across src/lib/mock/ and src/types/ is the structural form of success criterion 6 — the layout fields are proven absent from the dataset and the contract, not merely believed absent'
  - 'Probe fixtures for a not-yet-built dataset are typed plain objects, so the comparator never depends on a later plan''s artifact'

requirements-completed: [DATA-04, QUALITY-02]

# Coverage metadata (#1602) — one entry per shipped deliverable. Drives DETERMINISTIC UAT routing in verify-work.
coverage:
  - id: D1
    description: 'src/lib/presentation/tiles.ts — the UI-only tile view model: TileFill (`cream` | `ink` | `deep`), TilePresentation, TileViewModel, the 27-entry TILE_PRESENTATION map, TILE_ORDER, BOX_WIDTH (1280) / TILE_SIZE (96) and the single mergeSkillsWithPresentation helper that resolves `skill.icon ?? skill.name`, returns a fresh array in input order, never mutates its input, and throws a named Error on an unknown key'
    requirement: DATA-04
    verification:
      - kind: integration
        ref: 'scripts/probe/phase-02-presentation.ts#run — executed in process through the probe harness (node --conditions=react-server + the @/ shim); asserts 27 entries, all 27 spec tiles present by resolved key, the slug-wins and label-fallback merge cases, the fresh-array and unmutated-input properties, and the missing-key throw; prints presentation-probe-ok'
        status: pass
      - kind: other
        ref: "command: npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && the 02-03 task-1 source assertions (grep -cE ': [{] fill:' == 27, rotation/x/y >= 27 each, one `export type TileFill`, one `export type TilePresentation`, one `export function mergeSkillsWithPresentation`, BOX_WIDTH and TILE_ORDER present, the five label keys present) — all exit 0"
        status: pass
    human_judgment: false
  - id: D2
    description: 'The map is complete against the approved spec rather than transcribed — every entry''s fill, x, y and rotation is compared field by field to docs/mockup-spec.json data.skillTiles.tiles at the same index, and BOX_WIDTH/TILE_SIZE are compared to the JSON rather than to literals'
    requirement: DATA-04
    verification:
      - kind: integration
        ref: 'scripts/probe/phase-02-presentation.ts#run — assertSpecTilesCovered (27 keys, per-index field comparison naming the failing key) and assertBoxConstants (spec boxWidth/tileSize)'
        status: pass
    human_judgment: false
  - id: D3
    description: 'src/lib/i18n/localized.ts — resolveLocalized<T>(value, locale) as the only place a Localized<T> is indexed: exhaustively typed over Locale, no runtime fallback, no client directive, `Locale` imported from its single home and neither `Locale` nor `LOCALES` redeclared, and no reference from src/lib/mock/'
    requirement: DATA-04
    verification:
      - kind: integration
        ref: 'scripts/probe/phase-02-presentation.ts#run — assertResolveLocalized resolves the nav labels and the spec''s own data.nav labels in both locales and asserts each locale returns its own string for the spec''s `home` label (an anti-fallback read)'
        status: pass
      - kind: other
        ref: "command: grep -c 'export function resolveLocalized' == 1 && grep -c '@/i18n/locales' == 1 && grep -c 'export const LOCALES' == 0 && grep -c 'export type Locale' == 0 && grep -c 'use client' == 0"
        status: pass
    human_judgment: false
  - id: D4
    description: 'src/lib/presentation/nav.ts — NavItem and NAV_ITEMS with the spec''s four items in the spec''s order (home, skills, projects, experience), each carrying both languages non-empty, the spec''s href and the spec''s width, typed `as const satisfies NavItem[]`; nav is frontend content and is not part of ResumeResponse, so it carries no accessor and no next-intl message key'
    requirement: DATA-04
    verification:
      - kind: integration
        ref: 'scripts/probe/phase-02-presentation.ts#run — assertNavItems compares every item''s id, href and width to docs/mockup-spec.json data.nav at the same index and asserts both locales are non-empty'
        status: pass
      - kind: other
        ref: "command: grep -c 'label: {' >= 4 && grep -cE 'width: [0-9]' >= 4 && grep -q \"'#experiencia'\" && grep -q \"'pt-BR'\" && grep -q 'satisfies NavItem' && grep -rn 'NAV_ITEMS|resolveLocalized' src/lib/mock/ is empty"
        status: pass
    human_judgment: false
  - id: D5
    description: 'The criterion-6 read that no probe can honestly claim: a human swapping TILE_PRESENTATION for a different map sees the same skill data laid out differently, with zero change to src/lib/mock/ or src/types/ — the same response feeding a different layout'
    verification: []
    human_judgment: true
    rationale: 'The structural half (every layout field lives in the UI-only module; the negative grep proves neither the dataset nor the contract carries one) is proven here. The visual half is a rendered read the in-process CommonJS probe cannot make: it runs the presentation layer outside React and asserts no component renders a merged tile. The plan carries it as a `verification: backstop` truth and plan 02-05 renders the merged view model on the scratch surface; the phase-level argument is assembled there.'

# Metrics
duration: 6 min
completed: 2026-10-16
status: complete
---

# Phase 2 Plan 03: UI-Only Tile Presentation Layer & Content-Locale Resolver Summary

**The 27 tiles' `fill`/`x`/`y`/`rotation` live in one UI-only module keyed off the approved spec behind a single failing-loud merge helper, beside the one pure `Localized<T>` resolver and the spec's four bilingual nav items — every value compared to `docs/mockup-spec.json` in process, and the layout proven absent from both the dataset and the contract.**

## Performance

- **Duration:** 6 min
- **Started:** 2026-10-16T19:44:37Z
- **Completed:** 2026-10-16T19:50:27Z
- **Tasks:** 2
- **Files created/modified:** 4

**Estimate calibration (ADR-2629).** The plan estimated `tokens: 50000` (confidence: low) for 2 tasks. The realized diff is 19,725 characters ≈ **4,931 tokens** on the same chars/4 scale — a ~10× over-estimate, consistent with plan 02-01's ~13× miss and with the same likely cause: the estimate is counting the *reading* (a 94 KB spec, five planning documents, eight source files) rather than the *writing* the scale measures. Two data points in the same direction now suggest the `low`-confidence estimates in this phase are systematically high by roughly an order of magnitude.

## Accomplishments

- **Success criterion 6 is proven structurally, before any section exists.** Every layout field lives in `src/lib/presentation/tiles.ts`, and `grep -rnE 'fill|rotation' src/lib/mock/ src/types/` returns **zero lines** — the dataset and the contract are provably free of position, so the same `Skill[]` payload can feed a different layout by swapping one table.
- **The 27 seeded positions are the spec's, not a transcription.** The comparator imports `docs/mockup-spec.json` and compares each entry's `fill`, `x`, `y` and `rotation` field by field at the matching index, naming the failing key on a mismatch; `BOX_WIDTH` and `TILE_SIZE` are compared to the JSON rather than to literals.
- **One merge, and it fails loudly.** `mergeSkillsWithPresentation` is the single bridge: it resolves `skill.icon ?? skill.name`, returns a fresh array in input order, never mutates its input, and throws an `Error` naming the key when an entry is missing — so a tile can never silently render at the origin or inherit another tile's coordinates. The probe proves the slug-wins case, the label-fallback case (`AWS`), the fresh-array and unmutated-input properties, and the missing-key throw.
- **One resolver is the only place a `Localized<T>` is indexed.** `resolveLocalized` is exhaustive over `Locale` at compile time, has **no runtime fallback** (a fallback would serve the wrong language and hide a missing translation), imports `Locale` from its single home rather than redeclaring it, and carries no client directive. Zero occurrences of `['pt-BR']` exist under `src/components/` or `src/app/`.
- **The spec's four bilingual nav items ship as frontend content**, with both languages, the spec's `href` and the spec's `width`, proven against the spec's `data.nav` by id, anchor and width — and deliberately not moved into `messages/*.json` (D-06 keeps chrome there; D-05 classifies nav `label` as content).
- **The D-13 join-key deviation is recorded, not silent.** The module header, the plan's `must_haves.assumptions` and `key-decisions` above all state that D-13's literal `slug` became `skill.icon ?? skill.name` because the contract's field is `icon` and the spec's `slug` is `null` for its five concept tiles.

## Task Commits

Each task was committed atomically:

1. **Task 1: The UI-only tile presentation layer — 27 seeded entries, the view model, and the single merge helper** — `eb6f7fa` (feat)
2. **Task 2: The content-locale resolver and the spec's four bilingual nav items** — `3430806` (feat)

**Plan metadata:** this SUMMARY, `STATE.md`, `ROADMAP.md` and `REQUIREMENTS.md` commit together as the plan's documentation commit.

_Measured commit count for this plan's task range: `git rev-list --count 0b0dc17..3430806` = **2**._

## Files Created/Modified

- `src/lib/presentation/tiles.ts` — **created.** `TileFill` (`'cream' | 'ink' | 'deep'`), `TilePresentation`, `TileViewModel`, the 27-entry `TILE_PRESENTATION` map in the spec's tile order (keyed by the spec's `slug`, by the spec's `label` for the five null-slug tiles), `TILE_ORDER`, `BOX_WIDTH` (1280), `TILE_SIZE` (96), and `mergeSkillsWithPresentation`. Type-only import of `Skill` from `@/types/entities`, so the module has no runtime dependency on the contract.
- `src/lib/presentation/nav.ts` — **created.** `NavItem` (`{ id, label: Localized<string>, href, width }`) and `NAV_ITEMS` as `const … satisfies NavItem[]` with the spec's four items verbatim.
- `src/lib/i18n/localized.ts` — **created.** `resolveLocalized<T>(value, locale): T`, returning `value[locale]`.
- `scripts/probe/phase-02-presentation.ts` — **created, then extended additively in task 2.** `run()` asserts the map against the spec, the tile order, the box constants, the merge (three cases), the resolver in both locales, and the four nav items against the spec.

## Decisions Made

- **D-13's join key implemented as `skill.icon ?? skill.name`** — see `key-decisions` and the module header. The spec's `slug` is `null` for AWS, RAG, Agents, CI/CD and LLMs, and the contract's field is `icon`; the map keys by the spec's `slug` where it exists and by its `label` where it does not.
- **The probe compares against `docs/mockup-spec.json`, never against a transcription.** Expectations are read from the source, so the assertion survives the author editing the spec.
- **Fixture skills are typed plain objects**, so the comparator never depends on plan 02-04's dataset (which does not exist at this wave).
- **No client hook.** D-07 permits a `useLocale`-backed variant only for client leaves that genuinely resolve content in the browser; none exists yet, so adding one would ship an unused client surface.
- **The resolver's guarantee is a compile-time one, stated as such.** `Localized<T>` is `Record<Locale, T>`, so both keys are present by construction and no runtime fallback is needed — which is precisely why one must not be added.

## Deviations from Plan

None - plan executed exactly as written.

The only mid-task course-correction was internal to the probe and was fixed before the task was committed (see Issues Encountered). The plan's `as const satisfies NavItem[]` instruction was verified to compile against TypeScript 5.9.3 before it was written, so it shipped as specified rather than being re-spelled.

## Issues Encountered

- **The spec's `skills` nav label is identical in both locales, which falsified a stronger reading of the resolver assertion.** The plan asks the probe to resolve "each label in both locales"; a first draft additionally asserted that *every* fixture carries two different strings, and it failed on correct data (`messages`-independent: the spec's `data.nav[1].label` is `Skills`/`Skills`). The assertion was re-anchored to the spec's `home` label (`Início`/`Home`), which is genuinely locale-sensitive, so the anti-fallback property is still proven without asserting something false. Recorded because a later plan writing a similar bilingual assertion would hit the same wall — `Skills` is legitimately the same word in both languages.
- **`messages/pt-BR.json` already contains `Início` and `Projetos` as pre-existing chrome keys** (`pt-BR.json:22`, `:24`, `:29`), and this plan touched no message file (`git status --short messages/` is empty). The plan's prohibition is that nav labels must not be *moved into* `messages/*.json`; a future grep for nav-label duplication will therefore false-positive on the scaffold's existing chrome and should assert on the diff or on the file's mtime rather than on the string alone. Worth knowing for plan 02-06 and Phase 7 (I18N-01).
- **`src/types/index.ts` does not exist**, so the acceptance criterion "`src/types/index.ts` is unmodified by this plan" is satisfied trivially. The contract barrel is plan 02-06's artifact (per ROADMAP); this plan creates no barrel and exports both view-model types from the presentation layer, which is what D-13 requires.
- **`gsd_run check evaluation-scope --plan 02-03 --commits-only` is unavailable in this SDK build** (`{"ok":false,"reason":"sdk_unknown_command"}`; the available `check` subcommands do not include it). The self-check therefore used the persisted plan ledger instead (`git rev-list --count 0b0dc17..3430806` = 2), which is the same instrument this SUMMARY's `actuals.commits` is measured with. Not a defect in the plan or the code.
- **`.planning/milestone.lock` is untracked and not gitignored.** It is a GSD session lock (`{phase, session, pid, updated_at}`) written by the orchestrator, it was already untracked before this plan started, and it is outside this plan's scope. Left alone deliberately; noted here so a later cleanup can decide whether it belongs in `.gitignore`.

## User Setup Required

None - no external service configuration required. No package-manager install ran in this plan (D-20 / T-2-SC), so the package-legitimacy gate was never approached; every module imports only from `@/`, and the probe additionally reads `docs/mockup-spec.json`. `package.json` and `pnpm-lock.yaml` are unmodified.

## Threat Flags

None. No new network endpoint, auth path, file-access pattern or trust-boundary schema change was introduced. The two modules are pure, server-side and directive-free, and this plan adds no dependency.

The plan's own STRIDE register was honoured: **T-2-28** (map tampering / mis-keying) is mitigated by the 27-key completeness assertion, the per-index spec comparison, the two merge-key cases and the missing-key throw; **T-2-29** (locale spoofing) by the single no-fallback resolver plus the both-locales and anti-fallback reads; **T-2-30** (nav content tampering) by the spec comparison of all four items' ids, anchors and widths plus the non-empty both-locales check; **T-2-SC** (supply chain) by the no-install posture, which held.

## Next Phase Readiness

Wave 3 can start:

- **02-04** builds the six skill categories with all 27 tiles nested, plus the four remaining CV resources. It writes `src/lib/mock/skills.ts` and must keep the tiles' `fill`/`x`/`y`/`rotation` **out** of that file — `TILE_PRESENTATION` in `src/lib/presentation/tiles.ts` already owns them, and the negative grep is the plan's own acceptance check. Its probe fixtures can import `@/lib/presentation/tiles` if it wants to prove the tile set reconciles with the skill set.
- **02-06** owns the contract barrel (`src/types/index.ts`) — it does not exist yet, and the two new view-model types deliberately stay in the presentation layer rather than joining the API barrel (D-13).
- **02-05** renders the merged view model on the scratch surface; it owns the rendered half of the criterion-6 read that this plan carries as a `backstop` truth (`coverage` D5).
- **Phase 5** reads `TILE_PRESENTATION`, `TILE_ORDER`, `BOX_WIDTH` and `TILE_SIZE` from this module and must call `mergeSkillsWithPresentation` rather than merging itself — the probe's fresh-array and unmutated-input assertions are what keep that contract honest.
- **Phase 7** consumes `NAV_ITEMS` (four items, spec `width` per pill) and `resolveLocalized`; the nav labels must stay in this module and must **not** be moved into `messages/*.json`, which already carries unrelated `Início`/`Projetos` chrome keys.

No blockers.

---

*Phase: 02-typed-data-layer-api-contract*
*Completed: 2026-10-16*

## Self-Check: PASSED

- All 4 created files exist on disk (`[ -f ]` verified): `src/lib/presentation/tiles.ts`, `src/lib/presentation/nav.ts`, `src/lib/i18n/localized.ts`, `scripts/probe/phase-02-presentation.ts`.
- Both task commits exist and are ancestors of HEAD: `eb6f7fa` (task 1), `3430806` (task 2).
- Measured commit count over the persisted ledger: `git rev-list --count 0b0dc17..3430806` = **2**, matching `actuals.commits`. No code change is left uncommitted (`git status --short` shows only the pre-existing untracked `.planning/milestone.lock`).
- Plan-level verification re-run on the final tree after the last edit: `npx tsc --noEmit` exit 0, `npm run lint` clean, `npm run build` exit 0, `npx tsc -p tsconfig.probe.json` exit 0, the presentation probe prints `presentation-probe-ok`.
- Every task acceptance criterion re-checked after the last edit: 27 `: { fill:` entries with 27 `x` / 27 `y` / 27 `rotation`; one export each of `TileFill`, `TilePresentation` and `mergeSkillsWithPresentation`; `BOX_WIDTH`, `TILE_SIZE` and `TILE_ORDER` present; the five null-slug label keys present; `grep -rnE 'fill|rotation' src/lib/mock/ src/types/` = 0; no client directive in any of the three new modules; `resolveLocalized` imported from its single locale home with no redeclared `Locale`/`LOCALES`; the four nav items with both languages, the spec's `href` and `width`, and `satisfies NavItem`; zero `NAV_ITEMS`/`resolveLocalized` references under `src/lib/mock/`.
- Guardrails unchanged: `git diff --quiet -- 'src/app/[locale]/layout.tsx'` clean (D-21), `grep -c 'react-query' package.json` = 0 (D-20), `git status --short messages/` empty (nav labels not moved into next-intl).
