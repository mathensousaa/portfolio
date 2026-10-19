---
status: diagnosed
trigger: "UAT test 3 for phase 02 (\"The error boundary's rendered quality\") failed its stated expectation: A localised, headed, brand-consistent failure state with no white focus halo."
created: 2026-10-17T00:00:00Z
updated: 2026-10-17T00:00:00Z
goal: find_root_cause_only
slug: boundary-rendered-quality
audit_acknowledged:
  milestone: v1.0
  at: 2026-10-19
  status: diagnosed
---

## Current Focus

<!-- OVERWRITE on each update - reflects NOW -->

hypothesis: CONFIRMED (all four). The error surface `src/app/[locale]/error.tsx` misses three of the
  UAT expectation's four clauses through three independent code omissions — no heading element (a),
  no `ring-offset-background` so the focus offset resolves to Tailwind's `#fff` (c), and no brand/type
  signal (d) — plus a fourth, un-deferred finding: it renders the raw `error.message` (which names the
  internal request URL) while the production-safe `digest` stays typed-but-unrendered. Clause (b) is a
  disclosed Phase-7 deferral (WINDOWS #4).
test: complete — see Evidence E1–E13.
expecting: n/a (root cause confirmed).
next_action: none — diagnose-only. Return the structured ROOT CAUSE FOUND block.

## Symptoms

<!-- Written during gathering, then IMMUTABLE -->

expected: A localised, headed, brand-consistent failure state with no white focus halo.
actual: |
  The locale error boundary `src/app/[locale]/error.tsx` renders and is functionally correct
  (role="alert", data-error-boundary marker, a working `reset` control). The quality axis misses:
  (a) HEADED — heading count = 0 inside the boundary; because the boundary REPLACES the page, the
      page's own hero `<h1>` is not on the document either, so the error document has no heading.
  (b) LOCALISED — on `/pt-BR/uat-probe` the document `lang` is `pt-BR` but the control reads `Try again`.
  (c) NO WHITE FOCUS HALO — focused `--tw-ring-offset-color` resolves to `#fff`, drawing a 2px white
      band on the near-black page (`--background` = oklch(0.147 0.004 49.25)).
  (d) BRAND-CONSISTENT — token discipline is clean, but there is no brand signal of any kind.
  + reviewer finding: the boundary renders `{error.message}`, the raw `DataLayerError` text naming the
    internal request URL; the production-safe `digest` is typed but never rendered.
errors: None beyond the expected `DataLayerError` the boundary is designed to display.
reproduction: |
  1. Add a temporary Server Component route under `src/app/[locale]/` awaiting an accessor.
  2. Run `next dev` with `NEXT_PUBLIC_USE_MOCK=false` and `NEXT_PUBLIC_API_URL=http://127.0.0.1:9`.
  3. Load `/en/uat-probe` and `/pt-BR/uat-probe`. The boundary renders.
  4. Focus the reset control and read `--tw-ring-offset-color` / the computed box-shadow.

started: Discovered during UAT (`/gsd-verify-work 02`), 2026-10-17.

## Eliminated

<!-- APPEND only - prevents re-investigating -->

- hypothesis: "The `Try again` label has a locale-aware source that is simply not resolving."
  evidence: |
    `grep -n "useTranslations|next-intl|useLocale|getTranslations|import "` over `error.tsx` returns
    exactly ONE line — a comment at :41 explaining why next-intl is NOT used. There are zero import
    statements and zero i18n hooks; :47 is a bare JSX text node `Try again`. No locale-aware source
    exists. The clause is a deliberate, disclosed Phase-7 deferral (see Deferred).
  timestamp: 2026-10-17T00:00:00Z
- hypothesis: "The white band comes from a hardcoded hex/oklch literal written in the component."
  evidence: |
    `grep -nE '#[0-9a-fA-F]{3,8}|oklch\(|rgb\(|hsl\(' src/app/[locale]/error.tsx` → ZERO matches.
    The `#fff` is never written by the app; it is Tailwind's `@property` initial value (E6). The
    literal-check gate therefore passes the file while the literal still reaches the UI.
  timestamp: 2026-10-17T00:00:00Z
- hypothesis: "`focus:ring-offset-2` itself is the defect (remove the width utility)."
  evidence: |
    `focus:ring-offset-2` is the contract-conformant way to set an offset width (E6). The band is
    drawn because the COLOR is unset, not because the width is set: with `ring-offset-background`
    present the same width class paints `var(--background)` and the band disappears (E8). The defect
    is the omission of the colour class; the width utility is legitimate.
  timestamp: 2026-10-17T00:00:00Z

## Evidence

<!-- APPEND only - facts discovered -->

- timestamp: 2026-10-17T00:00:00Z
  checked: H1 — heading elements in `src/app/[locale]/error.tsx` (grep count of `<h[1-6]`).
  found: count = 0. The JSX is `<main>` > `<div role="alert">` > `<p>`, `<button>`. Nothing else.
  implication: (a) HEADED confirmed at the source. The boundary writes no heading.
- timestamp: 2026-10-17T00:00:00Z
  checked: H1b — whether the error DOCUMENT could still carry a heading from elsewhere.
  found: `grep -n "<h[1-6]|h1|heading" src/app/[locale]/layout.tsx` → none. The page's `<h1>` lives in
    `hero.tsx:11` inside `page.tsx`, which the route-segment boundary REPLACES. So the rendered error
    document has zero headings (matches the UAT measurement of 0).
  implication: (a) confirmed end-to-end, not merely per-file. Also breaches the a11y-floor rule "exactly
    one `<h1>` on the page" (`01-UI-SPEC.md:633`) — the error document has zero.
- timestamp: 2026-10-17T00:00:00Z
  checked: H2 — the `Try again` label and any i18n source (grep literal + i18n hooks/imports).
  found: literal at `error.tsx:47` (bare JSX text node); zero imports; zero `useTranslations`/`next-intl`
    usage (only a comment at :41). `error.tsx` is deliberately dependency-free (`error.tsx:15-21`).
  implication: (b) LOCALISED confirmed as a hardcoded literal — and it is a disclosed deferral
    (WINDOWS #4), not a new phase-02 defect.
- timestamp: 2026-10-17T00:00:00Z
  checked: H3 — the external stylesheet gate: is `--tw-ring-offset-color` set by any app CSS?
  found: `grep -n "ring-offset\|--tw-ring" src/globals.css` → only `--ring` (three declarations);
    `--tw-ring-offset-color` is declared NOWHERE in the app's own CSS.
  implication: confirms no app-level source sets the offset colour; it must come from a library default.
- timestamp: 2026-10-17T00:00:00Z
  checked: H3b — the class that WOULD set it, and whether siblings carry it (differential test).
  found: `grep -rn "ring-offset-background" src/` → `dialog.tsx:64` and `sheet.tsx:69` (both shadcn
    siblings) DO carry it; `error.tsx:45` and `language-switcher.tsx:46` (Phase-1 file) do NOT.
    A second grep shows `error.tsx:45` is the only Phase-2 file with `ring-offset` at all.
  implication: the repo convention (shadcn shape, `docs/CONVENTIONS.md:7`) includes the class; the
    phase-02-authored file omits it. Differential test narrows the cause to the omission.
- timestamp: 2026-10-17T00:00:00Z
  checked: H3c — the compiled stylesheet actually shipped in the tree
    (`.next/static/chunks/src_globals_b52d8e88.css`, read-only; no build re-run).
  found: |
    ```
    @property --tw-ring-offset-color {      /* line 5749 */
      syntax: "*";
      inherits: false;
      initial-value: #fff;                  /* line 5752 */
    }
    .ring-offset-background {               /* line 2414 */
      --tw-ring-offset-color: var(--background);
    }
    .focus\:ring-offset-2:focus {           /* line 3197 */
      --tw-ring-offset-width: 2px;
      --tw-ring-offset-shadow: var(--tw-ring-inset, ) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);
    }
    ```
  implication: DIRECT compiled proof of the mechanism. With `focus:ring-offset-2` present and
    `ring-offset-background` absent, `--tw-ring-offset-color` falls back to the `@property` initial
    `#fff`, and the offset-shadow layer paints `0 0 0 2px #fff` — exactly the measured white band.
- timestamp: 2026-10-17T00:00:00Z
  checked: H3d — visual confirmation in the captured evidence.
  found: `.planning/phases/02-typed-data-layer-api-contract/evidence/02-UAT-boundary-focused.png`
    shows the focused control with a bright white band around it on the near-black page, the muted
    grey paragraph, and no heading.
  implication: (c) confirmed visually in situ, independently of the UI-REVIEW's A/B.
- timestamp: 2026-10-17T00:00:00Z
  checked: H4 — the rendered error text and the `digest` prop.
  found: `error.tsx:26` types `digest?: string`; `error.tsx:39` is the ONLY render of the error, and it
    renders `{error.message}`. `digest` is referenced exactly twice (the type at :26 and the doc comment
    at :25) and never in JSX. `client.ts:19-26` builds the message as `` super(`${detail} (${url})`) ``.
  implication: (H4) confirmed. The visitor reads the internal request URL; the production-safe `digest`
    is discarded. The evidence PNG shows the URL rendered verbatim:
    `the resume request could not reach the API (http://127.0.0.1:9/api/v1/resume)`.
- timestamp: 2026-10-17T00:00:00Z
  checked: whether the raw-message render was accepted on the copy axis (not just security).
  found: `02-SECURITY.md:101-103` records it as an "Unanticipated Observation" and closes it on the
    SECURITY axis only ("the hostname is not a secret … No action proposed"). The COPY/quality axis is
    untouched. It is NOT in `WINDOWS.md` and NOT in `deferred-items.md`.
  implication: live, undocumented copy defect — not deferred, not security-blocking. Distinct from the
    security acceptance.
- timestamp: 2026-10-17T00:00:00Z
  checked: (d) BRAND-CONSISTENT — the brand signal available and applied.
  found: the site's brand signal is `text-tertiary` (green accent) on the hero `<h1>` (`hero.tsx:11`,
    `text-4xl … text-tertiary lowercase`). `error.tsx` carries no accent token, no heading, no type
    role, no link home. Measured class set in the file is only:
    `max-w-prose min-h-svh rounded-sm text-center text-foreground text-muted-foreground(+border/hover/focus)`.
  implication: (d) confirmed — the error surface is brandless while a markup-only brand token exists.
- timestamp: 2026-10-17T00:00:00Z
  checked: type-role compliance (the "vacuous pass" claim) on `error.tsx`.
  found: |
    `grep -nE "text-(body|eyebrow|mono-tiny|serif-lead|hero-display|section-display|card-title|email-link|...)"`
    → ZERO type-role classes.
    `grep -nE "text-\[|font-size:|letter-spacing|font-weight:|line-height:|text-(xs|sm|base|lg|xl|[2-9]xl)"`
    → ZERO raw type utilities.
  implication: the file declares no size/weight/tracking/leading at all — so the `01-UI-SPEC.md:253-254`
    zero-hit gate passes VACUOUSLY (nothing violated, nothing assigned). The boundary's copy renders at
    preflight defaults (16/400/24) instead of the locked `text-body` role (17px/400/leading 2,
    `01-UI-SPEC.md:228`). A gate-detection gap, not a violation the gate could see.
- timestamp: 2026-10-17T00:00:00Z
  checked: whether any probe/gate asserts a heading or the quality clauses.
  found: `grep -rn "heading|<h1|<h2" scripts/probe/*.ts` → no hits. `phase-02-boundary.ts:35-37` asserts
    ONLY `data-error-boundary`, and `renderToStaticMarkup` is static (no focus state, no computed style).
  implication: none of the three omissions is measurable by the phase's gates — they are source-grep /
    static-markup assertions. This is the shared reason all three shipped undetected.
- timestamp: 2026-10-17T00:00:00Z
  checked: radius of the control vs the system's button radius.
  found: `error.tsx:45` uses `rounded-sm`; `globals.css:164` → `--radius-sm: calc(var(--radius) - 4px)`
    = 6px. `01-UI-SPEC.md:477` assigns `--radius-pill` (999px) to "Pills, **buttons**, nav indicator,
    dock". The app's real nav button is pill-shaped.
  implication: the control does not wear the system's button radius — reinforcing (d). Not a UAT clause
    of its own; recorded as supporting evidence for brand-consistency.
- timestamp: 2026-10-17T00:00:00Z
  checked: deferral boundary and tree integrity.
  found: `WINDOWS.md` entry #4 (kind: stub, status: open) records the hardcoded `Try again` as deliberate
    and scoped to Phase 7 (D-06 / I18N-01), with the reason (next-intl needs a provider the boundary
    probe does not mount). `02-06-SUMMARY.md:68,225,307` corroborate. `git status --porcelain` shows only
    `.planning/milestone.lock` and the phase's untracked `evidence/` dir; `git diff HEAD -- src/` is empty.
  implication: (b) is deferred-by-design and must NOT be re-raised. No `src/` file was modified by this
    investigation.

## Resolution

<!-- OVERWRITE as understanding evolves -->

root_cause: |
  AND-gate satisfied — three contributing conditions jointly produced all three live clauses (the phase's
  own deliverable), plus a fourth independent omission:

  1. CODE (the direct, clause-level defects, all in `src/app/[locale]/error.tsx`):
     (a) :31-51 renders NO heading element → because the route-segment boundary replaces the page, the
         error document has zero `<h1>`–`<h6>` (measured count 0).
     (c) :45 uses `focus:ring-offset-2` WITHOUT `ring-offset-background`; no class sets
         `--tw-ring-offset-color`, so it resolves to Tailwind's `@property` initial `#fff` and the
         offset-shadow layer paints a 2px white band on the near-black page.
     (d) carries no brand signal (no accent token, no heading, no type role, no link home) while the
         nearby system's brand token `text-tertiary` and the button radius `--radius-pill` exist.
     (+) :39 renders the raw `{error.message}` (which `client.ts:19-26` builds as `` `${detail} (${url})` ``)
         and never renders the typed `digest` — the one production-safe diagnostic handle.

  2. CONFIG / SPEC (upstream contract gap — Phase 01's `01-UI-SPEC.md:507` and `:584` delegated error
     presentation to Phase 2 and specified NOTHING for it: no error-copy row, no layout, no type role,
     no brand treatment; and the 13-role type scale (`01-UI-SPEC.md:211-230`) has no role for out-of-flow
     system states). This is why (a)/(d) have no contract for what the heading says or what
     "brand-consistent" means — but the element/token omissions themselves ARE closable by Phase 2 alone
     with markup-only changes.

  3. GATE (verification gap): every Phase-2 gate is a source-grep or a static-markup assertion, and all
     three omissions pass VACUOUSLY — the literal gate (`CONVENTIONS.md:15`) cannot see a library-injected
     `#fff`; the type-role gate (`01-UI-SPEC.md:253-254`) passes on a file that applies nothing; no gate
     asserts a heading on the error document (a11y-floor rule 1 is scoped to the Phase-1 page).

  AND-gate: yes — the omissions are independent code defects, but the reason three of them shipped in one
  52-line component is the conjunction of (no design contract for the surface) ∧ (source-grep-only gates).

fix: |
  NOT APPLIED — diagnose-only mode. Directions only (non-binding): add a markup-only heading element
  with a type role; add `ring-offset-background` (one class) to :45; render `digest` (gated on presence)
  instead of / alongside `error.message`; add a markup-only brand accent token and a plain `<a>` home link.
  All remedies are markup/class-only and respect the zero-import constraint (`error.tsx:15-21`).
verification: not applicable (diagnose-only; no fix applied).
files_changed: []
