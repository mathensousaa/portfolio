# Phase 2: Typed Data Layer & API Contract - Pattern Map

**Mapped:** 2026-10-16
**Files analyzed:** 16 (13 new, 3 modified/optional)
**Analogs found:** 14 / 16

> **Architecture note (locked — D-20/D-21).** This phase is **server-first**. There is **no**
> `@tanstack/react-query`, **no** provider, and `src/app/[locale]/layout.tsx` is **not** modified.
> The data API is a set of async *accessors* (`getProfile`, `getResume`, `getExperiences`,
> `getSkills`, `getProjects`) that run in Server Components and pass results down as props.
> The repo has **no data-fetching library, no `src/lib/api/`, no `src/types/`, and no `fetch` call
> anywhere** — the analogs below are pattern-shape matches, not data-layer matches. Do not read the
> archived `superseded-2026-10-16-react-query/02-RESEARCH.md` as guidance; `01-UI-SPEC.md:583`
> ("react-query boundary") is **STALE** and must not be treated as a pattern.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/types/entities.ts` | model (types) | transform (compile-time) | `src/i18n/messages.ts` | role-match |
| `src/types/localized.ts` | model (types) | transform (compile-time) | `src/i18n/locales.ts` | role-match |
| `src/types/index.ts` | barrel | — | `src/i18n/locales.ts` (exports) | partial |
| `src/config/environment.ts` **(MODIFY)** | config | — | itself | exact |
| `src/lib/api/paths.ts` | config | — | `src/config/environment.ts` | role-match |
| `src/lib/api/client.ts` | service | request-response | `src/config/environment.ts` + `src/i18n/request.ts` | role-match (partial) |
| `src/lib/api/accessors.ts` | service | request-response | `src/i18n/navigation.ts` + `src/components/sections/section.tsx` | role-match (partial) |
| `src/lib/mock/*.ts` (per-resource) | data | transform | `src/lib/utils.ts` + `src/hooks/use-cv-download.ts` | role-match |
| `src/lib/mock/index.ts` | data (aggregate) | transform | `src/components/sections/section.tsx` | partial |
| `src/lib/presentation/tiles.ts` | utility / view-model | transform | `src/lib/utils.ts` + `src/components/sections/section.tsx` | role-match |
| `src/lib/i18n/localized.ts` | utility | transform | `src/hooks/use-cv-download.ts` + `src/i18n/locales.ts` | role-match |
| `src/hooks/use-localized.ts` *(optional, client leaf)* | hook | transform | `src/hooks/use-cv-download.ts` | exact |
| `.env.example` | config | — | `.env` (untracked) | partial |
| `src/app/[locale]/scratch/page.tsx` | route / page | request-response | `src/app/[locale]/layout.tsx` + `src/app/[locale]/page.tsx` | role-match |
| `src/app/[locale]/scratch/error.tsx` | route / error boundary | request-response | *(none in repo)* | none |
| `package.json` *(MODIFY — scripts only)* | config | — | itself | exact |

**File-layout note (CONTEXT "the agent's Discretion"):** exact filenames inside `src/lib/api/`,
`src/lib/mock/`, `src/lib/presentation/` and `src/types/` are the planner's call. `src/types/` is
fixed by the roadmap; `src/hooks/` stays flat kebab-case. The table names the natural partition —
the planner may split/merge (e.g. fold `paths.ts` into `client.ts`) without changing any analog.

---

## Pattern Assignments

### `src/types/entities.ts` (model, transform / compile-time)

**Analog:** `src/i18n/messages.ts`

This is the repo's only **type-only module**: it imports JSON for its types and exports types,
with **zero runtime cost**. That is exactly the shape of the 12-entity contract.

**Imports + type-only module pattern** (`src/i18n/messages.ts` lines 6-17):
```typescript
// Import message types from JSON files
import type ptBR from '../../messages/pt-BR.json'
import type en from '../../messages/en.json'

// Define the structure of our messages
export type Messages = typeof ptBR

// Type for each locale's messages
export type LocaleMessages = {
  'pt-BR': typeof ptBR
  en: typeof en
}
```

**Apply:** declare the 12 entities (`Profile`, `SocialLink`, `SkillCategory`, `Skill`,
`Experience`, `ExperienceBullet`, `SideProject`, `Education`, `Language`, `Volunteering`,
`GitHubMetric`, `ResumeResponse`) and the aggregate. Field names **camelCase** (D-03); nullable
columns are `| null`, never optional `?` (D-04); `metadata` is `Record<string, unknown>`, never
`any` (D-04 / QUALITY-03). Source of truth is `../portfolio-api/docs/tasks/phase-1-entities.md`
(the column tables) — the wire shape is the camelCase projection of those columns.

**The aggregate shape** (authority: `phase-4-resume-and-seed.md` lines 74-113 + CONTEXT
`<specifics>`): 
```typescript
export interface ResumeResponse {
  profile: Profile
  socialLinks: SocialLink[]
  skills: SkillCategory[]        // categories with nested `skills`
  experiences: Experience[]      // top-level rows, with `bullets` and `children`
  projects: SideProject[]
  education: Education[]
  languages: Language[]
  volunteering: Volunteering[]
  githubMetrics: GitHubMetric[]  // array cache: metricKey / metricValue / fetchedAt
}
```

---

### `src/types/localized.ts` (model, transform / compile-time)

**Analog:** `src/i18n/locales.ts`

The repo's canonical pattern is a `const` array + a derived union type + a mapped-record keyed by
`Locale`. `Localized<T>` is the generic form of exactly that mapped record.

**Locale source + mapped-record pattern** (`src/i18n/locales.ts` lines 7-24):
```typescript
// Supported locales
export const LOCALES = ['pt-BR', 'en'] as const

// Type-safe locale type
export type Locale = 'pt-BR' | 'en'

export const DEFAULT_LOCALE: Locale = 'en'

// Locale display names for UI
export const LOCALE_DISPLAY_NAMES: { [K in Locale]: string } = {
  'pt-BR': 'PT-BR',
  en: 'EN',
} as const
```

**Apply (D-05):**
```typescript
import type { Locale } from '@/i18n/locales'

export type Localized<T> = Record<Locale, T>
```
Then content fields use it: experience `period` / `meta` / `text` / `sub.*`, `SkillCategory.label`,
nav `label`. **Import `Locale` from `@/i18n/locales` — do not redeclare it.**

---

### `src/config/environment.ts` (config, MODIFY)

**Analog:** itself (lines 1-2).

**Env-constant pattern — the shape the new API constants follow** (`src/config/environment.ts`):
```typescript
export const GA_ID = process.env.GA_ID ?? ''
export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'
```

**Apply (D-15):** add alongside, following the same `process.env.X ?? default` shape — never
`!`-assert, never a throw at module scope:
```typescript
export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== 'false'   // default true
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'
```
Note: `BASE_URL` is the **site's own origin** — a different concern; leave it untouched (D-15).
String→boolean parsing is itself a named-constant decision (CONVENTIONS (c): no magic numbers).

---

### `src/lib/api/paths.ts` (config, transform)

**Analog:** `src/config/environment.ts` + `src/i18n/locales.ts` (const tables).

**Apply (CONTEXT `<specifics>`):** the `/api/v1` prefix and the resource path are **named
constants**, not string literals at the call site:
```typescript
import { API_URL } from '@/config/environment'

export const API_PATH_PREFIX = '/api/v1'
export const RESUME_PATH = `${API_PATH_PREFIX}/resume`
export const RESUME_URL = `${API_URL}${RESUME_PATH}`
```

---

### `src/lib/api/client.ts` (service, request-response)

**Analog:** `src/config/environment.ts` (env read at module scope) + `src/i18n/request.ts`
(async module with a branch that resolves a payload and falls back to a default).

There is **no fetch implementation anywhere in the repo** — this is the net-new pattern. The
mock/live branch mirrors next-intl's request-config branch shape.

**Async branch + default-fallback pattern** (`src/i18n/request.ts` lines 5-14):
```typescript
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  }
})
```

**Apply (D-14, D-16):** one module owns the switch and is the **only** file that knows the fetch
implementation (COVERAGE.md: "The whole surface is reached through exactly one file,
`src/lib/api/client.ts`"). Both branches return the **same** `Promise<ResumeResponse>`:
```typescript
const USE_MOCK = ... // from '@/config/environment'

export async function fetchResume(): Promise<ResumeResponse> {
  if (USE_MOCK) return getMockResume()        // src/lib/mock
  // live branch: real GET, must FAIL SAFELY (typed error → error boundary), never a crash
  // ... throw a typed error on !res.ok / network error / missing base URL
}
```
`getResume()` is the **single** request (D-16); no per-resource fetch. The live branch is wired and
proven only to the point of failing safely (D-14, COVERAGE.md).

**Optional runtime guard** at the live boundary (CONTEXT: "only if the validation earns its keep")
— the repo already ships `zod@^4` (`package.json:72`), but nothing in `src/` imports it yet, so a
narrow hand-written guard is equally idiomatic. Planner's call.

---

### `src/lib/api/accessors.ts` (service, request-response / selectors)

**Analog:** `src/i18n/navigation.ts` (thin wrappers that re-export a configured API) +
`src/components/sections/section.tsx` (closed lookups, no interpolation).

**Thin-wrapper / configured-API pattern** (`src/i18n/navigation.ts` lines 1-6):
```typescript
import { createNavigation } from 'next-intl/navigation'
import { routing } from './routing'

// Lightweight wrappers around Next.js' navigation
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing)
```

**Apply (D-16, D-17):** `getResume()` is the request; the other four are **pure selectors over one
result**, not requests:
```typescript
export async function getResume(): Promise<ResumeResponse> { return fetchResume() }
export async function getProfile(): Promise<Profile> {
  const { profile } = await getResume(); return profile
}
export async function getExperiences(): Promise<Experience[]> { /* select */ }
export async function getSkills(): Promise<SkillCategory[]> { /* select */ }
export async function getProjects(): Promise<SideProject[]> { /* select */ }
```
Every accessor resolves on the server and **throws** a typed error on failure — no `undefined`
data state, no client `isLoading` (D-17). Criterion 4 (one aggregate request per page load) is
trivially true because every selector funnels through `getResume()`.

---

### `src/lib/mock/*.ts` (data, transform)

**Analog:** `src/lib/utils.ts` (exported const tables) + `src/hooks/use-cv-download.ts` (a
centralized, `as const` config object keyed by a closed union).

**Exported const-table pattern** (`src/lib/utils.ts` lines 4-18):
```typescript
const TYPE_ROLES = [
  'hero-display',
  'section-display-xl',
  // ...
  'mono-tiny',
] as const
```

**Centralized-keyed-config pattern** (`src/hooks/use-cv-download.ts` lines 5-14):
```typescript
const cvConfig = {
  'pt-BR': {
    filename: 'Currículo Full Stack - Matheus de Sousa.pdf',
    path: 'cv/Currículo Full Stack - Matheus de Sousa.pdf',
  },
  en: { /* ... */ },
} as const
```

**Apply (D-08..D-12):** one module per resource (`profile.ts`, `social-links.ts`, `skills.ts`,
`experiences.ts`, `projects.ts`, `education.ts`, `languages.ts`, `volunteering.ts`,
`github-metrics.ts`), each exporting a typed `as const` (or `satisfies`) literal. Content is
verbatim from `docs/mockup-spec.json` + `../../career-ops/cv.md`; window tiles carry **no**
`fill`/`x`/`y`/`rotation` here — those live in the presentation layer (D-13). Bilingual content
uses `Localized<T>` with **both** languages per field (D-05).

---

### `src/lib/mock/index.ts` (data, transform / aggregate)

**Analog:** `src/components/sections/section.tsx` (a single `as const` table assembled into one
typed structure).

**Assembled-const-table pattern** (`src/components/sections/section.tsx` lines 14-22):
```typescript
const SHELLS = [
  { index: 1, id: 'hero', surface: 'dark', anchor: '#top', pad: 'hero' },
  // ...
] as const
```

**Apply:** assemble the per-resource literals into one `ResumeResponse`-typed object:
```typescript
export function getMockResume(): ResumeResponse {
  return { profile, socialLinks, skills, experiences, projects, education, languages, volunteering, githubMetrics }
}
```
Its key order and shape must match the backend's aggregate (`phase-4-resume-and-seed.md` line 39).

---

### `src/lib/presentation/tiles.ts` (utility / view-model, transform)

**Analog:** `src/lib/utils.ts` (exported const) + `src/components/sections/section.tsx` (a closed
union mapped through an `as const` lookup; the attribute value is **never** interpolated into a
class name).

**Closed-union → const-lookup pattern** (`src/components/sections/section.tsx` lines 5-9, 42-56):
```typescript
const SURFACES = {
  dark: 'bg-background text-foreground',
  green: 'bg-tertiary text-tertiary-foreground',
  cream: 'bg-primary text-primary-foreground',
} as const

