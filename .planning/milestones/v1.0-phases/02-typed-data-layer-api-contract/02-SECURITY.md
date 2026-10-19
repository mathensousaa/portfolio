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
> Register authored at plan time (all seven PLAN files carry a parseable `<threat_model>` block), so
> this run verifies that every declared mitigation exists in the implemented code — it does not
> retroactively scan for new threats.
>
> **Re-run (2026-10-17):** the first audit (2026-10-16) predated gap-closure plan `02-07`, which
> declares three new threats (`T-2-40`, `T-2-41`, `T-2-42`) that no prior audit had verified. Those
> three are incorporated below and verified against the post-`02-07` tree. The pre-existing 21 rows
> were also re-verified against the current tree rather than inherited, because `02-07` modified
> `src/app/[locale]/error.tsx` — the component four of them describe.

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
| thrown error → rendered copy (`02-07`) | The `DataLayerError` carries the requested URL in its message. Rendering that message puts an internal base URL and path in front of an anonymous visitor; the `digest` is the handle Next.js adds precisely because the message must not be trusted in production. | Error message → rendered copy |
| component → probe process (`02-07`) | The boundary is loaded by a CommonJS probe that runs without the `react-server` condition. An import added for a visual remedy (an icon, a primitive, an i18n hook) breaks the phase's rendered evidence at load rather than at review. | Module resolution mode |
| gate → shipped surface (`02-07`) | Every Phase-2 gate is a source grep or a static-markup assertion. A gate that passes on an unfixed surface is how the next phase builds on a false premise (the same exposure as `T-2-35`). | Probe verdict |
| design contract → future surfaces (`02-07`) | `01-UI-SPEC.md` is the contract every later phase reads. A contract that delegates a surface and specifies nothing about it is what let a heading-less, brandless failure state ship; the same hole applies to 404, empty and loading states. | Spec rules |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-2-19 | Information Disclosure | `src/lib/api/client.ts` — the server/client boundary | high | mitigate | `import 'server-only'` at the top of the module makes any client-component import fail at build time; zero files under `src/components/` or `src/app/` reference the module. **Verified (re-run):** `grep -c "server-only" src/lib/api/client.ts` → 1; `grep -rn "lib/api/client" src/components/ src/app/` → 0 hits. | closed |
| T-2-20 | Tampering | `NEXT_PUBLIC_USE_MOCK` — the branch decision | high | mitigate | The switch is parsed once as `USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== 'false'`, so the mock branch is the default and a missing or malformed value can never point the app at the network by accident. **Verified (re-run):** `src/config/environment.ts:8` carries the exact parse; `grep -rn "process\.env" src/lib/` → 0 hits (the single `process.env` read lives in `src/config/`, not the client, the accessors or the mock). | closed |
| T-2-21 | Spoofing / Denial of Service | live branch — `res.ok`, network rejection, missing base URL | high | mitigate | Every failure mode of the live branch normalises into one typed `DataLayerError` carrying the requested URL, and the branch rejects rather than resolves. **Verified:** `client.ts:17-25` the class carries `url`; `:60-62` non-ok status throws; `:66-68` an unvalidated body throws; `:71-77` any other failure throws. `scripts/probe/phase-02-failure.ts` asserts the call does not resolve and the rejection's `name` and message carry `RESUME_URL` against a dead port. In the re-run the `failure` probe executed green (`failure-ok`). | closed |
| T-2-23 | Tampering | `src/types/entities.ts` — the contract | medium | mitigate | Nullable columns are declared `\| null` and never `?`; `metadata` is `Record<string, unknown>` so no `any` erases the boundary. **Verified (re-run):** `grep "?:" src/types/` → 0 hits; `grep -E ": any\|<any>\|as any" src/types/` → 0 hits. | closed |
| T-2-24 | Information Disclosure | `src/lib/mock/profile.ts` — contact details | medium | mitigate | The profile ships only values the CV already publishes — the real email, phone and location, with `avatarUrl` `null` rather than a guessed asset path. **Verified (re-run):** `grep -c "avatarUrl: null" src/lib/mock/profile.ts` → 1; `profile.ts:25-28` (`São Paulo, Brazil`, `mhenrique.sousa43@gmail.com`, `+55 (12)…`, `avatarUrl: null`); `scripts/probe/phase-02-tracer.ts:30-32` asserts the exact name, email and location (probe green in the re-run). | closed |
| T-2-25 | Tampering | placeholder content surviving into the mock | high | mitigate | Every placeholder-carrying source is replaced or explicitly declared: profile/social links take the CV's real values, cards 01–03 take the CV's real projects, and card 04 is marked `metadata.stub` true. **Verified (re-run):** `grep -nE "TODO\|TBD\|XXX\|FIXME" src/lib/mock/` → 0 hits; `projects.ts:77` carries `metadata: { variant: 3, stub: true }`; `phase-02-career.ts:151,185-193` asserts `stub === true` and that the *only* bracketed placeholder row is index 3. | closed |
| T-2-26 | Repudiation | `src/lib/mock/experiences.ts` — the spec/CV disagreement | medium | mitigate | The plan names the governing source per field, and the probe asserts the spec's six companies and the index-3 sub-role rather than a blended set. **Verified:** `phase-02-career.ts:21-32` pins the six companies and `'Front-end Software Development Intern'` at index 3; `:93-105` asserts the sub-role at that index (career probe green in the re-run). | closed |
| T-2-27 | Tampering | presentation fields leaking into the dataset | medium | mitigate | The mock modules carry no `fill`, `x`, `y` or `rotation`. **Verified (re-run):** `grep -nE "\bfill\b\|\brotation\b" src/lib/mock/` → 0 hits; `phase-02-criteria.ts:98-118` walks the whole payload and throws on any layout key. | closed |
| T-2-28 | Tampering | `src/lib/presentation/tiles.ts` — the presentation map and the merge key | high | mitigate | The map carries exactly 27 entries keyed by the spec's `slug` (the spec's `label` for the five null-slug tiles), and `mergeSkillsWithPresentation` throws a named error when a key has no entry instead of dropping the tile or defaulting to the origin. **Verified (re-run):** `TILE_PRESENTATION` holds 27 entries (`tiles.ts:65-93`, counted in the re-run) and `TILE_ORDER` 27 keys; `:139-143` throws naming the key; `phase-02-presentation.ts` asserts 27 keys, every spec tile present, all four values per entry, both key cases, and the missing-key raise (presentation probe green). | closed |
| T-2-29 | Spoofing | `src/lib/i18n/localized.ts` — the content-locale resolver | medium | mitigate | Exactly one pure resolver exists, exhaustively typed over `Locale`, and it never falls back to another locale. **Verified (re-run):** read the file whole — the only body is `return value[locale]`; the single grep hit for `fallback` is the module's own comment ("There is deliberately no fallback"). `phase-02-presentation.ts:222-265` asserts each locale returns its own string and fails if `en === pt-BR`, i.e. an anti-fallback read. | closed |
| T-2-30 | Tampering | `src/lib/presentation/nav.ts` — the nav content | low | mitigate | The four nav items are asserted against the spec's ids, anchors and widths, with both languages non-empty. **Verified:** `nav.ts:25-35` holds four items; `phase-02-presentation.ts:267-314` asserts the spec's 4 ids in order, a non-empty label per locale, and the spec's `href`/`width` per item. | closed |
| T-2-31 | Tampering | `src/lib/mock/skills.ts` — the derived tile-to-category membership | high | mitigate | The probe asserts set equality between the 27 shipped skill `name`s and the spec's 27 tile labels, the six per-category counts (5/3/7/4/4/4), each skill's `icon` against the spec's `slug`, and each `displayOrder` against the tile index. **Verified:** `phase-02-content.ts:203-228` (set equality + counts), `:230-280` (per-index slug/label/id/order, five null slugs), `:287-322` (the merge over the real 27); content probe green in the re-run. | closed |
| T-2-32 | Repudiation | `src/lib/mock/{education,languages,volunteering,github-metrics}.ts` — CV-sourced rows | medium | mitigate | Every row's provenance is named in the module and asserted against the CV, and the one resource with no source ships empty. **Verified:** `phase-02-content.ts:324-361` (education), `:363-390` (languages), `:392-421` (volunteering), `:427-433` asserts `githubMetrics.length === 0`; `github-metrics.ts:4` documents the empty-by-design rationale. | closed |
| T-2-33 | Tampering | `src/lib/mock/index.ts` — the aggregate's key set and order | medium | mitigate | The probe deep-compares the aggregate's key set and order against the backend's nine keys and asserts no value is `undefined`. **Verified:** `mock/index.ts:24-34` returns the nine keys in backend order; `phase-02-content.ts:134-155` and `phase-02-criteria.ts:120-141` both assert length, per-index order and no `undefined`. | closed |
| T-2-34 | Information Disclosure | `src/app/[locale]/scratch/page.tsx` — the temporary surface | high | mitigate | The route is deleted in the same plan that creates its full-coverage version, and the deletion is asserted. **Verified (re-run):** `src/app/[locale]/scratch/` does not exist (`[ -d ]` → false); `grep -rni "scratch" src/` → 0 hits; commit `cc65e87` carries the deletion. | closed |
| T-2-35 | Repudiation | the phase's own evidence | high | mitigate | Every criterion names the command that produced it and the boundary the evidence does not cross; criterion 4 is recorded as structural and unmeasured rather than as a counted request. **Verified:** `02-05-SUMMARY.md:69,84,274,359` state the request-count boundary in the plan, the probe header and the ledger; `phase-02-criteria.ts:19-25` states it in the probe header; the evidence ref at `:109` names the presence-gate command. | closed |
| T-2-36 | Tampering | the component ↔ fetch-layer boundary | high | mitigate | Asserted on the final tree: exactly one `server-only` import, zero references to the client module under `src/components/` and `src/app/`, zero `fetch(` there, zero `react-query` entries, and `layout.tsx` unchanged. **Verified (re-run, post-`02-07`):** `grep -c "server-only" src/lib/api/client.ts` → 1; `grep -rn "lib/api/client" src/components/ src/app/` → 0; `grep -rn "fetch(" src/components/ src/app/` → 0; `grep -E "react-query\|tanstack" package.json` → 0; `git diff --quiet HEAD -- 'src/app/[locale]/layout.tsx'` → clean. | closed |
| T-2-37 | Repudiation | `src/app/[locale]/error.tsx` — the failure surface | medium | mitigate | The locale segment's boundary is a client component with Next.js's `{ error, reset }` signature and a stable `data-error-boundary` marker, so a failure renders and is re-renderable rather than silently swallowed. **Verified (re-run, post-`02-07`):** `grep -c "'use client'"` → 1; `grep -c 'data-error-boundary'` → 1; `grep -c 'onClick={reset}'` → 1; `:35-48` the prop contract and reset control. `phase-02-boundary.ts:33-37` renders it and requires the marker (boundary probe green in the re-run). | closed |
| T-2-38 | Repudiation | `.env.example` — the documented switch | low | mitigate | The file documents exactly the two variables the client parses, with the defaults the constants resolve, and is trackable. **Verified (re-run):** `.env.example` documents `NEXT_PUBLIC_USE_MOCK` and `NEXT_PUBLIC_API_URL`; `git check-ignore -q .env.example` → not ignored (trackable). | closed |
| T-2-39 | Tampering | `src/types/index.ts` — the contract's import surface | low | mitigate | The barrel declares nothing and re-exports types only, so it cannot drift from `entities.ts`. **Verified (re-run):** `index.ts:15-31` is two `export type { … } from` statements and nothing else; `grep -E "export const\|export function\|export class" src/types/index.ts` → 0 hits; 14 names present (12 entities + `EmploymentType` + `Localized`). | closed |
| T-2-40 | Information Disclosure | `src/app/[locale]/error.tsx` — the rendered failure copy | medium | mitigate | The boundary stops rendering the raw error text and surfaces the production-safe `digest` presence-gated instead, so the visitor never reads the internal request URL while support keeps one correlate. Asserted on rendered markup by the extended probe. **Verified (re-run, `02-07`):** `grep -cF 'error.message' src/app/[locale]/error.tsx` → 0 (zero occurrences, comments included); `error.tsx:51-53` renders `{error.digest ? <p className="text-mono-tiny text-muted-foreground">{error.digest}</p> : null}`; `phase-02-boundary.ts:118-150` (`assertDigestPresence` + `assertNoInternals`) asserts the digest appears only when present and that neither render contains the error message or the requested URL — the boundary probe executed green in the re-run. | closed |
| T-2-41 | Repudiation | the phase's own gate — `scripts/probe/` | high | mitigate | The three omissions shipped because no gate could observe them. The probe now asserts the heading-with-role, the ring-offset class pair, the presence-gated digest and the absent raw message on rendered markup, and each new assertion is demonstrated to FAIL against the unfixed component before the fix — the RED output is captured in the SUMMARY. **Verified (re-run, `02-07`):** `phase-02-boundary.ts` defines and *invokes* `assertMarker`, `assertHeading` (exactly one `<h1>` + `text-card-title-md`), `assertRingOffset` (both `focus:ring-offset-2` and `ring-offset-background` + the `globals.css` theme entry), `assertDigestPresence`, `assertNoInternals` (both renders) and `assertHomeAffordance` (`:177-183`); the probe is registered in `scripts/probe/run.cjs:62` with `conditions: []` (no `react-server`) and **actually executes** — the re-run ran `npm run probe` → `boundary-ok`, `✓ all 7 probes passed`; the RED output ("`BOUNDARY-FAIL … found 0`") is recorded verbatim at `02-07-SUMMARY.md:147-156`. The assertions are load-bearing, not vacuous. | closed |
| T-2-42 | Tampering | `.planning/phases/01-foundations-design-system/01-UI-SPEC.md` — the locked design contract | low | mitigate | The change is additive: one pointer sentence on the delegated `Error state` row and one new addendum subsection. It adds no type role to the 13-role scale and does not extend the `--tertiary` reserved list, both asserted by the task's own gates. **Verified (re-run, `02-07`):** commit `8d4e789` is `+31 / -1`, the single deletion being the rewritten `Error state` row (no other line removed); the 13-role table at `:216-230` is intact (13 rows); the accent-list wording `is **never** used for` at `:288` is intact; the addendum at `:510` states "Roles are reused — no role is added" and "The `--tertiary` reserved list is unchanged and the error surface takes no accent"; `grep -c 'tertiary' src/app/[locale]/error.tsx` → 0. The commit carries exactly one file, so the contract edit is separable from the rendered fix. | closed |
| T-2-SC | Tampering | npm/pip/cargo installs | high | mitigate | No package-manager install runs anywhere in the phase (D-20) — the no-install posture *is* the supply-chain control. **Verified (re-run, `02-07` re-checked):** `git log --oneline 72d4445..8d4e789 -- package.json pnpm-lock.yaml package-lock.json yarn.lock` → **0 commits**; `grep -E "react-query\|tanstack" package.json` → 0. The plan `02-07` prohibitions also hold: `src/app/[locale]/error.tsx` carries **zero import statements** (`grep -cE '^[[:space:]]*import[[:space:]]'` → 0) and no install ran. The one manifest-touching commit in the repo (`1839e7b`, the `playwright` devDependency) predates this phase and is accepted under R-1-02 in phase 01. | closed |

