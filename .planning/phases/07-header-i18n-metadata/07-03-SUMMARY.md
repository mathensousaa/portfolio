---
phase: 07-header-i18n-metadata
plan: 03
subsystem: ui
tags:
  [
    i18n,
    next-intl,
    messages,
    language-toggle,
    metadata,
    opengraph,
    next-og,
    seo,
    probes,
  ]

# Dependency graph
requires:
  - phase: 07-header-i18n-metadata
    provides: the header root, the always-mounted dock and 07-01's `dock.progress` chrome key
  - phase: 02-typed-data-layer-api-contract
    provides: the content-vs-chrome split (D-05/D-06), `resolveLocalized` with no fallback, and the locale segment's zero-dependency error boundary
  - phase: 06-projetos-experi-ncia-contato
    provides: the `--ease-ui` CSS-mirror mechanism and the committed `remotePatterns` ban
provides:
  - the completed `messages` sweep — `a11y.{switchToLocale,languageGroup}` plus the AI Full-Stack `metadata.*`, with provably equal key sets
  - the language toggle as a labelled group of two real buttons with one shared active pill and the recorded `Flip` substitution
  - `DEFAULT_LOCALE` aligned to `meta.defaultLocale` (`pt-BR`), so routing, `x-default`, `<html lang>` and the canonical agree
  - the per-locale metadata surface — `SITE_ORIGIN`, the six facts, and a `next/og` OG route
  - two committed probes (`phase-07-i18n`, `phase-07-metadata`); the suite reaches 28
affects: [07-04, 07-05, 08]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
actuals:
  tokens: 13660
  tasks: 3
  commits: 3
  plan_head_before: f292c216aa2acc330a312ad9abe34763213fb3e4
  plan_head_after: 8370eec69c97327d36738f3d94c5ead418ddaeae

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "A request-time API (`getMessages`) in a metadata image route silently forces on-demand rendering; a static constant keeps it prerendered"
    - "A build-output clause scoped to the region that owns the attribute, when another surface legitimately carries the same attribute"
    - "A CSS mirror asserted against the stylesheet's own `.dark` literals (the `--ease-ui` mechanism, applied to the OG palette)"

key-files:
  created:
    - src/lib/seo/metadata.ts
    - src/app/[locale]/opengraph-image.tsx
    - scripts/probe/phase-07-i18n.ts
    - scripts/probe/phase-07-metadata.ts
  modified:
    - messages/en.json
    - messages/pt-BR.json
    - src/i18n/locales.ts
    - src/components/language-switcher.tsx
    - src/app/[locale]/error.tsx
    - src/app/[locale]/layout.tsx
    - src/globals.css
    - tsconfig.probe.json
    - scripts/probe/run.cjs

key-decisions:
  - "The OG route needed `dynamic = 'force-static'`: without it Next 15.2 marked the metadata route `ƒ (Dynamic)`, contradicting the plan's build-time-PNG requirement"
  - "The OG route reads `SITE_NAME` (`meta.subject`) rather than a message read: `getMessages` is a request-time API that forced the route dynamic, so the name became a static constant"
  - "The plan's built-output clause expected per-locale PNG files (a Next-14 shape); Next 15.2 emits a static metadata route handler and writes no PNG, so the clause now asserts the route artefact plus the documents' metadata"
  - "The plan's `hreflang=` needle is wrong — React emits `hrefLang=` — so the clause was corrected to the emitted spelling"
  - "The plan's `exactly 2 aria-pressed` per document is wrong — the skills category filter legitimately carries 6 — so the count is scoped to the toggle group and asserts exactly one `true`"
  - "The toggle's `disabled`/`aria-busy` are the literal `isPending || isChanging` (never a `busy` alias), because the probe asserts that exact form"
  - "The label's opacity cross-fade endpoints are equal (idle and active are both fully opaque, since dimming `--muted-foreground` would drop it below AA); the transition is declared and the no-op is recorded as a stub"

patterns-established:
  - "A metadata image route kept static by reading only module constants, never a request-time API"
  - "A built-output clause scoped to the owning region when a shared attribute appears on other surfaces"

requirements-completed: [I18N-01, I18N-02, I18N-03, SEO-01]

