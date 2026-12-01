# Phase 2: Typed Data Layer & API Contract - Research

**Researched:** 2026-10-16
**Domain:** TypeScript data contract + TanStack Query v5 + Next.js 15 App Router client/server boundary + mock/live API seams
**Confidence:** MEDIUM

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

*Copied verbatim from `.planning/phases/02-typed-data-layer-api-contract/02-CONTEXT.md` `<decisions>`.*

#### Scope confirmation (author-directed)

- **D-01:** This milestone is **frontend-only with all data mocked in the frontend**. The backend is
  built in a later milestone; that milestone migrates the data and connects the live API. This
  phase therefore ships both halves of the `NEXT_PUBLIC_USE_MOCK` seam (D-14) but proves the live
  half only to the point of *failing safely*. — **Reversibility:** reversible — the mock dataset is
  the sanctioned placeholder that the later milestone deletes once the live API carries real data;
  no contract type and no component has to unlearn it.

#### Contract surface & fidelity

- **D-02:** Mirror **all 12** backend entities in `src/types/` — `Profile`, `SocialLink`,
  `SkillCategory`, `Skill`, `Experience`, `ExperienceBullet`, `SideProject`, `Education`,
  `Language`, `Volunteering`, `GitHubMetric`, `ResumeResponse` — faithful to
  `../portfolio-api/docs/tasks/phase-1-entities.md`. Not the 8 that `DATA-01` enumerates alone:
  `ResumeResponse` is the aggregate over all of them (the backend's own `GET /resume` returns
  `profile, socialLinks, skills, experiences, projects, education, languages, volunteering,
  githubMetrics`), so typing it without `Education`/`Language`/`Volunteering` is incoherent. Types
  are compile-time only — zero runtime cost. — **Reversibility:** reversible — a later phase may
  drop the four v2-only types without touching any runtime call site.