// ...
const shell = SHELLS[index - 1]
// ...
SURFACES[shell.surface],
```

**Apply (D-13):** the UI-only view-model type and the presentation map live here, never in the
API `Skill` type. **Join key is `slug`** (the spec tiles are `{ slug, label, fill, x, y, rotation }`
— 27 of them). A single pure helper performs the merge; **no component merges**:
```typescript
export type TilePresentation = { fill: TileFill; x: number; y: number; rotation: number }
const TILE_PRESENTATION: Record<string, TilePresentation> = { typescript: { fill: 'cream', x: 65.8, y: -1, rotation: -0.2 }, /* …27 */ }

export function mergeSkillsWithPresentation(skills: Skill[]): TileViewModel[] { /* pure */ }
```
This is exactly success criterion 6 — the same API response could feed a different layout.

---

### `src/lib/i18n/localized.ts` (utility, transform)

**Analog:** `src/hooks/use-cv-download.ts` (locale-keyed map + `locale as keyof typeof`)
+ `src/i18n/locales.ts`.

**Locale-keyed lookup pattern** (`src/hooks/use-cv-download.ts` lines 21-25):
```typescript
const locale = useLocale()
// ...
const config = cvConfig[locale as keyof typeof cvConfig] || cvConfig.en
```

**Apply (D-07):** **one pure helper**, so no component ever indexes `value['pt-BR']` inline:
```typescript
import type { Locale } from '@/i18n/locales'
import type { Localized } from '@/types/localized'