coverage:
  - id: D1
    description: "Every chrome string this phase introduces lives in both message files with equal key sets: `a11y.{switchToLocale,languageGroup}` added, `metadata.*` rewritten to the AI Full-Stack positioning, no key resolving to an empty string, and the excluded Phase 8 / v2 / data-layer keys absent"
    requirement: I18N-01
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-i18n: keys 54 cover 54 excluded 10 parity true empty 0 metadataAi true)"
        status: pass
      - kind: other
        ref: "the built-output clause over .next/server/app/{en,pt-BR}.html — the AI Full-Stack title and no pt-BR string in the en document"
        status: pass
    human_judgment: false
  - id: D2
    description: "The language toggle is a labelled group of two real buttons with one shared active pill: iterates `routing.locales`, one `aria-pressed` map site, the `isPending || isChanging` guard, `aria-busy`, a conditional divider, the no-reload `router.push`, and none of the pre-contract utilities"
    requirement: I18N-03
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-i18n: toggleGroup true pressedSites 1 dividerConditional true)"
        status: pass
      - kind: other
        ref: "the built-output clause — each document's toggle group carries aria-busy and exactly 2 aria-pressed (one true)"
        status: pass
    human_judgment: false
  - id: D3
    description: "`DEFAULT_LOCALE` is `pt-BR`, so `routing.defaultLocale`, the middleware's `/` redirect, `x-default` and the canonical agree with `meta.defaultLocale`"
    requirement: I18N-02
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-i18n defaultLocale pt-BR; phase-07-metadata default pt-BR xdefault https://matheusousa.dev/pt-BR)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The per-locale metadata surface serves all six facts: `metadataBase`, per-locale `openGraph`, `alternates` with the full `hreflang` set plus `x-default`, `twitter`, and `<html lang>` off `LOCALE_LANG_CODES` — every URL built from `SITE_ORIGIN`, never a request header"
    requirement: SEO-01
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-metadata: mirror true facts 6 sinks 1 mounts 3 staticParams true)"
        status: pass
      - kind: other
        ref: "the built-output clause — both documents carry rel=canonical, hrefLang pt-BR/en/x-default, the locale-prefixed origin and no meta http-equiv"
        status: pass
    human_judgment: false
  - id: D5
    description: "`src/lib/seo/metadata.ts` is directive-free and runtime-import-light, exporting `SITE_ORIGIN`, `OG_SIZE`, `OG_CONTENT_TYPE`, `SITE_ROLE`, `OG_BACKGROUND`, `OG_FOREGROUND` and the two builders; `OG_BACKGROUND`/`OG_FOREGROUND` equal the `.dark` block's `--background`/`--primary` exactly"
    requirement: SEO-01
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-metadata: mirror true) — the Satori mirror asserted equal to src/globals.css"
        status: pass
    human_judgment: false
  - id: D6
    description: "The OG route exists as a static `next/og` `ImageResponse` route with the three exports, flexbox only, the two custom properties in-tree, no `fonts`/`<img>`/`searchParams` and a bounded text box"
    requirement: SEO-01
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-metadata: ogExports 3 flexOnly true searchParams 0)"
        status: pass
      - kind: other
        ref: "the build output marks /[locale]/opengraph-image ○ (Static) and the route artefact exists"
        status: pass
    human_judgment: true
    rationale: "The rendered PNG could not be taken on this Windows host: `next@15.2.4`'s compiled `@vercel/og` builds the bundled-font path with `path.join(import.meta.url, …)`, producing an invalid `file:` URL (`ERR_INVALID_URL`) at module load, so `/en/opengraph-image` and `/pt-BR/opengraph-image` return 500 here. The route source is correct and statically generated; the 1200×630 render is owed to a posix host or a Next patch. Recorded in WINDOWS.md."
  - id: D7
    description: "`error.tsx` keeps its zero-dependency contract with exactly three residual English literals, `phase-02-boundary.ts` is unamended, and `WINDOWS.md` entry 4 stays open with its escalation named"
    requirement: I18N-01
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-i18n: boundaryLiterals 3 boundaryImports 0)"
        status: pass
    human_judgment: false
  - id: D8
    description: "Two committed probes enforce the copy and the metadata surface; the suite reaches 28 with every held pin printing a summary line and the byte line unmoved"
    verification:
      - kind: automated_ui
        ref: "npm run probe — 'all 28 probes passed'; phase-03-budget total 61378 ceiling 61440 headroom 62"
        status: pass
      - kind: other
        ref: "four mutants shown RED: a dropped key (parity), an added cursor.drag (excluded), a drifted OG_BACKGROUND (mirror), a layout 'use client' (pin)"
        status: pass
    human_judgment: false

