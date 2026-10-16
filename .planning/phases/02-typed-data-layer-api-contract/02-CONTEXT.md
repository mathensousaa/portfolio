# Phase 2: Typed Data Layer & API Contract - Context

**Gathered:** 2026-10-16
**Status:** Ready for planning

<domain>
## Phase Boundary

The data spine every section in Phases 4–6 reads from: the TypeScript contract that mirrors the
backend entities, a CV-backed mock dataset, a **server-first** API client honouring
`NEXT_PUBLIC_USE_MOCK`, and the typed accessors (`getProfile`, `getResume`, `getExperiences`,
`getSkills`, `getProjects`) — plus the UI-only presentation layer that keeps tile
`fill`/`x`/`y`/`rotation` out of the API type.

Delivers: `src/types/` contract, `src/lib/api/` client (mock + live branches), `src/lib/mock/`
dataset, `src/lib/presentation/` tile presentation layer, `src/lib/api/accessors.ts` typed
accessors, a documented `.env.example`, and a temporary `/scratch` verification route.

**Superseded 2026-10-16 (author decision, before any plan executed):** the react-query decisions
(old D-16/D-17/D-18/D-20/D-21) were replaced by D-16/D-17/D-18/D-20/D-21 as rewritten below —
the data layer is **server-first**. Nothing was built under the old decisions (0/5 plans executed).

Not in this phase: any section content, any animation, the custom cursor, the header/dock, i18n
copy for chrome, or per-locale metadata. Those belong to Phases 3–8. **No backend code**: the
`portfolio-api` service is a separate sibling repo and is out of scope for this milestone.

</domain>

<decisions>
## Implementation Decisions

### Scope confirmation (author-directed)
- **D-01:** This milestone is **frontend-only with all data mocked in the frontend**. The backend is
  built in a later milestone; that milestone migrates the data and connects the live API. This
  phase therefore ships both halves of the `NEXT_PUBLIC_USE_MOCK` seam (D-14) but proves the live
  half only to the point of *failing safely*. — **Reversibility:** reversible — the mock dataset is
  the sanctioned placeholder that the later milestone deletes once the live API carries real data;
  no contract type and no component has to unlearn it.

### Contract surface & fidelity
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

### Locale and content language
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
- **D-07:** The locale is selected for content by a single pure helper — one function, so every
  section resolves a `Localized<T>` the same way. No component indexes `value['pt-BR']` inline. The
  server path reads the request locale via next-intl's `getLocale()`; a `useLocale()`-backed variant
  exists only for client leaves that genuinely resolve content in the browser (D-06, D-21).

### Mock content sourcing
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

### Presentation-layer split
- **D-13:** The tile `fill` / `x` / `y` / `rotation` fields live in a **UI-only module and a UI-only
  view-model type**, never in the API `Skill` type. The join key is `slug`. A single pure helper
  merges `Skill[]` with the presentation map; no component performs the merge. Directly satisfies
  success criterion 6 — the same API response could feed a different layout.

### Client, switch, and accessors (server-first — rewritten 2026-10-16)
- **D-14:** **Both branches ship.** `NEXT_PUBLIC_USE_MOCK=true` (default) resolves to the mock
  implementation; `false` issues a real HTTP GET against the API base URL. The live branch is wired
  and proven to *fail safely* (error state via the error boundary, never a crash) — it is explicitly **not** proven
  against real data; `LIVE-01` covers that in v2. This is the roadmap's success criterion 2.
