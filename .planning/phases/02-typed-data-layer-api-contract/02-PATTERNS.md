# Phase 2: Typed Data Layer & API Contract - Pattern Map

**Mapped:** 2026-10-16
**Files analyzed:** 26 (22 new, 4 modified)
**Analogs found:** 21 / 26 (5 have no codebase analog — greenfield to this repo)

> **Consumers of this file:** the planner reads `## File Classification` to bucket files into plans, then
> `## Pattern Assignments` for per-file code to copy, then `## Shared Patterns` for the cross-cutting
> conventions every file inherits. **All analog paths below are git-`ls-files`-verified tracked source**
> (checked this session: `use-cv-download.ts`, `use-mobile.ts`, `use-first-visit.ts`,
> `use-first-visit-sync.ts`, `use-fit-text.ts`, `environment.ts`, `utils.ts`, `layout.tsx`,
> `grain-overlay.tsx`, `theme-provider.tsx`, `section.tsx`, `locales.ts`, `button.tsx`, `badge.tsx`,
> `download-cv-button.tsx`, `language-switcher.tsx` — all tracked). No gitignored mirror paths are used.

> **Read this first:** the phase is **research-heavy, codebase-light**. There is no existing data layer,
> no `src/types/`, no provider directory, and `@tanstack/react-query` is not installed. Most "analogs"
> are therefore **convention analogs** (how this repo writes a constant module, a hook, a client provider)
> plus the **verbatim code in `02-RESEARCH.md` § Code Examples**, which is the primary source for the
> library-shaped files. Where RESEARCH already contains a verified snippet, this file points at it and
> supplies the *repo convention* it must conform to.

---

## File Classification

