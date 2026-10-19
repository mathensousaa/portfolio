---
status: testing
phase: 02-typed-data-layer-api-contract
source: [02-VERIFICATION.md]
started: 2026-10-16T22:19:35Z
updated: 2026-10-17T12:05:00Z
audit_acknowledged:
  milestone: v1.0
  at: 2026-10-19
  gap_snapshot: "testing::scenarios=2"
---

## Current Test

number: 4
name: Open the FIXED error boundary in a browser, focus the control, and confirm the focus band paints from the page's own background (no 2px #fff halo), the `<h1>` is present, the digest renders only for a server-thrown error, and the home link resolves.
expected: |
  A headed failure document; a focus band painted in `--background` (band-vs-page ~1:1, not the measured 19.756:1 white); the `digest` present only when the prop is present; a working `<a href="/">` home affordance.
awaiting: user response

## Tests

### 1. SC4's single-request invariant — render a page that awaits all five accessors and count outbound requests to the API base URL

expected: Exactly one `/api/v1/resume` request per page load, and zero client-side fetches. *(Why this is manual: `React.cache` deduplication needs a React request context, which no in-process harness can enter — the invariant is argued structurally, not measured.)*
result: pass
source: automated-in-situ
measured: |
  Method: a temporary Server Component route (`src/app/[locale]/uat-probe/page.tsx`, deleted after the
  session) awaited `getProfile()`, `getExperiences()`, `getSkills()`, `getProjects()` and `getResume()`
  in one render. A stub HTTP server stood in for `portfolio-api` on `127.0.0.1:3001`, serving the real
  mock aggregate dumped from `getMockResume()` (9 keys, 24 831 bytes) and logging every inbound request.
  `next dev --turbopack` ran with `NEXT_PUBLIC_USE_MOCK=false` and
  `NEXT_PUBLIC_API_URL=http://127.0.0.1:3001`.
  Result: three browser page loads produced exactly three stub hits — one `GET /api/v1/resume` per load,
  no more. The Playwright network log filtered on `3001|/api/v1|resume` returned ZERO browser-originated
  requests, so no client component fetches on its own. The rendered page carried live values
  (profile `Matheus de Sousa`, 6 experiences, 6 skill categories, 4 projects, 2 education, 2 languages,
  2 social links, 1 volunteering, 0 github metrics), which also exercises the live branch's success path.
  The one truth the verifier recorded as behaviour-unverified is now MEASURED, not argued.

### 2. SC2's rendered failure state in situ — start `next dev` with `NEXT_PUBLIC_USE_MOCK=false` and no backend, then load a route that renders the data layer

expected: The locale segment's error boundary renders the message and a working reset control. *(Why this is manual: the boundary is currently unreachable from any shipped route — `page.tsx` does not import the data layer and `/scratch` was deleted in `cc65e87` — so criterion 2's rendered half stays probe-only until Phases 4–6 wire the data layer to a route. This test therefore also confirms a known-open routing gap rather than a defect in the boundary itself.)*
result: pass
source: automated-in-situ
measured: |
  Method: the same temporary route, with the same switch off, but `NEXT_PUBLIC_API_URL=http://127.0.0.1:9`
  (a port nothing listens on) and the stub deliberately left RUNNING, so the failure provably comes from
  the configured dead base URL rather than from an unavailable service.
  Result: `GET /en/uat-probe` answered 500 and the boundary rendered — `role="alert"`,
  `data-error-boundary` present, paragraph `the resume request could not reach the API
  (http://127.0.0.1:9/api/v1/resume)`, and a `Try again` button. The browser console recorded
  *"The above error occurred in the <UatProbePage> component. It was handled by the
  <ErrorBoundaryHandler> error boundary"* — the framework's own confirmation that the throw landed in
  `src/app/[locale]/error.tsx`, not in a crash page. The reset control is functional: two successive
  clicks produced exactly two further re-render attempts (each a fresh `DataLayerError` re-caught by the
  boundary), so `reset()` re-renders the segment rather than being a dead control. With a healthy API the
  same control would resolve the segment.
  Confirmed known-open routing gap: the boundary remains unreachable from any shipped route — reaching it
  required adding the temporary probe route. This is the recorded D-18 consequence, not a defect.