export function resolveLocalized<T>(value: Localized<T>, locale: Locale): T {
  return value[locale]
}
```
Server path feeds it next-intl's **`getLocale()`**; a `useLocale()`-backed variant exists only for
client leaves that genuinely resolve content in the browser (D-06, D-21).

---

### `src/hooks/use-localized.ts` *(optional — client leaf only)* (hook, transform)

**Analog:** `src/hooks/use-cv-download.ts` — **exact** naming convention match.

**Hook convention** (`src/hooks/use-cv-download.ts` lines 1-20): kebab-case filename,
camelCase `export const` arrow function, `useLocale()` from `next-intl`, returns an object:
```typescript
import { useLocale } from 'next-intl'
import { useCallback } from 'react'

export const useCvDownload = () => {
  const locale = useLocale()
  // ...
  return { downloadCv, currentLocale: locale, cvConfig }
}
```

**Apply:** only if a client leaf must resolve content itself (D-07). The flat-file + kebab-name
convention matches `use-mobile.ts`, `use-fit-text.ts`, `use-first-visit.ts`. **Do not create client
hooks that fetch** — sections stay Server Components and receive data as props (D-21).

---

### `.env.example` (config)

**Analog:** `.env` — **not tracked** (`.gitignore` line 34: `.env*`), read for shape only:
```
GA_ID = 'G-3EF3SPYQNB'
```

**Apply (D-15):** a **new** tracked file (`.env.example` does not exist). `gitignore`'s `.env*`
means the example file needs a negation (`!.env.example`) or is untracked by default — the planner
must account for that. Document `NEXT_PUBLIC_USE_MOCK` (default `true`) and `NEXT_PUBLIC_API_URL`
(default `http://localhost:3001`, prefix `/api/v1`). Mirror the `KEY = 'value'` spacing of `.env`.