- **D-03:** Field naming on the wire is **camelCase**, and the frontend contract is the authority
  the backend must honour (`PROJECT.md`: *"TypeScript types in this frontend mirror those entities
  and become the contract the backend must honor"*). The entities' fields and relations are
  mirrored exactly — `startDate`, `companyName`, `proficiencyLevel`, `isVisible`, `displayOrder`,
  `techStack`, `imageUrl`, `parentId` — but the backend's snake_case columns are an implementation
  detail it converts at the serializer. The backend doc's example JSON already mixes casing
  (`socialLinks`/`githubMetrics` beside `company_name`), so the casing is not yet fixed in code,
  and the backend is unbuilt — declaring camelCase now costs the backend nothing. — **Reversibility:**
  costly — undoing means rewriting every contract type, every mock record, and every accessor in
  Phases 4–6, plus adding a serializer mapping in the backend.
- **D-04:** Nullability mirrors the backend exactly: nullable columns are `| null` (never optional
  `?`) — `endDate`, `parentId`, `companyDescription`, `imageUrl`, `subtitle`, `avatarUrl`, `phone`,
  `location`, `url`, `githubUrl`. `metadata` is `Record<string, unknown>` — never `any` (QUALITY-03).
  `isVisible` / `displayOrder` / `proficiencyLevel` are carried faithfully even where the mock does
  not vary them.

#### Locale and content language

- **D-05:** Add a `Localized<T>` contract type — `Record<Locale, T>` where
  `Locale = 'pt-BR' | 'en'` — and use it for every content field the approved spec carries
  bilingually: experience `period` / `meta` / `text` / `sub.*`, `SkillCategory.label`, and nav
  `label`. The mock supplies **both** languages per field. — **Reversibility:** costly — undoing
  means re-shaping every content type and every mock record, and telling the backend it may return
  a single language.
- **D-06:** The split is **content vs chrome**. *Content* is localized data returned by the API
  (both languages on the wire, per D-05) — `experience.items.*`, `skills.categories.*`, nav labels,
  profile summary. *Chrome* stays in `messages/en.json` + `messages/pt-BR.json` via next-intl —
  section headings, eyebrows, CTAs, hint lines, a11y labels, cursor and dock labels. `I18N-01` is
  therefore binding on chrome only; content locale is a data concern, not a message-key concern.
- **D-07:** The locale is selected for content by a single pure helper reading `useLocale()` — one
  function, so every section resolves a `Localized<T>` the same way. No component indexes
  `value['pt-BR']` inline.

#### Mock content sourcing

- **D-08:** Use the **spec's approved content verbatim** where the spec has it: the 6 experience
  items (bilingual, including the ABDOU sub-role at `data.experiences.items[3].sub`), the 6 skill
  categories, the 4 nav items, and the 27 tiles' slugs with their seeded `x`/`y`/`rotation`/`fill`.
- **D-09:** Use **real CV values** where the spec left placeholders — `data.contact.email` is
  `"TODO"`, `data.socialLinks` point at bare `github.com` / `linkedin.com`, and `data.resume.href`
  is `"TODO"`. Real values from `../../career-ops/cv.md`: email `mhenrique.sousa43@gmail.com`,
  GitHub `https://github.com/mathensousaa`, LinkedIn
  `https://www.linkedin.com/in/matheus-de-sousa`, location `São Paulo, Brazil`, phone
  `+55 (12) 98144-3446`, portfolio `https://www.matheusousa.dev`. No placeholder reaches the mock.
- **D-10:** Projects — cards **01–03** take the **3 real CV side projects** (Taskion, orcaAi,
  Wedhub) with their real names, descriptions, tech and links. Card **04** stays the spec's explicit
  placeholder (`[NOME DO PROJETO]`) marked as a stub. **Do not invent a fourth project** — an honest
  placeholder beats fabricated content.
- **D-11:** The 27 tiles come from `data.skillTiles.tiles` — the approved set and its seeded
  positions — **not** re-derived from the CV's skill lists. The CV's lists do not override the
  approved 27.
- **D-12:** `ResumeResponse` surfaces the CV download through the **existing assets** in
  `public/cv/` — `Currículo Full Stack - Matheus de Sousa.pdf` (pt-BR) and
  `Full Stack Resume - Matheus de Sousa.pdf` (en). The existing `useCvDownload` hook already owns
  that locale mapping; this phase only supplies the data half. No new PDF is created.

#### Presentation-layer split

- **D-13:** The tile `fill` / `x` / `y` / `rotation` fields live in a **UI-only module and a UI-only
  view-model type**, never in the API `Skill` type. The join key is `slug`. A single pure helper
  merges `Skill[]` with the presentation map; no component performs the merge. Directly satisfies
  success criterion 6 — the same API response could feed a different layout.

#### Client, switch, and hooks (Option A)

- **D-14:** **Both branches ship.** `NEXT_PUBLIC_USE_MOCK=true` (default) resolves to the mock
  implementation; `false` issues a real HTTP GET against the API base URL. The live branch is wired
  and proven to *fail safely* (loading/error state, never a crash) — it is explicitly **not** proven
  against real data; `LIVE-01` covers that in v2. This is the roadmap's success criterion 2.
- **D-15:** Env vars: `NEXT_PUBLIC_USE_MOCK` (the switch) and `NEXT_PUBLIC_API_URL` (the API base
  URL, default `http://localhost:3001`, path prefix `/api/v1`). Both documented in a **new**
  `.env.example` — the repo currently has none. The existing `src/config/environment.ts`
  (`NEXT_PUBLIC_BASE_URL` = the site's own origin) is a *different* concern and is left alone.
- **D-16:** The **aggregate `GET /resume` is the single fetch**. `useResume` owns the query; the
  other four hooks (`useProfile`, `useExperiences`, `useSkills`, `useProjects`) are `select`-derived
  from the same query key. Rationale: the backend's own
  `../portfolio-api/docs/tasks/phase-4-resume-and-seed.md` defines `/resume` as *"a single endpoint
  that returns all portfolio data in one call"*, and all 5 resources are needed on every page load —
  so one round trip and one cache entry beat five. This also makes success criterion 4 (one cache
  entry per resource key, no duplicate request on a single page load) trivially true, and keeps
  `QUALITY-06` happy. Per-resource endpoints (`/profile`, `/skills`, …) exist on the backend and can
  be adopted later with zero component edits (Dependency Inversion).
- **D-17:** Every hook returns a discriminated shape — `{ data, isLoading, isError, error }` —
  never `undefined`-in-`data`. Components never see an unhandled error state; success criterion 2's
  "failure surfaces as a loading/error state instead of a crash" is satisfied by construction.

#### Verification surface

- **D-18:** A **temporary scratch route** is the verification surface for criteria 1, 4, 5 and 6. It
  renders every hook's payload plus the react-query cache keys, so the phase is provable without any
  section existing. It is **deleted in the phase's final task**, after the evidence is captured in
  the plan SUMMARY — the shipped app stays clean. If the plan needs a persistent smoke surface it
  must be guarded by a non-production check, never left as a public route.
- **D-19:** The failure half of criterion 2 is proven by running the scratch route with
  `NEXT_PUBLIC_USE_MOCK=false` and no backend listening — the assertion is the rendered error state,
  not a log line.

#### Dependencies

- **D-20:** `@tanstack/react-query` is **not installed** (verified — absent from `package.json`
  despite `PROJECT.md` naming it as chosen). This phase installs it, plus
  `@tanstack/react-query-devtools` as a dev dependency for criterion 4's observable evidence.
- **D-21:** The provider is a **client component** (`'use client'`) mounted inside the existing
  `src/app/[locale]/layout.tsx` tree (alongside `ThemeProvider`, `NextIntlClientProvider` and
  `GrainOverlay`). Consequence to record for Phases 4–6: **any component that calls a data hook
  becomes a client component** — sections must keep the hook call in a leaf or a small client
  wrapper, never hoist the whole section into the client bundle.

### the agent's Discretion

*Copied verbatim from `02-CONTEXT.md`.*

- **Query defaults** — `staleTime`, `retry`, `refetchOnWindowFocus` as named TypeScript constants
  (`docs/CONVENTIONS.md` (c) forbids magic numbers); mock content is static, so a generous
  `staleTime` is appropriate.
- **File layout inside the data layer** — `src/lib/api/` (client + resource paths),
  `src/lib/mock/` (dataset, partitioned by resource), `src/lib/presentation/` (tile fields + join
  helper). `src/types/` is fixed by the roadmap; `src/hooks/` stays flat, matching the existing
  `use-cv-download.ts` / `use-mobile.ts` convention (kebab filename, camelCase export).
- **Whether request/response shapes are validated at the boundary** (e.g. a narrow runtime guard on
  the live branch) — only if the validation earns its keep.
- **Exactly how the live branch signals a missing base URL** (throw vs typed error result) — as long
  as D-17 holds.
- **The scratch route's path and markup** (`/scratch` proposed) and whether the plan keeps a
  non-production smoke check after the route is deleted.

### Deferred Ideas (OUT OF SCOPE)

*Copied verbatim from `02-CONTEXT.md` `<deferred>`.*

- **The 4th project card's real content** — the author must supply a fourth project (name,
  description, tech, image, links). Card 04 ships as an explicit stub until then.
- **The portrait** — `Profile.avatarUrl` is `null`; the real photo asset is a content gap the author
  supplies before Phase 4 (the spec's dashed placeholder is the empty state, `ABOUT-02`).
- **Project screenshots** — `SideProject.imageUrl` has no real assets yet; cards ship with the
  placeholder/null path until images exist.
- **Education / Languages / Volunteering section** — the data is typed and seeded (D-02) but the
  section is `EDUC-01`, deferred to v2.
- **GitHub Metrics section** — typed and seeded as a cache shape, but the section is `GHMT-01`,
  deferred to v2.
- **`LIVE-01` — flipping `NEXT_PUBLIC_USE_MOCK=false` against the shipped backend** — a v2 milestone
  item; it depends on the backend existing.
- **Per-resource endpoints as the fetch strategy** (D-16 alternative) — adopted only if payload size
  or per-section freshness ever justifies it; components would not change.

</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| DATA-01 | Typed contract for `Profile`, `SocialLink`, `SkillCategory`, `Skill`, `Experience`, `ExperienceBullet`, `SideProject`, `ResumeResponse` — mirroring the backend entities | D-02 widens this to **12** types. The column/type/nullability list is read verbatim from `../portfolio-api/docs/tasks/phase-1-entities.md` and reproduced in **Code Examples → `src/types/`**. camelCase naming from D-03; `| null` (never `?`) from D-04. |
| DATA-02 | Mock data populated with real CV content (6 roles, 27 skills, 4 projects) sourced from `career-ops/cv.md` | **Partially contradicted by the sources** — see Pitfall 6. The spec supplies 6 roles and 27 tiles; `career-ops/cv.md` supplies the real contact/social values (D-09) and exactly 3 side projects (D-10). The parenthetical `(6 roles … sourced from career-ops/cv.md)` is not literally achievable; the plan should ship spec-verbatim roles + CV-sourced contact/projects. |
| DATA-03 | API client honoring `NEXT_PUBLIC_USE_MOCK` — the same components serve mock data or the live backend | Single `queryOptions()` factory in `src/lib/api/`; both branches ship (D-14). Pitfalls 2 and 3 cover the two behaviours the live branch must get right. See **Code Examples → API client**. |
| DATA-04 | react-query `QueryClientProvider` plus typed hooks (`useProfile`, `useResume`, `useExperiences`, `useSkills`, `useProjects`) | Provider pattern verified against the official Advanced SSR guide (`environmentManager.isServer()`, module-scoped `browserQueryClient`). One aggregate query + four `select` projections (D-16); TanStack docs confirm `select` does not touch the cache. See **Architecture Patterns → Pattern 2/3**. |
| DATA-05 | Components depend on contract types, never on the fetch implementation (Dependency Inversion) | Structural, not testable by an assertion about imports alone: the client lives behind `src/lib/api/` and only hooks import it. Criterion 5's real check is a grep for `src/lib/api` / `fetch(` in `src/components/**` — see **Validation Architecture**. |
| QUALITY-02 | One component per file; section components compose and never fetch — IO and data live in hooks | This phase creates no section component; it creates the boundary that keeps them pure. `src/providers/query-provider.tsx` is the only new component file and it holds exactly one component. |

</phase_requirements>

## Project Constraints (from AGENTS.md)

**No `AGENTS.md` exists** in this repository (verified: `ls AGENTS.md` → not found), and neither
`.claude/skills/` nor `.agents/skills/` exists. There are therefore **no AGENTS.md-derived
directives** to enforce in this phase, and this section is present only to say so explicitly rather
than by omission.

The binding project constraints this phase *does* inherit come from `docs/CONVENTIONS.md` — (a) the
shadcn shape and one-component-per-file rule, (b) semantic tokens only with no hex/oklch literals,
(c) no magic numbers, (d) no explicit `any` and a green `npx tsc --noEmit && npx next lint` on every
commit, (e) the z-index layering contract, and (f) verification integrity. These are treated with the
same authority as the locked decisions above, and the research honours them throughout: every
default in **Code Examples** is a named constant, the contract types forbid `any`, and
**Validation Architecture** pairs each built-output assertion with a source-file assertion where
(f) applies.

## Summary

This phase builds the data spine: a `src/types/` contract mirroring the 12 backend entities, a
CV-backed mock dataset, an API client with a mock branch and a live branch behind
`NEXT_PUBLIC_USE_MOCK`, the TanStack Query `QueryClientProvider`, and five typed hooks that all
derive from a **single** aggregate query. Nothing here renders — the only surface that proves the
phase is the temporary `/scratch` route (D-18).

The technical surface is small and well-documented. TanStack Query v5 (`5.104.3`) supplies the
`queryOptions()` helper that lets the mock/live client swap happen at exactly one place while the
hook signatures stay fixed, and `select` that lets `useProfile` / `useExperiences` / `useSkills` /
`useProjects` be projections of `useResume`'s single cache entry rather than four more requests.
The two published behaviours the plan must not get wrong are (a) `NEXT_PUBLIC_*` variables are
inlined at build time, so flipping the mock switch requires a restart/rebuild, and (b) `fetch`
does not reject on 4xx/5xx, so a live-branch `queryFn` that never checks `response.ok` would
resolve a parsed error body as *success* and silently defeat success criterion 2.

Three findings change what the plan can promise. First, **success criterion 3 is not satisfiable as
written**: `career-ops/cv.md` contains 4 experience entries and mentions neither `ABDOU` nor
`Industrial Service`, while the approved spec's `data.experiences.items` contains 6 including the
ABDOU sub-role. D-08 locks spec-verbatim content, so the mock ships the spec's 6 and criterion 3's
"spot-checked line by line against `career-ops/cv.md`" must be re-scoped. Second, **`.env.example`
is silently gitignored** — `.gitignore:34` is `.env*`, so D-15's new file will not be tracked
unless a `!.env.example` negation is added. Third, **both TanStack packages trip the legitimacy
gate as `SUS`**, but only on a `too-new` signal that keys off the *latest version's* publish
timestamp (2026-10-15), not the package's age (first published 2022-07-19, 65.1M weekly downloads,
official `github.com/TanStack/query`) — so the required checkpoint can be scoped narrowly.

**Primary recommendation:** Install `@tanstack/react-query` and `-devtools` at `5.104.3` (pinned to
an exact patch, per TanStack's own versioning guidance), put the entire mock/live decision inside a
single `queryOptions()` factory in `src/lib/api/`, derive the four non-resume hooks with `select`,
and keep the tile `fill`/`x`/`y`/`rotation` fields in `src/lib/presentation/` merged by one pure
helper that keys on `Skill.name` rather than `Skill.slug` — five of the 27 approved tiles have a
null slug.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Type contract (`src/types/`) | Build-time / shared | — | Types are erased at compile time; zero runtime tier. Consumed by both server and client code. |
| Mock dataset (`src/lib/mock/`) | Client bundle | (SSR pass) | Imported by the client-side query function, so the literal data is inlined into the browser bundle when `NEXT_PUBLIC_USE_MOCK` is true. Treat its contents as public. |
| API client (`src/lib/api/`) | Client | (SSR pass) | Pure TypeScript, no browser API. Runs in either environment; only the live branch touches the network. |
| `QueryClientProvider` (`src/providers/`) | Browser / Client | SSR pass | Client component per D-21. Created per request on the server, module-scoped singleton in the browser. |
| Typed hooks (`src/hooks/`) | Browser / Client | — | `useQuery` requires a React client context; hooks are client-only and must be called from leaves (D-21). |
| Locale→content resolution | Browser / Client | — | Reads `useLocale()`, which is a client hook; resolves `Localized<T>` at render time. |
| Tile presentation merge (`src/lib/presentation/`) | UI / Client | — | Deliberately outside the API tier — the whole point of criterion 6 (the same payload could feed a different layout). |
| CV download mapping | Browser / Client | — | Already owned by `src/hooks/use-cv-download.ts`; this phase only supplies `ResumeResponse.resume.href`. |
| `.env.example` documentation | Repository / build config | — | Not a runtime tier; a tracked file the build reads at compile time. |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@tanstack/react-query` | `5.104.3` [VERIFIED: npm registry] | Query cache, `QueryClientProvider`, `useQuery`, `queryOptions()`, `select` | The library `PROJECT.md` already names as chosen (D-20). v5's `queryOptions()` helper is what makes the D-14 mock/live swap happen at one place while hook signatures stay fixed. 65,108,522 weekly downloads; MIT; peer `react ^18 \|\| ^19` (the repo is on React 19). |
| `@tanstack/react-query-devtools` | `5.104.3` [VERIFIED: npm registry] | Observable cache-key evidence for success criterion 4 | The roadmap's criterion 4 is "React Query devtools show one cache entry per resource key". Official docs: *"For Next 13+ App Dir you must install it as a dev dependency for it to work."* [CITED: https://tanstack.com/query/latest/docs/framework/react/devtools] 12,197,934 weekly downloads; MIT. |

**Peer-compatibility note:** `@tanstack/react-query-devtools@5.104.3` declares
`peerDependencies: { react: '^18 || ^19', '@types/react': '^18 || ^19', '@tanstack/react-query': '^5.104.3' }`.
The repo has `react ^19.0.0`, `@types/react ^19`, and will install `@tanstack/react-query@5.104.3` — all
three peers are satisfied. [VERIFIED: npm registry]

**Pin the patch, not the caret.** TanStack's own TypeScript guide states: *"It is highly recommended
that you lock your react-query package version to a specific patch release and upgrade with the
expectation that types may be fixed or upgraded between any release"* and *"Changes to types in this
repository are considered non-breaking and are usually released as patch semver changes"*.
[CITED: https://tanstack.com/query/latest/docs/framework/react/typescript] The repo's existing
convention is caret ranges everywhere except `recharts` (`2.15.4`, exact) and `prettier` (`3.5.3`,
exact) — so an exact pin is already precedented here, and given that this phase's whole value is
type correctness, an exact pin is the right call. This is a recommendation, not a locked decision.

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `zod` | `^4.1.12` [VERIFIED: package.json] | Boundary validation on the live branch | **Already a dependency** — no install needed. The agent's-discretion item "whether request/response shapes are validated at the boundary" can be satisfied with zero new supply-chain surface. Recommend a *narrow* guard (see Pitfall 10). |
| `next-intl` | `^4.3.12` [VERIFIED: package.json] | `useLocale()` for the D-07 content helper | Already present and configured app-wide (`NextIntlClientProvider` is mounted in the layout). Nothing to install. |
| `@next/third-parties` | `^15.2.4` [VERIFIED: package.json] | Unrelated — already in the layout | Listed only to confirm the layout's existing provider tree is stable. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| TanStack Query v5 | `swr` | SWR has no first-class `queryOptions()` equivalent and no devtools capable of showing "one cache entry per resource key" as a discrete list; criterion 4's evidence would be harder to produce. Also contradicts `PROJECT.md`'s stated choice. |
| `select`-derived hooks (D-16) | Five independent `useQuery` calls | Five cache entries and up to five requests on first paint; makes criterion 4 provable only by *counting down* from five rather than *counting up* from one. D-16 is locked. |
| `select`-derived hooks (D-16) | A hand-written `useResumeSlice(selector)` over `useQuery`'s result | Would re-derive on every render unless memoised, and loses the `select` memoisation that TanStack documents (*"The `select` function will only run if `data` changed, or if the reference to the `select` function itself changes"*). [CITED: https://tanstack.com/query/latest/docs/framework/react/reference/useQuery] |
| A new client-side state library | — | Out of scope. D-16 makes the aggregate query the single source of truth. |

### Installation

```bash
pnpm add @tanstack/react-query@5.104.3
pnpm add -D @tanstack/react-query-devtools@5.104.3
```

**Version verification** (run in this session, 2026-10-16):

```bash
npm view @tanstack/react-query version                      # -> 5.104.3
npm view @tanstack/react-query time.created                 # -> 2022-07-19T13:33:05.988Z
npm view @tanstack/react-query time.modified                # -> 2026-10-15T07:53:36.150Z
npm view @tanstack/react-query license                      # -> MIT
npm view @tanstack/react-query peerDependencies             # -> { react: '^18 || ^19' }
npm view @tanstack/react-query repository.url               # -> git+https://github.com/TanStack/query.git
npm view @tanstack/react-query scripts.postinstall          # -> (none)
npm view @tanstack/react-query-devtools version             # -> 5.104.3
```

Documented versions: `5.104.3` for both. Latest-version publish date: `2026-10-15T07:53:35.788Z`
(react-query) and `2026-10-15T07:53:28.397Z` (devtools). `npm view` reports both `version` and
`dist-tags.latest` as `5.104.3`; `dist-tags.previous` is `4.44.0`, confirming v5 is the current line.

> **Version currency caveat:** these are training-independent, registry-confirmed values as of
> 2026-10-16, one day after the latest publish. Re-run `npm view @tanstack/react-query version` at
> install time; a `5.104.4`+ patch would still satisfy every peer and every pattern below.

## Package Legitimacy Audit

> Ran the Package Legitimacy Gate protocol this session via
> `gsd_run query package-legitimacy check --ecosystem npm @tanstack/react-query @tanstack/react-query-devtools`.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `@tanstack/react-query` | npm | first publish 2022-07-19 (4 yrs); latest version published 2026-10-15 | 65,108,522/wk | `github.com/TanStack/query` | **[SUS]** | Flagged — planner must add `checkpoint:human-verify` before install |
| `@tanstack/react-query-devtools` | npm | latest version published 2026-10-15 | 12,197,934/wk | `github.com/TanStack/query` | **[SUS]** | Flagged — planner must add `checkpoint:human-verify` before install |

**Seam verdict, verbatim (both packages identical in shape):**

```json
{
  "name": "@tanstack/react-query",
  "verdict": "SUS",
  "signals": {
    "exists": true,
    "publishedAt": "2026-10-15T07:53:35.788Z",
    "weeklyDownloads": 65108522,
    "repoUrl": "git+https://github.com/TanStack/query.git",
    "deprecated": false,
    "postinstall": null,
    "ecosystem": "npm"
  },
  "reasons": ["too-new"]
}
```

**Scope the checkpoint narrowly, and say why in the plan.** The single `reasons` entry is
`too-new`, and the signal behind it is `publishedAt: 2026-10-15T07:53:35.788Z` — that is the
**latest version's** publish timestamp, one day before this research. It is not the package's age.
The corroborating registry facts all point the other way:

- `time.created` = `2022-07-19T13:33:05.988Z` — the package has existed for over four years.
- `dist-tags.latest` = `5.104.3`, `dist-tags.previous` = `4.44.0` — a mature, long-lived major line.
- 65.1M weekly downloads (`react-query`) and 12.2M (`devtools`).
- `repository.url` = `git+https://github.com/TanStack/query.git` — the upstream monorepo, not a
  fork; `homepage` = `https://tanstack.com/query`.
- `scripts.postinstall` is empty for both — the protocol's high-risk signal (a network/filesystem
  `postinstall`) is **absent**. `npm view <pkg> scripts.postinstall` returned nothing.
- `deprecated: false` for both.

**Therefore:** add the required `checkpoint:human-verify` task before the install, but tell the
reviewer in one line that the flag is a *latest-version freshness* signal, not a *new or
unattested package* signal, and that the reviewer's job is to confirm the package identity
(`@tanstack/react-query`, not a lookalike scope) and the version, then proceed. Downloading and
reading the published tarball is not proportionate here.

**Packages removed due to [SLOP] verdict:** none.
**Packages flagged as suspicious [SUS]:** `@tanstack/react-query`, `@tanstack/react-query-devtools`
— planner inserts `checkpoint:human-verify` before each install.

**Inline tags to use in PLAN.md wherever these packages are named:**

`` `@tanstack/react-query` [WARNING: flagged as suspicious — verify before using.] ``
`` `@tanstack/react-query-devtools` [WARNING: flagged as suspicious — verify before using.] ``

**Packages NOT installed this phase (no audit needed):** `zod`, `next-intl`, `react`, `next` are all
already present and are out of scope for the gate. `@tanstack/query-core` is a transitive dependency
of `@tanstack/react-query` and is not installed directly.

## Architecture Patterns

### System Architecture Diagram

Data flows one way: a leaf component asks a hook, the hook asks the cache, and the cache — on a miss
— asks the client factory. Everything below the hook is invisible to components, which is what
success criterion 5 measures.

```
                      ┌──────────────────────────────────────────┐
  Browser / Client    │  /scratch route (D-18, temporary)        │
  tier                │  renders raw payload + cache keys        │
                      └──────────────────┬───────────────────────┘
                                         │ calls
                                         ▼
                      ┌──────────────────────────────────────────┐
                      │  src/hooks/use-resume.ts   ← the ONE      │
                      │  useExperiences / useSkills / useProjects │
                      │  useProfile               ← select-       │
                      │                              derived       │
                      └──────────────────┬───────────────────────┘
                                         │ useQuery(resumeOptions())
                                         ▼
                      ┌──────────────────────────────────────────┐
                      │  TanStack Query cache                     │
                      │  key: ['resume']  ── one entry (crit. 4)  │
                      └──────────────────┬───────────────────────┘
                          cache MISS     │     cache HIT
                                         ▼     (no fetch, no
                      ┌────────────────────────  network call)
                      │  src/lib/api/resume-query.ts
                      │  queryOptions({ queryKey, queryFn })
                      └──────────────────┬───────────────────────┘
                                         │ queryFn = fetchResume()
                                         ▼
                      ┌──────────────────────────────────────────┐
                      │  src/lib/api/client.ts  (the seam)       │
                      │  ┌────────────────┬───────────────────┐  │
                      │  │ USE_MOCK=true  │ USE_MOCK=false    │  │
                      │  │ → mockDataset  │ → fetch(baseUrl   │  │
                      │  │   (in-process) │   + '/api/v1/     │  │
                      │  │                │    resume')       │  │
                      │  └────────────────┴───────────────────┘  │
                      └───────┬──────────────────────────┬───────┘
                              │                          │
                              ▼                          ▼
          ┌───────────────────────────┐   ┌──────────────────────────────┐
          │ src/lib/mock/*.ts         │   │ portfolio-api (NOT BUILT)    │
          │ literal ResumeResponse    │   │ GET /api/v1/resume           │
          │ (spec content + CV values)│   │ → 200 JSON, or ECONNREFUSED  │
          └───────────────┬───────────┘   └──────────────┬───────────────┘
                          │                              │
                          │                    !response.ok → throw
                          │                    network down → throw
                          ▼                              ▼
                      ┌──────────────────────────────────────────┐
                      │  ResumeResponse  (src/types/)            │
                      │  === the cache value, always             │
                      └──────────────────┬───────────────────────┘
                                         │
                     ┌───────────────────┴────────────────────┐
                     │  select: (r) => r.profile              │  ← projections,
                     │  select: (r) => r.experiences          │    do NOT alter
                     │  select: (r) => r.skills               │    the cached value
                     │  select: (r) => r.projects             │
                     └───────────────────┬────────────────────┘
                                         ▼
                      ┌──────────────────────────────────────────┐
                      │  src/lib/presentation/skill-tiles.ts     │
                      │  mergeTiles(skills) → TileViewModel[]    │
                      │  fill / x / y / rotation live ONLY here  │
                      │  (criterion 6: payload is API-only)      │
                      └──────────────────────────────────────────┘

  Locale is orthogonal and applied at the last step:
  useLocale() ──▶ resolveLocalized(value, locale) ──▶ T   (D-07, one helper)
```

**Reading the diagram:** the only two branches in the system are inside `src/lib/api/client.ts`
(mock vs live) and inside the presentation merge (which tile gets which fill). Both failures
criterion 2 asks about — a refused connection and a non-2xx response — exit the live branch as a
throw, which is what makes TanStack Query record `status: 'error'` instead of `status: 'success'`
with garbage data.

### Recommended Project Structure

```text
src/
├── types/                          # the contract — compile-time only, zero runtime cost (D-02)
│   ├── common.ts                   # Localized<T>, Nullable<T> alias if wanted
│   ├── profile.ts                  # Profile, SocialLink
│   ├── skills.ts                   # SkillCategory, Skill
│   ├── experience.ts               # Experience, ExperienceBullet
│   ├── project.ts                  # SideProject
│   ├── education.ts                # Education, Language, Volunteering, GitHubMetric
│   ├── resume.ts                   # ResumeResponse (the aggregate)
│   └── index.ts                    # barrel re-export
├── lib/
│   ├── api/                        # the fetch layer — the ONLY files allowed to know about IO
│   │   ├── config.ts               # API_BASE_URL, API_PREFIX, USE_MOCK, RESUME_ENDPOINT
│   │   ├── client.ts               # fetchResume(): mock branch | live branch (D-14)
│   │   ├── errors.ts               # ApiError / MissingBaseUrlError (agent's discretion)
│   │   └── resume-query.ts         # resumeOptions() via queryOptions() — the ONE query factory
│   ├── mock/                       # the dataset, partitioned by resource
│   │   ├── profile.ts
│   │   ├── social-links.ts
│   │   ├── skills.ts
│   │   ├── experiences.ts
│   │   ├── projects.ts
│   │   ├── education.ts            # Education + Language + Volunteering + GitHubMetric
│   │   ├── nav.ts
│   │   └── index.ts                # mockResume: ResumeResponse
│   ├── presentation/               # UI-only — never imported by src/types or src/lib/api
│   │   ├── skill-tile-layout.ts    # the 27 seeded x/y/rotation/fill entries
│   │   └── skill-tile-view-model.ts# TileViewModel type + mergeTiles() pure helper
│   ├── i18n/
│   │   └── resolve-localized.ts    # resolveLocalized(Localized<T>, Locale) => T (D-07)
│   └── utils.ts                    # existing; untouched
├── providers/                      # NEW directory
│   └── query-provider.tsx          # 'use client'; QueryClientProvider + devtools (D-20/21)
├── hooks/                          # flat, kebab-case filename / camelCase export (existing convention)
│   ├── use-resume.ts               # owns the query
│   ├── use-profile.ts              # select-derived
│   ├── use-experiences.ts          # select-derived
│   ├── use-skills.ts               # select-derived
│   ├── use-projects.ts             # select-derived
│   ├── use-cv-download.ts          # existing; untouched
│   └── use-mobile.ts               # existing; untouched
├── config/
│   └── environment.ts              # existing; gains the two new API constants? see note below
└── app/
    └── [locale]/
        ├── layout.tsx              # mount <QueryProvider> (D-21)
        └── scratch/
            └── page.tsx            # TEMPORARY — deleted in the final task (D-18)
```

**Where the two new env constants live:** `src/config/environment.ts` is currently exactly
`export const GA_ID = process.env.GA_ID ?? ''` and
`export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'`
[VERIFIED: src/config/environment.ts:1-2]. D-15 says the existing file's concern is *different* and
is "left alone" — that forbids changing `BASE_URL`, not necessarily adding to the file. Either
adding the two constants here or putting them in `src/lib/api/config.ts` satisfies D-15; the
agent's-discretion item names `src/lib/api/config.ts` as the layout, so prefer that and leave
`environment.ts` byte-identical.

### Pattern 1: Contract types carry the backend's exact nullability

**What:** Every field the backend marks nullable becomes `| null` in the type — never `?:`. Every
content field the spec carries bilingually becomes `Localized<T>`.
**When to use:** All 12 types. This is D-02/D-03/D-04/D-05.
**Example:** see **Code Examples → `src/types/`**.

Nullability is read straight off `../portfolio-api/docs/tasks/phase-1-entities.md`, which D-04
designates as the source of truth. **D-04's ten-name enumeration is illustrative, not exhaustive** —
the source file marks **more** columns nullable than it lists. The complete set, column by column,
is tabulated in **Code Examples → Nullability, complete**. The additions D-04 does not name are
`Skill.icon`, `Skill.proficiencyLevel`, `Experience.companyLogoUrl`, `Experience.scopeLine`,
`ExperienceBullet.category`, `SideProject.tagline`, `SideProject.description`,
`Education.institutionLogoUrl`, `Education.endYear`, `Language.flagIcon` and
`Volunteering.organizationLogoUrl`. Follow the source file, and record the delta so a reviewer does
not read it as a contradiction of D-04.

### Pattern 2: One `queryOptions()` factory, the branch *inside* the `queryFn`

**What:** A single exported `resumeOptions()` built with TanStack's `queryOptions()` helper. The
mock/live decision happens inside `fetchResume()`, not at the hook and not in the component.
**When to use:** This is D-14/D-16, and it is the mechanism behind criterion 5.
**Why:** `queryOptions()` exists precisely to share options between `useQuery` and imperative APIs
while *keeping type inference*: the official docs say that if you extract inline options into a
separate function you "lose type inference. To get it back, you can use the `queryOptions` helper",
and that the returned `queryKey` "knows about the `queryFn` associated with it", which makes
`queryClient.getQueryData(groupOptions().queryKey)` typed.
[CITED: https://tanstack.com/query/latest/docs/framework/react/typescript]

**Rejected alternative:** branching at the hook level (`useResume` picks one of two hooks) would
duplicate the query key and the `select` shape, and would make the "zero component edits" claim of
criterion 2 depend on the hook layer rather than the client layer — the wrong seam.

### Pattern 3: `select`-derived hooks from one cache entry

**What:** `useResume` runs the query. `useProfile`, `useExperiences`, `useSkills`, `useProjects`
call `useQuery({ ...resumeOptions(), select })`.
**When to use:** Exactly the four derived hooks (D-16). Nothing else.
**Why it is safe:** the docs describe `select` as: *"This option can be used to transform or select
a part of the data returned by the query function. It affects the returned `data` value, but does
not affect what gets stored in the query cache. The `select` function will only run if `data`
changed, or if the reference to the `select` function itself changes. To optimize, memoize the
function so its reference stays stable across calls."*
[CITED: https://tanstack.com/query/latest/docs/framework/react/reference/useQuery]

That last sentence is the one that bites (Pitfall 4). Two accepted answers:

1. Hoist the selector out of the component body as a module-level function — the reference is
   stable for the module's lifetime. This is the cheapest correct fix and it is what the plan
   should specify.
2. Wrap in `useCallback` with an appropriate dependency list.

Note the same documentation says the cache keeps the full aggregate, which is exactly what makes
criterion 6 checkable: the cache value contains no `fill`/`x`/`y`/`rotation`, because those never
enter `select`'s output either.

### Pattern 4: Module-scoped browser `QueryClient` in a `'use client'` providers file

**What:** `src/providers/query-provider.tsx` starts with `'use client'`, defines
`makeQueryClient()`, and holds a module-scoped `browserQueryClient` that is created lazily.
**When to use:** D-21 — this phase, once, and never again.
**Example:** the official Advanced Server Rendering guide's `app/providers.tsx`:

```tsx
// Source: https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr
'use client'

import {
  environmentManager,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'

let browserQueryClient: QueryClient | undefined = undefined

function getQueryClient() {
  if (environmentManager.isServer()) {
    // Server: always make a new query client
    return makeQueryClient()
  } else {
    // Browser: make a new query client if we don't already have one
    // This is very important, so we don't re-make a new client if React
    // suspends during the initial render.
    if (!browserQueryClient) browserQueryClient = makeQueryClient()
    return browserQueryClient
  }
}
```

The guide carries two warnings worth restating in the plan:

- *"Avoid useState when initializing the query client if you don't have a suspense boundary between
  this and the code that may suspend because React will throw away the client on the initial render
  if it suspends and there is no boundary."* This repo has no Suspense boundary between the locale
  layout and the scratch route, so the module-scoped variable — not `useState` — is the correct
  choice. [CITED: https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr]
- The guide's own default is `staleTime: 60 * 1000`, with the comment *"With SSR, we usually want to
  set some default staleTime above 0 to avoid refetching immediately on the client."* For this
  phase's static mock data a much longer value is justified (the agent's-discretion item explicitly
  invites a generous `staleTime`); the important part is that it is **above 0** and is a named
  constant, not a literal (`docs/CONVENTIONS.md` (c)).

**`isServer` vs `environmentManager.isServer()`:** both exist in `@tanstack/query-core@5.104.3`
(`environmentManager` with `.isServer()`/`.setIsServer()` and the legacy `isServer` export), and
`@tanstack/react-query` re-exports the whole of `@tanstack/query-core`. The current official guide
uses `environmentManager.isServer()`; use that form and avoid the deprecated export.

**Server Actions are not an option here.** The same guide warns: *"We do not recommend using Next.js
Server Actions to fetch data in a queryFn. When called from the client, Server Actions run serially,
not in parallel, which conflicts with how React Query fetches and refetches queries. This can leave
queries stuck in a pending state or cause the action to never run at all."*
[CITED: https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr] The plan should
not reach for a Server Action as a substitute for the live HTTP branch, even though the backend does
not exist yet — D-19's failing-fetch behaviour depends on a real rejected network request.

### Pattern 5: Presentation merge keyed on stable identity, not `slug`

**What:** `src/lib/presentation/` owns a 27-entry map of `fill`/`x`/`y`/`rotation` plus one pure
`mergeTiles()` that returns a UI-only view model.
**When to use:** Anywhere tiles are rendered (Phase 5, `SKILLS-*`).
**Why not `slug` as D-13 specifies:** of the 27 approved tiles, only **22** carry a non-null slug.
The 5 with `slug: null` are the concept tiles `AWS`, `RAG`, `Agents`, `CI/CD`, `LLMs`
[VERIFIED: docs/mockup-spec.json `data.skillTiles.tiles`]. All **27** `label` values are unique, so
`label` (or a mock-assigned `id`) is a total join key and `slug` is not. See Pitfall 7 for the
recommended resolution — it preserves D-13's *intent* (one pure helper, no component-side merge)
while making the join total.

### Pattern 6: One helper resolves every `Localized<T>`

**What:** `resolveLocalized(value: Localized<T>, locale: Locale): T` in
`src/lib/i18n/resolve-localized.ts`, reading `useLocale()` at the call site or accepting the locale
as an argument.
**When to use:** D-05/D-07. Every content field. Every section, in Phases 4–6.
**Why one helper:** D-07 says outright *"No component indexes `value['pt-BR']` inline."* A single
function means the fallback policy (what happens if a locale key is missing) is decided once.

`Locale` already exists and must be reused, not redeclared: `src/i18n/locales.ts:7` is
`export const LOCALES = ['pt-BR', 'en'] as const`, line 10 is
`export type Locale = 'pt-BR' | 'en'`, and line 12 is `export const DEFAULT_LOCALE: Locale = 'en'`
[VERIFIED: src/i18n/locales.ts:7-12]. `Localized<T>` should therefore be
`Record<Locale, T>` importing `Locale` from `@/i18n/locales`.

### Anti-Patterns to Avoid

- **Branching on `USE_MOCK` inside a component.** The switch belongs in `src/lib/api/client.ts`.
  A component that reads `process.env.NEXT_PUBLIC_USE_MOCK` violates criterion 5 on sight.
- **Five `useQuery` calls with five keys.** D-16 forbids it; it also makes criterion 4 a
  count-down rather than a count-up check.
- **Putting `fill`/`x`/`y`/`rotation` on `Skill`.** Criterion 6 fails immediately, and the type
  stops being a mirror of the backend entity (D-02/D-13).
- **A `queryFn` that returns `undefined` on error.** The official reference states for `queryFn`:
  *"Must return a promise that will either resolve data or throw an error. The data cannot be
  `undefined`."* [CITED: https://tanstack.com/query/latest/docs/framework/react/reference/useQuery]
  A resolved `undefined` is a *successful* query with no data — the exact opposite of criterion 2.
- **`useState` for the QueryClient.** See Pattern 4.
- **Using a Server Action as the `queryFn`.** See Pattern 4.
- **Writing hex or raw Tailwind colour literals for the tile fills.** `components.tile.fills` maps
  `cream`/`ink`/`deep` onto `primary` / `primaryForeground` / `greenDeep`
  [VERIFIED: docs/mockup-spec.json `components.tile.fills`]; `docs/CONVENTIONS.md` (b) forbids any
  hex or oklch literal in a component. The `fill` union is a *name*, and the mapping to tokens is
  the component's job.
- **Leaving `.planning/**` prose that looks like app source.** `docs/CONVENTIONS.md` (f): Tailwind's
  auto-detected scan set includes `.planning/**`, so markdown here compiles into the shipped
  stylesheet. Any code block in a PLAN.md that contains a Tailwind class name becomes a class in
  the built CSS — which is why (f) requires pairing a built-output assertion with a source-file
  assertion.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Query caching, dedup, staleness, retry, refetch-on-focus | A `useState` + `useEffect` fetch wrapper, a context-based store, or a hand-rolled cache | `@tanstack/react-query`'s `useQuery` + `queryClient` | Criterion 4 is written in terms of devtools cache entries; dedup and GC semantics (`gcTime` default 5 min, `Infinity` during SSR) are subtle and already correct. |
| Option sharing + type inference between `useQuery` and `getQueryData` | A `resumeQueryOptions` object literal typed by hand, plus manual generics on `getQueryData` | `queryOptions()` from `@tanstack/react-query` | Official docs: extracting options loses inference, and `queryOptions()` restores it *and* makes `getQueryData(options().queryKey)` typed without generics. [CITED: https://tanstack.com/query/latest/docs/framework/react/typescript] |
| Projecting one cached payload into four shapes | A `useResumeSlice(key)` selector hook over `useQuery`'s result | `select` in the four derived `useQuery` calls | `select` is memoised by the library on `data` change *and* selector reference change; a hand-rolled slice re-derives every render. |
| Locale-keyed content lookup | Inline `value[locale]` / `value['pt-BR']` at each call site | One `resolveLocalized()` helper (D-07) | D-07 forbids inline indexing; one helper decides the missing-key policy once instead of N times. |
| Merging tile geometry into `Skill[]` | A component that zips `skills` with a layout array | `mergeTiles()` in `src/lib/presentation/` (D-13) | Criterion 6 asserts the payload has no geometry; a component-side zip destroys the boundary and will drift between sections. |
| Runtime shape validation of the live response | A recursive hand-written guard over all 12 types | `zod` (already a dependency), or a *narrow* guard on the few fields the UI dereferences | Only an "if it earns its keep" item (agent's discretion). A full aggregate schema duplicates the type contract in a second language and will rot. `zod@^4.1.12` is already installed, so there is no supply-chain cost if it is used. |
| Building a server-side prefetch/hydrate path | `dehydrate`/`HydrationBoundary` plumbing | Nothing — out of scope | The official guide explicitly says a brand-new Server Components app should *"start out with any tools for data fetching your framework provides you with and avoid bringing in React Query until you actually need it."* [CITED: https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr] This phase's data is client-only mock data; the D-16 single query on the client is the whole story. |
| A fake backend to make the live branch "work" | A route handler or MSW server that answers `/api/v1/resume` | Nothing — the error *is* the deliverable | D-19: `NEXT_PUBLIC_USE_MOCK=false` with nothing listening is the **passing** state for criterion 2. `<specifics>` in CONTEXT.md: *"Do not 'fix' it by standing up a backend."* |

**Key insight:** in this domain nearly every hand-rolled alternative is a re-implementation of a
library semantic that the phase's own success criteria are written against — cache entry counts,
`select` memoisation, error-vs-success classification. The cheapest way to fail this phase is to
write correct-looking code that quietly redefines one of those.

## Common Pitfalls

### Pitfall 1: `.env.example` is gitignored, so D-15's deliverable silently does not ship

**What goes wrong:** The plan creates `.env.example`, `tsc` and `next lint` stay green, the file is
on disk, and `git status` shows nothing — because it was never added. The phase's deliverable
("a documented `.env.example`") is missing from the repository while every local check passes.
**Why it happens:** `.gitignore:34` is the line `.env*`, which matches `.env.example`.
[VERIFIED: .gitignore:34 — `git check-ignore -v .env.example` → `/.gitignore:34:.env*	.env.example`]
**How to avoid:** Add a negation **before** or after the `.env*` line (order-independent for
negation, but conventionally placed directly after):

```gitignore
# env files (can opt-in for committing if needed)
.env*
!.env.example
```

Then verify with `git check-ignore -v .env.example` (expect no output / exit 1) and
`git status --short` (expect `?? .env.example`, then `A` after staging).
**Warning signs:** `git status` clean after creating the file; `git check-ignore .env.example`
printing the path. The repo's working tree was clean at research time, so a *clean* tree after this
task is the failure signal, not the success one.

### Pitfall 2: `NEXT_PUBLIC_*` is inlined at build time — flipping the switch needs more than an edit

**What goes wrong:** Criterion 2 requires flipping `NEXT_PUBLIC_USE_MOCK` to `false` and observing
the live branch. If the value was edited in `.env` while `next dev` is running, or after a
`next build`, nothing changes: the old value is still baked into the bundle. The verifier concludes
the switch is broken and "fixes" it incorrectly.
**Why it happens:** The official docs: *"Next.js can 'inline' a value, at build time, into the js
bundle that is delivered to the client, replacing all references to `process.env.[variable]` with a
hard-coded value."* And: *"After being built, your app will no longer respond to changes to these
environment variables."* [CITED: https://nextjs.org/docs/app/guides/environment-variables]
**How to avoid:** The verification steps for criterion 2 must (1) edit `.env`, (2) **restart the dev
server** (or rebuild), (3) hard-reload the browser, and only then assert. State this in the plan as
an explicit sequence, not as an implicit assumption.
**Warning signs:** Devtools showing the mock cache entry after the value was changed; the network
tab showing no request to `http://localhost:3001`.

### Pitfall 3: Dynamic env lookups are not inlined, so a "clean" indirection breaks the switch

**What goes wrong:** A well-intentioned abstraction —

```ts
const MOCK_FLAG = 'NEXT_PUBLIC_USE_MOCK'
export const USE_MOCK = process.env[MOCK_FLAG] === 'true'
```

— compiles, ships, and *always* evaluates falsy on the client, because dynamic lookups are never
inlined.
**Why it happens:** Official docs are explicit: *"Note that dynamic lookups will not be inlined"*,
with `process.env[varName]` and `const env = process.env; env.NEXT_PUBLIC_ANALYTICS_ID` given as the
counter-examples. [CITED: https://nextjs.org/docs/app/guides/environment-variables]
**How to avoid:** Reference the variable **statically and directly**, exactly as
`src/config/environment.ts` already does:
`process.env.NEXT_PUBLIC_USE_MOCK ?? 'true'`. No bracket notation, no `process.env` object
captured into a local.
**Warning signs:** `USE_MOCK` is always `false` in the browser regardless of `.env`; works in
`next dev`, fails after `next build`.

### Pitfall 4: `fetch` does not reject on 4xx/5xx, so the live branch reports success on failure

**What goes wrong:** The live `queryFn` is `() => fetch(url).then((r) => r.json())`. Against a
backend that answers `404` or `500` with a JSON error body, the promise **resolves**, TanStack Query
records `status: 'success'`, and the scratch route renders an error object as if it were a
`ResumeResponse`. Criterion 2's failure half silently "passes" while being wrong.
**Why it happens:** `fetch` only rejects on network-level failure (DNS, refused connection, CORS),
not on HTTP status. `Response.ok` is `false` for 4xx/5xx and nothing throws on its own.
**How to avoid:** Every live-branch response must be checked and thrown:

```ts
if (!response.ok) {
  throw new ApiError(`GET ${url} failed: ${response.status} ${response.statusText}`)
}
```

TanStack Query's `queryFn` contract is *"Must return a promise that will either resolve data or
throw an error. The data cannot be `undefined`."*
[CITED: https://tanstack.com/query/latest/docs/framework/react/reference/useQuery] So the rule is:
either resolve a complete `ResumeResponse`, or throw. Never resolve `undefined`, never resolve a
partial parse.
**Warning signs:** The scratch route showing "success" while the terminal shows 404s; the error
branch in devtools empty when it should be populated.

### Pitfall 5: The failing-connection path is slower than the verifier expects (default `retry: 3`)

**What goes wrong:** With `NEXT_PUBLIC_USE_MOCK=false` and nothing on `localhost:3001`, the hook
does not reach `isError` immediately. The default `retry` is `3` on the client (and `0` on the
server) with exponential backoff capped at 30s, so the "loading" state persists for a noticeable
interval before the error state appears. A verifier who asserts on a short timeout declares the
error state missing.
**Why it happens:** Documented defaults: `retry` *"Defaults to `3` on the client and `0` on the
server"*; `retryDelay` *"Defaults to a function that applies exponential backoff, capped at 30
seconds."* [CITED: https://tanstack.com/query/latest/docs/framework/react/reference/useQuery] The
Important Defaults guide repeats it: *"Queries that fail are silently retried 3 times, with
exponential backoff delay before capturing and displaying an error to the UI."*
[CITED: https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults]
**How to avoid:** Make `retry` a named constant and decide its value deliberately. For this phase's
proof of criterion 2, a low or zero `retry` (or a very short `retryDelay`) makes the error state
arrive promptly and observably. Whatever the choice, the plan must state the expected latency of
the assertion, and the verifier must wait rather than sample once.
**Warning signs:** "It's stuck in loading" during the criterion-2 failure check; three failed
requests in the network tab before the error renders.

### Pitfall 6: Success criterion 3 is not satisfiable as written — the CV and the spec disagree on roles

**What goes wrong:** Criterion 3 requires *"6 roles including the ABDOU sub-role … spot-checked line
by line against `career-ops/cv.md`"*. The approved spec has 6 roles; the CV has 4 and mentions
neither ABDOU nor Industrial Service. A plan that promises the criterion verbatim cannot pass, and
an executor who tries to make it pass will either fabricate CV entries or silently drop two spec
roles.
**Why it happens:** The two sources are different documents with different scopes.
- `career-ops/cv.md` has exactly **4** experience entries: `the bank client (via CI&T)`,
  `8 Figure Agency`, `Vello E-commerces`, `CYMA DIGITAL`.
  [VERIFIED: career-ops/cv.md:33-82 — headings at lines 33, 46, 60, 71]
- `docs/mockup-spec.json` `data.experiences.items` has **6**: `[0] CI&T`, `[1] 8 Figure Agency`,
  `[2] Vello Aceleradora de E-commerces`, `[3] ABDOU | Retail Design` (with
  `sub: "Front-end Software Development Intern"`), `[4] IFSP · Instituto Federal de São Paulo`,
  `[5] Industrial Service`. [VERIFIED: docs/mockup-spec.json `data.experiences.items`]
- Grep for `ABDOU` and `Industrial Service` in `career-ops/cv.md`: **0 hits** each.
**How to avoid:** D-08 locks spec-verbatim content, so the mock ships the spec's 6 and the CV cannot
veto them. **Re-scope criterion 3** in the plan to what is actually checkable against
`career-ops/cv.md`:
- the 6 roles match `data.experiences.items` verbatim (spec is the authority),
- the CV-verified fields are the D-09 contact/social/portfolio values and D-10's 3 real projects,
- the 27 tiles match `data.skillTiles.tiles` (spec, per D-11).

Flag the re-scope explicitly to the user rather than quietly narrowing it — it is a roadmap-level
success criterion, and the honest move is a checkpoint, not a silent amendment.
**Warning signs:** A plan task that says "verify 6 roles against cv.md line by line"; an executor
adding ABDOU/Industrial Service to `cv.md`; a "verification" that passes by checking the spec
against itself and calling it the CV.

### Pitfall 7: `slug` is not a total join key — 5 of the 27 tiles have `slug: null`

**What goes wrong:** D-13 names `slug` as the join key between `Skill[]` and the presentation map.
Five tiles carry `slug: null`, so a `Map<string, TileLayout>` lookup silently drops them: the
skills section renders 22 of 27 tiles and the missing 5 are concept tiles with no logo
(`components.tile.conceptLabel` exists precisely for them).
**Why it happens:** The approved tile set mixes technology tiles (with a Simple Icons slug) and
concept tiles (no logo).
**How to avoid:** Keep D-13's *shape* (one pure helper, UI-only module, UI-only view-model type) and
change only the key. Recommended: key on `label` (all 27 unique) or on a mock-assigned `id` on
`Skill`. If the plan wants to honour `slug` literally, it must add an explicit fallback rule for
`slug === null` and a test that all 27 tiles resolve.
**Warning signs:** A count of 22 anywhere; a tile grid with holes; `Array.prototype.find` returning
`undefined` and a non-null assertion (`!`) used to silence it — which would crash on the concept
tiles.

### Pitfall 8: Mounting a client provider in a server layout requires the `children`-as-props shape

**What goes wrong:** Adding `'use client'` to `src/app/[locale]/layout.tsx`, or refactoring the
layout so the provider wraps content it also renders, converts the whole app shell into a client
component and drags `next/font`, `getMessages` and the metadata export into the client bundle.
**Why it happens:** `layout.tsx` is an async server component (`await params`, `getMessages`,
`generateMetadata`). A client component cannot be async and cannot export `generateMetadata`.
**How to avoid:** Keep `layout.tsx` a server component and mount the provider **as a wrapper around
`{children}`**, passing the server-rendered `children` through as a prop. That is the standard
App Router composition rule, and it is what the official TanStack example does at the Next.js level
(the guide's `app/layout.tsx` renders `<Providers>{children}</Providers>` inside a server layout).
[CITED: https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr] Concretely, in
this repo the mount point is inside `NextIntlClientProvider`, alongside `{children}` and
`<GrainOverlay />`:

```tsx
// src/app/[locale]/layout.tsx — stays a server component
<NextIntlClientProvider messages={messages}>
  <QueryProvider>
    {children}
    <GrainOverlay />
  </QueryProvider>
</NextIntlClientProvider>
```

Verify the server/client split after mounting — `next build` prints the client bundle size, and any
jump that looks like the whole layout moved into it is the warning sign.
**Warning signs:** A type error on `params` becoming `any`; `generateMetadata` refusing to export;
`useLocale` "working" from a component that should be a server component.

### Pitfall 9: A section root that calls a data hook client-ifies the entire section

**What goes wrong:** Phase 4–6 section components are large, server-rendered, and mostly static
markup. If the hook call sits at the section root, the entire section — its copy, its imagery, its
GSAP wiring — moves into the client bundle. This is the D-21 consequence and it is the single
biggest architectural risk this phase exports.
**Why it happens:** `useQuery` needs React context, which is client-only. There is no server-side
equivalent in this design (no prefetch/hydrate path — deliberately out of scope).
**How to avoid:** Record the rule in the phase's output so Phases 4–6 inherit it: **hook calls live
in leaves or in a small dedicated client wrapper**, never at a section root. Because this phase
owns the boundary, it is the phase that must name the rule.
**Warning signs:** A section file gaining `'use client'`; a client-component count that grows with
each section; the scratch route being the only child of the provider at the end of the phase (a
correct state, and the reason the rule needs writing down rather than demonstrating).

### Pitfall 10: Boundary validation that duplicates the contract is worse than none

**What goes wrong:** The agent's-discretion item asks whether to validate at the boundary. A full
`zod` schema for all 12 types re-states the contract in a second language. When the backend changes
a column, `tsc` stays green (the two declarations are independent) and the validator starts
rejecting valid data — or worse, passes invalid data through a loose `z.record(z.unknown())`.
**Why it happens:** The aggregate is large and deeply nested (`skills[].skills[]`,
`experiences[].bullets[]` and `.children[].bullets[]`).
**How to avoid:** Either (a) validate nothing and rely on the type contract, matching the current
codebase's precedent (`use-cv-download.ts` does no validation), or (b) add a **narrow** guard for
exactly the fields the UI dereferences before first render — `profile` is an object, and the five
arrays are arrays — so a malformed response throws (Pitfall 4's contract) instead of crashing on
`.map`. Option (b) is a handful of lines and can be done with plain TypeScript; no new dependency is
required for either option. `zod@^4.1.12` *is* already installed if the plan prefers it.
**Warning signs:** A schema file longer than the type file; `z.any()`/`z.record(z.unknown())` used
to make a mismatch go away; validation that runs on the mock branch too (pointless — the mock is
compile-time-checked).

### Pitfall 11: The mock dataset ships to the browser and is therefore public

**What goes wrong:** `src/lib/mock/*.ts` is imported by the client-side query function. When
`NEXT_PUBLIC_USE_MOCK` is inlined as `true`, the entire dataset — including the email and phone
number — is part of the JavaScript bundle served to every visitor, regardless of whether the UI ever
renders them.
**Why it happens:** It is a module-level import on the client path, not a server-only fetch.
**How to avoid:** Treat the mock's contents as public content (they are: a portfolio's contact
details are published deliberately, and D-09 asks for exactly these values). Concretely: do **not**
put anything in `src/lib/mock/` that is not already public, do not add a real address or any
credential-shaped placeholder, and if a future phase needs a private value in the dataset it must
live behind the live branch. Also note `src/config/environment.ts` already has the `server-only`
package available (`"server-only": "^0.0.1"` in dependencies) should a server-only module ever be
needed.
**Warning signs:** Any secret-looking string in `src/lib/mock/`; a reviewer asking whether the
mock is bundled.

### Pitfall 12: No test runner exists, and four of the six success criteria are browser-rendered

**What goes wrong:** The plan assumes it can "verify" criteria 1/2/4/6 with an automated test.
There is no jest/vitest config, no `tests/` or `e2e/` directory, and `playwright@1.64.1` is installed
as a *library* only (no `playwright.config.*`, no `testDir`). The lint-staged hook and the phase gate
are `next lint` + `tsc --noEmit` and nothing else. Meanwhile, installing a runner is a new
dependency with its own legitimacy question — and Playwright's browsers are ~hundreds of MB.
**Why it happens:** Phase 1 deliberately introduced no test infrastructure.
**How to avoid:** Wave 0 must make an explicit decision, and the two viable shapes are different in
cost:

- **Declarative / zero-new-dependency:** `.env.example` existence + gitignore checks, `tsc --noEmit`,
  `next lint`, and grep-based source assertions (nothing in `src/components/**` imports
  `src/lib/api/**`; `Skill` has no `fill`/`x`/`y`/`rotation`). These are strong for criteria 5 and 6
  and for the deliverables, and they cost nothing.
- **Browser-driven:** the `/scratch` route plus manual/devtools observation for criteria 1, 2 and 4,
  as D-18/D-19 intend. If the plan wants these automated, it must add Playwright's test runner and
  a config — a decision for the plan, not an accident.

`docs/CONVENTIONS.md` (f) is binding on any grep-style assertion: because `.planning/**` is in
Tailwind's scan set, a built-output grep must travel with a source-file assertion.
**Warning signs:** A task that says "run the tests" with no runner in `package.json`; a plan that
adds Playwright's test runner without a legitimacy-check checkpoint; a criterion marked "verified"
with only a source grep behind it when the criterion is about rendered output.

## Code Examples

Verified patterns from the sources read this session.

### Nullability, complete

The backend's own nullability, transcribed from `../portfolio-api/docs/tasks/phase-1-entities.md`.
Every `nullable` column becomes `| null`; every other column is non-optional.

| Entity | Nullable columns (source, verbatim column names) | Source lines |
|--------|--------------------------------------------------|--------------|
| `Profile` | `subtitle`, `phone`, `avatar_url`, `metadata` | `phase-1-entities.md:19,22,23,25` |
| `SocialLink` | `icon` | `phase-1-entities.md:40` |
| `SkillCategory` | `icon` | `phase-1-entities.md:57` |
| `Skill` | `icon`, `proficiency_level` | `phase-1-entities.md:66,67` |
| `Experience` | `company_description`, `company_logo_url`, `location`, `end_date`, `scope_line`, `parent_id`, `metadata` | `phase-1-entities.md:85,86,88,91,92,95,96` |
| `ExperienceBullet` | `category` | `phase-1-entities.md:104` |
| `SideProject` | `tagline`, `description`, `image_url`, `url`, `github_url`, `metadata` | `phase-1-entities.md:121,122,123,125,126,130` |
| `Education` | `institution_logo_url`, `end_year` | `phase-1-entities.md:144,146` |
| `Language` | `flag_icon` | `phase-1-entities.md:161` |
| `Volunteering` | `organization_logo_url`, `description` | `phase-1-entities.md:175,176` |
| `GitHubMetric` | none (`metric_value` is `jsonb`, not nullable) | `phase-1-entities.md:188-191` |

Verbatim anchor for the two entities the aggregate nests most deeply:

> **experiences** … `| company_description | varchar | nullable |` … `| end_date | date | nullable (null = current) |` … `| parent_id | int FK | nullable, self-ref -> experiences.id |`
> — `../portfolio-api/docs/tasks/phase-1-entities.md:85,91,95`

> **skills:** … `| proficiency_level | int | nullable, 1-5 |`
> — `../portfolio-api/docs/tasks/phase-1-entities.md:67`

**Timestamps and dates as ISO strings.** `start_date` / `end_date` are `date` and `updated_at` /
`fetched_at` are `timestamp` in Postgres, but JSON has no date type — they arrive as strings.
Type them `string` (ISO-8601), not `Date`. Two reasons: a `Date` in the cache is not
JSON-compatible, and the official docs warn that *"Structural sharing only works with
JSON-compatible values, any other value types will always be considered as changed"*, which would
silently defeat the memoisation that keeps criterion 4's single cache entry stable.
[CITED: https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults]

### `src/types/` — the contract (excerpt: the four hardest shapes)

```ts
// Source: ../portfolio-api/docs/tasks/phase-1-entities.md (columns, types, nullability)
// Naming: camelCase per D-03. Nullability: `| null` per D-04. Localization: Localized<T> per D-05.
import type { Locale } from '@/i18n/locales'

/** A content field the API carries in every supported language (D-05, D-06). */
export type Localized<T> = Record<Locale, T>

/** Free-form backend JSON. Never `any` (QUALITY-03). */
export type Metadata = Record<string, unknown>

export interface Skill {
  id: number
  categoryId: number
  name: string
  icon: string | null            // nullable, devicon/simpleicons slug
  proficiencyLevel: number | null // nullable, 1-5 — always sent, even where the mock does not vary it
  isVisible: boolean             // default true
  displayOrder: number           // default 0
  // NOTE: no fill / x / y / rotation. Those live in src/lib/presentation/ (D-13, criterion 6).
}

export interface SkillCategory {
  id: number
  name: string
  icon: string | null            // nullable
  displayOrder: number           // default 0
  skills: Skill[]                // relation: SkillCategory 1:N Skill
}

export interface ExperienceBullet {
  id: number
  experienceId: number
  content: string
  category: string | null        // nullable, "achievement"/"responsibility"/"tech"
  isHighlighted: boolean         // default false
  displayOrder: number           // default 0
}

export interface Experience {
  id: number
  companyName: string
  companyDescription: string | null   // nullable
  companyLogoUrl: string | null       // nullable
  role: string
  location: string | null             // nullable
  employmentType: string              // "full-time", "contract", "intern"
  startDate: string                   // ISO-8601 — Postgres `date`, JSON string
  endDate: string | null              // nullable (null = current)
  scopeLine: string | null            // nullable
  isVisible: boolean                  // default true
  displayOrder: number                // default 0
  parentId: number | null             // nullable, self-ref -> experiences.id
  metadata: Metadata | null           // nullable, default {}
  bullets: ExperienceBullet[]         // relation: Experience 1:N ExperienceBullet
  children: Experience[]              // relation: Experience self-ref parent -> children
  // Localized content fields from the approved spec (D-05):
  period: Localized<string>
  meta: Localized<string>
  text: Localized<string>
  sub: {
    role: string                       // NOT localized — the spec carries a single string here
    period: Localized<string>
    text: Localized<string>
  } | null                             // present on 1 of the 6 spec rows (ABDOU | Retail Design)
}

export interface SideProject {
  id: number
  name: string
  tagline: string | null        // nullable
  description: string | null    // nullable
  imageUrl: string | null       // nullable
  techStack: string[]           // Postgres text[] array
  url: string | null            // nullable
  githubUrl: string | null      // nullable
  isVisible: boolean            // default true
  isFeatured: boolean           // default false
  displayOrder: number          // default 0
  metadata: Metadata | null     // nullable, default {}
  // Presentation-only fields from the spec (variant, number) also belong outside this type if
  // they are layout-only — but `variant` is a *content* choice per components.projectCard.variants,
  // so decide explicitly and record the decision.
}

/** The aggregate — one cache entry, one request (D-16). */
export interface ResumeResponse {
  profile: Profile | null
  socialLinks: SocialLink[]
  skills: SkillCategory[]
  experiences: Experience[]     // top-level rows only; children nested, per the backend query
  projects: SideProject[]
  education: Education[]
  languages: Language[]
  volunteering: Volunteering[]
  githubMetrics: GitHubMetric[]
}
```

The aggregate's membership is not invented — it is the backend's own return value, quoted from its
service implementation:

> `return { profile, socialLinks, skills, experiences, projects, education, languages, volunteering, githubMetrics };`
> — `../portfolio-api/docs/tasks/phase-4-resume-and-seed.md:39`

Note that `profile` is fetched with `findOne`, so it can be `null` while the arrays are always
present — that one `| null` is what makes the D-17 discriminated shape worth having.

**The spec's field names are not the contract's field names.** `docs/mockup-spec.json` is a design
document, not an API document, and its `data.experiences.items` records use
`period, role, company, meta, text, tags, node` — verified key list for `items[0]`
[VERIFIED: docs/mockup-spec.json `data.experiences.items[0]`]. The contract uses
`period, role, companyName, meta, text, bullets, displayOrder`. The mock is therefore a genuine
*translation*, and the plan should say so rather than implying a rename-free copy:

| Spec key (design) | Contract field (API) | Note |
|-------------------|----------------------|------|
| `company` | `companyName` | Rename. |
| `tags` | `bullets: ExperienceBullet[]` | The spec's `dataContract.mapping` says exactly this: `` `"data.experiences.items":"Experience[] with tags → ExperienceBullet[]"` `` [VERIFIED: docs/mockup-spec.json `implementation.dataContract.mapping`]. Each tag becomes a bullet with `category: 'tech'` and a synthetic `id`/`displayOrder`. |
| `role` | `role` | Also feeds `sub.role` where present. |
| `node` (`'active' \| 'past'`) | *(no contract field)* | The spec's own comment: *"node: 'active' = tertiary fill, 'past' = cream fill"* — a **fill**, i.e. presentation, exactly like the tile `fill` D-13 evicts. See Assumption A5. |
| `sub` | `sub` | Present on row 3 only; its `role` is a plain string while `period`/`text` are localized. |
| `period`/`meta`/`text` | `period`/`meta`/`text` | Already `{ 'pt-BR', en }` in the spec — a direct fit for `Localized<T>`. |


### `src/lib/api/config.ts` — the seam's constants

```ts
// Named constants only — docs/CONVENTIONS.md (c) forbids magic numbers.
// Statically referenced NEXT_PUBLIC_* vars: dynamic lookups are NOT inlined (Pitfall 3).
// Source: https://nextjs.org/docs/app/guides/environment-variables
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'
export const API_PATH_PREFIX = '/api/v1'
export const RESUME_PATH = '/resume'
export const USE_MOCK = (process.env.NEXT_PUBLIC_USE_MOCK ?? 'true') === 'true'
export const RESUME_REQUEST_TIMEOUT_MS = 10_000
```

### `src/lib/api/client.ts` — both branches, failing safely (D-14, D-19)

```ts
import { API_BASE_URL, API_PATH_PREFIX, RESUME_PATH, USE_MOCK } from '@/lib/api/config'
import { mockResume } from '@/lib/mock'
import type { ResumeResponse } from '@/types'

/** Thrown for any non-2xx response and for a missing base URL. */
export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message)
    this.name = 'ApiError'
  }
}

/**
 * The single seam. Success criterion 2 flips USE_MOCK to false and expects this branch to run
 * and to fail safely — a refused connection is the PASSING state (D-19).
 */
export async function fetchResume(): Promise<ResumeResponse> {
  if (USE_MOCK) {
    return mockResume
  }

  if (!API_BASE_URL) {
    throw new ApiError('NEXT_PUBLIC_API_URL is not set; cannot reach the live API')
  }

  const url = `${API_BASE_URL}${API_PATH_PREFIX}${RESUME_PATH}`
  const response = await fetch(url, { headers: { accept: 'application/json' } })

  // `fetch` does NOT reject on 4xx/5xx — without this check a 404 JSON body would resolve and
  // TanStack Query would record status: 'success'. (Pitfall 4)
  if (!response.ok) {
    throw new ApiError(`GET ${url} failed: ${response.status} ${response.statusText}`, response.status)
  }

  const payload: unknown = await response.json()
  return payload as ResumeResponse
  // queryFn contract: "Must return a promise that will either resolve data or throw an error.
  // The data cannot be undefined." — https://tanstack.com/query/latest/docs/framework/react/reference/useQuery
}
```

### Named query defaults + the one `queryOptions()` factory

```ts
// src/lib/api/query-config.ts — the agent's-discretion defaults, as named constants
/** Mock content is static; a generous staleTime is appropriate (CONTEXT.md, agent's discretion). */
export const RESUME_STALE_TIME_MS = 5 * 60 * 1000
/**
 * Criterion 2's failure check must OBSERVE the error state, and the client default is
 * `retry: 3` with exponential backoff capped at 30s (Pitfall 5). 0 makes the error arrive
 * promptly against a refused connection.
 */
export const RESUME_RETRY_COUNT = 0
/** The payload is static and identical for every visitor; refetching on focus buys nothing. */
export const RESUME_REFETCH_ON_WINDOW_FOCUS = false
```

```ts
// src/lib/api/resume-query.ts
import { queryOptions } from '@tanstack/react-query'
import { fetchResume } from '@/lib/api/client'
import {
  RESUME_REFETCH_ON_WINDOW_FOCUS,
  RESUME_RETRY_COUNT,
  RESUME_STALE_TIME_MS,
} from '@/lib/api/query-config'
import type { ResumeResponse } from '@/types'

/** The single query key. One cache entry (criterion 4). */
export const RESUME_QUERY_KEY = ['resume'] as const

/**
 * queryOptions() keeps type inference when options are extracted from the call site, and makes
 * queryClient.getQueryData(resumeOptions().queryKey) typed without generics.
 * Source: https://tanstack.com/query/latest/docs/framework/react/typescript
 */
export function resumeOptions() {
  return queryOptions<ResumeResponse>({
    queryKey: RESUME_QUERY_KEY,
    queryFn: fetchResume,
    staleTime: RESUME_STALE_TIME_MS,
    retry: RESUME_RETRY_COUNT,
    refetchOnWindowFocus: RESUME_REFETCH_ON_WINDOW_FOCUS,
  })
}
```

### `src/hooks/` — one owner query, four `select` projections (D-16, D-17)

```ts
// src/hooks/use-resume.ts — owns the query
'use client'
import { useQuery } from '@tanstack/react-query'
import { resumeOptions } from '@/lib/api/resume-query'

export function useResume() {
  const { data, isLoading, isError, error } = useQuery(resumeOptions())
  // D-17: discriminated shape. Components never see undefined-in-data and never see an
  // unhandled error. `isLoading` (not `isPending`) is the correct first-fetch flag; the reference
  // documents isLoading as `isFetching && isPending` and deprecates isInitialLoading.
  return { data, isLoading, isError, error }
}
```

```ts
// src/hooks/use-skills.ts — select-derived; ONE of four identical shapes
'use client'
import { useQuery } from '@tanstack/react-query'
import { resumeOptions } from '@/lib/api/resume-query'
import type { SkillCategory } from '@/types'

// Module-level selector: its reference is stable for the module's lifetime, so `select` only
// re-runs when `data` changes. A fresh inline arrow would re-run on every render.
// Source: https://tanstack.com/query/latest/docs/framework/react/reference/useQuery
const selectSkills = (resume: { skills: SkillCategory[] }): SkillCategory[] => resume.skills

export function useSkills() {
  const { data, isLoading, isError, error } = useQuery({
    ...resumeOptions(),
    select: selectSkills,
  })
  return { data, isLoading, isError, error }
}
```

The other three (`use-profile.ts`, `use-experiences.ts`, `use-projects.ts`) are the same file with a
different selector and return type. `useProjects` is the one place the plan may want to route
through the presentation merge for the card `variant`, but the merge must stay on the UI side of the
boundary — see below.

### `src/providers/query-provider.tsx` — the D-21 mount point

```tsx
// src/providers/query-provider.tsx
'use client'

import { QueryClient, QueryClientProvider, environmentManager } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState, type ReactNode } from 'react'

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Above 0 so the client does not immediately refetch after the SSR pass.
        // Source: https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr
        staleTime: RESUME_STALE_TIME_MS,
      },
    },
  })
}

let browserQueryClient: QueryClient | undefined

function getQueryClient() {
  if (environmentManager.isServer()) {
    // Server: always a new client, so requests never share cache.
    return makeQueryClient()
  }
  // Browser: one client for the tab, created lazily — never remade if React suspends mid-render.
  if (!browserQueryClient) browserQueryClient = makeQueryClient()
  return browserQueryClient
}

export function QueryProvider({ children }: { children: ReactNode }) {
  // NOTE: `useState` here would be wrong — React throws away the initial render if it suspends and
  // there is no boundary above. See the official guide's warning; this repo has no such boundary.
  const [queryClient] = useState(getQueryClient)
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* Docs: "By default, React Query Devtools are only included in bundles when
          process.env.NODE_ENV === 'development'". Devtools must be a devDependency for
          Next 13+ App Dir. */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
```

> **Deviation note for the plan:** the snippet above uses `useState(getQueryClient)` rather than a
> bare module call. The official guide warns *against* `useState` **when there is no Suspense
> boundary above the provider**; `useState(fn)` with a lazy initializer is the React-idiomatic way
> to get a stable per-mount value and is equivalent to the module-scoped variable for a single
> provider mount — but the *simpler* form here is a plain module-scoped read
> (`const queryClient = getQueryClient()`), which is what the official guide writes. Pick one and
> state why in the plan; do not mix. The guide's exact wording is in Pattern 4.

### `src/lib/i18n/resolve-localized.ts` — the single content-locale helper (D-07)

```ts
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales'
import type { Localized } from '@/types'

/**
 * The ONLY place a Localized<T> is indexed. D-07 forbids inline value['pt-BR'] at call sites,
 * so the missing-key policy is decided once.
 */
export function resolveLocalized<T>(value: Localized<T>, locale: Locale): T {
  return value[locale] ?? value[DEFAULT_LOCALE]
}
```

`Locale` and `DEFAULT_LOCALE` are reused from `src/i18n/locales.ts`, not redeclared — the file
already exports `export type Locale = 'pt-BR' | 'en'` (line 10) and
`export const DEFAULT_LOCALE: Locale = 'en'` (line 12). [VERIFIED: src/i18n/locales.ts:7-12]

### `src/lib/presentation/` — UI-only geometry, one pure merge (D-13, criterion 6)

```ts
// src/lib/presentation/skill-tile-view-model.ts
import type { Skill } from '@/types'

/** The closed set from components.tile.fills: cream | ink | deep. */
export type TileFill = 'cream' | 'ink' | 'deep'

/** UI-ONLY. Never part of Skill, never part of ResumeResponse. */
export interface SkillTileLayout {
  fill: TileFill
  x: number
  y: number
  rotation: number
}

export interface SkillTileViewModel {
  key: string          // stable identity used for React keys AND the join
  skill: Skill
  layout: SkillTileLayout
}

/**
 * Join by a TOTAL key. `slug` is not total: 5 of the 27 approved tiles (AWS, RAG, Agents, CI/CD,
 * LLMs) have slug === null. `label`/`name` is unique across all 27.
 */
export const TILE_LAYOUT_BY_KEY: Readonly<Record<string, SkillTileLayout>> = { /* 27 entries */ }

export function mergeTiles(skills: Skill[]): SkillTileViewModel[] {
  return skills.flatMap((skill) => {
    const layout = TILE_LAYOUT_BY_KEY[skill.name]
    if (!layout) return []
    return [{ key: skill.name, skill, layout }]
  })
}
```

Geometry facts the layout table must carry, straight from the spec: `boxWidth` is `1280`, `tileSize`
is `96`, `y` is measured from the box floor, and the `fill` distribution across the 27 tiles is
cream 14 / ink 8 / deep 5. [VERIFIED: docs/mockup-spec.json `data.skillTiles`]

### `.env.example` (new file — requires a `.gitignore` negation, Pitfall 1)

```dotenv
# Public runtime configuration. These are inlined into the client bundle at BUILD time:
# change a value, then restart the dev server (or rebuild). Source:
# https://nextjs.org/docs/app/guides/environment-variables

# Serve the in-app mock dataset instead of the live API. Default when unset: true.
NEXT_PUBLIC_USE_MOCK=true

# Base URL of the portfolio-api service (no trailing slash, no path prefix here).
# The client appends /api/v1 — see src/lib/api/config.ts.
NEXT_PUBLIC_API_URL=http://localhost:3001
```

`GA_ID` and `NEXT_PUBLIC_BASE_URL` are deliberately **not** in this file: `GA_ID` is a private
(non-`NEXT_PUBLIC_`) var and `.env.example` is for public config, and `NEXT_PUBLIC_BASE_URL` is an
existing concern D-15 explicitly leaves alone.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| One `useQuery` per resource (five keys, five requests) | One aggregate query + `select` projections | Design choice here (D-16) | One cache entry by construction; criterion 4 becomes a count-up check. `select` does not touch the cache, so the full payload stays available to any future consumer. |
| `select` inline in the hook body | `select` hoisted to a module-level function | Documented behaviour, not a version change | The reference states `select` runs *"if `data` changed, or if the reference to the `select` function itself changes"* — an inline arrow re-runs every render. [CITED: https://tanstack.com/query/latest/docs/framework/react/reference/useQuery] |
| `cacheTime` (v4) | `gcTime` (v5) | v5 | The v5 docs use `gcTime` throughout; default is `5 * 60 * 1000`, or `Infinity` during SSR. Any v4-era snippet found on the web will not compile. |
| `isInitialLoading` | `isLoading` | deprecated in v5 | The reference marks `isInitialLoading` **Deprecated** *"in favor of `isLoading` and will be removed in the next major version."* `isLoading` is defined as `isFetching && isPending`. [CITED: https://tanstack.com/query/latest/docs/framework/react/reference/useQuery] |
| `isServer` (a boolean export) | `environmentManager.isServer()` | current docs use the manager form | Both still exist in `@tanstack/query-core@5.104.3`, and `@tanstack/react-query` re-exports the whole of `query-core`. Prefer the manager form; the current official App Router guide writes `environmentManager.isServer()`. [CITED: https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr] |
| `staleTime: Infinity` as the only "never refetch" option | `staleTime: 'static'` | added in v5 | Docs: *"`'static'` and `Infinity` both prevent staleness-based refetches, but `'static'` is stricter: `queryClient.invalidateQueries()` can invalidate a query with `staleTime: Infinity`, but has no effect on `staleTime: 'static'`."* [CITED: https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults] Relevant if the mock ever needs to be invalidation-proof. |
| React Query's `useQuery` lifecycle callbacks (`onSuccess`/`onError`) | `useEffect` or the query's own state | removed in v5 | Any tutorial that wires `onSuccess` inside `useQuery` will not typecheck. |
| Prefetch + `dehydrate` + `HydrationBoundary` for every App Router page | Only when a Server Component needs the data | current guidance | The guide says for a brand-new Server Components app: *"start out with any tools for data fetching your framework provides you with and avoid bringing in React Query until you actually need it."* [CITED: https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr] Out of scope here — the mock is client-only. |

**Deprecated/outdated in this repo's own sources:**
- `PROJECT.md` names `@tanstack/react-query` as chosen, but it is **not** in `package.json`. D-20 is
  correct; the spec's `implementation.dependencies.present` list (`gsap`, `@gsap/react`,
  `framer-motion`, `next-intl`, `lucide-react`) omits react-query entirely, so the spec is not a
  reliable dependency inventory either.
- `implementation.dependencies` lists `matter-js` and `framer-motion` — both are Phases 3/5 concerns,
  not this phase's. Do not install them here.
- The spec's `divergences` records that `PROJECT.md`'s "no paid GSAP plugins" constraint is obsolete.
  Not this phase's problem, but it confirms the spec is the more current document when the two
  disagree.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The (unbuilt) backend will serialise its snake_case columns to camelCase as D-03 declares | Standard Stack / Code Examples | Every contract type and every mock record is wrong; the live branch deserialises into the wrong shape. D-03 accepts this and calls the reversal "costly", and the backend's own example JSON already mixes casing (`socialLinks` beside `company_name`), which is weak evidence that it will land camelCase. Low residual risk, but the *live* verification (v2 `LIVE-01`) is where it gets proven — nothing this phase can do confirms it. |
| A2 | `ResumeResponse.profile` can be `null` (the backend uses `findOne`) | Code Examples | If `profile` is guaranteed, the `\| null` is dead weight; if it is not guaranteed and the type says non-null, the first render crashes. The backend source is `this.profileRepo.findOne({ where: { id: 1 } })`, which returns `Profile | null` in TypeORM. Defensive typing is the safe direction. |
| A3 | Date/timestamp fields arrive as ISO-8601 strings, not `Date` objects | Code Examples | If the serializer emits epoch numbers, the type is wrong (though the mock and the live branch would both be wrong together, so nothing breaks until `LIVE-01`). |
| A4 | The tile `x`/`y` numbers are the final, approved geometry and `y` is measured from the box floor | Code Examples | The spec's own `$comment` states *"x/y are px inside the 1280px-wide physics box (board 1440 minus 80px side padding); y is measured from the box floor. Panels must keep the same box aspect for exact fidelity."* This is spec-verbatim, so it is low risk — but the Phase 5 pile engine may legitimately reposition tiles, so the layout table must be treated as *seeded starting positions*, not immutable constants. |
| A5 | `Experience.node` (`'active' \| 'past'`) is presentation, not content, and therefore does not belong on the contract type | Code Examples | The spec's `$comment` says *"node: 'active' = tertiary fill, 'past' = cream fill"* — a fill, exactly the same class of value as the tile `fill` that D-13 evicts into the UI layer. If the plan instead puts `node` on `Experience`, criterion 6's principle is applied inconsistently (and it is inconsistent, not wrong — the criterion names only tile fields). Worth an explicit decision either way. |
| A6 | A `staleTime` of 5 minutes and `retry: 0` are the right defaults | Code Examples | These are recommendations, not locked decisions (the agent's-discretion item names all three). If `retry: 0` is judged too aggressive for a real network hiccup, criterion 2's failure check simply needs a longer wait. |
| A7 | The 6 spec experiences are "Real LinkedIn content" and are therefore not checkable against `career-ops/cv.md` | Common Pitfalls / Open Questions | The spec's own `$comment` reads: *"Real LinkedIn content. Maps to the backend contract entities Experience + ExperienceBullet (most recent first)."* If that claim is itself untrue (i.e. the roles are fabricated), then D-08 ships fabricated content into a public portfolio — a user-facing risk, not a technical one. This is the single most important thing to confirm with the user. |

**If this table were empty, all claims were verified or cited.** It is not empty: A1, A3 and A7 in
particular need a human answer, and A7 should be raised as a checkpoint rather than resolved by the
planner.

## Open Questions (RESOLVED)

**All five are resolved below.** Each carries an inline `RESOLVED` marker naming the mechanism and
where it lands in the plan set. None silently narrows a criterion or a locked decision.

1. **Criterion 3's re-scope (blocks a clean "phase complete" claim).**
   - What we know: the spec has 6 experiences and says they are real LinkedIn content; `cv.md` has
     4 and contains neither ABDOU nor Industrial Service.
   - What is unclear: whether the user wants `career-ops/cv.md` itself updated to add the two
     missing roles (making the criterion literally true) or criterion 3 amended to the spec-vs-CV
     split recommended in Pitfall 6.
   - Recommendation: raise a `checkpoint:human-verify` before that verification task; do **not**
     silently narrow the criterion. Both resolutions are cheap; picking the wrong one silently is
     not.
   - **RESOLVED:** a `checkpoint:decision` gate in plan `02-05` (Task 1) surfaces both routes to
     the user *before* the criterion-3 evidence task runs; nothing is narrowed silently, and the
     chosen route is recorded in the phase SUMMARY.

2. **Does the phase add a test runner in Wave 0?**
   - What we know: no runner exists; `playwright@1.64.1` is a library with no config; four of six
     criteria are browser-rendered.
   - What is unclear: whether a source-assertion-plus-manual-devtools verification is acceptable for
     criteria 1/2/4, or the user wants automated browser assertions (a new dependency with its own
     legitimacy checkpoint).
   - Recommendation: default to the zero-new-dependency shape (lint + `tsc` + greps + `/scratch`
     observation), and treat a runner as an explicit opt-in the plan surfaces to the user.
   - **RESOLVED:** the zero-new-dependency shape is adopted — every plan's `<verify>` is `lint` +
     `tsc --noEmit` + grep/source assertions + `/scratch` observation, and a runner stays an
     explicit user opt-in surfaced at the `02-01` package checkpoint (never installed by default).

3. **The tiles→category mapping the spec does not carry.**
   - What we know: `data.skillCategories` has 6 categories (`ai`, `languages`, `backend`,
     `databases`, `cloud`, `frontend`); no tile record has a `category`/`categoryId` field at all
     (verified: `t.tiles.some(x => 'category' in x || 'categoryId' in x)` → `false`). `SKILLS-05`
     (pill rows highlighting matching tiles) depends on this mapping existing.
   - What is unclear: whether the mapping is derived at Phase 2 (mock assignment) or Phase 5
     (presentation), and from which source — the CV's `Technical Skills` groups are the natural
     candidate.
   - Recommendation: derive it in Phase 2 as a mock-side field (`Skill.categoryId`, mirroring the
     backend's real FK), because the contract *already* has `Skill.categoryId` and the backend's
     `GET /skills` nests skills inside their category — so the mock should be shaped that way
     anyway. `data.skillTiles.tiles` is a flat 27, but `dataContract.mapping` says it maps to
     `` `Skill[]` `` — and `Skill` carries `categoryId`. Resolving this also removes any need for a
     separate tile→category lookup later.
   - **RESOLVED:** derived in Phase 2 as a mock-side `Skill.categoryId` (mirroring the backend FK) in
     plan `02-03`; every one of the 27 mock skills carries one of the 6 category ids and the
     comparator asserts 27 `categoryId` fields are present and only the 6 known ids are used.

4. **`Skill.name` vs `Skill.label` as the tile identity.**
   - What we know: the 27 tiles have `label`, not `name`; all 27 labels are unique; the `Skill` entity
     has `name` and no `label`.
   - What is unclear: which field carries the tile's visible text and which serves as the join key.
   - Recommendation: `Skill.name` = the tile label (e.g. `"TypeScript"`), because the backend has no
     `label`; the presentation map keys on `skill.name`. This also satisfies D-09/D-11's "no
     placeholder reaches the mock" for the tiles.
   - **RESOLVED:** `Skill.name` is the tile identity and the mock sets it to the tile's label. The
     join key is confirmed at the `02-04` `checkpoint:decision` (bounded to `join-on-name` and
     `join-on-icon-with-name-fallback`); the `02-04` Task 3 verify is key-agnostic and passes under
     either, so the checkpoint cannot strand the criterion.

5. **`api_coverage_gate` — see the dedicated section below.**
   - **RESOLVED:** the one-row frontier is written into the phase artifacts — plan `02-05` appends
     the "one operation consumed / eight reachable with zero component edits / seam lives in
     `src/lib/api/client.ts`" note to the SUMMARY, and `COVERAGE.md` is written only if the user's
     gate policy requires a file (the row marked `UNTESTED — backend unbuilt`).

## External API Surface (api_coverage_gate)

`.planning/config.json` does not declare `workflow.api_coverage_gate`, and the research contract
treats an absent key as enabled — so this section is included deliberately.

**The external-API surface this phase depends on is exactly one operation:**

| Method | Path | Consumer | Status |
|--------|------|----------|--------|
| `GET` | `{NEXT_PUBLIC_API_URL}/api/v1/resume` | `src/lib/api/client.ts` (live branch) | **Unavailable** — the backend is unbuilt (D-01) and verifying against it is `LIVE-01`, deferred to v2 |

The backend's full public surface is larger — `GET /api/v1/{profile, social-links, skills,
experiences, projects, education, languages, volunteering, resume}` plus admin-protected
`POST`/`PATCH`/`DELETE` requiring an `x-api-key` header
[VERIFIED: ../portfolio-api/docs/tasks/phase-2-feature-modules.md:26-131, :138]. This phase consumes
**one** of the nine public GETs and **zero** of the write endpoints.

**Recommendation for the planner:** a `COVERAGE.md` for this phase would be a one-row table plus a
"not built yet" status, which is not worth a document — but the *frontier* is worth writing down,
because D-16 deliberately leaves room for it. The honest artifact is a short note appended to the
phase's SUMMARY (or the `/scratch` route's own commentary) stating: (a) one operation consumed,
(b) its exact shape, (c) that the remaining eight are reachable with zero component edits precisely
because the seam sits in `src/lib/api/client.ts`. If the user's `api_coverage_gate` policy requires a
file, create `COVERAGE.md` with the table above and mark the row `UNTESTED — backend unbuilt`.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Runtime for Next.js, `tsc`, scripts | ✓ | `v22.16.0` | — |
| pnpm | Package manager (repo uses pnpm; `pnpm-lock.yaml` present) | ✓ | `10.14.0` | npm `11.4.2` is also present and working |
| npm registry access | Installing the two TanStack packages | ✓ | npm `11.4.2` | — |
| `@tanstack/react-query` | The phase's core (D-20) | ✗ | — | Must be installed; `node_modules/@tanstack` does not exist |
| `@tanstack/react-query-devtools` | Criterion 4's observable evidence | ✗ | — | Must be installed as a devDependency |
| Next.js dev server | Observing criteria 1, 2, 4, 6 on `/scratch` | ✓ | running — `http://localhost:3000` answers `307` (the next-intl locale redirect) | `pnpm dev` (`next dev --turbopack`) |
| `portfolio-api` on `localhost:3001` | Criterion 2's failure half | ✗ | — | **None needed — the absence IS the test.** `curl http://localhost:3001/api/v1/resume` returns `http=000` (no listener), which is exactly D-19's passing state. Do not stand up a backend. |
| TypeScript compiler | Every phase gate | ✓ | `typescript ^5` in devDependencies; `tsconfig.json` present; `npx tsc --noEmit` is part of the husky hook | — |
| ESLint | Every phase gate | ✓ | `eslint ^9` + `eslint-config-next 15.2.4`; `eslint.config.mjs` present | — |
| Prettier | `lint-staged` pre-commit | ✓ | `3.5.3`; `.prettierrc` + `.prettierignore` present | — |
| Git | The `.env.example` gitignore check (Pitfall 1) | ✓ | `git check-ignore` verified this session | — |
| A test runner | Automating criteria 1/2/4/6 | ✗ | — | **None installed and none configured.** `playwright@1.64.1` is a library with no `playwright.config.*` and no browser binaries asserted. Wave 0 must decide (Open Question 2). |
| `public/cv/*.pdf` | `ResumeResponse.resume.href` (D-12) | ✓ | both files present | — |
| `.env.example` | D-15's deliverable | ✗ | — | Must be created **and un-ignored** (Pitfall 1) |

**Missing dependencies with no fallback:**
- `@tanstack/react-query` and `@tanstack/react-query-devtools` — the phase cannot be built without
  them. Both carry a `checkpoint:human-verify` obligation from the Package Legitimacy Audit.

**Missing dependencies with fallback:**
- A test runner — the fallback is the source-assertion + `/scratch`-observation shape described in
  Validation Architecture. It covers criteria 5 and 6 rigorously and criteria 1/2/4 by documented
  manual observation.
- `portfolio-api` — intentionally absent; its absence is a required input, not a gap.

## Validation Architecture

> `workflow.nyquist_validation` is **absent** from `.planning/config.json` (the file exists but
> declares only `workflow._auto_chain_active` and `workflow.use_worktrees`), so this section is
> included. There is **no test framework in this repo**, so the map below is command-and-artifact
> based and Wave 0 must not silently add a dependency.

### Test Framework

| Property | Value |
|----------|-------|
| Framework | **None.** No jest/vitest/playwright config, no `tests/`, no `e2e/`. `playwright@1.64.1` is a library dependency only. |
| Config file | none — see Wave 0 |
| Quick run command | `npx tsc --noEmit && npx next lint` |
| Full suite command | `npx tsc --noEmit && npx next lint && npx next build` |

Both commands are already the project's own gate: the husky pre-commit hook runs `npx lint-staged`,
`next lint --fix` and `tsc --noEmit`, and `docs/CONVENTIONS.md` (d) requires
`npx tsc --noEmit && npx next lint` green on every commit.

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| DATA-01 | 12 types mirror the backend columns, camelCase, `\| null` nullability, no `any` | build-time type check + source assertion | `npx tsc --noEmit` and `rg -n "\bany\b" src/types/` (expect 0) | ✅ `tsconfig.json` exists |
| DATA-02 | Mock content matches the approved spec: 6 experiences, 6 skill categories, 27 tiles, 4 project cards; contact/social values are the real CV values | source assertion (data, not types) | `node -e "…compare src/lib/mock/* against docs/mockup-spec.json…"` — a small script; plus `rg -c "mhenrique.sousa43@gmail.com\|mathensousaa\|matheus-de-sousa" src/lib/mock/` | ❌ Wave 0 — the comparator does not exist, and the mock does not exist yet |
| DATA-03 | `NEXT_PUBLIC_USE_MOCK` selects the branch; both branches ship | source assertion + manual | `rg -n "NEXT_PUBLIC_USE_MOCK" src/lib/api/config.ts` (expect exactly one, static — Pitfall 3) then `/scratch` at `true` then `false` after a **server restart** (Pitfall 2) | ❌ Wave 0 — needs `/scratch` |
| DATA-04 | One cache entry; provider mounted; five hooks exported with the D-17 shape | manual (devtools) + source assertion | `/scratch` renders `useQueryClient().getQueryCache().getAll().map(q => q.queryKey)` → expect exactly `[['resume']]`; plus `rg -n "export function use(Resume\|Profile\|Experiences\|Skills\|Projects)" src/hooks/` (expect 5) | ❌ Wave 0 — needs `/scratch` |
| DATA-05 | No component file imports the fetch layer | source assertion | `rg -n "lib/api\|fetch(" src/components/` → expect **0 hits** | ✅ command only; no file needed |
| QUALITY-02 | One component per new file; sections compose and never fetch | source assertion + review | `rg -c "export (function\|const)" src/providers/query-provider.tsx` → expect 1 default/primary export; `rg -n "useQuery\|useResume" src/components/` → expect 0 | ✅ command only |
| Criterion 6 | The payload the client returns contains API fields only — no tile `fill`/`x`/`y`/`rotation` | source assertion | `rg -n "fill\|rotation\|positionX\|\bx:\|y:" src/types/` → expect **0 hits**; and `rg -n "fill\|x\|y\|rotation" src/lib/presentation/` → expect the 27 entries | ✅ command only |
| Criterion 1 | The scratch page resolves all five resources through the hooks | manual | `/scratch` with `USE_MOCK=true`; assert 1 profile, 6 categories, 27 tiles, 4 projects, 6 roles rendered, and that every value came from `useResume`/derived hooks (the route reads no literals) | ❌ Wave 0 — needs `/scratch` |
| Criterion 2 | Flipping the switch sends the hooks at the base URL with **zero component edits**; failure is a loading/error state, not a crash | manual + source assertion | capture `git status --short` before and after the flip (expect only `.env` changed), then `/scratch` with `USE_MOCK=false` and nothing on `:3001` → error state renders (wait past `retry`, Pitfall 5) | ❌ Wave 0 |
| Criterion 4 | Devtools show one cache entry per resource key, no duplicate request | manual (devtools) | devtools panel + network tab on a single `/scratch` load: one `GET /api/v1/resume`, one cache entry | ❌ Wave 0 |
| Criterion 3 | **Re-scope required** — see Pitfall 6 | manual | the amended criterion from Open Question 1 | ❌ Wave 0 |

### Sampling Rate

- **Per task commit:** `npx tsc --noEmit && npx next lint` (already enforced by the husky hook — a
  task that cannot pass these cannot be committed at all).
- **Per wave merge:** `npx tsc --noEmit && npx next lint && npx next build`.
- **Phase gate:** the full three-command suite green, **plus** the manual `/scratch` evidence for
  criteria 1, 2 and 4 captured into the SUMMARY before `/gsd-verify-work` — because D-18 deletes the
  route in the final task and the evidence must outlive it.

### Wave 0 Gaps

- [ ] **`.gitignore` negation for `.env.example`** — `!.env.example` after the `.env*` line, verified
      with `git check-ignore -v .env.example` (expect no output) and `git status --short` (expect
      the file to appear). Without this, D-15's deliverable is invisible to git (Pitfall 1).
- [ ] **A decision on the test runner** — record it explicitly in the plan (Open Question 2). If the
      answer is "none", the Wave 0 task is the comparator script below instead of a framework.
- [ ] **A mock-vs-spec comparator** — a small Node script (no new dependency; `docs/mockup-spec.json`
      is readable with `require`) that asserts: 6 experiences, 6 skill categories, 27 tiles with the
      spec's `x`/`y`/`rotation`/`fill`, 4 project cards with `variant` 0–3, and that
      `src/lib/mock/**` contains no `"TODO"` / `[NOME` / `[TECH]` placeholder string. This is the
      cheapest way to make DATA-02 and criterion 3 checkable without a runner.
- [ ] **The `/scratch` route** — `src/app/[locale]/scratch/page.tsx`, client component, deleted in
      the final task (D-18).
- [ ] **Framework install: none** — deliberately. If the user opts into Playwright's runner instead,
      it becomes a new dependency and needs its own legitimacy checkpoint.

## Security Domain

> `security_enforcement` is **absent** from `.planning/config.json`, so this section is included.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | **No** | No auth surface in this phase. The frontend never authenticates; the backend's admin writes require an `x-api-key` header that this phase must not and does not send. |
| V3 Session Management | **No** | No sessions, no cookies set, no tokens stored. |
| V4 Access Control | **No** | All data consumed is public portfolio content. The one access-control-adjacent risk is accidental write capability — the client issues `GET` only; do not add a generic `request(method, path)` helper that would make a future `POST` one call away. |
| V5 Input Validation | **Yes** | The live branch consumes untrusted JSON. Validate explicitly at the boundary: `response.ok` before parsing (Pitfall 4) and a narrow shape guard (or `zod@^4.1.12`, already installed) before the value reaches React (Pitfall 10). Never resolve `undefined` from a `queryFn`. |
| V6 Cryptography | **No** | Nothing is encrypted, hashed, signed or verified in this phase. If a later phase adds it, use a library — never hand-roll. |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| **4xx/5xx resolved as success** — `fetch` does not reject on HTTP error status, so an error body reaches the UI tagged as valid data | Spoofing (the app presents a fabricated success state) | `if (!response.ok) throw new ApiError(...)` in the live branch; TanStack Query only records `status: 'error'` when the `queryFn` throws. **This is the single most likely defect in the phase.** |
| **Malformed-but-2xx JSON reaches React** — a 200 with an unexpected body makes `resume.profile.name` throw during render, crashing the route | Tampering / Denial of Service | A narrow guard before returning, or `zod` at the boundary (Pitfall 10). Throw, never coerce to `undefined`. |
| **Real contact details shipped in the client bundle** — `src/lib/mock/*` is imported by the client query function, so the email and phone are inlined into every visitor's JS | Information Disclosure | Accepted and intentional: these are public portfolio contact details (D-09). The mitigation is a **rule**, not a control — nothing goes into `src/lib/mock/` that is not already public, and no secret-shaped placeholder is ever added there (Pitfall 11). |
| **Devtools shipped to production** — the devtools panel rendering in a production build leaks cache contents and internal query keys | Information Disclosure | The official docs state devtools are *"only included in bundles when `process.env.NODE_ENV === 'development'`"* [CITED: https://tanstack.com/query/latest/docs/framework/react/devtools]. Verify it rather than trust it: after `next build`, grep the production bundle for the devtools marker and expect zero hits. Install it as a **devDependency** (the docs require this for Next 13+ App Dir) so a production install cannot resolve it at all. |
| **`error.message` leaking backend internals** — an `ApiError` that interpolates the raw response body can surface stack traces, SQL fragments or internal hostnames | Information Disclosure | `ApiError` should carry the method, URL and status/statusText — all already public — and **never** the response body. Read the body only into a bounded shape guard, never into the thrown message. |
| **SSRF via a user-controlled base URL** — if a future phase lets a user or a query param set `NEXT_PUBLIC_API_URL`, the client becomes a request forwarder | Tampering | Not a live risk here: the value is build-time env, and the client is not a server proxy. The mitigation is a constraint on future work — keep the base URL build-time, and if it ever becomes dynamic, allowlist the host. |
| **Prototype pollution through `metadata: Record<string, unknown>`** — spreading backend JSON into an object literal | Tampering | `metadata` is carried, never merged. Do not write `{ ...metadata }` into any state object, and do not `Object.assign` it onto anything. The type is `Record<string, unknown>` per D-04; treat it as opaque. |
| **A permanent public verification route** — `/scratch` left in a production build exposes raw payloads and cache keys | Information Disclosure | D-18: delete it in the phase's final task. If the plan keeps a smoke surface, it must be guarded by a non-production check, and the guard must be a *build-time* condition, not a runtime one a visitor can flip. |

**No secrets are introduced by this phase.** `GA_ID` and `NEXT_PUBLIC_BASE_URL` are the only env vars
today and both stay as they are (D-15). The two new vars are both `NEXT_PUBLIC_` and both
non-sensitive by construction.

## Sources

### Primary (HIGH confidence)

- `../portfolio-api/docs/tasks/phase-1-entities.md` — read in full this session (223 lines). Source of
  truth for the 12 entities, every column, type, nullability and relation. All nullability claims in
  **Code Examples → Nullability, complete** cite specific lines from this file.
- `../portfolio-api/docs/tasks/phase-2-feature-modules.md` — read in full (140 lines). Public vs
  admin endpoint surface and the `/api/v1` path prefix.
- `../portfolio-api/docs/tasks/phase-4-resume-and-seed.md` — read in full (119 lines). The aggregate
  `GET /resume` service implementation and the expected response shape.
- `docs/mockup-spec.json` (2863 lines) — the approved spec. Phase 2 keys inspected programmatically:
  `data.nav` (4 items), `data.skillCategories` (6), `data.skillTiles` (27 tiles, `boxWidth` 1280,
  `tileSize` 96, fills cream 14 / ink 8 / deep 5, 22 non-null slugs), `data.projectCards` (4, all
  placeholders, variants 0–3), `data.experiences.items` (6), `data.socialLinks` (2),
  `data.resume`, `data.contact`, `components.tile`, `components.projectCard`,
  `implementation.dataContract`, `implementation.dependencies`, `implementation.i18n`, `divergences`,
  `openQuestions`.
- `../../career-ops/cv.md` — read in full (119 lines). 4 experience entries, 3 side projects, the real
  contact/social values, education, languages, volunteering.
- `src/i18n/locales.ts`, `src/config/environment.ts`, `src/app/[locale]/layout.tsx`,
  `src/lib/utils.ts`, `package.json`, `docs/CONVENTIONS.md`, `.gitignore` — all read this session.
- npm registry, via `npm view` — `@tanstack/react-query` and `@tanstack/react-query-devtools`
  versions, publish dates, license, peers, postinstall, repository.

### Secondary (MEDIUM confidence)

Official first-party documentation, fetched and quoted this session. The documentation-lookup seam
classifies the `webfetch` provider at LOW, and the TanStack pages below were fetched via the
sanctioned fallback (the Context7/ref/jina MCP servers are unavailable in this runtime) — so treat
these as **documented and quoted verbatim**, not as independently cross-checked:

- https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults — staleTime,
  retry/backoff, gcTime, structural sharing, `'static'`.
- https://tanstack.com/query/latest/docs/framework/react/reference/useQuery — the option/result
  tables, `select` semantics, `queryFn`'s "cannot be undefined" contract, `isInitialLoading`
  deprecation, `isLoading` definition, `status` union.
- https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr — the `'use client'`
  providers pattern, `environmentManager.isServer()`, the `useState` warning, `staleTime` above 0,
  the Server Actions warning.
- https://tanstack.com/query/latest/docs/framework/react/devtools — devtools as a devDependency for
  Next 13+ App Dir, NODE_ENV gating, `initialIsOpen`.
- https://tanstack.com/query/latest/docs/framework/react/typescript — `queryOptions()` inference,
  and the explicit recommendation to lock to a specific patch release.
- https://nextjs.org/docs/app/guides/environment-variables (page `lastUpdated: 2026-08-25`) —
  build-time inlining of `NEXT_PUBLIC_*`, non-inlined dynamic lookups, the "no longer respond to
  changes after being built" warning, load order.

### Tertiary (LOW confidence)

- Nothing material. The seam's `package-legitimacy check` verdicts (`SUS`, reason `too-new`) are
  LOW-tier by provider and are reported as such in the Package Legitimacy Audit, where they are
  contradicted by the HIGH-tier registry facts (`time.created` 2022, 65.1M downloads, official repo).

## Metadata

**Confidence breakdown:**

- **Standard stack: HIGH.** Both packages exist, versions, peers, licenses, publish dates, download
  counts and the absence of a `postinstall` were confirmed directly against the npm registry this
  session, and every peer constraint is satisfied by the repo's current `package.json`.
- **Architecture: MEDIUM–HIGH.** The repo-side facts (no provider directory, empty `src/types/`,
  `Locale` already exported, `layout.tsx` is an async server component exporting
  `generateMetadata`, `.env.example` gitignored, no test runner) are HIGH — each was read directly.
  The TanStack/Next.js behavioural claims are from first-party official docs quoted verbatim, which
  the seam classifies MEDIUM because they were fetched via `webfetch` rather than Context7.
- **Pitfalls: HIGH for the repo-specific ones, MEDIUM for the library-behaviour ones.** The
  gitignore, cv.md-vs-spec, slug-null and no-test-runner pitfalls are all verified against files read
  in this session. The inlining, `fetch`-on-4xx and default-`retry` pitfalls are documented behaviour
  quoted verbatim from official docs.
- **Validation: HIGH.** The absence of a test framework, the existing husky hook contents, and the
  lint/tsc gate were all confirmed directly.

**Research date:** 2026-10-16
**Valid until:** 2026-11-15 (30 days — TanStack Query publishes patches frequently; the exact version
`5.104.3` should be re-checked at install time, and the two `[SUS]` verdicts must be treated as
fresh regardless).