### 3. The error boundary's rendered quality — open the boundary in a browser and assess heading, copy, focus and colour

expected: A localised, headed, brand-consistent failure state with no white focus halo. *(Why this is manual: `02-UI-REVIEW.md` scored this one component 15/24 — no heading, an English-only `Try again`, a raw `error.message` dump, and a `focus:ring-offset-2` white halo. Visual and copy quality is not probe-verifiable.)*
result: issue
reported: "Rendered in situ and measured — the expectation is not met on three of its four clauses. (a) HEADED: zero heading elements exist inside the boundary (`h1`–`h6` count = 0), so the error document has no typographic anchor and nothing to announce as the failure's subject. (b) LOCALISED: loading `/pt-BR/uat-probe` renders `lang='pt-BR'` but the control still reads `Try again` in English — the string is hardcoded, not locale-aware. (c) NO WHITE FOCUS HALO: the button's computed `--tw-ring-offset-color` resolves to `#fff` (Tailwind's `@property` initial value) because `ring-offset-background` is absent, drawing a 2px white band around the control on the near-black page; captured in `evidence/02-UAT-boundary-focused.png`. (d) BRAND-CONSISTENT: tokens are clean (bg/text/border all semantic, `--background` = oklch(0.147 0.004 49.25)), but there is no brand signal of any kind. Additionally the rendered copy is the raw `DataLayerError` message, which leaks the internal request URL to the visitor, while the production-safe `digest` is typed but never rendered."
severity: cosmetic

### 4. The FIXED error boundary's in-situ rendered read — open the boundary in a browser, focus the control, and read the paint (re-added 2026-10-17 after 02-07)

expected: A headed failure document; a focus band painted in `--background` (band-vs-page ~1:1, not the measured 19.756:1 white); the `digest` present only when the prop is present; a working `<a href="/">` home affordance.
result: [pending]
why_human: |
  Computed style and paint are not observable from static markup or source. The committed probe asserts the
  ring-offset class PAIR on the rendered `<button>` plus the `src/globals.css` theme entry the colour class
  resolves through — a differential fact, not a paint read — and the built-stylesheet check in
  `02-UI-REVIEW.md` confirms the rule exists, but no gate can see the band. RECORDED AS NOT PERFORMED: the
  boundary is unreachable from any shipped route by design (D-18/D-19; Phases 4–6 wire the data layer), and
  02-07 records the in-situ re-read as not performed. Do not read this as passed.
source: 02-VERIFICATION.md human_verification (regenerated 2026-10-17)

### 5. Close G-02-3's wording — accept the two clauses the shipped surface deliberately does not satisfy (added 2026-10-17)

expected: "(a) the localised reset/heading/home strings are accepted as a Phase-7 deferral (`I18N-01` / `.planning/WINDOWS.md` #4 / D-06); (b) the requested 'brand accent class' is accepted as declined on the locked design contract (`01-UI-SPEC.md:277-289`, `:288-289`; addendum `:525-526`). Then restate G-02-3's truth string or re-run `/gsd-verify-work 02`."
result: [pending]
why_human: |
  G-02-3's recorded truth still reads 'localised, headed, brand-consistent' and this file still carries it as
  `status: failed`. The code clauses are closed and gated by 02-07, but the truth as WRITTEN cannot be
  satisfied without a human decision to amend it or a UAT re-run.
source: 02-VERIFICATION.md human_verification (regenerated 2026-10-17)

## Update — 2026-10-17 (gap closure 02-07 landed)

Gap-closure plan `02-07-PLAN.md` executed and committed (`880cb68`, `8d4e789`, `d615d38`). Test 3's recorded
clauses are now superseded on the code side: the boundary renders exactly one `<h1>` carrying
`text-card-title-md text-primary`; the control carries `ring-offset-background` beside `focus:ring-offset-2`;
the raw `error.message` render was removed and replaced by a presence-gated `error.digest` paragraph in
`text-mono-tiny text-muted-foreground`; a plain `<a href="/">` home affordance was added; `rounded-sm` became
`rounded-full`. All are asserted on rendered markup by the extended `scripts/probe/phase-02-boundary.ts`
(`npm run probe` → `✓ all 7 probes passed`), and each new assertion was demonstrated RED against the unfixed
component first. Clause (b) LOCALISED remains a Phase-7 deferral, unchanged.