*Status: open · closed · open — below {block_on} threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| — | — | No `accept` dispositions were declared in this phase's register and none are required: all 24 threats are `mitigate` and all 24 were verified present in the implemented code. | — | — |

*Accepted risks do not resurface in future audit runs.*
*R-1-02 (`playwright` devDependency) was accepted in phase 01 and is not re-opened here.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-16 | 21 | 21 | 0 | /gsd-execute-phase (verify:post step hook, cap: security) — State B, run from artifacts; register authored at plan time across 6 PLANs; ASVS L1, block_on high |
| 2026-10-17 | 24 | 24 | 0 | /gsd-secure-phase (verify:post re-run) — State A update; register extended with `02-07`'s T-2-40/T-2-41/T-2-42 and the pre-existing 21 re-verified against the post-`02-07` tree; `npm run probe` executed → `✓ all 7 probes passed`; ASVS L1, block_on high |

---

## Unanticipated Observations (not declared threats)

> Recorded for the owner. None of these maps to a declared threat and none counts toward
> `threats_open`. They are observations made while verifying, offered for the next phase's planning.

1. **RESOLVED (2026-10-17).** The first audit recorded that `error.tsx` rendered `error.message`
   into the DOM (the `DataLayerError` message names the requested URL) and proposed no action. Plan
   `02-07` closed that copy axis: the raw-text render was **removed** and replaced by a
   presence-gated `digest` (`error.tsx:51-53`), and the exposure is now a declared, mitigated threat
   (`T-2-40`, medium). The residual note from the first audit still stands as context — the internal
   hostname is not a secret (`NEXT_PUBLIC_API_URL` is public by construction, D-14/D-17) — but no raw
   error text reaches a visitor. No further action proposed.