---

### `src/app/[locale]/scratch/page.tsx` (route / page, request-response)

**Analog:** `src/app/[locale]/layout.tsx` (an **async Server Component** that awaits data) +
`src/app/[locale]/page.tsx` (a route composing `Section`).

**Async Server Component + awaited params pattern** (`src/app/[locale]/layout.tsx` lines 59-78):
```typescript
export default async function RootLayout({ children, params }: Readonly<{
  children: React.ReactNode
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) { notFound() }
  setRequestLocale(locale)
  const messages = await getMessages({ locale })
  // ...
}
```

**Route composition pattern** (`src/app/[locale]/page.tsx` lines 1-14):
```typescript
import { Section } from '@/components/sections/section'
export default function Home() {
  return (<>
    <Section index={1}><Hero /></Section>
    {/* ... */}
  </>)
}
```

**Apply (D-18):** a **Server Component** that calls **every** accessor and renders its payload, so
the phase is provable with no section existing. Await `params` (Next 15 → `Promise`), call
`setRequestLocale(locale)` before any `getLocale()`. It proves criteria 1, 4, 5, 6 — criterion 4 by
issuing exactly one aggregate request per render. **Deleted in the phase's final task** after the
evidence is captured in the plan SUMMARY (D-18).

---

### `src/app/[locale]/scratch/error.tsx` (route / error boundary, request-response)

**Analog:** *(none — the repo has no `error.tsx`, no `error boundary`, and no `throw`-path UI).*

**Apply (D-17, D-19):** a route-segment `error.tsx` must be a Client Component (`'use client'`).
It is the surface for the failure half of criterion 2: running the scratch route with
`NEXT_PUBLIC_USE_MOCK=false` and no backend must render **this** error state, not a crash. The
client boundary + hook conventions to copy are in `src/components/language-switcher.tsx`
(lines 1-1 `'use client'`) and `src/hooks/use-cv-download.ts`. Because there is no analog, the
planner should specify the exact `error.tsx` signature
(`{ error: Error & { digest?: string }, reset: () => void }`) from the Next.js App Router docs.

