---
phase: "2"
slug: "typed-data-layer-api-contract"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-16"
---

# Phase 2 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Register authored at plan time (all six PLAN files carry a parseable `<threat_model>` block), so
> this run verifies that every declared mitigation exists in the implemented code — it does not
> retroactively scan for new threats.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| browser → server-only data layer | `src/lib/api/client.ts` must never cross into a client bundle. A component importing it would ship the API base URL and the request shape into the browser and break the Dependency-Inversion contract. | API base URL + request shape |
| process env → branch decision | `NEXT_PUBLIC_USE_MOCK` decides whether the app talks to the network. A default that resolves the wrong way sends a mock-only milestone at a live base URL, or hides a broken live branch behind mock data. | Branch selection |
| live branch → HTTP response | An unvalidated response body crosses from an unbuilt third-party service into typed application data. `res.ok`, a network rejection and a missing base URL are all attacker-or-environment controlled. | Untrusted JSON body |
| thrown error → rendered boundary | The typed error thrown by an accessor crosses into Next.js's route-segment boundary. A boundary that swallows the error, or a non-client boundary, turns a visible failure into a blank page. | `DataLayerError` → rendered markup |
| contract type → every later section | `src/types/` is the contract the backend must honour and the shape Phases 4–6 render. A nullable column declared optional, or an `any`, propagates an unchecked shape into every section. | `ResumeResponse` shape |
| approved spec → shipped mock | Content crosses from `docs/mockup-spec.json` into the dataset every section renders. A placeholder that survives here is rendered to a visitor as if it were real content. | Seeded dataset values |
| CV → shipped mock | Personal contact details and public profile URLs cross from `career-ops/cv.md` into the frontend bundle. The values are public by intent, but a wrong or placeholder value reaches a visitor's eyes. | Contact details + profile URLs |
| presentation fields → API payload | Tile `fill`/`x`/`y`/`rotation` must not leak into the dataset, or criterion 6 becomes unprovable and the response couples to one layout. | Layout values |
| API payload → layout | A tile's position is a UI concern. A layout field entering the API type makes criterion 6 unprovable and couples one response to one layout. | Layout values |
| `Localized<T>` → rendered copy | Every user-visible bilingual string crosses here. A resolver that falls back silently shows a visitor the wrong language. | Localized content |
| nav content → later chrome | The nav items have no backend source, so nothing server-side can correct them; a missing language or a wrong id is only visible in the rendered page. | Nav labels + anchors |
| dataset ↔ presentation layer | The merge resolves by the spec's slug. A skill whose `icon` drifts from the spec's slug silently loses its position. | Merge key |
| temporary route → shipped app | The scratch surface renders the whole payload in a browser. Left in the tree it becomes a public, unlisted page that exposes the dataset and the switch. | Full payload + switch state |
| component → fetch layer | The single riskiest boundary in the phase. One component importing the client module ends the Dependency-Inversion guarantee and ships the API base URL into the browser. | API base URL + request shape |
| evidence → claim | The phase's own report is the artifact the verifier reads. A criterion marked proven beyond what its command observed turns a structural argument into a false claim. | Verification claims |
| deletion → proof | Deleting the verification surface can silently take the proof with it unless every probe is re-run on the post-deletion tree. | Probe results |
| documented switch → real switch | `.env.example` is the file a human reads to learn that `NEXT_PUBLIC_USE_MOCK` exists. A wrong default or a wrong variable name sends them at the network or hides the switch entirely. | Environment documentation |
| contract barrel → every later phase | `src/types/index.ts` is what Phases 3–8 import the contract through. A name missing here is a contract that exists but cannot be reached. | Type re-exports |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-2-19 | Information Disclosure | `src/lib/api/client.ts` — the server/client boundary | high | mitigate | `import 'server-only'` at the top of the module makes any client-component import fail at build time; zero files under `src/components/` or `src/app/` reference the module. **Verified:** `client.ts:1` is the only `server-only` import in `src/` (the sole other grep hit, `error.tsx:18`, is a comment); `grep -rn "lib/api/client" src/components/ src/app/` → 0 hits. | closed |
| T-2-20 | Tampering | `NEXT_PUBLIC_USE_MOCK` — the branch decision | high | mitigate | The switch is parsed once as `USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== 'false'`, so the mock branch is the default and a missing or malformed value can never point the app at the network by accident. **Verified:** `environment.ts:8` carries the exact parse; `grep -rn "process\.env" src/lib/` → 0 hits (no read in the client, the accessors or the mock). | closed |
| T-2-21 | Spoofing / Denial of Service | live branch — `res.ok`, network rejection, missing base URL | high | mitigate | Every failure mode of the live branch normalises into one typed `DataLayerError` carrying the requested URL, and the branch rejects rather than resolves. **Verified:** `client.ts:17-25` the class carries `url`; `:60-62` non-ok status throws; `:66-68` an unvalidated body throws; `:71-77` any other failure throws. `scripts/probe/phase-02-failure.ts` asserts the call does not resolve and the rejection's `name` and message carry `RESUME_URL` against a dead port. | closed |
| T-2-23 | Tampering | `src/types/entities.ts` — the contract | medium | mitigate | Nullable columns are declared `| null` and never `?`; `metadata` is `Record<string, unknown>` so no `any` erases the boundary. **Verified:** `grep "?:" src/types/` → 0 hits; `grep ": any\|<any>\|as any" src/types/` → 0 hits; `Record<string, unknown>` present at `entities.ts:27,104,151` (plus the `:10` doc). | closed |
| T-2-24 | Information Disclosure | `src/lib/mock/profile.ts` — contact details | medium | mitigate | The profile ships only values the CV already publishes — the real email, phone and location, with `avatarUrl` `null` rather than a guessed asset path. **Verified:** `profile.ts:25-28` (`São Paulo, Brazil`, `mhenrique.sousa43@gmail.com`, `+55 (12)…`, `avatarUrl: null`); `scripts/probe/phase-02-tracer.ts:30-32` asserts the exact name, email and location. | closed |
| T-2-25 | Tampering | placeholder content surviving into the mock | high | mitigate | Every placeholder-carrying source is replaced or explicitly declared: profile/social links take the CV's real values, cards 01–03 take the CV's real projects, and card 04 is marked `metadata.stub` true. **Verified:** `grep "TODO\|TBD\|XXX\|FIXME" src/lib/mock/` → 0 hits; `projects.ts:77` carries `metadata: { variant: 3, stub: true }`; `phase-02-career.ts:151,185-193` asserts `stub === true` and that the *only* bracketed placeholder row is index 3. | closed |
| T-2-26 | Repudiation | `src/lib/mock/experiences.ts` — the spec/CV disagreement | medium | mitigate | The plan names the governing source per field, and the probe asserts the spec's six companies and the index-3 sub-role rather than a blended set. **Verified:** `phase-02-career.ts:21-32` pins the six companies and `'Front-end Software Development Intern'` at index 3; `:93-105` asserts the sub-role at that index. | closed |
| T-2-27 | Tampering | presentation fields leaking into the dataset | medium | mitigate | The mock modules carry no `fill`, `x`, `y` or `rotation`. **Verified:** `grep "fill\|x:\|y:\|rotation" src/lib/mock/` returns only `fieldOfStudy`/`proficiency`/`category` false positives — no layout field; `phase-02-criteria.ts:98-118` walks the whole payload and throws on any layout key. | closed |
| T-2-28 | Tampering | `src/lib/presentation/tiles.ts` — the presentation map and the merge key | high | mitigate | The map carries exactly 27 entries keyed by the spec's `slug` (the spec's `label` for the five null-slug tiles), and `mergeSkillsWithPresentation` throws a named error when a key has no entry instead of dropping the tile or defaulting to the origin. **Verified:** `TILE_PRESENTATION` holds 27 entries (`tiles.ts:65-93`) and `TILE_ORDER` 27 keys; `:139-143` throws naming the key; `phase-02-presentation.ts` asserts 27 keys, every spec tile present, all four values per entry, both key cases, and the missing-key raise. | closed |
| T-2-29 | Spoofing | `src/lib/i18n/localized.ts` — the content-locale resolver | medium | mitigate | Exactly one pure resolver exists, exhaustively typed over `Locale`, and it never falls back to another locale. **Verified:** `localized.ts:20-22` is a single `value[locale]` lookup with no fallback branch; `phase-02-presentation.ts:222-265` asserts each locale returns its own string and fails if `en === pt-BR`, i.e. an anti-fallback read. | closed |
| T-2-30 | Tampering | `src/lib/presentation/nav.ts` — the nav content | low | mitigate | The four nav items are asserted against the spec's ids, anchors and widths, with both languages non-empty. **Verified:** `nav.ts:25-35` holds four items; `phase-02-presentation.ts:267-314` asserts the spec's 4 ids in order, a non-empty label per locale, and the spec's `href`/`width` per item. | closed |
| T-2-31 | Tampering | `src/lib/mock/skills.ts` — the derived tile-to-category membership | high | mitigate | The probe asserts set equality between the 27 shipped skill `name`s and the spec's 27 tile labels, the six per-category counts (5/3/7/4/4/4), each skill's `icon` against the spec's `slug`, and each `displayOrder` against the tile index. **Verified:** `phase-02-content.ts:203-228` (set equality + counts), `:230-280` (per-index slug/label/id/order, five null slugs), `:287-322` (the merge over the real 27). | closed |
| T-2-32 | Repudiation | `src/lib/mock/{education,languages,volunteering,github-metrics}.ts` — CV-sourced rows | medium | mitigate | Every row's provenance is named in the module and asserted against the CV, and the one resource with no source ships empty. **Verified:** `phase-02-content.ts:324-361` (education), `:363-390` (languages), `:392-421` (volunteering), `:427-433` asserts `githubMetrics.length === 0`; `github-metrics.ts:4` documents the empty-by-design rationale. | closed |
| T-2-33 | Tampering | `src/lib/mock/index.ts` — the aggregate's key set and order | medium | mitigate | The probe deep-compares the aggregate's key set and order against the backend's nine keys and asserts no value is `undefined`. **Verified:** `mock/index.ts:24-34` returns the nine keys in backend order; `phase-02-content.ts:134-155` and `phase-02-criteria.ts:120-141` both assert length, per-index order and no `undefined`. | closed |
| T-2-34 | Information Disclosure | `src/app/[locale]/scratch/page.tsx` — the temporary surface | high | mitigate | The route is deleted in the same plan that creates its full-coverage version, and the deletion is asserted. **Verified:** `src/app/[locale]/scratch/` does not exist (`ls` → no such directory); `grep -rni "scratch" src/` → 0 hits; commit `cc65e87` (`chore(02-05): delete the temporary verification route`) carries the deletion. | closed |
| T-2-35 | Repudiation | the phase's own evidence | high | mitigate | Every criterion names the command that produced it and the boundary the evidence does not cross; criterion 4 is recorded as structural and unmeasured rather than as a counted request. **Verified:** `02-05-SUMMARY.md:69,84,274,359` state the request-count boundary in the plan, the probe header and the ledger; `phase-02-criteria.ts:19-25` states it in the probe header; the evidence ref at `:109` names the presence-gate command. | closed |
| T-2-36 | Tampering | the component ↔ fetch-layer boundary | high | mitigate | Asserted on the final tree: exactly one `server-only` import, zero references to the client module under `src/components/` and `src/app/`, zero `fetch(` there, zero `react-query` entries, and `layout.tsx` unchanged. **Verified:** `grep -c "server-only" src/lib/api/client.ts` → 1; `grep -rn "lib/api/client" src/components/ src/app/` → 0; `grep -rn "fetch(" src/components/ src/app/` → 0; `grep "react-query\|tanstack" package.json` → 0; `git diff HEAD -- "src/app/[locale]/layout.tsx"` → empty. | closed |
| T-2-37 | Repudiation | `src/app/[locale]/error.tsx` — the failure surface | medium | mitigate | The locale segment's boundary is a client component with Next.js's `{ error, reset }` signature and a stable `data-error-boundary` marker, so a failure renders and is re-renderable rather than silently swallowed. **Verified:** `error.tsx:1` `'use client'`; `:24-29` the prop interface; `:31` the signature; `:35` the `data-error-boundary` marker; `:42-48` the `reset` control. `phase-02-boundary.ts:33-37` renders it and requires the marker. | closed |
| T-2-38 | Repudiation | `.env.example` — the documented switch | low | mitigate | The file documents exactly the two variables the client parses, with the defaults the constants resolve, and is trackable. **Verified:** `.env.example` documents `NEXT_PUBLIC_USE_MOCK` and `NEXT_PUBLIC_API_URL`; `git check-ignore -q .env.example` → not ignored (trackable). | closed |
| T-2-39 | Tampering | `src/types/index.ts` — the contract's import surface | low | mitigate | The barrel declares nothing and re-exports types only, so it cannot drift from `entities.ts`. **Verified:** `index.ts:15-31` is two `export type { … } from` statements and nothing else; `grep "export const\|export function\|export class" src/types/index.ts` → 0 hits; 14 names present (12 entities + `EmploymentType` + `Localized`); the presence gate over all 14 names is recorded at `02-06-SUMMARY.md:109`. | closed |
| T-2-SC | Tampering | npm/pip/cargo installs | high | mitigate | No package-manager install runs anywhere in the phase (D-20) — the no-install posture *is* the supply-chain control. **Verified:** `git log --oneline 1839e7b..HEAD -- package.json pnpm-lock.yaml package-lock.json` → **0 commits**; `grep "react-query\|tanstack" package.json` → 0; `server-only`, `react`, `next` and `typescript` were already declared. The one manifest-touching commit in the repo (`1839e7b`, the `playwright` devDependency) predates this phase and is accepted under R-1-02 in phase 01. | closed |