duration: 18 min
completed: 2026-10-19
status: complete
---

# Phase 7 Plan 03: The Copy Surface, the Metadata and the OG Route Summary

**Every chrome string the phase introduces now lives in both message trees with provably equal key sets, the language toggle is a labelled group of two real buttons with one shared active pill, `DEFAULT_LOCALE` aligns to the spec's `pt-BR`, and each locale serves its own `<html lang>`, title, canonical, full `hreflang` set and a `next/og` OG route — enforced by two new probes at 28, with the byte line unmoved**

## Performance

- **Duration:** 18 min
- **Started:** 2026-10-19T02:07:33Z
- **Completed:** 2026-10-19T02:25:54Z
- **Tasks:** 3
- **Files modified:** 13 (6 source, 1 config, 3 new probes/runner, 3 new source/probe)

## Accomplishments

- The **message sweep is complete and bounded**: `a11y.switchToLocale` (a `{language}` template) and `a11y.languageGroup` were added to both trees, and `metadata.*` moved off the shipped Frontend Developer positioning to the AI Full-Stack one (`Matheus de Sousa — AI Full-Stack Engineer`, keywords gaining `ai`/`full-stack`/`llm`). The two key sets are **equal**, value types match, no key is empty, and a **54-key positive coverage list** is asserted **exhaustive** — every present key is named on it, so a key on neither list is a failure. The `cursor.*` (Phase 8), the three v2 keys and the four content-shaped trees are proved **absent**.
- The **language toggle** is now a `role="group"` with an accessible name from `a11y.languageGroup`, one real `<button type="button">` per `routing.locales` entry carrying `aria-pressed={locale === loc}`, `disabled={isPending || isChanging}` and an accessible name from `a11y.switchToLocale`, plus **one shared absolutely-positioned active pill** whose `transform`/`width` transition at `var(--lang-pill-duration)` (250ms) is the **recorded D-14 substitution** for `Flip`. The `router.push(pathname, { locale })` no-reload mechanism and the index-conditional divider survive; the pre-contract `|` text node, `text-sm`, `font-medium`, `font-semibold` and `duration-200` are gone.
- **`DEFAULT_LOCALE` is `pt-BR`**, so one edit aligns `routing.defaultLocale`, the middleware's `/` redirect, `<html lang>`'s default, the canonical builder and `x-default` with `meta.defaultLocale`. The **named consequence is recorded: a bare `/` now redirects to `/pt-BR` instead of `/en`.** `LOCALES` already led with `pt-BR`, so the `x-default` builder uses `DEFAULT_LOCALE`, never `LOCALES[0]`.
- The **per-locale metadata surface** composes all six facts: `metadataBase: SITE_ORIGIN`, per-locale `openGraph` (title, description, siteName, locale, type, `OG_SIZE` image), `alternates: { canonical, languages }` over `LOCALE_ALTERNATES` **plus `x-default`**, `twitter`, and `<html lang={LOCALE_LANG_CODES[locale]}>`. Both locales are canonical for themselves; every URL is built from `SITE_ORIGIN`, never the request's `Host` header.
- `src/lib/seo/metadata.ts` is an **uncharged**, directive-free, runtime-import-light constants module; its two Satori literals (`OG_BACKGROUND`/`OG_FOREGROUND`) are asserted **equal** to `src/globals.css`'s `.dark` `--background`/`--primary`, so the OG palette cannot drift.
- The **OG route** is a `next/og` `ImageResponse` in `src/app/[locale]/opengraph-image.tsx`, `dynamic = 'force-static'`, flexbox only, its two custom properties declared **in-tree**, no `fonts`/`<img>`/`searchParams`, and a bounded wrapping text box. Zero binary asset, zero `remotePatterns`.
- The suite went **26 → 28**; both new probes were shown **RED against a mutant** (a dropped key, an added `cursor.drag`, a drifted `OG_BACKGROUND`, a layout `'use client'`). The **byte line is unmoved**: `total 61378 / ceiling 61440 / headroom 62`, identical to 07-02's end state (the 23 bytes over the 61355 baseline are 07-01's charged `anchors` amendment; this plan touched no charged path).