2. **The live branch is unproven against real data.** This is stated openly in the code
   (`client.ts:48-50`, D-14/D-19) and in the ledger, and the phase's own threat model treats
   `NEXT_PUBLIC_USE_MOCK=false` erroring as the passing state. Flagged only so a later phase does not
   mistake "the failure path is proven" for "the success path is proven".
3. **The rendered probe observes markup, not computed style.** `scripts/probe/phase-02-boundary.ts`
   asserts the ring-offset **class pair** plus the `globals.css` theme entry the colour class resolves
   through — it cannot see the painted band. The in-situ browser confirmation that no white focus band
   paints is the UAT re-read (`/gsd-verify-work 02`), which `02-07` makes possible but records as
   **not performed** (the boundary is still unreachable from shipped routes — the recorded D-18/D-19
   consequence). Flagged so "class pair present" is never read as "band verified".

---

## Sign-Off

- [x] All 24 threats have a disposition (all `mitigate`)
- [x] Accepted risks documented in Accepted Risks Log (none required)
- [x] `threats_open: 0` — no open threat at or above the `high` block threshold
- [x] `02-07`'s three new threats (`T-2-40`, `T-2-41`, `T-2-42`) verified against implemented code
- [x] `02-07` prohibitions confirmed: `error.tsx` carries zero import statements; no install ran
- [x] `status: verified` set in frontmatter (register audited; the open count above is authoritative)

**Approval:** verified 2026-10-17