| New/Modified File | Action | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|--------|------|-----------|----------------|---------------|
| `src/types/common.ts` | **new** | model (contract) | transform (compile-time only) | `src/i18n/locales.ts` (`Locale` reuse) | role-match |
| `src/types/profile.ts` | **new** | model (contract) | transform (compile-time) | `src/types/common.ts` (sibling) | no runtime analog |
| `src/types/skills.ts` | **new** | model (contract) | transform (compile-time) | `src/types/common.ts` (sibling) | no runtime analog |
| `src/types/experience.ts` | **new** | model (contract) | transform (compile-time) | `src/types/common.ts` (sibling) | no runtime analog |
| `src/types/project.ts` | **new** | model (contract) | transform (compile-time) | `src/types/common.ts` (sibling) | no runtime analog |
| `src/types/education.ts` | **new** | model (contract) | transform (compile-time) | `src/types/common.ts` (sibling) | no runtime analog |
| `src/types/resume.ts` | **new** | model (contract, aggregate) | transform (compile-time) | `src/types/common.ts` (sibling) | no runtime analog |
| `src/types/index.ts` | **new** | config (barrel) | transform | — | **no analog** (no `index.ts` barrels exist in repo) |
| `src/lib/api/config.ts` | **new** | config | transform | `src/config/environment.ts` | **exact** |
| `src/lib/api/errors.ts` | **new** | utility (error class) | transform | `src/lib/utils.ts` (module shape) | role-match (shape only) |
| `src/lib/api/client.ts` | **new** | service (IO seam) | request-response | `src/hooks/use-cv-download.ts` (only IO-shedding module) | **no true analog** |
| `src/lib/api/query-config.ts` | **new** | config | transform | `src/config/environment.ts` | role-match |
| `src/lib/api/resume-query.ts` | **new** | service (query factory) | request-response | `src/hooks/use-cv-download.ts` (`cvConfig` const) | **no true analog** |
| `src/lib/mock/profile.ts` | **new** | model (fixture data) | batch (literal dataset) | `src/hooks/use-cv-download.ts` (`cvConfig` literal map) | role-match |
| `src/lib/mock/social-links.ts` | **new** | model (fixture) | batch | `src/hooks/use-cv-download.ts` (`cvConfig`) | role-match |
| `src/lib/mock/skills.ts` | **new** | model (fixture) | batch | `src/hooks/use-cv-download.ts` (`cvConfig`) | role-match |
| `src/lib/mock/experiences.ts` | **new** | model (fixture) | batch | `src/hooks/use-cv-download.ts` (`cvConfig`) | role-match |
| `src/lib/mock/projects.ts` | **new** | model (fixture) | batch | `src/hooks/use-cv-download.ts` (`cvConfig`) | role-match |
| `src/lib/mock/education.ts` | **new** | model (fixture) | batch | `src/hooks/use-cv-download.ts` (`cvConfig`) | role-match |
| `src/lib/mock/nav.ts` | **new** | model (fixture) | batch | `src/components/sections/section.tsx` (`SHELLS`/`PADDING`) | role-match |
| `src/lib/mock/index.ts` | **new** | config (barrel + aggregate) | transform | `src/components/sections/section.tsx` (`SHELLS` literal array) | role-match |
| `src/lib/presentation/skill-tile-layout.ts` | **new** | utility (UI-only data) | transform (pure map) | `src/components/sections/section.tsx` (`SHELLS`/`SURFACES`) | **strong role-match** |
| `src/lib/presentation/skill-tile-view-model.ts` | **new** | utility (pure merge) | transform | `src/components/sections/section.tsx` + `src/lib/utils.ts` | role-match |
| `src/lib/i18n/resolve-localized.ts` | **new** | utility (pure) | transform | `src/hooks/use-cv-download.ts` (`cvConfig[locale] ?? default`) | **strong role-match** |
| `src/hooks/use-resume.ts` | **new** | hook | request-response | `src/hooks/use-cv-download.ts` | role-match |
| `src/hooks/use-profile.ts` | **new** | hook | request-response | `src/hooks/use-cv-download.ts` | role-match |
| `src/hooks/use-experiences.ts` | **new** | hook | request-response | `src/hooks/use-cv-download.ts` | role-match |
| `src/hooks/use-skills.ts` | **new** | hook | request-response | `src/hooks/use-cv-download.ts` | role-match |
| `src/hooks/use-projects.ts` | **new** | hook | request-response | `src/hooks/use-cv-download.ts` | role-match |
| `src/providers/query-provider.tsx` | **new** | provider (client wrapper) | event-driven (React context) | `src/components/theme-provider.tsx` | **exact** |
| `src/app/[locale]/scratch/page.tsx` | **new (temporary)** | route (client page) | request-response (renders payloads) | `src/app/[locale]/page.tsx` + `download-cv-button.tsx` | role-match |
| `.env.example` | **new** | config (docs) | — | `src/config/environment.ts` (var source) | **no analog** (no `.env.example` exists) |
| `src/app/[locale]/layout.tsx` | edit | route (server layout) | request-response (SSR) | *itself* | self |
| `package.json` | edit | config | — | *itself* (existing dep-range convention) | self |
| `.gitignore` | edit | config | — | *itself* (existing negation lines) | self |

### Classification notes

- **The 7 `src/types/*.ts` files share one shape** — no runtime, no logic, only `export interface` /
  `export type`. They do **not** need 7 separate pattern assignments; treated once under
  `## Pattern Assignments § src/types/`. Handled per-file only for the nullability table (see RESEARCH
  § "Nullability, complete").
- **The 7 `src/lib/mock/*.ts` files share one shape** — a module-level `const` literal typed with the
  contract type. Handled once; the per-fixture content is the RESEARCH/CONTEXT-D-08..D-12 content table,
  not a code pattern.
- **`src/lib/api/client.ts` and `resume-query.ts` have no codebase analog** — they wrap
  `@tanstack/react-query`, which does not exist in `node_modules` yet. RESEARCH § Code Examples supplies
  the *verbatim* bodies; this file supplies the *repo import/convention* they must adopt.
- **`index.ts` barrels do not exist in this repo today** (`git ls-files "src/**/index.ts"` → empty).
  The two proposed barrels (`src/types/index.ts`, `src/lib/mock/index.ts`) are the first. If the planner
  prefers no barrels, the alternative is direct sub-path imports — either is fine; record the choice.

---

## Pattern Assignments

### `src/types/` — the 12-entity contract (model, transform)

**Analog:** `src/i18n/locales.ts` — the repo's existing type/const source module. It demonstrates the
two conventions the contract must reuse: (1) **reuse the exported `Locale`, never redeclare it**, and
(2) `as const` on closed literal sets.