---

### `package.json` (config, MODIFY — scripts only)

**Analog:** itself.

Per D-20, **no runtime dependency is added** — no `@tanstack/react-query`, no devtools. The only
permitted touch is the app's own scripts. `package.json` line 68 already ships `server-only@^0.0.1`,
which the client should import so the fetch module can never be bundled into a Client Component.

---

## Shared Patterns

### Path alias `@/`
**Source:** `tsconfig.json` (`"paths": { "@/*": ["./src/*"] }`, lines with `paths`).
**Apply to:** every new module. e.g. `import { cn } from '@/lib/utils'`. All i18n modules already
do this (`src/i18n/routing.ts:1`, `src/i18n/navigation.ts`) and `src/components/sections/section.tsx:3`.

### Server / client boundary
**Source:** `src/components/language-switcher.tsx:1` (`'use client'`) vs
`src/components/grain-overlay.tsx:1` and `src/app/[locale]/page.tsx` (no directive = Server).
**Apply to:** all data-layer files stay **server-side**. Use `import 'server-only'` (dep already at
`package.json:68`) at the top of `src/lib/api/*` so a client import fails at build time, enforcing
criterion 5 (no component imports the fetch layer). Only interactive leaves carry `'use client'`.

### Env reading
**Source:** `src/config/environment.ts:1-2` (+ consumers `src/app/sitemap.ts:8`,
`src/app/robots.ts:8`).
**Apply to:** all env-var access. Never read `process.env` inline in the data layer — go through
named constants in `src/config/environment.ts`.

### No magic numbers / named constants
**Source:** `docs/CONVENTIONS.md` (c); implemented in `src/lib/utils.ts:4` (`TYPE_ROLES`),
`src/components/sections/section.tsx:5-31` (`SURFACES`, `SHELLS`, `PADDING`),
`src/hooks/use-mobile.ts:3` (`MOBILE_BREAKPOINT`).
**Apply to:** paths, the API URL/prefix, the mock/live switch parse, and any request option. No
string or number literal at a call site.

### Strict TS
**Source:** `docs/CONVENTIONS.md` (d) + `tsconfig.json` (`"strict": true`, `"noEmit": true`).
**Apply to:** every file. No `any`; nullable columns are `| null` (D-04), `metadata` is
`Record<string, unknown>`. `npx tsc --noEmit && npx next lint` must be green (husky pre-commit).

### Locale handling
**Source:** `src/i18n/locales.ts` (`Locale`, `LOCALES`, `DEFAULT_LOCALE`),
`src/i18n/request.ts:8` (`hasLocale(routing.locales, requested)`),
`src/app/[locale]/layout.tsx:74` (`setRequestLocale(locale)`).
**Apply to:** `Localized<T>`, the content helper, and the scratch route. Content locale is a
**data** concern (D-06); chrome locale is next-intl's. Never redeclare `Locale`.

### Contract-first / Dependency Inversion
**Source:** `PROJECT.md` ("Data lives in accessors …, types live in the contract, presentation
lives in components"); demonstrated by `src/i18n/navigation.ts` (consumers import wrappers, not
next-intl internals).
**Apply to:** sections import **accessors + contract types**, never `src/lib/api/client.ts`
(criterion 5). The tile presentation layer keeps UI fields out of the API type (criterion 6).

---

## No Analog Found

Files with no close match in the codebase (planner should use the Next.js App Router docs /
CONTEXT decisions instead):

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `src/app/[locale]/scratch/error.tsx` | route / error boundary | request-response | Repo has no `error.tsx`, no error boundary, no throw-path UI, and no `'use client'` data surface; use `language-switcher.tsx` for the client-directive shape only |
| `src/lib/api/client.ts` (live branch) | service | request-response | Repo has **no `fetch` call anywhere**; the live HTTP branch is net-new — only its module-scope env-read shape has an analog (`environment.ts`) |

---

## Metadata

**Analog search scope:** `src/` (all of it), `docs/`, `tsconfig.json`, `package.json`, `.gitignore`.
Canonical contract read from `../portfolio-api/docs/tasks/{phase-1-entities,phase-4-resume-and-seed}.md`;
spec data read from `docs/mockup-spec.json`.
**Files scanned:** ~20 source files + 3 docs + 3 config.
**Tracked-source gate:** every analog named above verified git-**tracked** via `git ls-files -- <path>`
(non-empty). No `<root>/.gsd/capabilities/**` mirror paths used.
**Pattern extraction date:** 2026-10-16