- **D-15:** Env vars: `NEXT_PUBLIC_USE_MOCK` (the switch) and `NEXT_PUBLIC_API_URL` (the API base
  URL, default `http://localhost:3001`, path prefix `/api/v1`). Both documented in a **new**
  `.env.example` — the repo currently has none. The existing `src/config/environment.ts`
  (`NEXT_PUBLIC_BASE_URL` = the site's own origin) is a *different* concern and is left alone.
- **D-16:** The **aggregate `GET /resume` is the single fetch**. `getResume()` is the only request;
  the other four accessors (`getProfile`, `getExperiences`, `getSkills`, `getProjects`) are pure
  selectors over that one result, not separate requests. Rationale: the backend's own
  `../portfolio-api/docs/tasks/phase-4-resume-and-seed.md` defines `/resume` as *"a single endpoint
  that returns all portfolio data in one call"*, and all 5 resources are needed on every page load —
  so one round trip and one render-time request beat five. This also makes success criterion 4 (one
  aggregate request per page load, no duplicate request) trivially true, and keeps `QUALITY-06`
  happy. Per-resource endpoints (`/profile`, `/skills`, …) exist on the backend and can be adopted
  later with zero component edits (Dependency Inversion).
- **D-17:** Every accessor resolves on the server and returns its typed payload, or throws a typed
  error that the Server Component surfaces through Next.js's error boundary. There is no
  `undefined`-in-data state and no client-side `isLoading`: the data is resolved before render.
  Criterion 2's "failure surfaces as a state instead of a crash" is satisfied by the error boundary.

### Verification surface
- **D-18:** A **temporary scratch route** is the verification surface for criteria 1, 4, 5 and 6. It
  is a **Server Component** that calls every accessor and renders its payload, so the phase is
  provable without any section existing. Criterion 4 is proven by the server issuing exactly one
  aggregate request per render — the assertion travels with the page, not with devtools. It is
  **deleted in the phase's final task**, after the evidence is captured in
  the plan SUMMARY — the shipped app stays clean. If the plan needs a persistent smoke surface it
  must be guarded by a non-production check, never left as a public route.
- **D-19:** The failure half of criterion 2 is proven by running the scratch route with
  `NEXT_PUBLIC_USE_MOCK=false` and no backend listening — the assertion is the rendered error state,
  not a log line.

### Dependencies
- **D-20:** **No client cache library is installed.** `@tanstack/react-query` and
  `@tanstack/react-query-devtools` are explicitly **not** added (this supersedes the earlier D-20,
  which would have installed both). A static, read-only CV payload has no mutations, no real-time
  updates and no cross-route client cache to manage, so the library would add ~13 KB gzipped and a
  client provider for no benefit. Consequence: this phase no longer needs the package-legitimacy
  checkpoint that guarded those installs — the only remaining dependency work is nothing at all.
- **D-21:** There is **no provider to mount**, and `src/app/[locale]/layout.tsx` is **not modified**
  by this phase. Data is fetched in Server Components and passed down as props. Consequence to
  record for Phases 4–6: **sections stay Server Components** — only interactive leaves (filters,
  carousels, the skills pile) are client components, and they receive their data as props rather
  than fetching it themselves.

### the agent's Discretion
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

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Contract source (the authority for every type)
- `../portfolio-api/docs/tasks/phase-1-entities.md` — the 12 entities, every column, type,
  nullability and relation. **This is the source of truth for `src/types/`.**
- `../portfolio-api/docs/tasks/phase-2-feature-modules.md` — the endpoint surface per module
  (`GET /profile`, `GET /social-links`, `GET /skills`, `GET /experiences`, `GET /projects`, …),
  public GETs vs admin writes, and the `/api/v1` path prefix.
- `../portfolio-api/docs/tasks/phase-4-resume-and-seed.md` — `GET /resume` as the single aggregate,
  its exact response shape, and the real seed content (which the mock must agree with).

### Design + content contract
- `docs/mockup-spec.json` — the approved spec. Phase 2 keys: `implementation.dataContract` (the
  12-type list and the mock→entity mapping), `data.nav`, `data.skillCategories`, `data.skillTiles`,
  `data.projectCards`, `data.experiences`, `data.socialLinks`, `data.resume`, `data.contact`,
  `implementation.dependencies`, `implementation.i18n`, `divergences`, `openQuestions`.
- `../../career-ops/cv.md` — the canonical resume content: real email, social URLs, 6 roles
  (incl. the ABDOU sub-role), 3 side projects, education, languages, volunteering.
- `public/cv/Currículo Full Stack - Matheus de Sousa.pdf` and
  `public/cv/Full Stack Resume - Matheus de Sousa.pdf` — the two locale CV assets `ResumeResponse`
  must surface.

### Project state
- `.planning/PROJECT.md` — engineering standards (single responsibility, SOLID, clean code,
  Dependency Inversion), the "mock-first" constraint, and the locked `matter-js` / Lenis decisions.
- `.planning/REQUIREMENTS.md` — Phase 2 coverage: `DATA-01..05`, `QUALITY-02`. Note `DATA-01`'s
  8-type list is widened to 12 by D-02.
- `.planning/ROADMAP.md` — Phase 2 goal, deliverable, 6 success criteria, spec keys.
- `.planning/phases/01-foundations-design-system/01-CONTEXT.md` — the Phase 1 decisions this phase
  inherits (semantic tokens, `cn`, z-stack contract, dark-only encoding).
- `docs/CONVENTIONS.md` — the enforced working standard: (a) shadcn shape, (b) semantic tokens only,
  (c) no magic numbers, (d) strict TS / green `tsc --noEmit` + `next lint`, (e) the z-index layering
  contract, (f) verification integrity (a built-output assertion must travel with a source-file
  assertion — and `.planning/**` compiles into the shipped stylesheet).

### Code this phase touches
- `src/config/environment.ts` — where env constants live (`BASE_URL` today); the new API constants
  follow its shape.
- `src/app/[locale]/layout.tsx` — the provider mount point (D-21).
- `src/hooks/use-cv-download.ts` — the existing locale→CV-PDF mapping `ResumeResponse` feeds (D-12).
- `src/hooks/use-*.ts` — the filename/export convention the new data hooks match.
- `package.json` — **no data-fetching runtime dependency is added by this phase** (D-20); the only
  file this phase may still touch there is the app's own scripts. `src/config/environment.ts` is the
  env-constant shape the new API constants follow.
- `src/lib/utils.ts` — canonical `cn`; `src/types/` is the new sibling contract home.
- `.env` — currently only `GA_ID`; the two new public vars are documented in a new `.env.example`.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/hooks/use-cv-download.ts` — already maps locale → the two real PDFs in `public/cv/`; the data
  layer supplies `ResumeResponse`, this hook keeps owning the download.
- `src/hooks/{use-mobile,use-fit-text,use-first-visit,use-first-visit-sync}.ts` — unchanged; they set
  the flat naming convention the 5 data hooks follow.
- `src/config/environment.ts` — the env-constant pattern (`process.env.X ?? default`) the two new
  public vars reuse.
- `src/lib/utils.ts` — `cn`, and the home of Phase 1's `TYPE_ROLES`; not modified here.
- The 58 shadcn primitives under `src/components/ui/` — untouched by this phase (no new primitives;
  `components.json` stays pristine).

### Established Patterns
- **Thin, pure data boundary.** `PROJECT.md`: *"Data lives in accessors (`getResume`, `getProfile`, …),
  types live in the contract, presentation lives in components."* Sections compose, they never fetch.
- **Dependency Inversion is the acceptance test.** Success criterion 5: replacing the API client
  implementation must change **zero** component or section files.
- **Path alias** `@/*` → `./src/*` (`tsconfig.json`); new modules import through it.
- **All copy flows through next-intl** for chrome; content is data (D-06).
- **Strict TS, no `any`, no magic numbers** — enforced by the husky pre-commit hook.
- **Route structure** is `src/app/[locale]/…` with `hasLocale` + `setRequestLocale` in the layout.

### Integration Points
- `src/app/[locale]/layout.tsx` — **not modified by this phase**; there is no provider to mount
  (D-21).
- `src/app/[locale]/page.tsx` — currently 7 placeholder shells; it is **not** wired in this phase
  (sections land in Phases 4–6). The scratch route is the proof surface instead (D-18).
- `src/types/` — presently empty; becomes the contract home.
- **The client/server boundary** — the single riskiest integration point: data resolves on the
  server, so sections stay Server Components and only interactive leaves are client components
  (D-21).
- **Locale resolution** — next-intl provides `getLocale()` server-side and `useLocale()` for client
  leaves; the content helper (D-07) builds on both.

</code_context>

<specifics>
## Specific Ideas

- **The exact endpoint surface** (from the backend docs): `GET /api/v1/profile`, `/social-links`,
  `/skills`, `/experiences`, `/projects`, `/education`, `/languages`, `/volunteering`, `/resume`.
  The aggregate `/resume` is what this phase consumes (D-16).
- **The aggregate's exact shape**: `{ profile, socialLinks, skills, experiences, projects,
  education, languages, volunteering, githubMetrics }` — `githubMetrics` is an array cache of
  `metric_key` / `metric_value` / `fetched_at`; `skills` is categories with nested `skills`;
  `experiences` is top-level rows with nested `bullets` and `children`.
- **Real content values to seed the mock** (from the CV, replacing spec placeholders):
  `mhenrique.sousa43@gmail.com` · `https://github.com/mathensousaa` ·
  `https://www.linkedin.com/in/matheus-de-sousa` · `São Paulo, Brazil` · `+55 (12) 98144-3446` ·
  `https://www.matheusousa.dev`.
- **The 3 real projects**: Taskion (AI task management, Next.js + Supabase + OpenAI + n8n),
  orcaAi (AI quotation generator), Wedhub (full-stack wedding platform, Next.js + Nest.js). Card 04
  is a declared stub.
- **Author's framing (2026-10-16):** *"this milestone is focused on frontend only and mocked data in
  frontend"* — the backend milestone comes later and migrates the data. Record as the scope anchor.
- **`NEXT_PUBLIC_USE_MOCK=false` is expected to error today** — that is the passing state for
  criterion 2, not a failure. Do not "fix" it by standing up a backend.

</specifics>

<deferred>
## Deferred Ideas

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

</deferred>

---

*Phase: 2-Typed Data Layer & API Contract*
*Context gathered: 2026-10-16*