**Repo convention to reuse — `Locale` (lines 6-12):**
```ts
// src/i18n/locales.ts — REUSE these, do not redeclare
export const LOCALES = ['pt-BR', 'en'] as const
export type Locale = 'pt-BR' | 'en'
export const DEFAULT_LOCALE: Locale = 'en'
```
`Localized<T>` must therefore be `Record<Locale, T>` importing `Locale` from `@/i18n/locales`, and
`resolve-localized.ts` reuses `DEFAULT_LOCALE` from the same file.

**Imports pattern** (path alias `@/*` → `./src/*`, `tsconfig.json:29-31`):
```ts
import type { Locale } from '@/i18n/locales'
```

**Core contract pattern:** the bodies are given **verbatim in `02-RESEARCH.md` § Code Examples →
`src/types/` — the contract (excerpt: the four hardest shapes)** (lines 1017-1114 of RESEARCH). Copy
that block; do not re-derive. The planner must carry these four rules:
- **camelCase** field names (D-03): `startDate`, `companyName`, `proficiencyLevel`, `isVisible`,
  `displayOrder`, `techStack`, `imageUrl`, `parentId`.
- **`| null` never `?`** (D-04), per the complete nullability table in RESEARCH § "Nullability, complete".
  The source of truth is `../portfolio-api/docs/tasks/phase-1-entities.md`.
- **`metadata: Metadata | null`** where `Metadata = Record<string, unknown>` — **never `any`**
  (QUALITY-03). CONVENTIONS (d): "No explicit `any`."
- **No `fill` / `x` / `y` / `rotation` on `Skill`** — those live in `src/lib/presentation/` (D-13).

**No-barrel alternative:** if `src/types/index.ts` is used, it is `export * from './profile'` etc. —
repo has no precedent, so keep it trivial and type-only.

---

### `src/lib/api/config.ts` (config, transform) — **exact analog**

**Analog:** `src/config/environment.ts` — the whole file (2 lines) is the exact pattern the two new
constants follow.

**Analog — `src/config/environment.ts` (lines 1-2, the entire file):**
```ts
export const GA_ID = process.env.GA_ID ?? ''
export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'
```
Note: **statically referenced** `process.env.X` with `??` default — this is exactly the form RESEARCH
Pitfall 3 requires (dynamic lookups are not inlined by Next.js).

**Target shape** (RESEARCH § Code Examples → `src/lib/api/config.ts`, lines 1144-1153):
```ts
// Named constants only — docs/CONVENTIONS.md (c) forbids magic numbers.
// Statically referenced NEXT_PUBLIC_* vars: dynamic lookups are NOT inlined (Pitfall 3).
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'
export const API_PATH_PREFIX = '/api/v1'
export const RESUME_PATH = '/resume'
export const USE_MOCK = (process.env.NEXT_PUBLIC_USE_MOCK ?? 'true') === 'true'
export const RESUME_REQUEST_TIMEOUT_MS = 10_000
```

**Do NOT modify `src/config/environment.ts`** — D-15 says its concern is different and it stays
byte-identical. The two new env constants belong in `src/lib/api/config.ts`.

---

### `src/lib/api/errors.ts` (utility, transform)

**Analog:** `src/lib/utils.ts` — the repo's pure-utility module shape (imports at top, `export` a named
function/const, no default export, no class precedent).

**Target shape** (from RESEARCH § `client.ts`, lines 1162-1168 — the `ApiError` class lives either
here or in `client.ts`; the research snippet colocates it):
```ts
/** Thrown for any non-2xx response and for a missing base URL. */
export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message)
    this.name = 'ApiError'
  }
}
```
**Security note (RESEARCH § Security Domain):** `ApiError.message` carries method + URL + status only —
**never the response body** (avoid leaking backend internals). If the planner extracts this into its own
file, keep the class export named and the file single-purpose (CONVENTIONS (a) one-thing-per-file).

---

### `src/lib/api/client.ts` (service, request-response) — **no true analog**