`02-UI-REVIEW.md` re-scored the phase 19/24 (was 15/24), no regressions. `02-REVIEW.md` re-review: 0 critical /
3 warning / 8 info.

Tests 4 and 5 above are the two human items the regenerated `02-VERIFICATION.md` (`status: human_needed`)
requires; the phase is NOT complete until they are run.

## Summary

total: 5
passed: 2
issues: 1
pending: 2
skipped: 0
blocked: 0

## Gaps

- gap_id: G-02-3
  truth: "The locale error boundary renders a localised, headed, brand-consistent failure state with no white focus halo."
  status: failed
  reason: "Measured in situ by /gsd-verify-work browser automation: 0 heading elements; `Try again` hardcoded English on /pt-BR; `--tw-ring-offset-color` resolves to #fff (missing `ring-offset-background`); raw `error.message` shown instead of the typed `digest`."
  severity: cosmetic
  test: 3
  root_cause: "AND-gate of three contributing conditions: (1) CODE — `src/app/[locale]/error.tsx` renders no heading element, uses `focus:ring-offset-2` without `ring-offset-background` (so `--tw-ring-offset-color` falls back to Tailwind's `@property` initial `#fff`), carries no brand signal, and renders the raw `{error.message}` — which by construction names the internal request URL — while the typed `digest` is never rendered; (2) CONFIG/SPEC — `01-UI-SPEC.md:507`/`:584` delegated the error surface to Phase 2 and specified nothing for it; (3) GATE — every Phase-2 gate is a source-grep or static-markup assertion, so all three omissions pass vacuously."
  artifacts:
    - path: "src/app/[locale]/error.tsx"
      issue: ":45 `focus:ring-offset-2` without `ring-offset-background` (the omission is the cause — the width utility is legitimate); :31-51 no heading element; :39 renders raw `error.message`; :26 `digest` typed but never rendered; no type role, brand token, or home link"
    - path: ".planning/phases/01-foundations-design-system/01-UI-SPEC.md"
      issue: ":507 and :584 delegate the error surface to Phase 2 with no error-state contract (no copy row, layout, type role or brand treatment); :211-230 defines no system-state type role"
    - path: "docs/CONVENTIONS.md"
      issue: ":15's literal check cannot see a library-injected default, so the `#fff` ring-offset passes the token gate"
  missing:
    - "Add a heading element carrying a type role to the boundary (markup-only)"
    - "Add `ring-offset-background` to error.tsx:45 (one class)"
    - "Render `digest` (presence-gated) instead of, or alongside, the raw `error.message`"
    - "Add a brand accent class and a plain `<a>` home link (markup-only, zero-import constraint preserved)"
    - "NOT in scope: the hardcoded English `Try again` — deferred to Phase 7 (WINDOWS.md #4 / I18N-01)"
  deferred_not_in_scope:
    - clause: "LOCALISED (b)"
      citation: ".planning/WINDOWS.md entry #4 (kind: stub, status: open) — deliberate, scoped to Phase 7 (D-06 / I18N-01); next-intl needs a provider the boundary probe does not mount"
  debug_session: ".planning/debug/boundary-rendered-quality.md"

## Method

All three checkpoints were recorded as *manual* in `02-VERIFICATION.md` because no in-process harness can
enter a React request context (test 1) and the boundary is unreachable from shipped routes (tests 2–3).
Both limits were worked around out-of-process, so the session produced measurements rather than
confirmations:

- a stub HTTP server on `127.0.0.1:3001` serving the real mock aggregate, with a request log;
- `next dev --turbopack` on port 3210 under two env configurations
  (`NEXT_PUBLIC_API_URL=http://127.0.0.1:3001` live, then `…:9` dead);
- a temporary Server Component route `src/app/[locale]/uat-probe/page.tsx` that awaits all five
  accessors, **deleted before the session closed** (nothing under `src/` is modified by this session —
  `git status` shows only this phase's planning files).

Evidence: `evidence/02-UAT-boundary-focused.png` (the boundary with its reset control focused, showing
the white ring-offset band). The stub's request log and the browser network log were read directly and
are quoted in the `measured:` blocks above.