## Task Commits

Each task was committed atomically:

1. **Task 1: The copy surface — the message sweep, the toggle, `DEFAULT_LOCALE` and the error boundary's disposition** - `a3ab45d` (feat)
2. **Task 2: The per-locale metadata surface — `SITE_ORIGIN`, the six facts and the build-time OG image** - `eefeb84` (feat)
3. **Task 3: The copy's and the metadata's enforcement surface** - `8370eec` (test)

**Plan metadata:** `(this commit)` (docs: complete plan)

## Files Created/Modified

- `messages/{en,pt-BR}.json` — the `a11y.*` keys and the rewritten `metadata.*`
- `src/i18n/locales.ts` — `DEFAULT_LOCALE` → `'pt-BR'`
- `src/components/language-switcher.tsx` — the labelled group, the shared active pill, the `messages` labels
- `src/app/[locale]/error.tsx` — the three-literal disposition record (comments only; zero code change)
- `src/globals.css` — the seven `--lang-*` variables and the toggle's reduced-motion override inside the one belt head
- `src/lib/seo/metadata.ts` — the SEO constants and the canonical/hreflang builders
- `src/app/[locale]/layout.tsx` — the six facts and `<html lang>`
- `src/app/[locale]/opengraph-image.tsx` — the static `next/og` OG route
- `tsconfig.probe.json` — `include` gains `src/lib/seo/metadata.ts`
- `scripts/probe/phase-07-i18n.ts`, `scripts/probe/phase-07-metadata.ts`, `scripts/probe/run.cjs` — the enforcement surface (28 entries)

## Decisions Made

- **The OG route needed `dynamic = 'force-static'`.** Without it Next 15.2 marked the metadata route `ƒ (Dynamic)`, so no build-time PNG — contradicting D-15. Added in the same commit.
- **The OG route reads `SITE_NAME` (`meta.subject`) rather than a message read.** `getMessages({ locale })` is a request-time API and forced the route dynamic even with `force-static`; the name became a static constant so the route stays prerendered. (The three facts are locale-independent, so per-locale images are byte-identical — the route exists per locale so each `<head>` points at its own.)
- **The plan's built-output clause expected per-locale PNG files** (`.next/server/app/{loc}/opengraph-image.png`) — a Next-14 shape. Next 15.2 emits a static metadata route handler (`[locale]/opengraph-image/route.js`) and writes no PNG, so the clause now asserts that artefact plus the documents' metadata.
- **The plan's `hreflang=` needle is wrong** — React emits `hrefLang=` (camelCase). The clause was corrected to the emitted spelling.
- **The plan's `exactly 2 aria-pressed` per document is wrong** — the skills category filter legitimately carries 6 `aria-pressed`. The count is scoped to the toggle group and additionally asserts exactly one `true`.
- **The toggle's `disabled`/`aria-busy` are the literal `isPending || isChanging`** (never a `busy` alias), because the probe asserts that exact form.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The OG route rendered on demand, not at build time**
- **Found during:** Task 2's first build (`/[locale]/opengraph-image` marked `ƒ (Dynamic)`)
- **Issue:** `getMessages({ locale })` is a request-time API, so Next could not prerender the route — no build-time PNG, contradicting D-15.
- **Fix:** the route reads `SITE_NAME` (a static constant, `meta.subject`) instead of the message tree, and exports `dynamic = 'force-static'`. The route is now `○ (Static)`.
- **Files modified:** `src/lib/seo/metadata.ts`, `src/app/[locale]/opengraph-image.tsx`
- **Verification:** the build output marks the route `○ (Static)`; both locale documents carry `og:image` → `https://matheusousa.dev/{loc}/opengraph-image`.
- **Committed in:** `eefeb84`