**Analog:** none. The only IO-shedding module today is `src/hooks/use-cv-download.ts`, but it downloads
a file, not fetches JSON, and it has no error-throwing seam. **Use RESEARCH § Code Examples →
`client.ts` (lines 1155-1197) verbatim as the body.**

**Repo convention it must adopt:**
- import through the alias: `import { API_BASE_URL, API_PATH_PREFIX, RESUME_PATH, USE_MOCK } from '@/lib/api/config'` and `import { mockResume } from '@/lib/mock'`
- `import type { ResumeResponse } from '@/types'`
- no `any` (CONVENTIONS (d)); the parsed payload is `unknown` then cast.

**The three behaviours the live branch must get right** (these are the phase's riskiest lines):
1. `if (!response.ok) throw new ApiError(...)` — `fetch` does **not** reject on 4xx/5xx (Pitfall 4).
2. Never resolve `undefined`; the `queryFn` contract is resolve-data-or-throw (Pitfall 4 / TanStack ref).
3. Missing base URL throws a typed `ApiError` (D-17 holds). **Do not add a generic
   `request(method, path)` helper** — Security V4: the client issues `GET` only.

---

### `src/lib/api/query-config.ts` (config, transform)

**Analog:** `src/config/environment.ts` — named-constant module shape (same as `api/config.ts`).

**Target shape** (RESEARCH § Code Examples, lines 1201-1213):
```ts
export const RESUME_STALE_TIME_MS = 5 * 60 * 1000
export const RESUME_RETRY_COUNT = 0
export const RESUME_REFETCH_ON_WINDOW_FOCUS = false
```
Each is a **named constant** — CONVENTIONS (c) forbids magic numbers, so `staleTime`/`retry` may never
appear as literals at the call site. The `retry: 0` choice is deliberate for criterion 2's failure check
(Pitfall 5).

---

### `src/lib/api/resume-query.ts` (query factory, request-response) — **no true analog**

**Analog:** none (it wraps `@tanstack/react-query`). **Use RESEARCH § Code Examples → "Named query
defaults + the one `queryOptions()` factory" (lines 1215-1243) verbatim**.

**Conventions to adopt:** module-level exported `const RESUME_QUERY_KEY = ['resume'] as const` (the
`as const` literal convention matches `src/i18n/locales.ts` and `section.tsx`); imports via `@/*`; a
single named export `resumeOptions()`. This is the **one** place the mock/live seam is invoked
(Pattern 2) — criterion 5's mechanism.

---

### `src/lib/mock/*.ts` — the fixture dataset (model, batch)

**Analog:** `src/hooks/use-cv-download.ts` lines 5-14 — the existing precedent for a **module-level
literal data map** (`cvConfig`) typed `as const`. Same idea, larger scale.

**Analog — `src/hooks/use-cv-download.ts` (lines 4-14):**
```ts
// Configuração centralizada dos CVs por idioma
const cvConfig = {
  'pt-BR': {
    filename: 'Currículo Full Stack - Matheus de Sousa.pdf',
    path: 'cv/Currículo Full Stack - Matheus de Sousa.pdf',
  },
  en: {
    filename: 'Full Stack Resume - Matheus de Sousa.pdf',
    path: 'cv/Full Stack Resume - Matheus de Sousa.pdf',
  },
} as const
```

**Stronger structural analog for the array/partition shape — `src/components/sections/section.tsx`
(lines 14-31):** a `const SHELLS = [...] as const` array plus a `const SURFACES = {...} as const` lookup
map. The mock's partition mirrors this: each `src/lib/mock/<resource>.ts` exports one typed literal, and
`src/lib/mock/index.ts` composes them into the single `ResumeResponse`:
```ts
// src/lib/mock/index.ts — compose the aggregate (RESEARCH § Recommended Project Structure, line 501)
export const mockResume: ResumeResponse = { profile, socialLinks, skills, experiences, projects, education, languages, volunteering, githubMetrics }
```

**Content is the spec, not a code pattern.** The 6 experiences, 6 skill categories, 27 tiles, 4 cards,
and the D-09 real CV contact/social values come from `docs/mockup-spec.json` + `../../career-ops/cv.md`,
enumerated in CONTEXT D-08..D-12 and CONTEXT § `<specifics>`. **The mock is a genuine translation, not a
rename-free copy** — the spec→contract key mapping table is in RESEARCH § Code Examples (lines 1132-1139):
`company`→`companyName`, `tags`→`bullets: ExperienceBullet[]`, `node`→*(dropped, it is a fill)*.

**Hard rules (from RESEARCH):**
- No placeholder string (`"TODO"`, `[NOME`, `[TECH]`) reaches the mock (D-09; Wave 0 comparator).
- Treat everything here as **public** (it ships in the client bundle when `USE_MOCK=true`) — Pitfall 11.
- `Skill.name` carries the tile label (`"TypeScript"`), and the 27 tiles map to `Skill[]` — keep
  `categoryId` on each `Skill` (Open Question 3) so Phase 5's pill-highlight needs no extra lookup.

---

### `src/lib/presentation/skill-tile-layout.ts` + `skill-tile-view-model.ts` (utility, transform) — **strong role-match**

**Analog:** `src/components/sections/section.tsx` — the repo's canonical example of *a closed literal
union mapped through a named lookup object, with a pure render-time selection*. The tile layout is the
same shape (a 27-entry `fill`/`x`/`y`/`rotation` map + a pure merge).

**Analog — `src/components/sections/section.tsx` (lines 5-9, 14-22):**
```ts
const SURFACES = {
  dark: 'bg-background text-foreground',
  green: 'bg-tertiary text-tertiary-foreground',
  cream: 'bg-primary text-primary-foreground',
} as const

const SHELLS = [
  { index: 1, id: 'hero', surface: 'dark', anchor: '#top', pad: 'hero' },
  // ...
] as const
```
Same conventions: `as const` on the literal table, a **closed union** for the discriminant, and a
**literal lookup** (never string interpolation).

**Target shape** (RESEARCH § Code Examples → `src/lib/presentation/`, lines 1367-1401):
```ts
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

export const TILE_LAYOUT_BY_KEY: Readonly<Record<string, SkillTileLayout>> = { /* 27 entries */ }

export function mergeTiles(skills: Skill[]): SkillTileViewModel[] {
  return skills.flatMap((skill) => {
    const layout = TILE_LAYOUT_BY_KEY[skill.name]
    if (!layout) return []
    return [{ key: skill.name, skill, layout }]
  })
}
```

**Two deviations from D-13 the planner must carry explicitly:**
- **Join key is `skill.name`, not `slug`** — 5 of 27 tiles have `slug: null` (Pitfall 7). `name` is
  unique across all 27. Preserve D-13's *intent* (one pure helper, no component-side merge).
- **`fill` is a *name* (`'cream' | 'ink' | 'deep'`), never a hex/oklch literal** (CONVENTIONS (b)).
  Mapping the name to token classes is the component's job (Phase 5), not this module's.

---

### `src/lib/i18n/resolve-localized.ts` (utility, transform) — **strong role-match**

**Analog:** `src/hooks/use-cv-download.ts` lines 25 / 42 — the **existing locale-keyed lookup with a
fallback**: `cvConfig[locale as keyof typeof cvConfig] || cvConfig.en`. The new helper is the single,
typed generalization of that idea (D-07).

**Target shape** (RESEARCH § Code Examples → `resolve-localized.ts`, lines 1348-1358):
```ts
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales'
import type { Localized } from '@/types'

export function resolveLocalized<T>(value: Localized<T>, locale: Locale): T {
  return value[locale] ?? value[DEFAULT_LOCALE]
}
```
Reuses `DEFAULT_LOCALE` from `@/i18n/locales` — never hard-codes `'en'` inline. This is the **only**
place a `Localized<T>` is indexed (D-07); no component writes `value['pt-BR']`.

---

### `src/hooks/use-resume.ts` + 4 `select`-derived hooks (hook, request-response)

**Analog:** `src/hooks/use-cv-download.ts` — the repo's richest existing hook: kebab-case filename,
named camelCase export, imports through `@/*`, returns a **plain object of named fields** (not a tuple).

**Analog — `src/hooks/use-cv-download.ts` (lines 20-52, shape only):**
```ts
export const useCvDownload = () => {
  const locale = useLocale()
  // ...
  return {
    downloadCv,
    currentLocale: locale,
    cvConfig,
  }
}
```
Note the **naming convention** (also in `use-mobile.ts`, `use-fit-text.ts`): file `use-kebab-case.ts`,
export `camelCase` (`useIsMobile`, `useFitText`, `useCvDownload`). The five new hooks follow it exactly:
`use-resume.ts` → `useResume`, `use-skills.ts` → `useSkills`, etc. (CONTEXT "the agent's Discretion").

**Target shapes** (RESEARCH § Code Examples → `src/hooks/`, lines 1247-1281):
```ts
// src/hooks/use-resume.ts — owns the query
'use client'
import { useQuery } from '@tanstack/react-query'
import { resumeOptions } from '@/lib/api/resume-query'

export function useResume() {
  const { data, isLoading, isError, error } = useQuery(resumeOptions())
  return { data, isLoading, isError, error }
}
```
```ts
// src/hooks/use-skills.ts — ONE of four identical select-derived shapes
'use client'
import { useQuery } from '@tanstack/react-query'
import { resumeOptions } from '@/lib/api/resume-query'
import type { SkillCategory } from '@/types'

// Module-level selector: stable reference → `select` only re-runs when `data` changes.
const selectSkills = (resume: { skills: SkillCategory[] }): SkillCategory[] => resume.skills

export function useSkills() {
  const { data, isLoading, isError, error } = useQuery({ ...resumeOptions(), select: selectSkills })
  return { data, isLoading, isError, error }
}
```

**Conventions the planner must enforce:**
- `'use client'` is **mandatory** on every hook file (they call `useQuery` — a client context hook).
- Return the **D-17 discriminated shape** `{ data, isLoading, isError, error }` — never `undefined`-in-`data`.
- The four derived selectors are **module-level** functions, never inline arrows (Pitfall 4 / memoisation).
- `use-profile.ts` / `use-experiences.ts` / `use-projects.ts` are the same file with a different selector.
- No hook imports `src/lib/presentation/` — the presentation merge stays on the component side (D-13).

---

### `src/providers/query-provider.tsx` (client provider, event-driven) — **exact analog**

**Analog:** `src/components/theme-provider.tsx` — the repo's **exact** precedent for a `'use client'`
provider that wraps children and spreads props.

**Analog — `src/components/theme-provider.tsx` (lines 1-11, the whole file):**
```tsx
'use client'

import * as React from 'react'
import { ThemeProvider as NextThemesProvider } from 'next-themes'

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
```
Same conventions: leading `'use client'`, named `export function`, `children` typed as `ReactNode`,
single component per file (CONVENTIONS (a) / QUALITY-02).

**Target shape** (RESEARCH § Code Examples → `query-provider.tsx`, lines 1290-1336). Copy it; then
**resolve the one flagged deviation** RESEARCH calls out (lines 1338-1344): the snippet uses
`useState(getQueryClient)` while the official guide writes a plain module-scoped read. **Pick one and
state why in the plan — do not mix.** Use `environmentManager.isServer()` (not the deprecated `isServer`
export).

---

### `src/app/[locale]/scratch/page.tsx` (route, request-response) — **temporary**

**Analog (route shape):** `src/app/[locale]/page.tsx` — the existing index route (server component,
composes sections).
**Analog (hook-consuming leaf):** `src/components/download-cv-button.tsx` — the pattern for a
`'use client'` component that calls a repo hook and renders its result.

**Analog — `src/components/download-cv-button.tsx` (lines 1-21):**
```tsx
'use client'

import { Button } from '@/components/ui/button'
import { useCvDownload } from '@/hooks/use-cv-download'
import { useTranslations } from 'next-intl'

export const DownloadCvButton = () => {
  const t = useTranslations('navbar')
  const { downloadCv } = useCvDownload()
  // ...
}
```

**Shape:** a `'use client'` component that (a) imports the five hooks, (b) renders each hook's payload
plus `useQueryClient().getQueryCache().getAll().map(q => q.queryKey)` for criterion 4's cache-key
evidence. It must read **no literals** — everything comes through the hooks (criterion 1). **Deleted in
the phase's final task** (D-18); the SUMMARY keeps the evidence.

---

### `src/app/[locale]/layout.tsx` (edit — mount the provider) — **self analog**

**Analog:** *itself*. The provider mounts **as a wrapper around `{children}`**, inside
`NextIntlClientProvider`, alongside `<GrainOverlay />`. **`layout.tsx` stays a server component** — never
add `'use client'` here, never refactor it to render content it also wraps (Pitfall 8).

**Current mount site — `src/app/[locale]/layout.tsx` (lines 90-94):**
```tsx
<NextIntlClientProvider messages={messages}>
  {children}
  <GrainOverlay />
</NextIntlClientProvider>
```

**Target mount site** (RESEARCH § Code Examples, lines 886-894):
```tsx
<NextIntlClientProvider messages={messages}>
  <QueryProvider>
    {children}
    <GrainOverlay />
  </QueryProvider>
</NextIntlClientProvider>
```
Import: `import { QueryProvider } from '@/providers/query-provider'`. Everything else in the file
(`generateMetadata`, `next/font`, `hasLocale`, `setRequestLocale`) is **unchanged** (Pitfall 8).

---

### `package.json` (edit — dependencies) — **self analog**

**Analog:** *itself*. Follow the existing range convention: caret for most deps, exact pin precedent for
`recharts` (`2.15.4`) and `prettier` (`3.5.3`). RESEARCH recommends an **exact pin** for both TanStack
packages:
```jsonc
"@tanstack/react-query": "5.104.3",            // dependencies
"@tanstack/react-query-devtools": "5.104.3"    // devDependencies (required for Next 13+ App Dir)
```
**Both packages carry a `checkpoint:human-verify` obligation** (RESEARCH § Package Legitimacy Audit —
verdict `SUS`, reason `too-new`). Insert that checkpoint **before** the install task. Both are MIT,
official `github.com/TanStack/query`, no `postinstall`.

---

### `.gitignore` (edit — negation) — **self analog**

**Analog:** *itself* — the file already uses `!`-negation lines (lines 8-11: `!.yarn/patches`, etc.),
so the pattern is precedented.

**Current (lines 33-34):**
```gitignore
# env files (can opt-in for committing if needed)
.env*
```
**Target:**
```gitignore
# env files (can opt-in for committing if needed)
.env*
!.env.example
```
**Verified this session:** `git check-ignore -v .env.example` →
`.gitignore:34:.env*	.env.example` (i.e. it IS currently ignored). After the edit, expect **no output**.
This is Pitfall 1 — without it, D-15's `.env.example` deliverable never ships.

---

### `.env.example` (new) — **no analog**

**Analog:** none — no `.env.example` exists. The env-var names are sourced from RESEARCH § Code Examples
(lines 1409-1420):
```dotenv
# Public runtime configuration. These are inlined into the client bundle at BUILD time:
# change a value, then restart the dev server (or rebuild).
NEXT_PUBLIC_USE_MOCK=true
NEXT_PUBLIC_API_URL=http://localhost:3001
```
Deliberately **omits** `GA_ID` (private, not a public var) and `NEXT_PUBLIC_BASE_URL` (D-15 leaves it
alone). **Requires the `.gitignore` negation above to be tracked.**

---

## Shared Patterns

### `'use client'` boundary (apply to: 5 hooks, provider, scratch page)
**Source:** `src/components/download-cv-button.tsx:1`, `src/components/theme-provider.tsx:1`,
`src/components/sections/header.tsx:1`
Every file that calls `useQuery` / `useLocale`-driven data hooks / `useQueryClient` is a client component.
The directive is the **first line**, before imports. **The layout stays server-side** (Pitfall 8); Phase
4–6 sections keep hook calls **in leaves or a small client wrapper**, never at the section root (Pitfall 9).

### Module shape — kebab filename / camelCase named export (apply to: all `src/hooks/`, `src/lib/*`)
**Source:** `src/hooks/use-mobile.ts` → `useIsMobile`, `src/hooks/use-cv-download.ts` → `useCvDownload`,
`src/lib/utils.ts` → `cn`, `src/i18n/locales.ts` → `LOCALES`/`Locale`
- File names: kebab-case (`use-resume.ts`, `skill-tile-view-model.ts`).
- Exports: named, no default export. Components/hooks are `camelCase`; constants are `SCREAMING_SNAKE_CASE`.
- One concept per file (CONVENTIONS (a); QUALITY-02).

### Imports through the `@/*` alias (apply to: every new file)
**Source:** `tsconfig.json:29-31` (`"@/*": ["./src/*"]`); used everywhere, e.g.
`src/components/sections/section.tsx:2` (`import { cn } from '@/lib/utils'`), `src/hooks/use-cv-download.ts:1`.
Never write relative `../../` paths. Type-only imports use `import type { ... }`.

### Named constants, never magic numbers (apply to: `api/config.ts`, `query-config.ts`, presentation module)
**Source:** `docs/CONVENTIONS.md` (c); precedent `src/components/sections/section.tsx:27-31` (the `PADDING`
token map) and `src/i18n/locales.ts` constants.
Every `staleTime`/`retry`/timeout/geometry value is a named `const`. Never a bare literal at the call site.

### No `any` — strict TS (apply to: every new file)
**Source:** `docs/CONVENTIONS.md` (d); `tsconfig.json` `"strict": true`.
The live-branch payload is `unknown` then cast; `metadata` is `Record<string, unknown>` (never `any`).
Gate: `npx tsc --noEmit && npx next lint` green on every commit (husky pre-commit hook).

### The Dependency-Inversion boundary (apply to: all `src/lib/api/**`, `src/lib/presentation/**`)
**Source:** D-05 success criterion; RESEARCH § Validation Architecture.
`src/lib/api/**` is the **only** layer that may know about IO. Nothing under `src/components/**` may
import `src/lib/api/**` or call `fetch(`. The presentation layer (`src/lib/presentation/**`) is UI-only
and is **never** imported by `src/types/**` or `src/lib/api/**`. These are grep-checkable:
- `rg -n "lib/api|fetch\(" src/components/` → expect 0
- `rg -n "fill|rotation|\bx:|\by:" src/types/` → expect 0

### `as const` closed literal sets (apply to: type unions, mock tables, presentation map, query key)
**Source:** `src/i18n/locales.ts:7`, `src/components/sections/section.tsx:9,22`, and the query key
`['resume'] as const`.
Closed sets use `as const`; discriminants are literal unions (`TileFill`, `Locale`, `'active' | 'past'`).

---

## No Analog Found

Files with no close match in the codebase (planner should use the RESEARCH § Code Examples bodies
directly, conforming them to the conventions above):

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `src/lib/api/client.ts` | service (IO seam) | request-response | First fetch-based IO module; no `fetch(` exists in `src/` today |
| `src/lib/api/resume-query.ts` | service (query factory) | request-response | Wraps `@tanstack/react-query`, not installed |
| `src/types/*.ts` (7 files) | model (contract) | compile-time only | `src/types/` is empty; no prior type-contract module |
| `src/types/index.ts` | config (barrel) | transform | No `index.ts` barrel exists anywhere in the repo |
| `.env.example` | config (docs) | — | No `.env.example` exists; the file is currently gitignored |
| `src/lib/api/errors.ts` | utility (error class) | transform | No custom `Error` subclass precedent in `src/` |

*(`src/lib/mock/*` has only a weak shape analog — `cvConfig` in `use-cv-download.ts` and `SHELLS` in
`section.tsx` — so it is listed as role-match above rather than a true match.)*

---

## Metadata

**Analog search scope:** `src/` (hooks, config, lib, i18n, providers, components/sections,
components/ui, app/[locale]); `docs/`; root config files (`package.json`, `.gitignore`, `tsconfig.json`)
**Files scanned:** 26 candidate analogs across 6 directories; 16 read in full
**Git-tracked verification:** all named analogs confirmed via `git ls-files -- <path>` (no mirror paths)
**Pattern extraction date:** 2026-10-16

**Primary sources for library-shaped code (no codebase analog):** `02-RESEARCH.md` § Code Examples
(`src/types/`, `src/lib/api/config.ts`, `client.ts`, `resume-query.ts`, `src/hooks/`, `query-provider.tsx`,
`resolve-localized.ts`, `src/lib/presentation/`, `.env.example`).