*Status: open · closed · open — below {block_on} threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| — | — | No `accept` dispositions were declared in this phase's register and none are required: all 21 threats are `mitigate` and all 21 were verified present in the implemented code. | — | — |

*Accepted risks do not resurface in future audit runs.*
*R-1-02 (`playwright` devDependency) was accepted in phase 01 and is not re-opened here.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-16 | 21 | 21 | 0 | /gsd-execute-phase (verify:post step hook, cap: security) — State B, run from artifacts; register authored at plan time across 6 PLANs; ASVS L1, block_on high |

---

## Unanticipated Observations (not declared threats)

> Recorded for the owner. None of these maps to a declared threat and none counts toward
> `threats_open`. They are observations made while verifying, offered for the next phase's planning.

1. **`error.tsx` renders `error.message` into the DOM** (`error.tsx:39`). In Next.js production builds a
   server-thrown error's message is replaced with a generic string plus a `digest`, so the raw server
   message is not disclosed; a *client*-thrown error's message does pass through. The value is
   developer-authored here (the `DataLayerError` message names the requested URL), so the residual
   exposure is the API base URL appearing in a rendered error — already intended by D-14/D-17, and
   the hostname is not a secret (`NEXT_PUBLIC_API_URL` is public by construction). No action proposed.
2. **The live branch is unproven against real data.** This is stated openly in the code
   (`client.ts:48-50`, D-14/D-19) and in the ledger, and the phase's own threat model treats
   `NEXT_PUBLIC_USE_MOCK=false` erroring as the passing state. Flagged only so a later phase does not
   mistake "the failure path is proven" for "the success path is proven".

---

## Sign-Off

- [x] All 21 threats have a disposition (all `mitigate`)
- [x] Accepted risks documented in Accepted Risks Log (none required)
- [x] `threats_open: 0` — no open threat at or above the `high` block threshold
- [x] `status: verified` set in frontmatter (register audited; the open count above is authoritative)

**Approval:** verified 2026-10-16