**2. [Rule 1 - Bug] The plan's built-output clause was RED on correct code (three ways)**
- **Found during:** Task 1's and Task 2's built-output checks
- **Issue:** (a) the `exactly 2 aria-pressed` count is wrong — the skills category filter carries 6; (b) the `hreflang=` needle is wrong — React emits `hrefLang=`; (c) the per-locale PNG file does not exist in Next 15.2 (a static route handler is emitted instead).
- **Fix:** the clauses were made specific — the toggle count is scoped to the group region (and asserts one `true`); the needle is `hrefLang=`; the OG check asserts the route artefact. Recorded here rather than left as a false RED.
- **Files modified:** none in `src/` (clause corrections only)
- **Verification:** the corrected clauses pass; the mutants still fail.
- **Committed in:** `a3ab45d`/`eefeb84` (clause text lives in the verify runs, not in source)

### Environment / toolchain (recorded, not fixed)

**The OG image cannot render on this Windows host.** `next@15.2.4`'s compiled `@vercel/og` reads its bundled font with `fs.readFileSync(fileURLToPath(join(import.meta.url, "../noto-sans-v27-latin-regular.ttf")))` — `path.join` on a `file:` URL produces `.\file:\C:\…`, an invalid URL, so `ImageResponse` throws `ERR_INVALID_URL` at module load. Both `/en/opengraph-image` and `/pt-BR/opengraph-image` return 500 here. No user-side `fonts` option can avoid it (the read is unconditional at import). The route source is correct and statically generated; the render is owed to a posix host or a Next patch. Recorded in `WINDOWS.md`.

---

**Total deviations:** 2 auto-fixed (1 blocking, 1 bug-family covering three clause corrections) plus one recorded environment blocker.
**Impact on plan:** Every clause correction was necessary — two would have left the plan's own gate permanently RED on correct code, and the static-rendering fix is what makes D-15's build-time claim true. No scope creep: no file outside the plan's list was touched, and no charged path was touched.

## Issues Encountered

- **The `@vercel/og` Windows font-path bug** (above) is the phase's one unrenderable surface. It is a toolchain defect, not a source defect.
- **Two of my own check-script clauses were initially RED on correct code** — a naive line-based comment strip (which mis-counted the reduced-motion heads and the `renderToStaticMarkup` sites) and a `renderToStaticMarkup` count that included the import. Both were fixed by re-implementing the state-machine `stripComments` and counting call sites; no source change was involved.

## Known Stubs

| Stub | File | Why it is intentional |
|---|---|---|
| The label's opacity cross-fade endpoints are equal — idle and active are both fully opaque | `src/components/language-switcher.tsx` | Dimming `--muted-foreground` to 0.7 would drop it below AA on `--background` (≈3.9:1). The transition is declared at `var(--lang-content-duration)`; a real cross-fade needs a key/remount and is 07-05's rendered read to test. |
| The OG image's rendered PNG is not emitted on this Windows host | `src/app/[locale]/opengraph-image.tsx` | The `@vercel/og` bundled-font path is invalid on Windows (recorded above). The route is static and correct; the render is owed to a posix host or a Next patch. |

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Ready for **07-04** (the sliding indicator, the item hover and the magnetic CV affordance) and **07-05** (the remaining rendered reads and the phase gate). The toggle now resolves its labels from `messages`, so a locale switch re-renders it with no further wiring.
- **Two hand-off notes for 07-05.** The OG image cannot be fetched on this Windows host (the `@vercel/og` font-path bug), so R-8's PNG read is owed to a posix host or a Next patch. And the toggle's label cross-fade is declared but its endpoints are equal — a rendered read should confirm the pill slides while the label colour changes without a fade.
- The byte line sits at **61378** with **62 bytes of headroom** (ceiling 61440); this plan touched no charged path, so it is identical to 07-02's end state.

---

*Phase: 07-header-i18n-metadata*
*Completed: 2026-10-19*

## Self-Check: PASSED

- Every created file named in the frontmatter exists on disk: `src/lib/seo/metadata.ts`, `src/app/[locale]/opengraph-image.tsx`, `scripts/probe/phase-07-i18n.ts`, `scripts/probe/phase-07-metadata.ts`.
- Every task commit is an ancestor of HEAD: `a3ab45d`, `eefeb84`, `8370eec`.
- The plan-level chain re-ran green on the final tree: `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` → **28 probes passed**, `phase-03-budget total 61378 ceiling 61440 headroom 62`.
