---
phase: 04-hero-v2-sobre
audited: 2026-10-17T23:55:00Z
auditor: the agent (gsd-security-auditor)
asvs_level: 1
block_on: high
threats_total: 25
threats_open: 0
verdict: SECURED
---

# Phase 4: Hero v2 & Sobre — Security Audit

**Audited:** 2026-10-17T23:55:00Z
**ASVS level:** 1 (pattern-present verification at the cited file:line)
**Block-on threshold:** `high` — only `high`/`critical` open threats would block ship
**Scope:** the STRIDE registers of all seven `04-0*-PLAN.md` (`T-4-01`…`T-4-24` + the reserved `T-4-SC` row), verified against the implemented tree.

## Overall verdict: SECURED

Every declared mitigation is present at the boundary the plan named, and every declared
acceptance is recorded with its basis. **`threats_open: 0`.** No blocker, no open
non-blocking threat, and no unregistered flag.

Three review-era findings that bear directly on declared threats were re-verified in
source (they are *not* new threats — they are the plan threats' own mechanisms, hardened):
WR-01 (the gate write-back, T-4-03's sessionStorage boundary), WR-02 (the gate self-heal
bound, T-4-02/T-4-03's pre-paint boundary), WR-03 (the same-origin gate, T-4-12's
`next/image` boundary). All three are present and probe-pinned.

## Threat verification

| Threat ID | Category | Severity | Disposition | Verdict | Evidence (file:line) |
|-----------|----------|----------|-------------|---------|----------------------|
| T-4-01 | Tampering / Elevation | high | mitigate | **SECURED** | `src/lib/presentation/social-links.ts:22` — `link.url.startsWith('https:') \|\| link.url.startsWith('mailto:')`; the only import is the type-only `SocialLink` (`:1`). Asserted by `phase-04-data` (`schemeGuards 2`). A `javascript:`/`data:` row cannot reach the `href` at `hero.tsx:76`. |
| T-4-02 | Tampering | high | mitigate | **SECURED** | `src/app/[locale]/layout.tsx:56` — `ENTRANCE_GATE_SCRIPT` is a module-level literal; the only interpolation is the build-time numeric `ENTRANCE_GATE_SAFETY_MS` (`src/components/sections/hero-constants.ts:102`), and the only strings written are `'play'`/`'skip'`. No prop, param or request value is interpolated. Sink at `layout.tsx:110`. |
| T-4-03 | DoS | medium | mitigate | **SECURED** | `layout.tsx:56` — the inline read is wrapped `try{…}catch(_){…='play'}` (defaults to play); `entrance-screen.tsx:121-127` (`hasVisited`, catch → `false`) and `:130-136` (`markVisited`, catch → no-op). A throwing `sessionStorage` cannot abort first paint. |
| T-4-04 | Tampering | medium | mitigate | **SECURED** | Curtain root `entrance-screen.tsx:288` (`pointer-events-none fixed inset-0 z-85 bg-background`); decorative overlay root `hero-pointer-overlay.tsx:159` (`pointer-events-none … z-80`); mid/core layers `aria-hidden="true"` at `hero.tsx:48,55`. CONVENTIONS (e) records the property: `docs/CONVENTIONS.md:39`. |
| T-4-05 | Information Disclosure | low | mitigate | **SECURED** | `src/components/sections/hero.tsx:44` is the single accessible `<h1>`; `:47-53` (mid) and `:54-60` (core) carry `aria-hidden="true"`. No state/URL/digest/error string is rendered into any hero node — the only interpolations are `profile.name` (`:45,52,59`) and `t('description')`/`t('cue')`. |
| T-4-06 | Tampering | low | mitigate | **SECURED** | `src/lib/motion/tokens.ts:172` exports `NAV_STAGGER_SELECTOR = '[data-nav-item]'`; the single read site is `entrance-screen.tsx:224` (never a literal selector). Six additive, value-less carriers: `ui/logo.tsx:6`, `sections/navbar.tsx:23`, `sections/navbar-link.tsx:20`, `language-switcher.tsx:41`, `download-cv-button.tsx:13`, `sections/header.tsx:16`. |
| T-4-07 | Tampering | low | mitigate | **SECURED** | `scripts/probe/phase-04-entrance.ts:53-54` — imports only `node:fs` and `node:path`; expectations are resolved from `docs/mockup-spec.json` at run time. The probe cannot be induced to load application code. |
| T-4-08 | Information Disclosure | low | accept | **ACCEPTED** | Recorded basis: `phase-04-entrance`'s built-css half prints its skip state rather than passing silently when no build is present (plan 04-02, T-4-08 row). Accepted because requiring a build would be RED on the documented per-task quick command. |
| T-4-09 | DoS | high | mitigate | **SECURED** | `hero-flashlight.tsx` — one `gsap.ticker.add(` at `:266` paired with `remove` at `:275`; one `addEventListener('pointermove'` at `:228` paired with `removeEventListener` at `:229` (the single pair, both call sites); `matchMedia` listener added `:263` / removed `:279`; `resize` added `:269` / removed `:276`; `ScrollTrigger` refresh listener added `:272` / removed `:277`; timers cleared `:280`. `hero-pointer-overlay.tsx` — `matchMedia` `:100`/`:102`, `pointermove` `:121`/`:122`, ticker `:146`/`:148`. All subscriptions are paired inside the same cleanup. |
| T-4-10 | Tampering | high | mitigate | **SECURED** | `hero-pointer-overlay.tsx:156` (`aria-hidden="true"`) and `:159` (`pointer-events-none fixed inset-0 z-80 overflow-hidden`). Without the former the fixed layer above all content would swallow every click; CONVENTIONS (e) (`docs/CONVENTIONS.md:39`) makes it a security property. |
| T-4-11 | Information Disclosure | low | mitigate | **SECURED** | `hero-flashlight.tsx:106-125` writes only `radial-gradient(…)` strings computed from `box.getBoundingClientRect()` and the box-relative pointer coords; `hero-pointer-overlay.tsx:71-78` writes only `translate3d(<number>px, …)`. No URL, token, digest or user-supplied string enters a `style` value or a class. Mid/core stay `aria-hidden`. |
| T-4-12 | Information Disclosure / Tampering | high | mitigate | **SECURED** | `src/components/sections/about-portrait.tsx:41` — `const isServable = !avatarUrl ? false : avatarUrl.startsWith('/')`; the `<Image>` renders only behind `avatarUrl && !failed && isServable` (`:83-93`), so a remote URL never reaches `next/image` and is never injected as a `src` into the DOM. `next.config.ts:4-6` declares **no** `images.remotePatterns`. A remote `avatarUrl` degrades to the placeholder instead of throwing during render. |
| T-4-13 | Tampering | medium | mitigate | **SECURED** | `about-portrait.tsx:70-78` — the label is `{t('portraitPlaceholder')}` as a **text node inside `<text>`**; no `innerHTML`, no `set:html`, no string-built markup anywhere in the phase-4 source (the only `dangerouslySetInnerHTML` in `src/` is the gate script at `layout.tsx:110`). |
| T-4-14 | DoS | high | mitigate | **SECURED** | `hero-seam.tsx:66` — `if (reducedMotion) return` before any trigger is created; the file calls no `ScrollTrigger.refresh()` (the only mention is a prohibition comment, `:22-24`); `useGSAP({ …, revertOnUpdate: true })` at `:148`. The provider's deferred refresh policy is intact (`motion-provider.tsx:43-45`, `ScrollTrigger.refresh(true)`). |
| T-4-15 | Tampering | low | mitigate | **SECURED** | `about-cta.tsx:45` — `href="#experiencia"` is unconditional; `:34` `if (!lenis) return` runs **before** `event.preventDefault()` at `:35`, so the reduced-motion / no-JS / unmounted-engine cases fall through to the browser's own anchor jump rather than a dead control. |
| T-4-16 | DoS | high | mitigate | **SECURED** | `motion-provider.tsx:61-73` — `subscribeToReducedMotion` publishes the flip one task later (`clearTimeout` + `setTimeout(onStoreChange)`), so the re-creation window never opens inside an in-flight `ScrollTrigger` refresh; `:44` keeps the deferred coalescing form. Verified by the scripted five-offset reproduction (evidence `M5`), not by inspection alone. Documented limit: the crash could not be re-falsified, so the guard is carried as preventive (`WINDOWS.md:165`). |
| T-4-17 | Tampering | high | mitigate | **SECURED** | `04-RENDERED-EVIDENCE.md` records one command + one observed value per read, states each read's limits (port/build mode/viewport), records falsified expectations verbatim (`M1` PARTIAL `:96`, `M5` PARTIAL `:348`), and ends with a per-read verdict table (`:572`). The ledger marks entry 11 `fixed` only after a full pass at all five offsets (`WINDOWS.md:164-167`). |
| T-4-18 | Information Disclosure | low | accept | **ACCEPTED** | Recorded basis: the reads capture console errors and computed values only — no credential, token, request body or user-supplied string (plan 04-05, T-4-18 row; the recorded output is what makes the fix verifiable). |
| T-4-19 | Tampering / DoS | high | mitigate | **SECURED** | `entrance-screen.tsx:101-108` — `NAV_STAGGER_TO` declares the literal end (`y: 0`, `autoAlpha: 1`) and `clearProps: NAV_CLEAR_PROPS`; applied by spread at `:228-233`. `NAV_CLEAR_PROPS = 'opacity,visibility,transform'` at `:82`. No carrier can be left at the hidden `from` value. Re-taken read `M1-re-take` records all five leaves at rest with `hiddenAfterEntrance: []` (`04-RENDERED-EVIDENCE.md:115,123-124,146`). |
| T-4-20 | Tampering | low | mitigate | **SECURED** | `scripts/probe/phase-04-entrance.ts:469-476` — clause 7 locates the `fromTo` call structurally, asserts `autoAlpha: 1`, asserts `clearProps: NAV_CLEAR_PROPS` (read from the constant, not transcribed), and asserts the constant's literal equals `'opacity,visibility,transform'` (`:77-78`). Shown RED against a reverted `from` step before being trusted (`REVIEW-FIX.md:229-230`). |
| T-4-21 | Information Disclosure | low | accept | **ACCEPTED** | Recorded basis: the re-taken read records computed `opacity`/`visibility`, tag and text of chrome elements plus console errors only (plan 04-06, T-4-21 row). |
| T-4-22 | Tampering | medium | mitigate | **SECURED** | `.planning/WINDOWS.md:218-228` — entry 16 (`kind: deviation`, `status: open`, owner **Phase 7 (HEADER-04)**), naming the inert `LENIS_ANCHOR_OFFSET`, the measured effective offset 0 (read N), and that criterion 8 still holds. Cited in-phase by `04-RENDERED-EVIDENCE.md:516` (`## Deferred — the CTA's anchor offset (G2)`). The divergence is legible rather than silent. |
| T-4-23 | Tampering | low | mitigate | **SECURED** | Entry 16 exists in both representations — the markdown table and the fenced JSON mirror (`WINDOWS.md:218-228`) — and the frontmatter counts are consistent (`open_count: 5`, `fixed_count: 10`, `total_count: 16` at `:3-6`). The task's own clause parses the JSON mirror rather than the table. |
| T-4-24 | Tampering | low | mitigate | **SECURED** | `04-RENDERED-EVIDENCE.md` retains all nine `## M# —` sections (`M1` `:32` … `M9` `:482`) plus the additive `M1-re-take` (`:102`) and `Deferred` (`:516`); the edit was additive, and `04-VERIFICATION.md` (the verifier's point-in-time verdict) is unmodified. |
| T-4-SC | Tampering | high | accept | **ACCEPTED** | Recorded basis (all seven plans): no package-manager install runs in this phase — `package.json` and the lockfile are untouched, no new module enters the bundle, and the superseded `MotionPathPlugin` is deliberately not imported (`hero-flashlight.tsx:193-208`). The legitimacy gate has no subject. |

## Accepted risks (register)

| Threat ID | Severity | Acceptance basis | Where recorded |
|-----------|----------|------------------|----------------|
| T-4-08 | low | built-css clause prints its skip state instead of passing silently | plan 04-02 `<threat_model>` |
| T-4-18 | low | evidence records console output / computed values only | plan 04-05 `<threat_model>` |
| T-4-21 | low | re-taken read records chrome computed styles + console errors only | plan 04-06 `<threat_model>` |
| T-4-SC | high | no package-manager install runs; `package.json`/lockfile untouched | all seven plans |

No prior `SECURITY.md` accepted-risks log existed for this phase; this audit establishes it.

## Boundary spot-checks requested by the orchestrator

- **`data-entrance` pre-paint gate — fail-dark?** The gate is fail-open for *no JS*:
  `[data-curtain] { display: none }` (`globals.css:326-328`) is the default, and only
  `html[data-entrance='play'] [data-curtain] { display: block }` (`:330-332`) paints it.
  The *stalled-client* case (JS starts, never finishes) is bounded by the self-heal timer
  interpolated into the gate script (`layout.tsx:56`, bound `ENTRANCE_GATE_SAFETY_MS = 4000`
  at `hero-constants.ts:102`), which writes `skip` independently of the animation — the
  gate cannot leave the page permanently covered. Under **reduced motion** the curtain
  runs a 200ms fade (`entrance-screen.tsx:165-173`) and the gate timer releases the layer
  regardless; the hero's mid/core layers are additionally dropped by the pure-CSS belt
  (`globals.css:349-356`), so the reduced-motion and no-JS hero states are identical.
- **`sessionStorage`** reads and writes are both `try/catch`-guarded and default to `play`
  / no-op (`entrance-screen.tsx:121-136`, `layout.tsx:56`); the once-per-session write sits
  behind the read guard at `:157-163`.
- **Decorative layers' `aria-hidden` / one heading per section:** curtain
  (`entrance-screen.tsx:286`), overlay (`hero-pointer-overlay.tsx:156`), seam root
  (`hero-seam.tsx:151`), hero mid/core (`hero.tsx:48,55`), the darken child
  (`hero.tsx:102`) and the cue (`hero.tsx:91`) are all `aria-hidden`; the hero carries
  exactly one `<h1>` and Sobre exactly one `<h2 id="sobre-heading">`.
- **Pointer/ticker listener leaks:** every subscription in both new client leaves is paired
  with its removal in the same cleanup (T-4-09 evidence row) — no unbounded subscription.
- **Remote `avatarUrl`:** cannot reach `next/image` or the DOM as an injected `src`
  (T-4-12 evidence row); a remote value degrades to the documented placeholder.

## Unregistered flags

**None.** No `## Threat Flags` section appears in any of the seven `04-0*-SUMMARY.md`, and
no new attack surface was identified during implementation that lacks a threat mapping.
The review's WR-01/WR-02/WR-03 findings mapped to existing declared boundaries (T-4-03,
T-4-02, T-4-12 respectively) and are covered above.

## Open Threats

None.

---

_Audited: 2026-10-17T23:55:00Z_
_Auditor: the agent (gsd-security-auditor) — verification of declared mitigations, not a fresh vulnerability scan._
