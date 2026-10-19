# Phase 8: Custom Cursor, Cross-section Motion & Hardening - Research

**Researched:** 2026-10-19
**Domain:** GSAP ScrollTrigger handoff choreography, pointer-driven custom cursor, CSS/JS micro-interaction sweep, reduced-motion fallback fidelity, a11y/320px/perf hardening on a Next.js 15 App Router portfolio
**Confidence:** HIGH on the probe lattice and the codebase surfaces; MEDIUM on the sticky-vs-runtime-sticky reading and the Lighthouse INP availability; the spec/UI-SPEC values are HIGH (read verbatim from `docs/mockup-spec.json` this session).

## Summary

Phase 8 is the milestone's terminal phase and its distinguishing property is that **almost nothing is greenfield**. Every one of its nine requirements is either (a) a cross-section composition of surfaces six earlier phases already shipped, or (b) a *verification* obligation on the finished page. That makes the phase's real risk profile unusual: the danger is not "we cannot build it", it is **"the committed probe lattice moves under us"**.

This research therefore front-loads the probe lattice. Twenty-eight probes are green today and five of them pin surfaces Phase 8 genuinely changes. I read each of those five files this session and recorded the **verbatim clause text** below (§The Probe Lattice). The single most valuable finding: the UI-SPEC claims the phase costs **exactly two pin amendments, each in one commit**. That count is right at the file level — `scripts/probe/phase-04-hero.ts` and `scripts/probe/phase-07-header.ts` — but the `phase-04-hero.ts` amendment is **materially wider than the UI-SPEC's three bullets describe**: clause 6's `surfaceTokens` needle list reads the four `HERO_GLOW` numbers out of `hero-constants.ts`, so moving `HERO_GLOW` to `cursor-constants.ts` breaks those four needles too, and the UI-SPEC's bullet (c) says the `hero-constants.ts` export-list clause "gains nothing" when it must actually *lose or repoint* four glow needles. Second: `phase-07-header.ts` contains **two** clauses that the `MAGNET_TARGETS` widening breaks, not one — the `assertDeepEqual(…, ['cv-button'])` pin *and* the "the narrowing must be strict and non-empty" clause, which fails outright at `4 >= 4`.

The second theme is that two UI-SPEC statements about the handoff mechanism do not reconcile as literally written, and both are load-bearing. The contract says the mechanism is "`position: sticky; top: 0` **per section**" *and* that "the shells **stay** `position: relative`"; and its reduced-motion verification demands "**zero** shells carry an inline `position: sticky`, `top`, `zIndex` or `transform`" — while `src/components/sections/section.tsx:67` writes an inline `zIndex` on every shell, unconditionally, today. A plan that copies either sentence verbatim produces a clause that is RED on correct code. I resolve both below (§The 6 Handoffs) with the reading that satisfies every constraint simultaneously, and name the alternatives.

The third theme is the **hardening reads**, where the honest constraint is that three of the phase's headline numbers are not probe-able at all. Lighthouse is **not installed** in this environment (verified: `npx --no-install lighthouse` fails with *"npx canceled due to missing packages"*), though Chrome and Edge *are* on the host and Playwright 1.64.1 ships Chromium. More importantly, **INP is normally unavailable in a Lighthouse lab run** — it needs observable interactions or field data — so the UI-SPEC's row 42 ("requires all **three** Lighthouse metrics for **both** locales") is likely unsatisfiable as written. The UI-SPEC's own row 40 already provides the escape hatch (`not-taken: <reason>`), and the Phase 5/6 precedent for fps is explicit: the recorded number is a **main-thread capacity** read, not a display frame rate.

**Primary recommendation:** Plan the phase as six waves — (W0) re-capture the budget baseline and land the two pin amendments *with* their new probes in one commit each; (W1) the cursor; (W2) the handoff hook; (W3) the owed micro-interactions; (W4) the hardening reads; (W5) the 32-cell fallback ledger — and treat the `phase-04-hero.ts` amendment's true width and the sticky-reading as the two decisions the plan must state explicitly rather than inherit.

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Charged-Path Routing, the Plugin Set & Tween-Key Hoisting**
- **D-01:** `custom-cursor.tsx` lives in a **section-local uncharged** dir (e.g. `src/components/cursor/`), **not** the spec path `src/components/motion/`. The budget probe charges `src/components/motion` (`phase-03-budget.ts:65-69`) and headroom is **62 B**. This is exactly Phase 7 D-04's routing for `magnetic-button.tsx`.
- **D-02:** The handoff orchestration lives at `src/hooks/use-section-handoff.ts` (**uncharged**). The spec's `implementationFiles` puts it in charged `src/lib/motion/`, but Phase 7 D-05 already moved `use-active-section`/`use-scroll-progress` into `src/hooks/` under the same routing rule.
- **D-03:** **No new plugin.** The registered set stays exactly `{ScrollTrigger, SplitText}` by set equality (`phase-03-raf.ts:97,543-556`). `Flip` is 9,566 B gz (Phase 7 D-01), `DrawSVGPlugin` 2,210 B (Phase 5 D-05), `MotionPathPlugin` 9,690 B (Phase 4 D-08) — each refused on the same grounds.
- **D-04:** Any new tween key (the clip-path unmask, the cursor scale) is **hoisted into a named constant and spread**. `phase-03-props.ts:65-103,110-165` is a *positive* allowlist and `:534` locks the tree-wide violating-file set to exactly two entries; the `NAV_STAGGER_TO` / `hero-seam.tsx:126` hoist is the precedent.

**The Cursor: State Machine, Inversion, Labels & Mount Gate**
- **D-05:** State detection is a `data-cursor='<state>'` attribute on targets plus **one delegated `pointerover`/`pointerout`** — the spec's own `states[].trigger` names `a, button, [data-cursor='link']`, and `elementFromPoint` is reserved for the inversion fallback only (never a per-frame hit-test).
- **D-06:** Inversion ships **both**: `mix-blend-mode: difference` on the cursor layer as primary, with the spec's `elementFromPoint` + `closest('[data-bg]')` → `currentColor` toggle as the fallback — success criterion 2 requires no unreadable seam on all three backgrounds. Per-section CSS is explicitly rejected by the spec.
- **D-07:** Cursor labels are **message keys** (`cursor.drag`/`cursor.view`/`cursor.open`) in `messages/{en,pt-BR}.json` (spec `labels.i18nKeys` + `keysToAdd` + I18N-02), rendered JetBrains Mono **11px/500/uppercase/0.06em**, revealed at **160 ms** with `soft`. No cursor key exists in `messages/` yet.
- **D-08:** The component renders **`null`** unless an effect-resolved `(hover: hover) and (pointer: fine)` matches **and** `usePrefersReducedMotion()` is false, with `cursor: none` applied to the app root inside that media query — the spec's `fallback.touch` "never mounts" and `fallback.reducedMotion` "native cursor" are literal. Unlike `magnetic-button.tsx`, the cursor carries no SSR attribute, so no hydration gate is needed.
- **D-08b (the z-index collision):** `hero-pointer-overlay.tsx:159` already uses `z-80`, and the spec says the cursor **supersedes** the hero-only ring (HERO-03's 520px glow + 28px ring). The cursor takes the `z-80` cursor layer; the hero ring is retired (or the overlay's layer is re-declared) so two surfaces do not share the cursor layer.

**The 6 Handoffs: Per-Transition Rows, Reuse & the Trigger Budget**
- **D-09:** **Per-transition rows win where present**; `mechanics.outgoing` supplies shared defaults. The five darken values differ (0.4 / 0.35 / **0.6** / 0.3-ink / 0.25) and `mechanics`' single `0.35` cannot express them; incoming `from` differs too (60/55/45/—/50/40 vh).
- **D-10:** `transitions[1]`'s blur is **8px** but `BLUR_CAP_PX = 6` — **cap at 6px** and record the divergence. `performanceBudget.rules` says "blur … capped at 6px" and `hero-seam.tsx:126` already ships 6.
- **D-11:** Handoff #4 (projetos→experiência) implements the **clip-path inset unmask** (`clipPath` is allowlisted, `phase-03-props.ts:101`); the **+15% pin is skipped** — `implementationChoice.recommended` is sticky, never pin, and success criterion 3 explicitly names the unmask.
- **D-12:** **Reuse** `hero-seam.tsx` as transition #1 (do not rebuild it), build #2-#6 in the shared hook, and keep each section's own content trigger (`project-stack.tsx:87`, `timeline.tsx`'s rail, `gravity-box.tsx:865`) as that section's content trigger — total **new** handoff triggers = 5, honouring `performanceBudget.rules`' "one ScrollTrigger per section".

**The Hardening Bar: A11y, 320px, Fallback & Performance**
- **D-13:** The accessibility floor: the cursor layer + dot + ring + labels all `aria-hidden="true"`; every interactive target keeps `min-height: var(--touch-target)` (**44px**); keyboard order nav → sections → cards → contact with a visible focus ring; one real heading per section — QUALITY-04, `01-UI-SPEC.md:670-672,:166`.
- **D-14:** The **320px** floor is verified by a **rendered read** in `08-RENDERED-EVIDENCE.md` (`scrollWidth` 320, `overflow-x: visible`, `overflow-wrap: anywhere`), lifting the UI-SPEC row as `verification: backstop`. **Never** `overflow-x: hidden` (`01-UI-SPEC.md:653`).
- **D-15:** Assert the existing **8×4 = 32-cell fallback matrix** against actual behaviour and change **no cell** — `phase-03-fallback.ts` compares every cell full-text against the spec. Rely on the `globals.css` belt (`[data-reveal='true']` transform/opacity/filter `!important`, `phase-03-raf.ts:473-501`) and the payload's static rail split (Phase 6 D-14) for "nothing hidden".
- **D-16:** The perf bar (Lighthouse **LCP < 2.0 s / CLS < 0.05 / INP < 200 ms** on 4× CPU / slow-4G, handoffs **~60 fps**, physics **≥45 fps**) is carried by a **rendered read + Lighthouse run** in `08-RENDERED-EVIDENCE.md` — those numbers are runtime, not probe-able. The overlay's **exactly 3** readouts stay at 3 (`phase-03-debug.ts` locks it), and `FPS_FLOOR` gets its first consumer, closing `WINDOWS.md` entry 18.

### the agent's Discretion
- The cursor component's internal structure, the handoff hook's per-transition data shape, the micro-interaction implementations, and the Lighthouse run's exact configuration are at the agent's discretion, subject to CONVENTIONS (a)/(c)/(e)/(f) and the ROADMAP success criteria.

### Deferred Ideas (OUT OF SCOPE)
- `email.copy` (clipboard + "copiado ✓") — POLISH-04, a v2 requirement.
- `POLISH-01` marquee band, `POLISH-02` footer motion toggle, `POLISH-03` footer live clock, `POLISH-05` image parallax — v2.
- `EDUC-01` (education/languages/volunteering), `GHMT-01` (GitHub metrics), `LIVE-01` (`NEXT_PUBLIC_USE_MOCK=false` against the shipped backend) — v2.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CURSOR-01 | Custom cursor (dot + trailing ring) with the 7 context states and i18n labels | §The Cursor — the closed 7-key `CURSOR_STATES` read verbatim from `docs/mockup-spec.json` (`interactionArchitecture.cursorSystem.states`), the delegated `pointerover`/`pointerout` shape, the `quickTo` lerps (dot 1, ring 0.14), the 3 `cursor.*` message keys (verified **absent** from `messages/` today), the mount gate |
| CURSOR-02 | Cursor inverts correctly over dark, green and cream backgrounds (blend-mode difference with an `elementFromPoint` fallback) | §The Cursor / Inversion — `CURSOR_BLEND='difference'` on the root, the closed 3-key `CURSOR_FALLBACK_BG` map, the measured pairs (18.92:1 / 5.03:1 / 19.66:1) and the three-assertion check (source / blend-on / blend-forced-off) |
| CURSOR-03 | Cursor mounts only on `(hover: hover) and (pointer: fine)`, never on touch, removed under reduced-motion | §The Cursor / Mount Gate — `POINTER_QUERY` **moved** out of `hero-constants.ts:54` into `cursor-constants.ts`; `usePrefersReducedMotion()`; the `null` return; `cursor: none` inside the media query; the low-end `CURSOR_FPS_FLOOR` 50 / `CURSOR_FPS_SAMPLE_MS` 1000 **transferred** from `RING_FPS_*` |
| MOTION-02 | 6 section handoffs (sticky + scrubbed ScrollTrigger, scale/blur/darken) that reverse cleanly on scroll-up | §The 6 Handoffs — `HANDOFF_MECHANICS`/`HANDOFF_TRANSITIONS` read verbatim from `sectionHandoff`, the reuse of `hero-seam.tsx` for #1, the 5 new triggers, the `scrub: 0.6` reversal shape and the Phase 4 CR-01 refresh lesson |
| MOTION-05 | All 16 micro-interactions from the spec | §The Micro-interactions — the 16-row audit: 11 already shipped (assert only), 5 owed, 1 out of scope; the exact mechanism for each owed row, incl. `link.underline.reveal`'s `scaleX` substitution because `backgroundSize` is off the props allowlist |
| MOTION-06 | Every effect declares its reduced-motion / mobile / low-end / no-JS behaviour and the fallback matrix is honored | §The 32-cell Fallback Ledger — 8 systems × 4 axes, **no cell changed**, each cell given a named observation in `08-RENDERED-EVIDENCE.md`; the belt's single media head at `globals.css:476` |
| QUALITY-04 | Accessibility — semantic headings per section, decorative layers `aria-hidden`, 44px targets, keyboard-reachable nav and cards, visible focus | §The Hardening Reads / A11y — the A1–A13 contract, the 1 `h1` / 5 `h2` counts, the 12 `min-h-[var(--touch-target)]` sites already in tree, the `--ring` focus ring, the `overflow-x: visible` positive assertion |
| QUALITY-05 | Responsive — no horizontal overflow at 320px and headings never collide with the timeline rail | §The Hardening Reads / 320px — the `fixed inset-0` reasoning (a fixed layer never reaches `scrollWidth`), the named viewport-edge label clip cost, the `overflow-wrap: anywhere` email token |
| QUALITY-06 | Performance — LCP < 2.0s, CLS < 0.05, INP < 200ms; physics holds ≥45fps under 4× CPU throttle | §The Hardening Reads / Performance — the Lighthouse install gap, the INP-in-lab hazard, the main-thread-capacity framing for the two fps numbers, `FPS_FLOOR`'s first consumer |
</phase_requirements>

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|---|---|---|---|
| The cursor layer root (`z-80`, `fixed inset-0`, `pointer-events: none`, `aria-hidden`) | Browser / Client | — | It is a pointer affordance: it needs `matchMedia`, a live pointer and the shared ticker. It has no server meaning and is `null` on the server. Mounted from `src/app/[locale]/layout.tsx` (a Server Component) as a client leaf, outside every shell. |
| The 7-state machine (`data-cursor` + one delegated `pointerover`/`pointerout`) | Browser / Client | — | A delegated listener on the cursor root is the only shape that satisfies the spec's `never setState on mousemove` and scales to any target count. |
| The cursor labels (3 message keys, `text-mono-tiny` + `uppercase`) | Browser / Client | i18n messages (static data) | The strings live in `messages/{en,pt-BR}.json` (server-resolved), but the label element renders only inside the `aria-hidden` client layer. |
| The re-parented hero glow (permit #6) | Browser / Client | — | Decorative, `aria-hidden`, per-frame `translate3d` on the shared ticker; its `overHero` gate rides the delegated pointer listeners, never a per-frame hit-test. |
| The handoff hook (`use-section-handoff.ts`, 5 scrubbed triggers) | Browser / Client | — | `ScrollTrigger` + `gsap.timeline` are client-only. It is mounted once (or once per outgoing section) from the client graph; the shells it drives stay Server Components. |
| Each transition's outgoing transform (scale / y / blur / darken scrim) | Browser / Client | CSS (`@media` block for the reduced-motion override) | The transforms are GSAP-driven on the shell element; the darken overlay is a `::after`-style child with a token scrim, and its reduced-motion survival is a stylesheet rule inside the one belt. |
| The handoff shell `position: sticky` | Browser / Client | Layout (`section.tsx`) | **The phase's one unresolved structural question** — see §The 6 Handoffs. Either the hook writes it inline at runtime (recommended) or `section.tsx` gains a class. |
| The micro-interactions (owed: `link.underline.reveal`, `image.unmask`, `image.hover`, `skillPill.highlight`, `tile.hover`, `magnetic.button` site-wide) | CSS / Stylesheet | Browser / Client (the magnet + the unmask) | Five of the six owed rows are `transition`-driven and belong in `src/globals.css`'s existing capability-gated blocks; only the magnet and the unmask need JS. |
| The `?debug=1` fps / triggers / bodies readouts | Browser / Client | — | Already shipped at `z-90`; the phase **reads** it and adds no fourth readout. |
| The a11y / 320px / Lighthouse / fps reads | Build + Test harness (rendered) | — | These are rendered measurements, not source properties. Their home is `08-RENDERED-EVIDENCE.md`, asserted by `phase-08-perf.ts` / `phase-08-a11y.ts` / `phase-08-fallback.ts`. |
| The 32-cell fallback ledger | Test harness (declaration + observation) | — | The declaration (`FALLBACK_MATRIX`) is unchanged; the phase adds 32 named observations and one audit clause. |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `gsap` | `^3.12.7` (installed) | `quickTo` for the dot/ring, `timeline` for the label reveal and the handoff choreography, `gsap.ticker` as the one frame source | Already the phase's engine; `phase-03-raf.ts:97` pins the registered set to exactly `{ScrollTrigger, SplitText}` [VERIFIED: src/providers/motion-provider.tsx:24] |
| `gsap/ScrollTrigger` | bundled with `gsap` | The 5 new scrubbed handoff triggers | Registered once at `motion-provider.tsx:24`; `ScrollTrigger.defaults(SCROLLTRIGGER_DEFAULTS)` at `:27` supplies `invalidateOnRefresh: true` [VERIFIED: src/lib/motion/tokens.ts:139-141] |
| `lenis` | `^1.3.27` | Window scroll the handoffs scrub against | `LENIS_CONFIG.lerp: 0.09`, `anchors: { offset: LENIS_ANCHOR_OFFSET, duration: LENIS_ANCHOR_DURATION }` [VERIFIED: src/lib/motion/tokens.ts:42-50] |
| `next-intl` | `^4.3.12` | The 3 new `cursor.*` keys | `useTranslations` in the cursor leaf; key parity asserted by the recursive walk `phase-07-i18n.ts` already performs |
| `react` | `^19.0.0` | The client leaves | `useGSAP` from `@gsap/react` `^2.1.2` for the handoff hook |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `class-variance-authority` | `^0.7.1` | The closed 7-state cursor set (CONVENTIONS (a)) | Only if the state set is expressed as a `cva` variant map; a plain closed `as const` map + literal lookup is equally compliant and is what `section.tsx`'s `SURFACES` uses |
| `playwright` | `^1.64.1` (devDependency) | **Every rendered read** — the blend-on/blend-off inversion check, the 7 ring diameters, the 32-cell ledger, the 320px reads, the fps samples | Chromium is already installed at `%LOCALAPPDATA%/ms-playwright/chromium-1248` [VERIFIED: filesystem probe this session] |
| `lighthouse` | **not installed** — `lighthouse@12.8.2` resolvable via `npx --yes` | The R1 LCP/CLS/INP run | `npm view` verdict `OK` (3.19 M weekly downloads, repo `github.com/GoogleChrome/lighthouse`, no `postinstall`) — see §Package Legitimacy Audit |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `mix-blend-mode: difference` on the cursor root | Per-section `currentColor` CSS | **Rejected by the spec verbatim**: *"difference blend makes all three work with zero per-section CSS"*. Kept only as the fallback branch (D-06). |
| `gsap.quickTo` for the ring | `gsap.to` per pointer event | `quickTo` reuses one tween and is the spec's own mechanism (`elements[1].follow` = "gsap.quickTo with lerp 0.14") |
| `position: sticky` per section | `ScrollTrigger pin: true, pinSpacing: true, anticipatePin: 1` | **Rejected by the spec verbatim**: *"the CSS overlap (margin-top: -56px + z-index) and ScrollTrigger pin fight each other over spacing; sticky + transform keeps ONE source of truth for layout"* |
| A GSAP `backgroundSize` tween for `link.underline.reveal` | A `scaleX` rule on a 1.5px `currentColor` pseudo-element | **The spec's value is unusable**: `backgroundSize` is absent from `ANIMATED_PROPERTY_ALLOWLIST` [VERIFIED: scripts/probe/phase-03-props.ts:65-103 — the list runs `transform`…`clipPath`, `clip-path` and contains no `backgroundSize`], and `phase-03-props.ts` set-locks the violating-file set to exactly two entries. The substitution is the spec's **own** idiom for the same effect (`nav.item.hover.properties.underline` = "scaleX 0 -> 1 from left, 1px"). |
| A `Skeleton` / spinner for the cursor's mount gate | Render `null` | The gate is a mount decision, not a state; a skeleton for a decorative layer is noise |

**Installation:**
```bash
# NO project dependency is added or changed by this phase (D-03).
# The only transient install is the Lighthouse runner, invoked, never added:
npx --yes lighthouse@12 --output=json --output-path=./08-lighthouse-en.json http://localhost:<port>/en
```

## Package Legitimacy Audit

> Run via `gsd-tools.cjs query package-legitimacy check --ecosystem npm lighthouse` this session. Phase 8 adds **no** project dependency (`package.json` is byte-untouched by design — D-03 forbids a new plugin and the UI-SPEC forbids `shadcn add`), so the audit covers only the one transient tool the hardening reads may pull.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `lighthouse` | npm | published 2026-09-18 | 3,190,905/wk | `git+https://github.com/GoogleChrome/lighthouse.git` | `OK` | Approved — invoked through `npx --yes`, **never** added to `package.json` |

**Packages removed due to `SLOP` verdict:** none.
**Packages flagged as suspicious `SUS`:** none.

**The project-dependency position, stated for the record.** Every library this phase's *code* uses is already in `package.json` at a version the previous seven phases pinned. `gsap`, `lenis`, `matter-js`, `next-intl`, `react`, `class-variance-authority`, `lucide-react`, `@gsap/react` — no version moves, no entry is added. A plan that proposes adding `gsap/Flip`, `gsap/DrawSVGPlugin`, `gsap/MotionPathPlugin` or any new runtime dependency contradicts D-03 and `phase-03-budget.ts`'s charged-path arithmetic.

## Architecture Patterns

### System Architecture Diagram

```text
                         ┌──────────────────────────────────────────────────────┐
  src/app/[locale]/      │  <html class="dark">  <body>                          │
    layout.tsx           │   ├─ <script> entrance gate (pre-paint)              │
   (Server Component)    │   └─ <ThemeProvider>                                  │
                         │       └─ <NextIntlClientProvider messages>            │
                         │           ├─ <MotionProvider>          ← one Lenis,   │
                         │           │    │                          one ticker, │
                         │           │    │                          registerPlugin│
                         │           │    ├─ {children}  ────────────┐            │
                         │           │    └─ <CustomCursor/>  ◄── NEW │           │
                         │           │         ├─ dot   (quickTo lerp 1)          │
                         │           │         ├─ ring  (quickTo lerp 0.14)       │
                         │           │         ├─ label (tween 0.16 'soft')       │
                         │           │         └─ <CursorGlow/> (permit #6)      │
                         │           ├─ <GrainOverlay/>  (z-60)                 │
                         │           └─ <DebugOverlay/>  (z-90, ?debug=1 only)  │
                         └──────────────────────────────────────────────────────┘
                                                     │
   page.tsx (fragment) ──────────────────────────────┘
     <LoadingScreen/>          z-85 curtain
     <Header/>                 z-70 chrome
     <Section index=1..7>      z-1..7, relative, min-h-svh, mt-[-56px]
        ├─ 1 hero       (dark)   ← hero-seam.tsx drives #1 (SHIPPED)
        ├─ 2 sobre      (dark)   ← handoff #2 outgoing  ┐
        ├─ 3 skills     (green)  ← handoff #3 outgoing  │ 5 NEW scrubbed
        ├─ 4 projetos   (dark)   ← handoff #4 outgoing  │ ScrollTriggers
        ├─ 5 experiencia(cream)  ← handoff #5 outgoing  │ (use-section-handoff)
        ├─ 6 contato    (green)  ← handoff #6 outgoing  ┘
        └─ 7 footer     (dark)

  POINTER → cursor root (delegated pointerover/pointerout)
              │  matches a, button, [data-cursor='<state>']
              ▼
          CURSOR_STATES[state] → ringScale, dotOpacity, labelKey?, fill?
              │
              ├─ ring: quickTo('scale', …) @ 0.3s / 'magnetic'
              ├─ dot:  quickTo('autoAlpha', …) @ 0.3s / 'magnetic'
              └─ label (drag|view|media): gsap.to('opacity') @ 0.16 / 'soft'
                                          text from messages[locale]['cursor.*']

  INVERSION  primary:  mix-blend-mode: difference on the cursor root
             fallback: document.elementFromPoint(x,y)
                         .closest('[data-bg]')  →  CURSOR_FALLBACK_BG[bg]
                         → write currentColor            (only when the blend
                                                          is unavailable/forced off)

  SCROLL  → Lenis (one engine) → gsap.ticker → ScrollTrigger.update
              │
              └─ per outgoing section: one scrubbed trigger
                   progress p ∈ [0,1]  ──►  shell:  scale 1→0.94, y 0→−48,
                                                    filter blur(0→≤6px) [≥1024px only]
                                            darken child: opacity 0→row alpha
                                            incoming:    y from {55,45,50,40}vh → 0
                                            #4 instead:  clip-path inset(100% 0 0 0)→inset(0)

  REDUCED MOTION (provider-owned, one reader)
    ├─ Lenis destroyed, ticker subscription removed
    ├─ CustomCursor → null            (no layer, native cursor)
    ├─ use-section-handoff → creates NO trigger
    ├─ hero-seam.tsx → returns before creating (already shipped)
    └─ globals.css belt @ :476 → [data-reveal='true'] transform/opacity/filter !important
```

**Reading the diagram:** the primary use case is *pointer enters a target → one delegated event → one state lookup → three `quickTo`/tween writes on the shared ticker*. The second use case is *scroll crosses a seam → one scrubbed trigger → the outgoing shell's transform + the incoming shell's translate*, reversed for free because a scrubbed trigger has no `toggleActions` play/reverse pair.

### Recommended Project Structure

```text
src/
├── components/
│   ├── cursor/                     # NEW — uncharged (D-01), NOT src/components/motion/
│   │   ├── custom-cursor.tsx       # the z-80 root, the 7-state machine, the blend layer
│   │   ├── cursor-glow.tsx         # the re-parented 520px hero glow (permit #6)
│   │   └── cursor-constants.ts     # every cursor number/key (probe-included)
│   ├── sections/
│   │   ├── handoff-constants.ts    # NEW — the 6 rows + mechanics + scrub + blur gate
│   │   ├── hero-pointer-overlay.tsx# DELETED (ring retires, glow re-parented)
│   │   ├── hero-constants.ts       # loses HERO_RING / RING_FPS_*; HERO_GLOW + POINTER_QUERY move out
│   │   ├── section.tsx             # the sticky question — see §The 6 Handoffs
│   │   ├── header-constants.ts     # MAGNET_TARGETS widened to the closed 4-name set
│   │   ├── contact.tsx             # the magnet's contact-actions target
│   │   └── back-to-top.tsx         # the magnet's back-to-top target
│   ├── projects/
│   │   ├── project-image-slot.tsx  # image.unmask + image.hover
│   │   ├── projects-constants.ts   # LINK_UNDERLINE / IMAGE_UNMASK / IMAGE_HOVER
│   │   └── card-arrow.tsx          # the magnet's project-arrow target
│   ├── skills/
│   │   ├── category-pills.tsx      # skillPill.highlight's missing half
│   │   ├── skill-tile.tsx          # tile.hover's missing half (the label opacity)
│   │   └── skills-constants.ts     # the two halves' numbers; FPS_FLOOR's consumer
│   └── magnetic-button.tsx         # applied site-wide (4 targets)
├── hooks/
│   └── use-section-handoff.ts      # NEW — uncharged (D-02), NOT src/lib/motion/
├── globals.css                     # §3a variables + every new override INSIDE the belt at :476
└── app/[locale]/
    └── layout.tsx                  # mounts <CustomCursor/>; unmounts <HeroPointerOverlay/>

scripts/probe/
├── phase-08-cursor.ts              # NEW
├── phase-08-handoff.ts             # NEW
├── phase-08-micro.ts               # NEW
├── phase-08-a11y.ts                # NEW
├── phase-08-fallback.ts            # NEW
├── phase-08-perf.ts                # NEW
├── phase-04-hero.ts                # AMENDED (one commit, with phase-08-cursor.ts)
├── phase-07-header.ts              # AMENDED (one commit, with phase-08-micro.ts)
└── run.cjs                         # PROBES gains 6 entries → 34
```

### Pattern 1: One delegated listener pair, one ticker, zero per-frame React

**What:** The cursor root attaches exactly one `pointerover` and one `pointerout` on itself (or on `document`), reads `event.target.closest(CURSOR_TARGET_SELECTOR)` and `closest('[data-cursor]')`, and writes only GSAP transforms. `setState` is never called from a pointer handler.

**When to use:** Any time the number of hoverable targets is unbounded or data-driven — here 27 tiles, 4 cards, 6 timeline nodes, 4 nav items, 3 actions, 1 email link, 1 CV affordance, 1 back-to-top.

**Example (the shape, not the final code):**
```tsx
// Source: docs/mockup-spec.json interactionArchitecture.cursorSystem.performance
//   "position fixed, pointer-events none, transform translate3d, one quickTo loop on
//    gsap.ticker; never setState on mousemove"
// Source: docs/mockup-spec.json interactionArchitecture.cursorSystem.states[1].trigger
//   "a, button, [data-cursor='link']"
const onPointerOver = (event: PointerEvent) => {
  const target = (event.target as Element | null)?.closest(CURSOR_TARGET_SELECTOR)
  if (!target) return
  const declared = target.closest(`[${CURSOR_STATE_ATTR}]`)?.getAttribute(CURSOR_STATE_ATTR)
  applyState(declared ?? DEFAULT_STATE_NAME)   // no setState, no re-render
}
```

### Pattern 2: Hoist the tween vars, spread the keys (D-04)

**What:** A tween call's config object is assembled **outside** the `gsap.*(` call's argument list, from named constants, and spread in. `phase-03-props.ts` extracts keys from object literals *inside* `gsap.to/from/fromTo/set/timeline(` argument lists — a hoisted object contributes zero extracted keys.

**When to use:** Any new tween key that is not on `ANIMATED_PROPERTY_ALLOWLIST` or `NON_PROPERTY_CONFIG_KEYS`.

**Example:**
```tsx
// Source: src/components/sections/hero-seam.tsx:122-133 (the precedent)
//   "The blur is desktop-only and capped at the token (D-14). Hoisted out of the config on purpose:
//    phase-03-props.ts reads a backtick string followed by `:` as an object key"
const blurFilter = blurPermitted ? `blur(${HANDOFF_BLUR_CAP_PX}px)` : 'none'

const outgoingVars = {
  scale: row.scaleTo,
  y: HANDOFF_MECHANICS.yTo,
  transformOrigin: HANDOFF_MECHANICS.origin,
  filter: blurFilter,
}
timeline.to(outgoing, outgoingVars)
```

### Pattern 3: Write a non-allowlisted property as a raw style write, never a tween key

**What:** `--custom-property` names, `backgroundSize`, `backgroundColor` and `color` are in neither allowlist. `hero-seam.tsx` writes `HERO_COLLAPSE_VAR` with `titleBox.style.setProperty(...)`; `magnetic-button.tsx` writes `wrapper.style.transform` directly.

**When to use:** The cursor's `cursor: none` root toggle, the `CURSOR_FALLBACK_BG` `currentColor` write, the `skillPill.highlight` ring (an outline, set by a class).

### Pattern 4: Reuse the section's existing trigger; create nothing (C10)

**What:** `image.unmask` is a one-shot in-view effect. `project-stack.tsx:87` already creates `ScrollTrigger.create({ trigger: root, start: 'top 82%', once: true, onEnter })` and builds a `gsap.timeline` inside `onEnter`. The unmask's tweens are **added to that timeline**, not to a new trigger.

**When to use:** Any new in-view effect in a section that already owns its one content trigger.

### Anti-Patterns to Avoid

- **A `ScrollTrigger.create(` inside `src/components/projects/**`.** `phase-06-projects.ts:370-377` counts `ScrollTrigger.create(` across `PROJECTS_DIR/` + `SECTION_FILE` and fails at anything but exactly 1 [VERIFIED: scripts/probe/phase-06-projects.ts:370-377]. Same for `src/components/skills/{skills.tsx,gravity-box.tsx}` [VERIFIED: scripts/probe/phase-05-pile.ts:424-426].
- **A second `@media (prefers-reduced-motion: reduce)` head in `globals.css`.** `phase-03-raf.ts:479-480` asserts the head appears **exactly once** [VERIFIED: scripts/probe/phase-03-raf.ts:478-480]. Every new override goes **inside** the block that opens at `src/globals.css:476`.
- **Writing `z-80` (or any `z-<digits>`) into `docs/CONVENTIONS.md`.** `phase-03-debug.ts:246-252` extracts every `z-\d+` token from that file and asserts the set is exactly `['z-85','z-90']` [VERIFIED: scripts/probe/phase-03-debug.ts:246-252]. `CONVENTIONS.md:35` says "Chrome: 70. **Future cursor: 80.**" — a **bare** number, deliberately not a `z-` utility. The phase must not "tidy" that into `z-80`.
- **Editing `src/lib/motion/tokens.ts`, `fallback-matrix.ts` or `physics-registry.ts`.** All three sit in `src/lib/motion`, a charged path summed by `phase-03-budget.ts:65-69` [VERIFIED: scripts/probe/phase-03-budget.ts:65-69]. Headroom is **62 B**.
- **Rebuilding `hero-seam.tsx`.** `phase-04-about.ts:326-341` pins its `scrollTrigger: 1`, `scrub: SEAM.scrubS 1`, `revertOnUpdate 1`, `style.setProperty 1`, `usePrefersReducedMotion( 1`, `ScrollTrigger.refresh( 0`, `pin: 0`, `overflow-hidden 0` [VERIFIED: scripts/probe/phase-04-about.ts:326-341].
- **Adding a fourth `data-slot="debug-*"` readout.** `phase-03-debug.ts:219-233` pins the three readouts [VERIFIED: scripts/probe/phase-03-debug.ts:219-233].
- **A `transform` on a shell root.** It creates a containing block and breaks every sticky descendant. The −56px overlap is `mt-[var(--section-overlap)]` [VERIFIED: src/components/sections/section.tsx:61], never a transform.
- **`overflow: hidden` on a shell root.** `CONVENTIONS.md:40`; also kills the sticky containing block.
- **A `max-width` + wrap on a cursor label.** Named and rejected in the UI-SPEC: a wrapped 3-word label inside an 89.6px disc is worse than a viewport-edge clip.

## The Probe Lattice

> **The phase's single largest risk.** Twenty-eight probes are green today. Five pin surfaces Phase 8 genuinely changes. Each clause below was read from its file **this session**; the quotes are verbatim.

### A. `scripts/probe/phase-04-hero.ts` — AMENDED (the UI-SPEC's claim: one commit, with `phase-08-cursor.ts`)

**The UI-SPEC claims this file's amendment is three bullets wide.** It is materially wider. Six separate clause groups break, not three.

| # | Clause | Verbatim | Why it breaks |
|---|--------|----------|---------------|
| A1 | `OVERLAY_FILE` | `const OVERLAY_FILE = 'src/components/sections/hero-pointer-overlay.tsx'` — `[VERIFIED: scripts/probe/phase-04-hero.ts:63]` | The file is deleted |
| A2 | Clause 9's needle list | `for (const needle of ['pointer-events-none','aria-hidden','POINTER_QUERY','RING_FPS_FLOOR','RING_FPS_SAMPLE_MS','usePrefersReducedMotion(','HERO_GLOW','HERO_RING'])` — `[VERIFIED: scripts/probe/phase-04-hero.ts:609-618]` | 4 of the 8 needles (`RING_FPS_FLOOR`, `RING_FPS_SAMPLE_MS`, `HERO_GLOW`, `HERO_RING`) no longer appear in the overlay, because it no longer exists |
| A3 | Clause 9's ticker pair | `if (count(overlay, 'gsap.ticker.add(') !== 1 \|\| count(overlay, 'gsap.ticker.remove(') !== 1)` — `[VERIFIED: scripts/probe/phase-04-hero.ts:623-627]` | Must be **repointed** to `custom-cursor.tsx` + `cursor-glow.tsx` (the substance survives) |
| A4 | Clause 6's `ringGateTokens` | `{ label: 'the ring fps floor', needle: \`RING_FPS_FLOOR = ${fpsFloor}\` }` and `{ label: 'the ring fps sample window', needle: \`RING_FPS_SAMPLE_MS = ${Number(fpsSampleSeconds) * 1000}\` }` — `[VERIFIED: scripts/probe/phase-04-hero.ts:540-546]` | Both needles are read out of `hero-constants.ts`; the tokens move to `cursor-constants.ts` under new names |
| A5 | Clause 6's `surfaceTokens` | `{ label: 'the glow size', needle: \`sizePx: ${glowSize}\` }`, `'the glow alpha' → alpha:`, `'the glow offset' → offsetPx:`, `'the glow stop' → stopPercent:`, `'the ring size' → sizePx:`, `'the ring border' → borderPx:`, `'the ring offset' → offsetPx:` — `[VERIFIED: scripts/probe/phase-04-hero.ts:498-508]` | **The UI-SPEC's bullet (c) is incomplete.** All seven needles are read out of `hero-constants.ts`. The four glow needles must be **repointed** to `cursor-constants.ts` (the glow moves, per `HERO_GLOW` = "moved, not retyped"); the three ring needles retire. The UI-SPEC says the export-list clause "loses `HERO_RING` and gains nothing" — it must in fact lose three and *repoint* four. |
| A6 | Clause 10's layout mount | `if (count(layout, '<HeroPointerOverlay') !== 1)` and `if (count(layout, '<MotionProvider') !== 1)` — `[VERIFIED: scripts/probe/phase-04-hero.ts:632-643]` | The layout mounts `<CustomCursor/>` instead; the `<MotionProvider>` half stays |

**Constraint clauses in the same file that must stay GREEN (do not touch):** clause 1 (the flashlight geometry needles), clause 2 (the mask origin), clause 3 (no mask key in any tween config), clause 4 (the leaf's ticker pair), clause 5 (the tree-wide `requestAnimationFrame(` ban), clause 7 (the leaf's pointer pair + one `matchMedia`), clause 8 (`MotionPathPlugin` nowhere under `src/`), clause 11 (the breath's `revert()`), clause 12 (the three-layer stack + exactly one `<h1>`) — all `[VERIFIED: scripts/probe/phase-04-hero.ts:403-695]`.

**The one probe-side cost the UI-SPEC does not name.** The `surfaceTokens` array is a *single* loop that reports **all** missing needles in one message. Because the glow and ring needles live in the same array, the amendment cannot be a one-line delete — it must split the array (glow → `cursor-constants.ts`, ring → retired) or repoint each needle's `CONSTANTS_FILE` source. The plan should make this an explicit task, not an incidental edit.

### B. `scripts/probe/phase-07-header.ts` — AMENDED (the UI-SPEC's claim: one commit, with `phase-08-micro.ts`)

**The UI-SPEC's conflict #10 and C9 name ONE clause. There are TWO, and the second fails arithmetically.**

| # | Clause | Verbatim | Why it breaks |
|---|--------|----------|---------------|
| B1 | The deep-equal pin | `assertDeepEqual(\`${HEADER_CONSTANTS_FILE}'s MAGNET_TARGETS\`, [...headerConstants.MAGNET_TARGETS], ['cv-button'])` — `[VERIFIED: scripts/probe/phase-07-header.ts:735-739]` | Named by the UI-SPEC |
| B2 | **The strict-narrowing clause** | `const magnetTargetCount = headerConstants.MAGNET_TARGETS.length as number` / `if (magnetTargetCount === 0 \|\| magnetTargetCount >= specTargets.length) { fail(...) }` — `[VERIFIED: scripts/probe/phase-07-header.ts:746-751]` | **NOT named by the UI-SPEC.** With `specTargets.length === 4` and `MAGNET_TARGETS.length === 4`, the condition `4 >= 4` is **true** and the probe fails with *"MAGNET_TARGETS names 4 target(s) against the spec's 4 — the narrowing must be strict and non-empty"*. Widening to the spec's own 4-name set is exactly the case this clause forbids. |
| B3 | The spec-row length guard | `if (specTargets.length !== 4) { fail(...) }` — `[VERIFIED: scripts/probe/phase-07-header.ts:740-745]` | **Stays green** (the spec still names four) — do not touch |

**The amendment must therefore remove/replace B2 as well as B1.** A plan that amends only B1 leaves the suite RED on a correct tree — the precise failure mode C9 exists to prevent. Recommend: replace B2 with an **equality** clause (`MAGNET_TARGETS.length !== specTargets.length` fails) plus the closed-name-set assertion `phase-08-micro.ts` already carries.

**Constraint clauses in the same file that must stay GREEN:** clause 2 (`header.tsx` carries `z-70` and no other `z-`) `[VERIFIED: scripts/probe/phase-07-header.ts:294-300]`; the magnet's one-`matchMedia`/`NAV_HOVER_QUERY`/`usePrefersReducedMotion()`/paired-listener/`.style.transform`/`MAGNET_STRENGTH`/`EASES[MAGNET_RELEASE_EASE]` shape `[VERIFIED: scripts/probe/phase-07-header.ts:760-799]`; the `data-cv-top` prerender clause `[VERIFIED: scripts/probe/phase-07-header.ts:653-654]`.

### C. `scripts/probe/phase-03-props.ts` — **HOLD** (no amendment permitted)

| Clause | Verbatim | Consequence |
|---|---|---|
| The allowlist | `const ANIMATED_PROPERTY_ALLOWLIST: readonly string[] = ['transform','x','y','z','xPercent','yPercent','translate','translateX','translateY','translate3d','rotate','rotation','rotationX','rotationY','rotationZ','rotateX','rotateY','rotateZ','scale','scaleX','scaleY','scale3d','skew','skewX','skewY','transformPerspective','perspective','transformOrigin','svgOrigin','transform-origin','svg-origin','opacity','autoAlpha','visibility','filter','clipPath','clip-path']` — `[VERIFIED: scripts/probe/phase-03-props.ts:65-103]` | `clipPath` **is** allowlisted (the unmask is a legal tween). `backgroundSize`, `backgroundColor` and `color` are **not** |
| The non-property keys | `duration, delay, ease, stagger, repeat, repeatDelay, repeatRefresh, yoyo, paused, overwrite, immediateRender, runBackwards, smoothChildTiming, keyframes, invalidateOnRefresh, once, onStart, onUpdate, onComplete, onRepeat, onReverseComplete, onInterrupt, …Params, callbackScope, willChange, will-change, scrollTrigger, trigger, start, end, scrub, pin, pinSpacing, toggleActions, toggleClass, markers, anticipatePin, fastScrollEnd, snap, containerAnimation, horizontal, position, at, id, data, defaults, startAt, endAt, parent` — `[VERIFIED: scripts/probe/phase-03-props.ts:110-165]` | `clearProps` is **absent** (the 04-06 lesson). A completion key must be hoisted |
| The closed exception set | `const EXCEPTIONS: readonly { path: string; reason: string }[] = [{ path: 'src/components/ui/text-fill.tsx', … }, { path: 'src/components/ui/number-ticker.tsx', … }]` + `if (EXCEPTIONS.length !== 2) { fail(...) }` — `[VERIFIED: scripts/probe/phase-03-props.ts:171-182, 506-507]` | The violating-file set is locked by **set equality**. A third violating file turns the suite RED on correct code |

### D. `scripts/probe/phase-03-raf.ts` — **HOLD**

| Clause | Verbatim | Consequence |
|---|---|---|
| The plugin set | `const PLUGIN_ALLOWLIST = ['ScrollTrigger', 'SplitText'] as const` + `assertSetEquals('the registered plugin set vs the two-name allowlist', names, PLUGIN_ALLOWLIST)` — `[VERIFIED: scripts/probe/phase-03-raf.ts:97, 555]` | **No new plugin** (D-03). `gsap.registerPlugin(` must stay at exactly 1 call in the provider `[VERIFIED: scripts/probe/phase-03-raf.ts:90, 543-544]` |
| The refresh call | `{ label: 'the trigger-recompute refresh call', needle: 'ScrollTrigger.refresh(' }` in `ONE_LOOP_COUNTS` — exactly 1 — `[VERIFIED: scripts/probe/phase-03-raf.ts:110]` | **Never call `ScrollTrigger.refresh()` from the phase.** The provider owns it via `refreshTriggers()` → `ScrollTrigger.refresh(true)` `[VERIFIED: src/providers/motion-provider.tsx:43-45]` |
| The frame-source ban | `{ label: 'a hand-rolled frame source', needle: 'requestAnimationFrame(' }` in `ABSENT_ACROSS_SRC` — 0 hits src-wide — `[VERIFIED: scripts/probe/phase-03-raf.ts:114-119]` | The cursor's dot/ring/label/glow all ride `gsap.ticker` |
| The belt head | `assertExactly('the reduced-motion belt media query', css, head, 1)` — `[VERIFIED: scripts/probe/phase-03-raf.ts:479-480]` | Every new override goes **inside** `src/globals.css:476`'s block |

### E. `scripts/probe/phase-03-budget.ts` — **HOLD** (62 B of headroom)

| Clause | Verbatim | Consequence |
|---|---|---|
| The charged paths | `const MOTION_LAYER_PATHS: readonly string[] = ['src/lib/motion', 'src/components/motion', 'src/providers/motion-provider.tsx']` — `[VERIFIED: scripts/probe/phase-03-budget.ts:65-69]` | `src/components/cursor/`, `src/hooks/`, `src/components/sections/`, `src/components/projects/`, `src/components/skills/` are all **uncharged** |
| The import allowlist | `const IMPORT_ALLOWLIST: readonly string[] = ['lenis','gsap','gsap/ScrollTrigger','gsap/SplitText','@gsap/react','react','class-variance-authority']` — `[VERIFIED: scripts/probe/phase-03-budget.ts:76-84]` | `next-intl` (the cursor labels!) is reachable **only** from an uncharged directory. This is why D-01/D-02 matter: a cursor leaf in `src/components/motion/` importing `next-intl` would turn the budget probe RED *and* move the byte line |
| The baseline | `phase-03-budget total 61355 ceiling 61440 headroom 85 (own files 8)` — `[VERIFIED: .planning/phases/07-header-i18n-metadata/07-budget-baseline.txt]`; the live line on the committed tree reads `61378 / 61440 / 62` — `[CITED: .planning/STATE.md:83-87]` | **Re-capture as `08-budget-baseline.txt` before any edit.** Neither figure is transcribed as authority (UI-SPEC conflict #19) |

### F. `scripts/probe/phase-03-debug.ts` — **HOLD**

| Clause | Verbatim | Consequence |
|---|---|---|
| The declared layer set | `const layerTokens = [...new Set(conventions.match(/z-\d+/g) ?? [])].sort()` / `const declaredLayers = ['z-85', 'z-90']` / `if (layerTokens.join(',') !== declaredLayers.join(','))` — `[VERIFIED: scripts/probe/phase-03-debug.ts:246-252]` | `docs/CONVENTIONS.md` must not gain any new `z-<digits>` string. `CONVENTIONS.md:35`'s "Future cursor: 80" is a bare number on purpose |
| The three readouts | `count(overlay, 'gsap.ticker.add(') !== 1`, `!overlay.includes('ScrollTrigger.getAll()')`, `!overlay.includes('getPhysicsBodyCount()')` — `[VERIFIED: scripts/probe/phase-03-debug.ts:219-233]` | The phase **reads** the fps/triggers figures and adds **no** fourth readout |
| The layout mounts | `if (count(layout, '<DebugOverlay') !== 1)` — `[VERIFIED: scripts/probe/phase-03-debug.ts:270-274]` | Adding `<CustomCursor/>` to the layout must not disturb the `<DebugOverlay` count |

### G. `scripts/probe/phase-03-fallback.ts` — **HOLD** (D-15: no cell changes)

`phase-03-fallback.ts` reads `docs/mockup-spec.json` at run time and compares each of the 8 systems × 4 axes **full-text** `[VERIFIED: scripts/probe/phase-03-fallback.ts:413-431]`, and the declaration lives at `src/lib/motion/fallback-matrix.ts` — a **charged** path. Phase 8 adds an **audit** clause (the 32 named observations) and edits **no cell**.

### H. `scripts/probe/phase-03-primitives.ts` — **HOLD** (page-surface tuple)

`if (splitWraps !== 0 \|\| headingWraps !== 0 \|\| eyebrowWraps !== 0 \|\| revealWraps !== 0)` over `src/app/[locale]/page.tsx` — `[VERIFIED: scripts/probe/phase-03-primitives.ts:562-571]`. Phase 8 does not touch `page.tsx`, so the tuple stays `0/0/0/0`. **Constraint, not an amendment.**

### I. `scripts/probe/phase-04-about.ts` — **HOLD** (the seam)

`['scrollTrigger:', 1], ['scrub: SEAM.scrubS', 1], ['revertOnUpdate', 1], ['style.setProperty', 1], ['usePrefersReducedMotion(', 1], ['ScrollTrigger.refresh(', 0], ['pin:', 0], ['overflow-hidden', 0]` — `[VERIFIED: scripts/probe/phase-04-about.ts:326-335]`. `hero-seam.tsx` is **not edited** (D-12).

### J. `scripts/probe/phase-06-projects.ts` — **HOLD** (the trigger budget)

`let triggers = count(stackSource, 'ScrollTrigger.create(') + count(sectionSource, 'ScrollTrigger.create(')` … `if (triggers !== 1)` — `[VERIFIED: scripts/probe/phase-06-projects.ts:370-377]`. **Any `ScrollTrigger.create(` added under `src/components/projects/` turns this RED.** C10's "`image.unmask` creates no trigger" is therefore a hard constraint, not a preference.

### K. `scripts/probe/phase-05-pile.ts` — **HOLD** (the trigger budget)

`const triggers = count(section, 'ScrollTrigger.create(') + count(leaf, 'ScrollTrigger.create(')` / `if (triggers !== 1)` — `[VERIFIED: scripts/probe/phase-05-pile.ts:424-426]`. Scoped to `skills.tsx` + `gravity-box.tsx`; Phase 8's edits to `category-pills.tsx` / `skill-tile.tsx` are outside the count.

### L. `scripts/probe/phase-06-contact.ts` — **HOLD** (the `--ease-ui` mirror)

`const declaredEaseUi = cssValue(css, '--ease-ui')` compared to `EASES.ui.css` — `[VERIFIED: scripts/probe/phase-06-contact.ts:340-345]`. Adding `--link-underline-ease` must not disturb `--ease-ui`.

### M. The verdict on the UI-SPEC's "exactly two amendments" claim

**File-level: correct.** Exactly two committed probe files change: `phase-04-hero.ts` and `phase-07-header.ts`. **Clause-level: understated.** `phase-04-hero.ts` loses six clause groups (A1–A6) where the UI-SPEC names three bullets, and `phase-07-header.ts` loses **two** clauses where the UI-SPEC names one. The plan must state the true width, or the executor will land a one-line edit and discover five more failures at `npm run probe`.

**A third file changes that the UI-SPEC does not count as an "amendment":** `scripts/probe/run.cjs`'s `PROBES` list gains 6 entries (28 → 34), and `tsconfig.probe.json`'s `include` gains `src/components/cursor/cursor-constants.ts` and `src/components/sections/handoff-constants.ts`. Both are additive, not amendments — but both are required for the new probes to compile and run.

## The Cursor

### The spec, read verbatim

`docs/mockup-spec.json` → `interactionArchitecture.cursorSystem` — `[CITED: docs/mockup-spec.json interactionArchitecture.cursorSystem]`:

- `elements[0]` = `{ id: 'dot', size: '8px', radius: '999px', background: 'primary', follow: 'instant (lerp 1)' }`
- `elements[1]` = `{ id: 'ring', size: '28px', radius: '999px', border: '1.5px solid currentColor', follow: 'gsap.quickTo with lerp 0.14' }`
- `inversion.primary` = *"mix-blend-mode: difference on the cursor layer — automatic inversion over dark, green and cream"*
- `inversion.fallback` = *"elementFromPoint + closest('[data-bg]') toggles currentColor per section (for browsers/profiles without blend support)"*
- `inversion.why` = *"the identity has exactly 3 backgrounds; difference blend makes all three work with zero per-section CSS"*
- `states` = 7 rows: `default` (ringScale 1, dot 1); `link` (trigger `a, button, [data-cursor='link']`, 1.7, dot 0, 300ms, ease `magnetic`); `nav` (trigger `nav items`, 1.3, dot 0); `drag` (trigger `skills pile`, 2.4, label pt-BR `arraste` / en `drag`); `view` (trigger `project card`, 3.2, label `ver projeto` / `view project`, `background: 'primary @ 92%'`, `color: 'ink'`); `media` (trigger `portrait / project image`, 2, label `abrir` / `open`); `text` (trigger `email link, inputs, textarea`, 0.6, dot 1)
- `labels` = `{ font: 'JetBrains Mono 11px / 500 / uppercase / letter-spacing 0.06em', reveal: '160ms ease soft', i18nKeys: ['cursor.drag','cursor.view','cursor.open'] }`
- `activation` = *"only when (hover: hover) and (pointer: fine); cursor: none applied to the app root inside that media query"*
- `performance` = *"position fixed, pointer-events none, transform translate3d, one quickTo loop on gsap.ticker; never setState on mousemove"*
- `fallback` = `{ reducedMotion: 'custom cursor removed, native cursor restored', touch: 'custom cursor never mounts' }`

**Ring diameters at 1440px** are all derived (`28 × ringScale`): `28 / 47.6 / 36.4 / 67.2 / 89.6 / 56 / 16.8px`. Never a second literal.

### What exists today (verified this session)

| Fact | Evidence |
|---|---|
| `data-cursor` appears **nowhere** in `src/`, `scripts/` or `messages/` | `grep -rn "data-cursor"` → 0 hits `[VERIFIED: codebase grep, this session]` |
| No `cursor.*` key exists in `messages/en.json` or `messages/pt-BR.json` | `grep -n "cursor" messages/*.json` → 0 hits `[VERIFIED: codebase grep, this session]` |
| `messages/en.json`'s top-level keys are exactly `metadata hero about skills projects experience contact footer header common navigation navbar dock a11y` — `cursor` joins as a 14th sibling | `[VERIFIED: node -e Object.keys(require('./messages/en.json'))]` |
| `z-80` has **exactly one** occurrence in `src/` | `src/components/sections/hero-pointer-overlay.tsx:159` — `className={cn('pointer-events-none fixed inset-0 z-80 overflow-hidden', className)}` `[VERIFIED: src/components/sections/hero-pointer-overlay.tsx:159]` |
| `POINTER_QUERY` is declared once, in `hero-constants.ts` | `export const POINTER_QUERY = '(hover: hover) and (pointer: fine)'` `[VERIFIED: src/components/sections/hero-constants.ts:54]` |
| `NAV_HOVER_QUERY` is a **second, independent** declaration of the same string, in `header-constants.ts` | `export const NAV_HOVER_QUERY = '(hover: hover) and (pointer: fine)'` `[VERIFIED: src/components/sections/header-constants.ts:135]` — deliberate: *"the header owns its own contract rather than reaching across sections"* |
| The glow's background expression, verbatim | ``const GLOW_BACKGROUND = `radial-gradient(circle, color-mix(in oklab, var(--tertiary) ${GLOW_ALPHA_PERCENT}%, transparent) 0%, transparent ${HERO_GLOW.stopPercent}%)` `` `[VERIFIED: src/components/sections/hero-pointer-overlay.tsx:62]` |
| The glow's `overHero` ancestry selector | `document.querySelector('[data-hero-title-box]')?.closest('section') ?? null` `[VERIFIED: src/components/sections/hero-pointer-overlay.tsx:112]` |
| The overlay's teardown shape (the Strict Mode precedent) | three `useEffect`s, each returning a paired removal: `query.removeEventListener('change', onChange)`, `window.removeEventListener('pointermove', onPointerMove)`, `gsap.ticker.remove(tick)` `[VERIFIED: src/components/sections/hero-pointer-overlay.tsx:97-150]` |
| The low-end gate tokens | `export const RING_FPS_FLOOR = 50` / `export const RING_FPS_SAMPLE_MS = 1000` `[VERIFIED: src/components/sections/hero-constants.ts:57,60]` |
| The frame sample's arithmetic | `setRingReady(sampledFrames / (sampledMs / MS_PER_SECOND) >= RING_FPS_FLOOR)` `[VERIFIED: src/components/sections/hero-pointer-overlay.tsx:139]` |
| The layout's current mount | `<HeroPointerOverlay />` inside `<MotionProvider>`, after `{children}` `[VERIFIED: src/app/[locale]/layout.tsx:165-168]` |

### The implementation shape

**The 7-state machine.** A closed `as const` map keyed by the 7 names, each value `{ ringScale, dotOpacity, labelKey?, fill? }`, with `CURSOR_STATE_ATTR = 'data-cursor'` and `CURSOR_TARGET_SELECTOR = "a, button, [data-cursor='link']"` (the spec's `states[1].trigger` verbatim). Two **resolved defaults** the spec leaves open (both stated in the UI-SPEC, both defensible): `dotOpacity` is `0` for the three label-bearing states and `1` for `default`/`text` (a `--primary` dot on a 92% `--primary` disc measures **1.00:1** — an invisible mark); and the one spec-given duration/ease pair (`300ms` / `magnetic`, from `states[1]`) applies to **every** state scale change.

**The `quickTo` set.** One `gsap.quickTo(node, 'x', { duration, ease })` and one for `'y'` per moving node; a separate `quickTo` for `'scale'` and `'autoAlpha'` driven by the state change. The spec's ring lerp is **0.14** — GSAP's `quickTo` takes `duration`, not `lerp`, so the lerp is expressed as `gsap.quickTo(el, 'x', { duration: <the time constant>, ease: 'power3' })`; the honest reading is that `0.14` is the **per-frame approach fraction** and the equivalent `duration` must be derived and named, not guessed inline. **This is a real open item** — see §Open Questions Q1.

**The label reveal is a GSAP tween, not a CSS transition** — because `soft` has **no `css` member** `[VERIFIED: src/lib/motion/eases.ts:14-20 — `soft: { gsap: 'power1.out' }` only]`. `CURSOR_LABEL_EASE = 'soft'` is a registry key; `EASES['soft'].gsap` is the value. Its keys (`opacity`, `duration`, `ease`) are all allowlisted.

**The keys to hoist (D-04).** `CURSOR_TWEEN_KEYS = { x: 'x', y: 'y', scale: 'scale', autoAlpha: 'autoAlpha' }`, spread into every `quickTo`/`to` call. `autoAlpha` **is** on the allowlist (`phase-03-props.ts:98`), as are `x`, `y`, `scale` — but the hoist is still required, because D-04's rule is that **no literal key appears in a call**, and the probe's exception set is closed at two.

**The inversion check is three assertions, not a ratio** (the UI-SPEC's own shape): (1) source — the root's `className` contains `mix-blend-difference` and the phase's files contain **zero** per-section cursor CSS; (2) rendered, blend on — at three sampled scroll positions (one per `data-bg`), the root's computed `mix-blend-mode` is `difference`, the ring's `border-color` is non-transparent and its `opacity` is `1`, and `elementFromPoint` at the pointer returns an element whose `closest('[data-bg]')` is the expected surface; (3) rendered, blend **forced off** — the ring's computed `border-color` equals the `CURSOR_FALLBACK_BG` value for the surface under the pointer. Assertion (3) is what proves the fallback is a live branch rather than dead code.

**The mount gate.** `null` unless an **effect-resolved** `matchMedia(POINTER_QUERY)` matches **and** `usePrefersReducedMotion()` is false; `cursor: none` is applied to the app root inside the same media query. No SSR attribute → no hydration gate (unlike `magnetic-button.tsx`, whose wrapper always mounts because it carries `data-cv-top`). The cursor's first paint has no layer; it mounts one frame later. That is the `loading` state, and absence is its rendering.

**The low-end gate.** `CURSOR_FPS_FLOOR = 50` sampled over `CURSOR_FPS_SAMPLE_MS = 1000` on the shared ticker; a failing sample means the cursor **never mounts**. **These two tokens are transferred, not lost** — `fallbackMatrix.cursorSystem.lowEnd` is *"never mounts if frames < 50fps for 1s"* and its promise is about the **cursor system**; the hero ring was only its first carrier.

**The glow's re-parenting.** A child of the cursor root, `data-slot="cursor-glow"`, inside its **own** `overflow: hidden` wrapper (so the 520px glow offset by −260px clips at the viewport edge **without** the cursor root clipping — which would clip a label near an edge). The wrapper is a decorative inner element, not a shell root, so `CONVENTIONS.md:40`'s "shell root must not clip" does not reach it. Its `overHero` gate resolves from the **delegated pointer listeners**, never a per-frame hit-test.

## The 6 Handoffs

### The spec, read verbatim

`docs/mockup-spec.json` → `interactionArchitecture.sectionHandoff` — `[CITED: docs/mockup-spec.json interactionArchitecture.sectionHandoff]`:

- `mechanics.outgoing` = `{ scale: '1 -> 0.94', y: '0 -> -48px', blur: '0 -> 6px (desktop only)', darkenOverlay: '0 -> 0.35 (a ::after child, cheaper than filter)', origin: 'center top' }`
- `mechanics.incoming` = `{ from: 'y: 45-60vh', to: 'y: 0', ease: 'handoff', duration: 'scrubbed, 1 viewport of scroll per handoff' }`
- `mechanics.scrub` = `0.6`
- `mechanics.implementationChoice.recommended` = *"position: sticky; top: 0 per section + ScrollTrigger scrub: 0.6 driving only the transforms. Zero pin-spacing bugs, works with the existing -56px overlap CSS, cheapest to run."*
- `mechanics.implementationChoice.reason` = *"the CSS overlap (margin-top: -56px + z-index) and ScrollTrigger pin fight each other over spacing; sticky + transform keeps ONE source of truth for layout"*
- `mechanics.transitionBudget` = *"one ScrollTrigger per section, created once, invalidateOnRefresh: true"*
- `transitions` = 6 rows; the per-row divergences are `blur` (8 / 5 / 6 / 6 / 5 / 4), `darken` (0.35 / 0.4 / 0.35 / **0.6** / 0.3-ink / 0.25), `containerScale` (0.96 / 0.94 ×4 / 0.96), `y` (`-40px` on row 1 only), `incoming.from` (60 / 55 / 45 / — / 50 / 40 vh)
- `transitions[3]` (n=4) carries `incoming.reveal` = `"clip-path inset(100% 0 0 0) -> inset(0% 0 0 0) instead of translate"` and `extra[0]` = *"the last project card holds pinned one extra beat (pin length +15%) before the section yields"* — **the pin D-11 skips**
- `transitions[4]` (n=5) carries `extra[0]` = *"the timeline rail completes 62% -> 100% during the handoff (scrubbed)"* and `extra[1]` = *"the last timeline node pulses once (scale 1 -> 1.3 -> 1, 600ms)"*

### What exists today (verified this session)

| Fact | Evidence |
|---|---|
| Transition #1 is shipped and must not be rebuilt | `hero-seam.tsx` builds `gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: \`+=${SEAM.scrollSpanVh}%\`, scrub: SEAM.scrubS, invalidateOnRefresh: true, onUpdate } })` `[VERIFIED: src/components/sections/hero-seam.tsx:85-102]` |
| `SEAM`'s values | `{ containerScaleTo: 0.96, yPx: -40, incomingFromVh: 60, layersStaggerS: 0.04, scrubS: 0.6, scrollSpanVh: 100, darkenTo: 0.35, blurToPx: BLUR_CAP_PX, transformOrigin: 'center top', flashlightCollapseTo: 0 }` `[VERIFIED: src/lib/motion/tokens.ts:172-183]` |
| The blur cap and gate | `export const BLUR_CAP_PX = 6` / `export const BLUR_MIN_VIEWPORT_PX = 1024` `[VERIFIED: src/lib/motion/tokens.ts:118,121]` |
| The blur is hoisted, never a ternary inside the config | ``const blurFilter = blurPermitted ? `blur(${SEAM.blurToPx}px)` : 'none'`` `[VERIFIED: src/components/sections/hero-seam.tsx:126]` |
| The incoming panel's shape | `timeline.fromTo(sobre, { y: \`${SEAM.incomingFromVh}vh\` }, { y: 0, ease: EASES.handoff.gsap }, '<')` `[VERIFIED: src/components/sections/hero-seam.tsx:141-146]` |
| The section content triggers (unchanged) | `project-stack.tsx:87` `ScrollTrigger.create({ trigger: root, start: STACK_REVEAL_TRIGGER.start, once: true, onEnter })` `[VERIFIED: src/components/projects/project-stack.tsx:87-124]`; `gravity-box.tsx:865` the same shape for the box draw `[VERIFIED: src/components/skills/gravity-box.tsx:865-883]`; `timeline.tsx` a **config-form** `gsap.timeline({ scrollTrigger: { start: RAIL_FILL.start, end: RAIL_FILL.end, scrub: RAIL_FILL.scrub } })` `[VERIFIED: src/components/experience/timeline.tsx:148-152]` |
| `RAIL_FILL` | `{ scrub: 0.6, start: 'top 82%', end: 'bottom 20%' }` `[VERIFIED: src/components/experience/experience-constants.ts]` |
| The rail's 62%→100% obligation is explicitly Phase 8's | `export const RAIL_FILL_SAMPLE_PERCENT = 62` with the comment *"The spec's `transitions[4].extra[0]` … is Phase 8's (D-14, C10; §Spec conflicts #1)"* `[VERIFIED: src/components/experience/experience-constants.ts]` |
| `ScrollTrigger.create(` appears **twice** tree-wide today, both outside the phase's files | `src/components/projects/project-stack.tsx:87`, `src/components/skills/gravity-box.tsx:865` `[VERIFIED: codebase grep, this session]` |
| The shells are direct children of `<body>` (via a fragment), so a sticky shell's containing block spans the document | `page.tsx` returns `<>…</>` with the seven `<Section>` elements as siblings `[VERIFIED: src/app/[locale]/page.tsx:29-55]` |
| The shell root's class and inline style | `cn('relative w-full', isFirst ? 'min-h-[max(var(--hero-min-height),100svh)]' : 'min-h-svh', !isFirst && 'mt-[var(--section-overlap)]', !isFirst && 'rounded-t-[var(--radius-section-top)]', PADDING[…], SURFACES[…], className)` + `style={{ zIndex: shell.index }}` `[VERIFIED: src/components/sections/section.tsx:58-68]` |

### The two readings that do not reconcile — and the resolution

**The conflict, stated precisely.** The UI-SPEC says the mechanism is *"`position: sticky; top: 0` **per section**"*, then says *"the `sticky` mechanism requires the shells to stay `position: relative`"*, and then requires that under reduce *"**zero** shells carry an inline `position: sticky`, `top`, `zIndex` or `transform`"* — while `section.tsx:67` writes `style={{ zIndex: shell.index }}` on **every** shell, **unconditionally**, today.

Three of those four statements cannot all be true of the same element. A plan that copies the reduce clause verbatim produces a check that is RED on the current, correct tree.

**Recommended reading (satisfies all four constraints simultaneously):**

1. `section.tsx` keeps `relative w-full` and its inline `zIndex` — **unchanged** (satisfies "stay `position: relative`" and preserves the shell's `z-index` 1–7 contract).
2. The **handoff hook** writes `position: sticky; top: 0` **inline** on each of the **five outgoing shells** (2–6) at runtime, only when `reducedMotion` is false, and removes it on cleanup/revert. This is the same "raw style write, not a class" mechanism `hero-seam.tsx:96-99` already uses for `HERO_COLLAPSE_VAR`.
3. That yields: reduce → **zero** inline sticky/top ✓ (and the pre-existing `zIndex` is not new); no-JS → no sticky → the `sectionHandoff.noJs` cell *"static stack"* ✓; mobile → sticky + translate + darken, no blur ✓ (the `mobile` cell *"keep it, but drop blur (darken overlay only)"*).
4. **The reduce verification clause must be scoped** to the properties the handoff adds (`position`, `top`, `transform`), not to `zIndex`. **This is a required edit to the UI-SPEC's verification shape** and should be recorded as a plan-level deviation, not silently reinterpreted.

**The named alternatives, with their costs:**
- **A CSS class on the shell** (`sticky top-0` in `section.tsx` + a `motion-reduce:` reset, the `PROJECT_CARD_RESET_CLASS` precedent). Cheaper and no-JS-stable, but it makes sticky apply **with JavaScript disabled**, contradicting the `noJs` cell *"static stack"*, and it changes the shell primitive every earlier phase depends on.
- **A sticky wrapper inside each shell.** Preserves `section.tsx` verbatim, but adds a DOM level per shell (7 nodes) and the outgoing `transform` must then target the wrapper, which changes the `section[id]` ancestry `hero-seam.tsx:75` and `timeline.tsx` rely on.

**Recommended: the runtime-inline reading.** It is the only one that keeps the `noJs` cell, the reduce clause and `section.tsx`'s contract all true.

### The refresh hazard (the Phase 4 CR-01 lesson)

Adding `position: sticky` **changes layout**, and every existing trigger's recorded start/end was measured before it. The provider already owns the policy: `refreshTriggers()` → `ScrollTrigger.refresh(true)` (the **deferred, coalescing** form), called on `document.fonts.ready` and on each pending image's `load` `[VERIFIED: src/providers/motion-provider.tsx:43-45, 144-149]`, plus `ScrollTrigger.defaults(SCROLLTRIGGER_DEFAULTS)` with `invalidateOnRefresh: true` `[VERIFIED: src/lib/motion/tokens.ts:139-141]`. **The phase must not call `refresh()` itself** (`phase-03-raf.ts:110` pins the call to exactly one, in the provider) and must not add a second refresh path. The open risk: if the hook writes sticky **after** the provider's `fonts.ready` refresh, the trigger geometry is stale until the next refresh. Mitigation to name in the plan: apply sticky in the same commit as trigger creation, inside one `useGSAP` callback with `revertOnUpdate: true`, and let the provider's existing `invalidateOnRefresh` recomputation pick it up. **Flag as a rendered-read target**, not a source assertion.

### The reversal (criterion 3)

A scrubbed trigger has **no `toggleActions` play/reverse pair** — it is a pure function of scroll position, so a fast scroll-up runs the whole choreography backwards for free. `HANDOFF_TRIGGER = { start: 'top 82%', once: false }`. **Two gaps in the UI-SPEC's `HANDOFF_TRIGGER` that the plan must close:**
1. **No `end` is given.** `mechanics.incoming.duration` = *"scrubbed, 1 viewport of scroll per handoff"*, and `hero-seam.tsx` uses `end: '+=100%'` via `SEAM.scrollSpanVh`. Recommend `end: \`+=${HANDOFF_SCROLL_SPAN_VH}%\`` with `HANDOFF_SCROLL_SPAN_VH = 100`, mirroring the shipped #1 exactly.
2. **`start: 'top 82%'` is the *reveal* threshold, not a handoff start.** `hero-seam.tsx` uses `start: 'top top'` — i.e. the handoff begins when the outgoing section's top reaches the viewport top. `'top 82%'` would begin the yield while the section's top is still 82% down the viewport, which contradicts "the next panel rises over the current one". Recommend `start: 'top top'` for consistency with the shipped #1, and record the divergence from the UI-SPEC's literal.

### The trigger budget

**5 new triggers** (one per outgoing section 2–6) + `hero-seam.tsx`'s shipped #1 = 6 handoff triggers. Each section's own content trigger (`project-stack.tsx:87`, `timeline.tsx`'s rail, `gravity-box.tsx:865`) is **unchanged**. The `mechanics.transitionBudget` rule *"one ScrollTrigger per section"* is read as **one *handoff* trigger per section** — the only reading under which the earlier phases' carve-outs survive, and the reading D-12 mandates.

**Assertable:** `ScrollTrigger.getAll().length` grows by **exactly 5** across a full page pass, and `grep -c "ScrollTrigger.create("` over the phase's files is **1** (the hook's single call site, invoked 5 times).

## The Micro-interactions

### The 16-row audit

The spec's `interactionArchitecture.microInteractions` is an **array of 16 rows keyed by `id`** — read with `find(row => row.id === …)`, never a dotted lookup `[CITED: docs/mockup-spec.json interactionArchitecture.microInteractions]`.

| # | id | Trigger | Shipped by | Phase 8 action | Values (verbatim from the spec row) |
|---|---|---|---|---|---|
| 1 | `nav.item.hover` | nav link hover | Phase 7 | **assert only** | `underline: "scaleX 0 -> 1 from left, 1px"`, `label: "y 0 -> -1px"`, `0.22` / `ui` |
| 2 | `nav.indicator.slide` | nav hover / active change | Phase 7 | **assert only** | `transform: "translateX + width"`, `0.35` / `ui` / `css: "cubic-bezier(0.2, 0.8, 0.2, 1)"` |
| 3 | `magnetic.button` | pointer over a target | Phase 7 — **CV only** | **WIDEN to the closed 4-name set** | `translate: "(cursor - center) * 0.35"`, `scale: "1 -> 1.03"`, `0.2` / `magnetic`, `release: "power3.out back to 0"`, `targets: ["Baixar CV","contact buttons","project arrow","back to top"]` |
| 4 | `link.underline.reveal` | text link hover | **owed** | **IMPLEMENT** | `backgroundSize: "0% 1.5px -> 100% 1.5px"`, `offset: "4px"`, `0.3` / `entrance` — **mechanism substituted, see below** |
| 5 | `image.unmask` | in view once | **owed** | **IMPLEMENT** | `wrapper: "clip-path inset(0 0 100% 0) -> inset(0)"`, `inner: "scale 1.15 -> 1"`, `duration: "0.9 / 1.2"`, `entrance` |
| 6 | `image.hover` | project image hover | **owed** | **IMPLEMENT** | `inner: "scale 1 -> 1.04"`, `0.6` / `ui` |
| 7 | `card.hover` | project card hover | Phase 6 | **assert only** | `card: "y 0 -> -6px"`, `shadow: "deepen"`, `arrowCircle: "background ink, icon cream"`, `arrowIcon: "translate 4px x"`, `0.25` / `ui` |
| 8 | `pills.stagger` | card / job in view | Phase 6 | **assert only** | `y: "10 -> 0"`, `opacity: "0 -> 1"`, `0.5` / `ui` / `stagger 0.05` |
| 9 | `skillPill.highlight` | category pill click | Phase 5 — **the 0.4 dim only** | **IMPLEMENT the missing half** | `"matching tiles": "ring 2px cream + lift 4px, scale 1.06"`, `"others": "opacity 0.4, desaturate not needed (mono already)"`, `0.35` / `ui` |
| 10 | `tile.hover` | tile hover (not dragging) | Phase 5 — **the −2px lift only** | **IMPLEMENT the missing half** | `lift: "2px"`, `"label opacity": "0.72 -> 1"`, `0.2` |
| 11 | `timeline.node.focus` | job entry centred in viewport | Phase 6 | **assert only** | `node: "scale 1 -> 1.35"`, `company: "x 0 -> 4px"`, `0.4` / `ui` |
| 12 | `email.hover` | email link hover | Phase 6 | **assert only** | `borderBottom: "3px -> 5px"`, `letterSpacing: "+0.01em"`, `0.2` / `ui` (the letter-spacing is **not applied** — Phase 6 conflict #8) |
| 13 | `email.copy` | email click | **not built** | **out of scope** — POLISH-04, v2 | — |
| 14 | `backToTop` | the footer link | Phase 6 | **assert only** | `scroll: "lenis.scrollTo(0, duration 1.6)"`, `signature: "the section stack un-blurs in reverse as you pass back through it"`, `1.6` / `handoff` |
| 15 | `language.switch` | the PT-BR / EN toggle | Phase 7 | **assert only** | `activePill: "Flip 250ms"` (**substituted** — a shared-element transform transition, the recorded D-14 substitution), `content: "140ms cross-fade"` |
| 16 | `dock.theme.swap` | active section background change | Phase 7 | **assert only** | `surface: "background-color, color"`, `0.3` / `soft` |

**Ledger: 11 shipped (assert only) / 5 owed (implement) / 1 out of scope = 16.** ✓

### The grep-verified absences (this session)

| Absence | Command | Result |
|---|---|---|
| No `background-size` / `backgroundSize` anywhere in `src/` | `grep -rn "background-size\|backgroundSize" src/` | **0 hits** `[VERIFIED: codebase grep, this session]` |
| No `clip-path` in `sections/` (for images) / `projects/` / `experience/` | `grep -rn "clip-path\|clipPath" src/` | hits **only** in `entrance-screen.tsx` (the curtain's `clipPath: ENTRANCE.curtainClipTo`, an allowlisted tween key) and `ui/text-fill.tsx` (an SVG `<clipPath>` element) — **none** in the image slots `[VERIFIED: codebase grep, this session]` |
| No `1.04` image scale **owned by `image.hover`** | `grep -rn "1\.04" src/` | `globals.css:352` `--project-card-hover-image-scale: 1.04` — owned by **`card.hover`**; plus `hero-constants.ts:30` (the flashlight breath) and tile-icon path data `[VERIFIED: codebase grep, this session]` |
| The magnet is wired **only** in the CV affordance | `grep -rn "MAGNET_TARGETS" src/ scripts/` | `header-constants.ts:193` `export const MAGNET_TARGETS = ['cv-button'] as const` `[VERIFIED: src/components/sections/header-constants.ts:193]` |

**One correction to the CONTEXT's phrasing, worth carrying into the plan.** `08-CONTEXT.md`'s `## Specific Ideas` lists the owed rows as *"`image.hover` (no `1.04` image scale)"*. The scale **does** exist — `--project-card-hover-image-scale: 1.04` at `globals.css:352`, driven by `[data-project-card]:hover [data-card-image-inner]` at `globals.css:574-576` — but it is owned by `card.hover`'s **250ms** (`--card-hover-duration`), not by `image.hover`'s **600ms**. The owed work is therefore a **duration split**, not a new scale (UI-SPEC conflict #8). A plan that adds a second `1.04` rule would double-apply the transform.

### The exact mechanism for each owed row

**Row 4 — `link.underline.reveal`.** A 1.5px `currentColor` rule with `transform-origin: left` growing `scaleX(0 → 1)`, `4px` below the text, `0.3` / `entrance`. **Not a tween** (a `backgroundSize` tween would add a third violating file and turn `phase-03-props.ts` RED on correct code) and **not a `background-size` CSS transition** (a paint-only property on a hover path, breaching `performanceBudget.rules`' *"only transform / opacity / filter are animated"*). The CSS home is a capability-gated `@media (hover: hover) and (pointer: fine)` block in `globals.css`, beside the Phase 6 card-hover and email-hover blocks. **The targets must be enumerated**: the spec's trigger is *"text link hover"* — the shipped text links are the hero socials, the contact outline anchors, the back-to-top, and the project card arrows. Recommend a `data-link-underline` attribute on the chosen set, gated on `NAV_HOVER_QUERY`, and **name the set in the plan** (an unspecified target set is the `WINDOWS.md` entry-14 defect class). New CSS variables: `--link-underline-thickness: 1.5px`, `--link-underline-offset: 4px`, `--link-underline-duration: 300ms`, `--link-underline-ease: cubic-bezier(0.16, 1, 0.3, 1)`.

**Row 5 — `image.unmask`.** `wrapper` `clip-path: inset(0 0 100% 0) → inset(0)` at `0.9`; `inner` `scale 1.15 → 1` at `1.2`; ease `entrance`. **A GSAP tween** (`clipPath` **is** allowlisted at `phase-03-props.ts:101`). **It rides the section's existing `STACK_REVEAL_TRIGGER` timeline — it creates no trigger** (C10; `phase-06-projects.ts:370-377` enforces it). **The structural gap to close:** the unmask needs a persistent **wrapper** and **inner**, but today `data-card-image` and `data-card-image-inner` sit on the **placeholder div** only `[VERIFIED: src/components/projects/project-image-slot.tsx:52-60]` — when an image loads, the placeholder unmounts and both markers vanish. All four `imageUrl`s are `null` in the shipped payload so the placeholder is the only state, but the plan should move `data-card-image-inner` onto a **persistent** node (or make the outer div the wrapper) so the unmask and the hover scale have a target that survives a loaded image. Scope: the **project image slot only** — the Sobre portrait is recorded as **not taken** (UI-SPEC row 25).

**Row 6 — `image.hover`.** The **duration split** described above: `[data-card-image-inner]`'s transition moves from `var(--card-hover-duration)` to `var(--image-hover-duration)` (**600ms**), while the card's lift, arrow-colour and arrow-icon shifts keep `card.hover`'s 250ms. The visible consequence is recorded: the image now lags the card slightly — the spec's own intent. **`--image-hover-duration: 600ms`** is the new variable. Note the reduced-motion block at `globals.css:588-607` names `[data-card-image-inner]` and sets `transition-duration: var(--micro-hover-duration-reduced)` + `transform: none` — that block must keep covering the renamed duration.

**Row 9 — `skillPill.highlight`.** The missing half: matching tiles get a `2px` cream **ring** + `−4px` lift + `scale 1.06` at `0.35` / `ui`; non-matching tiles keep the shipped instant `0.4` dim. **The ring is an `outline`/border change, never a `--shadow-*`** — `01-UI-SPEC.md:482-492` closes the elevation set at three. **Phase 5's "Transition: None" is amended** to the spec's `0.35` / `ui` (UI-SPEC conflict #9), and the reduced-motion override keeps only the **ring** at 120ms (the lift and scale drop). **`skillPill.highlight` runs on mobile** — it is a **tap-driven state**, not a hover state (`microInteractions.skillPill.highlight.trigger` = `"category pill click"`), and the `mobile` cell is *"no hover states (tap = active)"*. The write site is `category-pills.tsx` (the `onSelect` path) and/or `gravity-box.tsx`'s existing `[activeCategoryId]` effect, which already writes the raw per-tile `style.opacity` `[VERIFIED: src/components/skills/gravity-box.tsx:~900 — "One effect over `[activeCategoryId]`, iterating the 27 tile roots and writing a raw `style.opacity`"]`. **No physics body is ever removed** (the row's own `answer` field).

**Row 10 — `tile.hover`.** The missing half: the label's `opacity 0.72 → 1` at `0.2`. The resting `0.72` already exists as `--tile-label-opacity`, read by the label span `[VERIFIED: src/components/skills/skill-tile.tsx:77 — <span className="text-mono-tiny opacity-[var(--tile-label-opacity)]">]`. **`TILE_HOVER_LABEL_OPACITY = 1` is the only new number** — "one home, not two". Gated on `NAV_HOVER_QUERY`. The tile is `aria-hidden` and never focusable, so no focus path exists.

**Row 3 — `magnetic.button` site-wide.** The closed 4-name set `['cv-button', 'contact-actions', 'project-arrow', 'back-to-top']`. **Three real implementation hazards the UI-SPEC does not name:**
1. **`magnetic-button.tsx:112` hardcodes `data-cv-top`** `[VERIFIED: src/components/magnetic-button.tsx:112]`, and `phase-07-header.ts:653-654` asserts each **prerendered document** carries `data-cv-top` `[VERIFIED: scripts/probe/phase-07-header.ts:653-654]`. If the same component is reused at all four sites, `data-cv-top` must become a **prop** (present only on the CV instance) — or `globals.css:712`'s `[data-dock-state='docked'] [data-cv-top]` rule would hide three unrelated targets when docked, and `globals.css:723`'s `[data-cv-top] [data-nav-item]::before` rule would apply where it has no business.
2. **The wrapper's CSS `transition` is `[transition:transform_var(--magnet-duration)_var(--magnet-ease)]`** `[VERIFIED: src/components/magnetic-button.tsx:114]` — a utility that composes fine at four sites, but each new site must not itself carry a `transition-*` utility that would fight it.
3. **The magnet's own probe pins its shape** (`one matchMedia`, `NAV_HOVER_QUERY`, `usePrefersReducedMotion()`, paired listeners, `.style.transform`, `MAGNET_STRENGTH`, `EASES[MAGNET_RELEASE_EASE]`, no field visual) `[VERIFIED: scripts/probe/phase-07-header.ts:760-799]`. Widening the target set must not change any of those.

### The rules binding every row

- **Gate:** every hover-driven row is gated on `(hover: hover) and (pointer: fine)` — `NAV_HOVER_QUERY` / `POINTER_QUERY`, re-exported, never retyped.
- **Animated properties:** `transform`, `opacity`, `filter` (plus `clipPath` where the row names it). **No `width` / `height` / `top` / `left` tween-config key.**
- **Tween keys:** hoisted and **spread** (D-04). `backgroundSize`, `backgroundColor`, `color` are not on the allowlist.
- **New triggers:** **zero.** Rows 4, 5, 6, 9 and 10 are CSS transitions, an addition to an existing timeline, or an existing element's own state.
- **`will-change`:** only for an active tween's duration, removed on complete **and** interrupt.
- **Reduced motion:** the **colour / underline / ring** changes survive at `--micro-hover-duration-reduced` (120 ms); the transform, scale and unmask parts are dropped.

## The Hardening Reads

### The spec, read verbatim

`docs/mockup-spec.json` → `interactionArchitecture.performanceBudget` — `[CITED: docs/mockup-spec.json interactionArchitecture.performanceBudget]`:

- `frameBudget` = *"8ms main-thread per frame; target 60fps on a mid-tier Android"*
- `jsBudget` = *"motion layer <= 60KB gz total (Lenis 3KB + GSAP core + tree-shaken plugins)"*
- `rules[2]` = *"blur is desktop-only (>=1024px) and capped at 6px; mobile uses the darken overlay"*
- `rules[4]` = *"one ScrollTrigger per section; invalidateOnRefresh: true; ScrollTrigger.refresh() after fonts + images"*
- `rules[9]` = *"avoid content-visibility: auto on sections — it interferes with ScrollTrigger measurement"*
- `instrumentation[0]` = *"a ?debug=1 flag that overlays fps + active ScrollTriggers + physics body count"*
- `instrumentation[1]` = *"Lighthouse targets: LCP < 2.0s, CLS < 0.05, INP < 200ms"*
- `instrumentation[2]` = *"verify on a throttled 4x CPU / slow 4G profile before shipping"*

`qaChecklist` (12 rows) is the phase's human-verification surface — rows 1, 4, 5, 8, 9, 10, 12 map directly onto the eight ROADMAP success criteria `[CITED: docs/mockup-spec.json interactionArchitecture.qaChecklist]`.

### Lighthouse on a throttled 4× CPU / slow-4G profile

**The environment, measured this session:**

| Fact | Evidence |
|---|---|
| `lighthouse` is **not installed** | `npx --no-install lighthouse --version` → *"npm error npx canceled due to missing packages and no YES option: [\"lighthouse@12.8.2\"]"* `[VERIFIED: shell, this session]` |
| Chrome **is** on the host | `C:/Program Files/Google/Chrome/Application/chrome.exe` exists `[VERIFIED: shell, this session]` |
| Edge **is** on the host | `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe` exists `[VERIFIED: shell, this session]` |
| Playwright 1.64.1 is a devDependency and its Chromium is installed | `npx --no-install playwright --version` → `Version 1.64.1`; `%LOCALAPPDATA%/ms-playwright/chromium-1248` exists `[VERIFIED: shell, this session]` |
| Node | `v22.16.0` `[VERIFIED: shell, this session]` |

**The command shape.** Lighthouse's **default preset is the mobile emulation** — 4× CPU throttling, ~150 ms RTT, ~1.6 Mbps throughput — which is exactly `instrumentation[2]`'s *"throttled 4x CPU / slow 4G profile"*. So:

```bash
# Against a production build (`npm run build && npx next start -p <PORT>`), per locale.
npx --yes lighthouse@12 http://localhost:<PORT>/en \
  --only-categories=performance \
  --output=json --output-path=./08-lighthouse-en.json \
  --chrome-flags="--headless=new --no-sandbox" \
  --chrome-path="C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
```
Then read `audits['largest-contentful-paint'].numericValue`, `audits['cumulative-layout-shift'].numericValue` and `audits['interaction-to-next-paint'].numericValue` (or `metrics.interactive`).

**The INP hazard — the single most likely unsatisfiable clause in the UI-SPEC.** Lighthouse is a **lab** tool. INP needs either field data (CrUX, unavailable for `localhost`) or **observable interactions** in the trace. A page that is merely loaded and scrolled frequently yields `interaction-to-next-paint` = `null`, and the UI-SPEC's row 42 requires *"all **three** Lighthouse metrics for **both** locales"*. Two honest routes, both of which the plan should name:
1. **Script a real interaction** before/inside the run so an `event` entry exists (e.g. a Playwright `page.click()` on a nav item, then read `PerformanceObserver` `event` entries with `interactionId` and take the worst). This is a **Playwright** read, not a Lighthouse one, and it is the more truthful measurement of the phase's own surfaces (the cursor, the magnet, the handoffs are all interaction-driven).
2. **Record `not-taken: <reason>`** — which the UI-SPEC's own row 40 explicitly permits: *"`phase-08-perf` requires each read to carry either a value **or** an explicit `not-taken: <reason>` field, and rejects an empty string."* The Phase 7 precedent is exactly this (the OG-image read, `WINDOWS.md` entry 19): a read that cannot be taken is recorded **as a falsification with its limit named**, never smoothed into a pass.

**Recommendation:** run Lighthouse for LCP and CLS (both are reliably available), and take **INP from a scripted Playwright interaction trace**. If the trace yields no `event` entry either, record `not-taken` with the reason. Do **not** invent a number.

### Carrying the ~60 fps and ≥45 fps numbers honestly

**The Phase 5/6 lesson, verbatim:** Phase 5's M-9 recorded *"**17.53 ms** mean frame delta against the **22.2 ms** budget, with the unthrottled 60 Hz control reported beside it because this Chromium build's frame source is cadence-capped"* `[CITED: .planning/STATE.md:379-383]`. The lesson is that a **frames-per-second** figure on a cadence-capped headless Chromium is a statement about the *display*, not about the *page*. The honest framing — and the one Phase 5 established — is **main-thread capacity**: a **frame-delta** budget.

| Read | Threshold as a frame delta | Where the number comes from |
|---|---|---|
| R2 — the handoffs | **≤ 16.7 ms** mean frame delta during a scripted pass through all 6 seams | `HANDOFF_FPS_FLOOR = 60` → `1000/60` (a **coined criterion threshold**, never presented as a spec value — UI-SPEC conflict #17) |
| R3 — the physics | **≤ 22.2 ms** mean frame delta during a grab-and-throw | `FPS_FLOOR = 45` `[VERIFIED: src/components/skills/skills-constants.ts:125]` → `1000/45` |
| R6 — the frame budget | **≤ 8 ms** main-thread per frame | `performanceBudget.frameBudget` |

Both fps reads are sampled from the **existing `?debug=1` overlay's `fps` figure** (`phase-03-debug.ts` locks the readout count at 3; the handoff fps and the physics fps are the **same** `fps` figure sampled under two conditions). The recorded value is asserted by `phase-08-perf.ts` against the threshold constant — which is what gives `FPS_FLOOR` its **first code consumer** and closes `WINDOWS.md` entry 18.

### `WINDOWS.md` dispositions

Read verbatim from `.planning/WINDOWS.md` this session. Frontmatter today: `open_count: 6`, `waived_count: 1`, `fixed_count: 12`, `total_count: 19`.

| Entry | Kind / file | Disposition this phase |
|---|---|---|
| **4** — the boundary's hardcoded `'Try again'` label (`src/app/[locale]/error.tsx:44`, `status: open`) | `stub` | **STAYS OPEN.** 07-05 left it open by disposition (b), and the escalation (wrapping `phase-02-boundary.ts`'s two `createElement(ErrorBoundary, …)` calls in `NextIntlClientProvider`) is a **committed-pin amendment for one string** that no Phase 8 requirement names. Phase 8's I18N surface is the 3 `cursor.*` keys only. **Do not close it, do not silently drop it** — the residual is already counted (`phase-07-i18n boundaryLiterals 3 boundaryImports 0`). |
| **18** — `FPS_FLOOR` declared but unconsumed (`src/components/skills/skills-constants.ts`, `status: open`) | `stub` | **CLOSES THIS PHASE.** `phase-08-perf.ts` reads `FPS_FLOOR` from `skills-constants.ts` and compares the recorded physics minimum to it. Its sibling clause — `DPR_CAP` — is recorded as **deliberately unapplied** (no rendering subject; the implementation renders DOM transforms, never a canvas) `[VERIFIED: src/components/skills/skills-constants.ts:127-135]`. Closing entry 18 requires a **`reason`** naming both halves. |
| **15** — the entrance counter's measured `letter-spacing` 1.92px vs −1.536px (`src/components/ui/number-ticker.tsx`, `status: open`) | `deviation` | **STAYS OPEN.** `src/components/ui/` must stay **byte-untouched** (C11), and the deviation is a `extendTailwindMerge` scope limit, not a Phase 8 surface. |
| **19** — the OG image cannot render on Windows (`next@15.2.4`'s `@vercel/og` builds an invalid `file:` URL; both OG routes answer **HTTP 500**), `status: open` | `unmet-truth` | **STAYS OPEN — and it constrains the hardening reads.** It is the *precedent* for recording an untakeable read as a falsification. It also means **any** read that touches `/en/opengraph-image` or `/pt-BR/opengraph-image` is still blocked; the Lighthouse run must not treat the OG 500 as a page failure (it is a separate route, not a page asset — the documents carry `og:image` as metadata, which Lighthouse does not fetch). |
| 2, 3 (phase 2) | `deviation` / `unrun-verify` | Not Phase 8 surfaces. **Untouched.** |
| 5 (phase 2, `waived`), 1, 6–14, 16, 17 | `fixed` / `waived` | Already resolved. **Untouched.** |

**Net: this phase closes exactly one entry (18) and holds four open (2, 3, 4, 15, 19 — of which 4, 15 and 19 are the live ones).** Note the ledger's own operational limit: `gsd_run`/`gsd-tools` is **not** on `PATH` in this environment, so the `windows append` / `windows fixed` verbs are unavailable and the ledger must be edited with the scoped `Edit` tool — the reason Phase 7 recorded in the ledger itself `[CITED: .planning/STATE.md:95-96]`. (The `gsd-tools.cjs` **shim** is reachable by absolute path at `C:/Users/mhenr/.config/opencode/gsd-core/bin/gsd-tools.cjs` — verified this session — so the verbs **are** usable via `node <path> windows fixed 18 "<reason>"`.)

## The Final-Phase Completeness Question

**Is there anything the milestone's 59 v1 requirements need that no phase has yet delivered?**

The traceability table in `REQUIREMENTS.md` leaves **exactly nine** requirements `Pending`, all mapped to Phase 8 `[VERIFIED: .planning/REQUIREMENTS.md:159-205]`: `MOTION-02`, `MOTION-05`, `MOTION-06`, `CURSOR-01`, `CURSOR-02`, `CURSOR-03`, `QUALITY-04`, `QUALITY-05`, `QUALITY-06`. Every other requirement is `Complete`. **Coverage: 59 total / 59 mapped / 0 unmapped.**

The three **engineering standards** and their closure status:

| ID | Requirement | Closed here? | How |
|---|---|---|---|
| **QUALITY-04** | Accessibility — semantic headings per section, decorative layers `aria-hidden`, 44px targets, keyboard-reachable nav and cards, visible focus | **YES** — verified, not newly built | The 44px floor is **already in tree at 12 sites** (`grep -rn "touch-target" src/` — `download-cv-button.tsx:67`, `language-switcher.tsx:111`, `card-arrow.tsx:21`, `about-cta.tsx:47`, `back-to-top.tsx:52`, `contact-cv-action.tsx:34`, `contact.tsx:103`, `navbar-link.tsx:142`, `category-pills.tsx:74`, plus `globals.css:284,388`) `[VERIFIED: codebase grep, this session]`. The phase adds **no interactive element** (the cursor is decorative and `pointer-events: none`), so A4 is a **whole-page computed assertion**, not new construction. The new work is the **five `aria-hidden` sites** on the cursor files and the tab-order read. |
| **QUALITY-05** | Responsive — no horizontal overflow at 320px and headings never collide with the timeline rail | **YES** — rendered read | D-14's `scrollWidth` 320 / `overflow-x: visible` / `overflow-wrap: anywhere` read, plus the 6 seams sampled at 320px. The cursor cannot overflow: a `fixed inset-0` layer never contributes to `document.documentElement.scrollWidth`. |
| **QUALITY-06** | Performance — LCP < 2.0s, CLS < 0.05, INP < 200ms; physics holds ≥45fps under 4× CPU throttle | **YES** — rendered read + Lighthouse | See §The Hardening Reads. The **INP availability caveat** is the one honest qualification. |

**What no phase has delivered, and Phase 8 does not either (correctly):** `EDUC-01`, `GHMT-01`, `LIVE-01`, `POLISH-01`…`POLISH-05` — all v2, all listed under `## Deferred (v2 — not phased)` `[VERIFIED: .planning/REQUIREMENTS.md:111-130]`. **`email.copy` is the one to watch:** it is `microInteractions[13]`, it sits inside MOTION-05's "all 16 micro-interactions", and it is **deliberately out of scope** (POLISH-04, v2). MOTION-05's audit therefore reads **15 built/asserted + 1 explicitly deferred**, and the plan must state that so the requirement's closure is a recorded scope decision rather than an omission. The UI-SPEC already does this (its row 25 asserts `email.copy` has no implementation site).

**One cross-phase hand-off this phase must not silently absorb.** STATE records two hand-offs *for* Phase 8: (1) entry 19 blocks any OG-image read on Windows; (2) *"the theme tween's cross-fade endpoints are equal on this tree (07-02's recorded stub) and the toggle's label cross-fade is declared with equal endpoints (07-03's), so a real cross-fade needs either a literal colour key (banned by the props probe) or a two-phase class application — a contract-level choice, not an executor one."* `[CITED: .planning/STATE.md:98-101]`. Hand-off (2) touches `dock.theme.swap` (micro-interaction row 16), which Phase 8 **asserts only**. The plan should record it as a **known, accepted limit** (the endpoints are equal, so the cross-fade is a no-op) rather than "fix" it — fixing it means either a banned literal colour key or a new two-phase mechanism, both of which are contract changes outside this phase's nine requirements.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---|---|---|---|
| Smooth pointer follow with a lag | A hand-rolled `requestAnimationFrame` loop + exponential smoothing | `gsap.quickTo` on the shared `gsap.ticker` | `requestAnimationFrame(` is banned src-wide (`phase-03-raf.ts:114-119`, re-asserted by `phase-04-hero.ts:465-475`), and a second loop duplicates the provider's one frame source |
| Cross-background cursor contrast | Per-section CSS colour toggles | `mix-blend-mode: difference` on the root | The spec's `inversion.why` is explicit that the identity has exactly 3 backgrounds and difference makes all three work with **zero** per-section CSS |
| A magnetic hover | A per-target listener pair + manual transform math | The shipped `magnetic-button.tsx` wrapper, reused | It already has the one `matchMedia`, the paired listeners, the raw style write, the registry-keyed release and the `data-cv-top` contract |
| A scroll-driven handoff | `ScrollTrigger pin: true` + manual pin-spacing compensation | `position: sticky; top: 0` + a scrubbed trigger | The spec's `implementationChoice.reason` is explicit that pin fights the −56px overlap |
| An underline reveal | A `background-size` tween or transition | A `scaleX(0→1)` rule on a 1.5px pseudo-element | `backgroundSize` is off the allowlist and a `background-size` transition breaches the "transform/opacity/filter only" rule |
| An in-view unmask | A new `ScrollTrigger` in the projects section | Adding tweens to the existing `STACK_REVEAL_TRIGGER` timeline | `phase-06-projects.ts:370-377` locks the section's trigger count at exactly 1 |
| A reduced-motion override | A second `@media (prefers-reduced-motion: reduce)` block | Writing inside `globals.css:476`'s existing belt | `phase-03-raf.ts:479-480` asserts the head appears exactly once |
| A cursor state lookup | Interpolating `data-cursor`'s value into a class name or selector | A closed literal-keyed map lookup | The `section.tsx` `SURFACES` precedent (T-1-05): the attribute value is never interpolated into a class name |
| A Lighthouse runner | A hand-rolled LCP/CLS/INP observer as the *primary* read | `npx --yes lighthouse@12` with the default mobile preset | It is the spec's own tool (`instrumentation[1]`); a hand-rolled observer is the *secondary* read for INP only |

**Key insight:** in this codebase almost every "build it" temptation is already a shipped, probe-pinned mechanism in an *uncharged* directory. The phase's job is composition and verification, and the highest-value work is **knowing which of the 28 probes a composition moves** — not writing new machinery.

## Common Pitfalls

### Pitfall 1: Amending one probe and leaving its sibling clause RED
**What goes wrong:** The plan widens `MAGNET_TARGETS` to the spec's 4 names and amends `phase-07-header.ts:735-739`. The suite is still RED, because `:746-751` fails arithmetically at `4 >= 4`.
**Why it happens:** The UI-SPEC's conflict #10 names one clause; the file carries two.
**How to avoid:** Grep the amending probe for **every** occurrence of the symbol (`grep -n "MAGNET_TARGETS" scripts/probe/phase-07-header.ts` → 5 lines across 2 clauses) before writing the amendment.
**Warning signs:** `npm run probe` RED immediately after a "correct" amendment.

### Pitfall 2: Treating the `phase-04-hero.ts` amendment as a three-bullet edit
**What goes wrong:** The overlay-file clause is repointed and the `HERO_RING`/`RING_FPS_*` clauses retired, but the four `HERO_GLOW` needles in `surfaceTokens` (`sizePx: 520`, `alpha: 0.22`, `offsetPx: -260`, `stopPercent: 70`) are still read out of `hero-constants.ts` — which no longer declares them.
**Why it happens:** `surfaceTokens` is a single array mixing glow and ring needles; the UI-SPEC's bullet (c) says the export-list clause "gains nothing".
**How to avoid:** Split `surfaceTokens` (glow → `cursor-constants.ts`, ring → retired) in the same commit.
**Warning signs:** `phase-04-hero` RED with *"hero-constants.ts does not declare the spec's cursor and stillness tokens: the glow size …"*.

### Pitfall 3: A `ScrollTrigger.create(` under `src/components/projects/` or in `gravity-box.tsx`/`skills.tsx`
**What goes wrong:** The unmask or the highlight gets its own trigger; two committed probes turn RED.
**Why it happens:** A new in-view effect "feels like" it needs a trigger.
**How to avoid:** Add the tweens to the existing `onEnter` timeline.
**Warning signs:** *"the projects section's new-ScrollTrigger budget is exactly one, measured 2"*.

### Pitfall 4: A second reduced-motion media head
**What goes wrong:** A new `@media (prefers-reduced-motion: reduce)` block is appended for the cursor/link/highlight overrides.
**Why it happens:** Copying the Phase 6 email-hover override shape without noticing it was written capability-first precisely to avoid this.
**How to avoid:** Every new override goes **inside** `globals.css:476`'s block. The Phase 6 precedent writes the *three*-condition form `@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: reduce)` for hover rows `[VERIFIED: src/globals.css:588,631]`.
**Warning signs:** `phase-03-raf` RED with *"the reduced-motion belt media query … expected exactly 1"*.

### Pitfall 5: The `quickTo` `lerp` ↔ `duration` unit mismatch
**What goes wrong:** `gsap.quickTo(el, 'x', { lerp: 0.14 })` — or `duration: 0.14` — is written because the spec says "lerp 0.14".
**Why it happens:** `quickTo` accepts **both** `duration` and `lerp`; the spec's number is an approach fraction, and treating it as seconds produces a nearly instant ring.
**How to avoid:** Name the value once in `cursor-constants.ts` and assert it against the spec's string; see §Open Questions Q1.
**Warning signs:** The ring snaps to the pointer with no trail, or trails a full second behind.

### Pitfall 6: `position: sticky` written after the trigger is created, with no refresh
**What goes wrong:** Sticky changes layout, the triggers' recorded geometry goes stale, and the handoffs fire at the wrong scroll positions until the next `fonts.ready`/image refresh.
**Why it happens:** `sticky` is a layout change and `ScrollTrigger` measured before it.
**How to avoid:** Write sticky and create the trigger inside one `useGSAP` callback with `revertOnUpdate: true`, and rely on the provider's `invalidateOnRefresh` recomputation. **Never** call `refresh()` from the phase.
**Warning signs:** A handoff that starts a viewport late on first load but is correct after a resize.

### Pitfall 7: A `transform` or `overflow: hidden` on a shell root
**What goes wrong:** Every sticky descendant breaks.
**Why it happens:** "Scale the section" reads as "put the transform on the section".
**How to avoid:** The −56px overlap stays `mt-[var(--section-overlap)]` and the shell root never clips. Note that a `transform` on a shell is exactly what `hero-seam.tsx` **does** do (it scales `hero`) — but the hero is **not** a sticky section, so it is safe there and unsafe for 2–6.
**Warning signs:** The handoffs work on the hero seam and not on the others.

### Pitfall 8: `data-cv-top` leaking onto the three new magnet targets
**What goes wrong:** `globals.css:712`'s `[data-dock-state='docked'] [data-cv-top] { opacity: 0; visibility: hidden }` hides the contact buttons, the project arrow and the back-to-top whenever the dock is docked; `globals.css:723`'s `[data-cv-top] [data-nav-item]::before` rule applies where it has no business.
**Why it happens:** `magnetic-button.tsx:112` hardcodes the attribute.
**How to avoid:** Make `data-cv-top` a **prop** (present only on the CV instance) and assert the prerendered documents still carry exactly one.
**Warning signs:** Three targets vanish on scroll past 80px.

### Pitfall 9: Reading a Lighthouse INP that does not exist
**What goes wrong:** `audits['interaction-to-next-paint'].numericValue` is `null`; the read is recorded as `0` or omitted, and `phase-08-perf` either fails or passes on a fabricated number.
**Why it happens:** INP needs field data or observable interactions; a lab run on a static page has neither.
**How to avoid:** Take INP from a scripted Playwright interaction trace, or record `not-taken: <reason>` (row 40's own provision).
**Warning signs:** An INP of `0` or `null` in the JSON, or a metric that appears for one locale and not the other.

### Pitfall 10: `data-card-image-inner` on a node that unmounts
**What goes wrong:** The hover scale and the unmask lose their target as soon as an image loads (today the markers sit on the placeholder, which unmounts on `onLoad`).
**Why it happens:** The placeholder is the shipped state, so the latent gap is invisible in every read so far.
**How to avoid:** Put the inner marker on a persistent node.
**Warning signs:** `[data-card-image-inner]` count 0 after an image loads.

## Code Examples

### The delegated state machine (the shape to build)

```tsx
// Source: docs/mockup-spec.json interactionArchitecture.cursorSystem.states[1].trigger
//   "a, button, [data-cursor='link']"
// Source: docs/mockup-spec.json interactionArchitecture.cursorSystem.performance
//   "position fixed, pointer-events none, transform translate3d, one quickTo loop on gsap.ticker;
//    never setState on mousemove"
const CURSOR_STATE_ATTR = 'data-cursor'
const CURSOR_TARGET_SELECTOR = "a, button, [data-cursor='link']"
const CURSOR_TWEEN_KEYS = { x: 'x', y: 'y', scale: 'scale', autoAlpha: 'autoAlpha' } as const

const onPointerOver = (event: PointerEvent) => {
  const hit = (event.target as Element | null)?.closest(CURSOR_TARGET_SELECTOR)
  if (!hit) return
  const declared = hit.closest(`[${CURSOR_STATE_ATTR}]`)?.getAttribute(CURSOR_STATE_ATTR)
  // A closed literal lookup — the value is never interpolated into a selector or a class name
  // (the `section.tsx` SURFACES precedent, T-1-05).
  const next = isCursorStateName(declared) ? declared : CURSOR_STATES.default.name
  applyState(next)
}

const applyState = (name: CursorStateName) => {
  const state = CURSOR_STATES[name]
  ringScaleTo.current?.(state.ringScale)                       // quickTo, 0.3 / 'magnetic'
  dotAlphaTo.current?.(state.dotOpacity)                       // quickTo, 0.3 / 'magnetic'
  labelRef.current && gsap.to(labelRef.current, {
    ...CURSOR_TWEEN_KEYS,                                      // D-04: spread, never a literal key
    autoAlpha: state.labelKey ? 1 : 0,
    duration: CURSOR_LABEL_DURATION_S,
    ease: EASES[CURSOR_LABEL_EASE].gsap,                       // 'soft' → 'power1.out'
  })
}
```

### The handoff hook's per-transition shape

```tsx
// Source: src/components/sections/hero-seam.tsx:85-146 (the shipped transition #1, mirrored)
// Source: docs/mockup-spec.json interactionArchitecture.sectionHandoff.mechanics
useGSAP(
  () => {
    if (reducedMotion) return                                    // no trigger under reduce (the cell verbatim)
    const outgoing = document.getElementById(row.fromId)
    const incoming = document.getElementById(row.toId)
    if (!outgoing || !incoming) return

    // The sticky the mechanism needs — a raw style write, so `section.tsx` keeps `relative`
    // and the no-JS / reduced-motion paths never see it.
    outgoing.style.position = 'sticky'
    outgoing.style.top = '0'

    const blurFilter = blurPermitted ? `blur(${row.blurPx}px)` : 'none'   // hoisted, never a ternary in the config
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: outgoing,
        start: HANDOFF_TRIGGER.start,                            // 'top top' — mirrors the shipped #1
        end: `+=${HANDOFF_SCROLL_SPAN_VH}%`,                     // "1 viewport of scroll per handoff"
        scrub: HANDOFF_MECHANICS.scrubS,                         // 0.6 — a scrubbed trigger reverses for free
        invalidateOnRefresh: true,
      },
    })
    timeline.to(outgoing, {
      scale: row.scaleTo, y: HANDOFF_MECHANICS.yTo,
      transformOrigin: HANDOFF_MECHANICS.origin, filter: blurFilter,
    })
    timeline.fromTo(row.darkenNode, { opacity: 0 }, { opacity: row.darkenTo }, '<')
    if (row.clipPath) {
      timeline.fromTo(incoming, { ...HANDOFF_CLIP_PATH }, { ...HANDOFF_CLIP_PATH_TO }, '<')
    } else {
      timeline.fromTo(incoming, { y: `${row.incomingFromVh}vh` }, { y: 0, ease: EASES.handoff.gsap }, '<')
    }
    return () => { outgoing.style.removeProperty('position'); outgoing.style.removeProperty('top') }
  },
  { dependencies: [reducedMotion, blurPermitted], revertOnUpdate: true },
)
```

### The three-assertion inversion check (rendered)

```ts
// Source: 08-UI-SPEC.md §3c "The mechanism, and its measurable check"
// (1) source
expect(cursorRoot.className).toContain('mix-blend-difference')
// (2) rendered, blend ON — one sample per data-bg value
expect(await cursorRoot.evaluate((el) => getComputedStyle(el).mixBlendMode)).toBe('difference')
expect(await ring.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
expect(await page.evaluate(([x, y]) =>
  document.elementFromPoint(x, y)?.closest('[data-bg]')?.getAttribute('data-bg'),
  [pointer.x, pointer.y])).toBe(expectedSurface)
// (3) rendered, blend FORCED OFF — proves the fallback is a live branch, not dead code
await cursorRoot.evaluate((el) => (el.style.mixBlendMode = 'normal'))
expect(await ring.evaluate((el) => getComputedStyle(el).borderTopColor))
  .toBe(CURSOR_FALLBACK_BG[expectedSurface])   // --primary | --primary | --primary-foreground
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|---|---|---|---|
| `ScrollTrigger pin: true` for section handoffs | `position: sticky; top: 0` + a scrubbed trigger | The spec's own `implementationChoice` (pre-Phase-1) | Zero pin-spacing bugs; works with the existing −56px overlap; one source of truth for layout |
| Per-section cursor CSS for contrast | `mix-blend-mode: difference` on one root | The spec's `inversion.why` | Zero per-section CSS; three backgrounds handled by construction |
| `Flip` for the dock morph | A CSS `transition` on the nav node | Phase 7 D-01 (recorded substitution) | No plugin; `phase-03-raf.ts:97`'s plugin set stays `{ScrollTrigger, SplitText}` |
| `DrawSVGPlugin` for the box draw | A plugin-free `stroke-dashoffset` tween | Phase 5 D-07 | 2,210 B gz not spent |
| `MotionPathPlugin` for the hero drift | A looping two-axis `x`/`y` tween | Phase 4 D-08 | 9,690 B gz not spent; the plugin is registered nowhere |
| `@tanstack/react-query` for the data layer | Server Components + `React.cache()` | Phase 2 | No provider mount, no client cache, no hydration boundary |
| `backgroundSize` for an underline reveal | `scaleX(0→1)` on a 1.5px pseudo-element | This phase (conflict #1) | Keeps the props probe's closed allowlist intact |

**Deprecated / outdated in this tree:**
- `src/components/sections/hero-pointer-overlay.tsx` — **deleted this phase.** Its own doc comment already declares it *"the interim home, not a second cursor system"* `[VERIFIED: src/components/sections/hero-pointer-overlay.tsx:37-41]`.
- `HERO_RING`, `RING_FPS_FLOOR`, `RING_FPS_SAMPLE_MS` in `hero-constants.ts` — retired / renamed.
- `MAGNET_TARGETS = ['cv-button']` — widened.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `position: sticky` is written **inline at runtime** by the handoff hook (the recommended reading that reconciles the UI-SPEC's four statements) | §The 6 Handoffs | If the intent is a CSS class, the no-JS cell ("static stack") is contradicted and `section.tsx` changes for every earlier phase |
| A2 | The 5 handoff triggers use `start: 'top top'` and `end: '+=100%'`, mirroring the shipped `hero-seam.tsx`, rather than the UI-SPEC's literal `start: 'top 82%'` with no `end` | §The 6 Handoffs | If `'top 82%'` is intended, the yield begins while the outgoing section is still 82% down the viewport and the "next rises over the current" read breaks |
| A3 | `quickTo`'s `duration` equivalent for the ring's spec lerp `0.14` must be **derived and named**, not guessed | §The Cursor, Q1 | A wrong value makes the ring snap (no trail) or lag a second behind |
| A4 | INP is **not** reliably available from a Lighthouse lab run on this page, so it is taken from a scripted Playwright trace or recorded `not-taken` | §The Hardening Reads | If assumed available and it is not, `phase-08-perf` either fails or passes on a fabricated number |
| A5 | The fps figures are carried as **frame-delta budgets** (≤16.7 ms / ≤22.2 ms), not display frame rates | §The Hardening Reads | Recording a frames-per-second figure on a cadence-capped headless Chromium measures the display, not the page (the Phase 5 lesson) |
| A6 | `link.underline.reveal`'s target set is **the shipped text links**, enumerated by a `data-link-underline` attribute, and the plan must name the set | §The Micro-interactions | An unspecified target set is the `WINDOWS.md` entry-14 defect class (a property asserted on the wrong file) |
| A7 | `data-card-image-inner` should move to a **persistent** node | §The Micro-interactions | The hover scale and unmask lose their target once an image loads |
| A8 | `data-cv-top` becomes a **prop** rather than a hardcoded attribute | §The Micro-interactions | Three magnet targets are hidden by the docked rule |
| A9 | The `gsd-tools.cjs` shim is reachable by absolute path, so the `windows fixed` verb **is** usable for entry 18 | §`WINDOWS.md` dispositions | The ledger edit falls back to the scoped `Edit` tool (the Phase 7 precedent) |
| A10 | The theme tween's equal cross-fade endpoints (STATE's Phase 8 hand-off (2)) are recorded as a **known, accepted limit** | §The Final-Phase Completeness Question | "Fixing" it needs a banned literal colour key or a new two-phase mechanism — a contract change outside this phase's nine requirements |

**If this table is not empty:** A1, A2, A3, A6 and A8 are the five that need a user/planner decision before they become locked plan decisions. A4, A5, A7, A9 and A10 are engineering choices with a clear recommendation.

## Open Questions (RESOLVED)

1. **What `duration` does the ring's spec lerp `0.14` become in `gsap.quickTo`?**
   - What we know: `elements[1].follow` = *"gsap.quickTo with lerp 0.14"* `[CITED: docs/mockup-spec.json]`; GSAP's `quickTo` accepts **both** `duration` and `lerp`; `hero-pointer-overlay.tsx` uses no `quickTo` today, so there is no in-repo precedent to copy.
   - What's unclear: whether `0.14` is a per-frame approach fraction (in which case `quickTo`'s own `lerp: 0.14` is the literal, correct transcription) or an implicit time constant.
   - **RESOLVED:** Pass **`lerp: 0.14`** to `quickTo` — GSAP's `lerp` is exactly the per-frame approach fraction the spec names, so the transcription is literal and needs no derivation. Declare `CURSOR_RING = { sizePx: 28, lerp: 0.14, borderPx: 1.5 }` and have `phase-08-cursor.ts` assert `lerp: 0.14` against the spec's `elements[1].follow` string at run time. If a rendered read shows the trail is wrong, the fix is a value change in the one constant, not a mechanism change.

2. **Is the handoff shell's `position: sticky` an inline runtime write or a CSS class?**
   - What we know: the UI-SPEC says both "sticky per section" and "the shells stay `position: relative`", and requires zero inline sticky under reduce, while `section.tsx:67` always writes inline `zIndex`.
   - What's unclear: which of the four statements is authoritative.
   - **RESOLVED:** **Inline runtime write by the hook** (A1 above). It is the only reading that keeps the `noJs` cell ("static stack"), the reduce clause, and `section.tsx`'s `relative` + `zIndex` contract all true. The two alternatives (a `sticky` class with a `motion-reduce:` reset; a sticky wrapper inside each shell) are named in §The 6 Handoffs with their costs. **The plan must also scope the UI-SPEC's reduce clause to `position`/`top`/`transform`** and record the narrowing as a deviation, since the literal wording is RED on today's correct tree.

3. **What are the 5 new triggers' `start` and `end`?**
   - What we know: `mechanics.incoming.duration` = *"scrubbed, 1 viewport of scroll per handoff"*; `hero-seam.tsx` ships `start: 'top top'`, `end: '+=100%'`; the UI-SPEC's `HANDOFF_TRIGGER` gives `{ start: 'top 82%', once: false }` with **no `end`**.
   - What's unclear: whether `'top 82%'` (the *reveal* threshold) is intended for a scrub, and where the `end` comes from.
   - **RESOLVED:** `start: 'top top'`, `end: \`+=${HANDOFF_SCROLL_SPAN_VH}%\`` with `HANDOFF_SCROLL_SPAN_VH = 100`, mirroring the shipped #1 exactly (A2 above). Record the divergence from the UI-SPEC's literal `'top 82%'` and the added `end` as a conflict entry, so the UI-SPEC's `HANDOFF_TRIGGER` is amended in one place rather than silently ignored.

4. **How wide is the `phase-04-hero.ts` amendment, really?**
   - What we know: six clause groups break (A1–A6), not the UI-SPEC's three bullets.
   - What's unclear: whether the glow needles should be **repointed** to `cursor-constants.ts` or **retired** with the ring's.
   - **RESOLVED:** **Repoint** the four glow needles (`sizePx: 520`, `alpha: 0.22`, `offsetPx: -260`, `stopPercent: 70`) to `src/components/cursor/cursor-constants.ts` — the glow **survives unchanged in appearance** (permit #6), so its assertions must survive too, and the UI-SPEC's §3d already requires the background string to be asserted byte-identical to its pre-move form. **Retire** the three ring needles and the two `RING_FPS_*` needles, re-asserting their substance in `phase-08-cursor.ts` under `CURSOR_FPS_FLOOR` 50 / `CURSOR_FPS_SAMPLE_MS` 1000 / `CURSOR_RING.borderPx` 1.5.

5. **How many clauses in `phase-07-header.ts` does the `MAGNET_TARGETS` widening break?**
   - What we know: **two** (B1 and B2), not the one the UI-SPEC names; B2 fails arithmetically at `4 >= 4`.
   - What's unclear: whether B2 should be deleted or replaced.
   - **RESOLVED:** **Replace** B2's strict-narrowing condition with an **equality** condition (`MAGNET_TARGETS.length !== specTargets.length` fails) so the clause keeps a real property — the target set tracks the spec — instead of being deleted. `phase-08-micro.ts` carries the closed 4-**name** set assertion (not just the length).

6. **Where is the handoff hook mounted and invoked from?**
   - What we know: `src/hooks/use-section-handoff.ts` is the shared hook (D-02); `HANDOFF_TRANSITIONS` is the 6-row data; the phase's files must contain exactly **one** `ScrollTrigger.create(` call site invoked **5** times; `page.tsx` and the seven shells are Server Components.
   - What's unclear: one client leaf driving all 5, or one hook call per outgoing section.
   - **RESOLVED:** **One client leaf** (a single `'use client'` component mounted from the layout or rendered by `page.tsx`) that calls the hook **once** and loops `HANDOFF_TRANSITIONS` to create 5 triggers from the one call site. It resolves each `fromId`/`toId` via `document.getElementById` (the ids are already the spec's `sections[].anchor` values minus `#`: `hero`, `sobre`, `skills`, `projetos`, `experiencia`, `contato`). Rationale: it keeps the count assertion trivially true, keeps the Server Components untouched, and mirrors the "one client leaf per concern" shape Phases 5–7 used. The hook's per-transition data shape is at the agent's discretion (D-`## the agent's Discretion`).

7. **Does the cursor's `z-80` break any existing layer assertion?**
   - What we know: `z-80` has exactly one occurrence today (`hero-pointer-overlay.tsx:159`); `phase-03-debug.ts:246-252` asserts `docs/CONVENTIONS.md`'s `z-\d+` set is exactly `{z-85, z-90}`; `phase-07-header.ts:294-300` scopes its `z-` assertion to `header.tsx`.
   - What's unclear: whether moving `z-80` to a new file is safe.
   - **RESOLVED:** **Safe.** The new cursor root carries `z-80` and `docs/CONVENTIONS.md` is **not edited** (C6: `git diff --stat -- docs/CONVENTIONS.md` empty). Assert: `grep -rn "z-80" src/` returns **exactly one** hit; `cursor-glow.tsx` contains **zero** `z-` utilities; `custom-cursor.tsx` contains **exactly one** `z-`.

8. **Is `phase-03-fallback.ts`'s 32-cell comparison affected by any Phase 8 edit?**
   - What we know: the declaration lives at `src/lib/motion/fallback-matrix.ts` — a **charged** path; the probe compares every cell full-text against the spec.
   - What's unclear: whether adding an audit clause changes anything.
   - **RESOLVED:** **No cell changes and the declaration file is not edited** (D-15). The audit lives in the **new** `phase-08-fallback.ts`, which reads `08-RENDERED-EVIDENCE.md`'s 32 named observations and asserts the count and completeness — it does not touch `fallback-matrix.ts`, so the byte line is unmoved and the verbatim comparison stays green.

9. **Does the phase need the `Lighthouse` package as a dependency?**
   - What we know: it is not installed; `npx --no-install` fails; the seam's verdict is `OK`.
   - What's unclear: whether to add it to `devDependencies`.
   - **RESOLVED:** **No.** Invoke it transiently with `npx --yes lighthouse@12` and record the resolved version in the evidence file. Adding a dependency changes `package.json`, which no requirement asks for and which the phase's "no new dependency" posture (D-03's spirit) argues against.

10. **What happens to the two uncommitted `.planning` modifications in the working tree?**
    - What we know: `git status --porcelain` shows ` M .planning/phases/03-…/03-VERIFICATION.md` and ` M .planning/phases/04-…/04-VERIFICATION.md` `[VERIFIED: shell, this session]`; `CONVENTIONS.md:45` records that `.planning/**` is inside Tailwind's auto-detected scan set, so planning prose **compiles into the shipped stylesheet**.
    - What's unclear: whether they affect the byte line or the built CSS.
    - **RESOLVED:** The budget probe sums only the three `src/` charged paths, so the byte line is unaffected. But because `.planning/**` reaches Tailwind's scan set, the plan should **capture `08-budget-baseline.txt` and the built-CSS hash against a committed tree** — commit or stash the two modified files before the first measurement, or state the tree state in the baseline file. This is the `WINDOWS.md` entry-5 class (a non-deterministic build against a stale/unknown tree).

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|---|---|---|---|---|
| Node.js | Everything | ✓ | `v22.16.0` | — |
| `gsap` / `lenis` / `matter-js` / `next-intl` / `@gsap/react` | The whole phase | ✓ | installed per `package.json` | — |
| Playwright + Chromium | Every rendered read | ✓ | `1.64.1` / `chromium-1248` | — |
| Chrome (system) | Lighthouse's host browser | ✓ | `C:/Program Files/Google/Chrome/Application/chrome.exe` | Edge at `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe` |
| `lighthouse` | R1 (LCP / CLS / INP) | ✗ | — | `npx --yes lighthouse@12` (network required); secondary INP read via Playwright + `PerformanceObserver`; final fallback `not-taken: <reason>` |
| A production server | Every rendered read | ✓ | `npm run build && npx next start -p <PORT>` | — |
| `gsd-tools.cjs` | The `windows fixed` verb for entry 18 | ✓ by absolute path | `C:/Users/mhenr/.config/opencode/gsd-core/bin/gsd-tools.cjs` | The scoped `Edit` tool (the Phase 7 precedent) |

**Missing dependencies with no fallback:** none. Every read has either a working tool or a declared `not-taken` route.
**Missing dependencies with fallback:** `lighthouse` (installable transiently; two fallbacks named).

**A pre-existing tree-state note.** The working tree carries two uncommitted `.planning` modifications (Q10 above). Neither is a Phase 8 file; both should be committed or stashed before the phase's baseline capture.

## Validation Architecture

> `workflow.nyquist_validation` is **absent** from `.planning/config.json` (which contains only `workflow.use_worktrees: false`, `workflow.test_command: "npm run probe"` and `workflow._auto_chain_active: false`) → treated as **enabled**, so this section is included `[VERIFIED: .planning/config.json]`.

### Test Framework

| Property | Value |
|----------|-------|
| Framework | The **in-repo probe suite** — `scripts/probe/*.ts`, compiled to CommonJS by `tsconfig.probe.json` (`outDir: .next/gsd-probe`) and executed by `scripts/probe/run.cjs` (28 entries today, 34 after this phase). **There is no jest/vitest/playwright-test.** The rendered half is ad-hoc Playwright scripts whose output is recorded in `NN-RENDERED-EVIDENCE.md`. |
| Config file | `scripts/probe/run.cjs` (the `PROBES` list) + `tsconfig.probe.json` (the `include` list — **gains the two new constants modules**) + `.planning/config.json`'s `workflow.test_command: "npm run probe"` |
| Quick run command | `npx tsc -p tsconfig.probe.json && npm run probe` |
| Full suite command | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` — the canonical chain, green at 28 probes as of Phase 7 `[CITED: .planning/STATE.md:82-87]` |
| Rendered reads | Playwright 1.64.1 against `npx next start` on a fixed port, one command + one observed value per read, recorded in `08-RENDERED-EVIDENCE.md` |
| Phase gate | The full suite green **plus** the Lighthouse run **plus** the 32-cell ledger complete **plus** the budget line unchanged |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CURSOR-01 | The closed 7-key state map equals `cursorSystem.states[].name`; dot 8 / ring 28 / border 1.5 / the two lerps; the 3 label keys resolve in both locales; every tween call spreads `CURSOR_TWEEN_KEYS` | unit (source) | `npm run probe` (`phase-08-cursor`) | ❌ Wave 0 |
| CURSOR-01 | The ring measures `28 / 47.6 / 36.4 / 67.2 / 89.6 / 56 / 16.8px` within 1px across the 7 states; the label renders iff `labelKey` | rendered | Playwright, recorded in `08-RENDERED-EVIDENCE.md` | ❌ Wave 0 |
| CURSOR-02 | The root's `className` contains `mix-blend-difference`; zero per-section cursor CSS | unit (source) | `npm run probe` (`phase-08-cursor`) | ❌ Wave 0 |
| CURSOR-02 | Three-assertion inversion check at three scroll positions (one per `data-bg`) incl. blend forced off | rendered | Playwright, recorded | ❌ Wave 0 |
| CURSOR-03 | `POINTER_QUERY` present; the component returns `null` unless the gate passes; the low-end tokens are 50 / 1000 | unit (source) | `npm run probe` (`phase-08-cursor`) | ❌ Wave 0 |
| CURSOR-03 | Under `emulateMedia({ reducedMotion: 'reduce' })`: zero `[data-slot^="cursor-"]` nodes, no `cursor: none`; with `javaScriptEnabled: false`: native cursor | rendered | Playwright, recorded | ❌ Wave 0 |
| MOTION-02 | `HANDOFF_TRANSITIONS` deep-equals `sectionHandoff.transitions` with the two recorded clamps; count 6 / new 5; blur capped at 6; row 4's `HANDOFF_CLIP_PATH` and the **absence** of any `+15%` pin; exactly one `ScrollTrigger.create(` in a `useGSAP` callback | unit (source) | `npm run probe` (`phase-08-handoff`) | ❌ Wave 0 |
| MOTION-02 | `ScrollTrigger.getAll().length` grows by exactly 5 across a full pass; 3 samples inside each seam show monotonic, fully reversible progress with no unmounted node | rendered | Playwright, recorded | ❌ Wave 0 |
| MOTION-05 | The 16-id closed set equals `microInteractions[].id`; the 11/5/1 ledger; `MAGNET_TARGETS`' 4-name set; each owed row's constants vs its spec row; `backgroundSize` absent from every tween config; `image.unmask` creates no trigger | unit (source) | `npm run probe` (`phase-08-micro`) | ❌ Wave 0 |
| MOTION-05 | Each row's target selector resolves to ≥1 element; the highlight writes opacity for every non-matching tile with **no** count branch; `bodies 27` before and after | rendered | Playwright, recorded | ❌ Wave 0 |
| MOTION-06 | The 32-cell ledger present and complete in `08-RENDERED-EVIDENCE.md`; **no cell edited**; `ScrollTrigger.getAll().length` 5 lower under reduce; zero elements at inline `opacity: 0` on all four axes | unit (source) + rendered | `npm run probe` (`phase-08-fallback`) + Playwright | ❌ Wave 0 |
| QUALITY-04 | 5 `aria-hidden` in the cursor files; zero tab stops in `src/components/cursor/**`; zero `ring-tertiary`; zero `text-muted-foreground` in the phase's new files; every new reduced-motion selector inside `globals.css:476`'s line range | unit (source) | `npm run probe` (`phase-08-a11y`) | ❌ Wave 0 |
| QUALITY-04 | The full tab sequence nav → sections → cards → contact; `*[tabindex]:not([tabindex="-1"])` count identical before/after; every interactive element ≥44px at 320 and 1440; 1 `h1` / 5 `h2` | rendered | Playwright, recorded | ❌ Wave 0 |
| QUALITY-05 | `overflow-x: visible` on `html` and `body` at 320 / 768 / 1440 | rendered | `npm run probe` reads the source twin; Playwright reads the computed value | ❌ Wave 0 |
| QUALITY-05 | `document.documentElement.scrollWidth <= 320` with the cursor mounted, the highlight active, the magnet engaged and each of the 6 seams sampled; every text node's `scrollWidth <= clientWidth` | rendered | Playwright, recorded | ❌ Wave 0 |
| QUALITY-06 | R1–R7 each present with a value or a `not-taken` reason; the three Lighthouse metrics vs `performanceBudget.instrumentation` per locale; the handoff minimum vs `HANDOFF_FPS_FLOOR`; the physics minimum vs `FPS_FLOOR`; the trigger delta vs `HANDOFF_NEW_COUNT`; the budget line vs `08-budget-baseline.txt` | unit (source, parsing the evidence file) | `npm run probe` (`phase-08-perf`) | ❌ Wave 0 |
| QUALITY-06 | The Lighthouse run; the six handoff fps samples; the physics fps samples | rendered | `npx --yes lighthouse@12 …` + Playwright, recorded | ❌ Wave 0 |

### Sampling Rate

- **Per task commit:** `npx tsc -p tsconfig.probe.json && npm run probe` **and** `phase-03-budget`'s `total / ceiling / headroom` line recorded — it must read the same value before and after every task (C1).
- **Per wave merge:** `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe`.
- **Phase gate:** the full chain green + the Lighthouse run + the 32-cell ledger complete + the budget line equal to `08-budget-baseline.txt`, before `/gsd-verify-work 8`.

### Wave 0 Gaps

- [ ] `scripts/probe/phase-08-cursor.ts` — covers CURSOR-01/02/03's source halves and the retired `phase-04-hero.ts` assertions
- [ ] `scripts/probe/phase-08-handoff.ts` — covers MOTION-02's source half
- [ ] `scripts/probe/phase-08-micro.ts` — covers MOTION-05's source half and the `phase-07-header.ts` amendment's replacement clauses
- [ ] `scripts/probe/phase-08-a11y.ts` — covers QUALITY-04/05's source halves
- [ ] `scripts/probe/phase-08-fallback.ts` — covers MOTION-06's ledger assertion
- [ ] `scripts/probe/phase-08-perf.ts` — covers QUALITY-06's evidence-file assertion and **`FPS_FLOOR`'s first consumer**
- [ ] `scripts/probe/run.cjs` — `PROBES` gains **6** entries (28 → 34)
- [ ] `tsconfig.probe.json` — `include` gains `src/components/cursor/cursor-constants.ts` and `src/components/sections/handoff-constants.ts`
- [ ] `src/components/cursor/cursor-constants.ts` and `src/components/sections/handoff-constants.ts` — **must exist before the probe compile**, so they land in the phase's first plan
- [ ] `messages/en.json` + `messages/pt-BR.json` — the three `cursor.*` keys
- [ ] `.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-budget-baseline.txt` — captured **before** the first edit
- [ ] `.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md` — starts empty and must be filled by R1–R7 and the 32-cell ledger

*(No framework install is required — the probe suite is the framework.)*

## Security Domain

> `security_enforcement` is **absent** from `.planning/config.json` → treated as enabled, so this section is included.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | No auth surface; the cursor performs no IO |
| V3 Session Management | no | The only session state is `sessionStorage`'s `portfolio_visited` / `portfolio_pile_impulsed` flags, both already shipped and both `try/catch`-wrapped |
| V4 Access Control | no | No privileged operation |
| V5 Input Validation | **yes (narrow)** | The cursor reads `data-cursor` from a DOM attribute and pointer coordinates; the value is resolved through a **closed literal map**, never interpolated into a selector or a class name (the `section.tsx` `SURFACES` precedent, T-1-05). The handoff hook reads `document.getElementById` on ids that are **static literals from `HANDOFF_TRANSITIONS`**, never from data. No user input reaches a sink. |
| V6 Cryptography | no | Nothing is hashed, signed or encrypted; the phase adds no crypto |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| **A full-viewport overlay swallowing every click** — the cursor root, the glow wrapper and the five darken scrims are all `fixed`/absolute full-bleed layers above content | Denial of Service | `pointer-events: none` on **each** of them. `CONVENTIONS.md:39` makes this a **security property**, not a style: *"A full-viewport overlay must keep pointer events disabled."* The Phase 4 precedent states it identically (`hero-pointer-overlay.tsx`'s doc comment). Assert on all five cursor nodes **and** on the five handoff darken overlays (A7/A13). |
| **`data-cursor`'s value interpolated into a selector or class name** | Tampering | A closed literal-keyed map + a type guard; the attribute value never becomes a selector fragment (T-1-05). |
| **The entrance gate's `dangerouslySetInnerHTML`** | Tampering / Reflection | Already mitigated (T-4-02): a module-level constant with no request-derived interpolation, writing only the literals `play` and `skip`. **Phase 8 must not touch it** — `phase-04-hero.ts:644-646` asserts the layout carries no `use client`. |
| **An unguarded `href` from data reaching a magnet target** | Tampering | Already mitigated: `card-arrow.tsx` uses `servableProjectUrl(url)`, never the raw prop (T-6-01); `contact.tsx` builds its `href` from `visibleSocialLinks()`. Phase 8 wraps these **existing** elements and must not add a new `href` site. |
| **A decorative layer entering the accessibility tree and being announced twice** | Information disclosure / a11y | `aria-hidden="true"` on the cursor root, dot, ring, label and glow (A1, A9); the labels are decorative pointer context and every affordance they name already has its own accessible name. |
| **`content-visibility: auto` on a section** | Denial of Service (interaction) | `performanceBudget.rules[9]` prohibits it: it interferes with `ScrollTrigger` measurement. Phase 8 adds none. |

**Security posture summary:** the phase's attack surface is essentially **one property** — `pointer-events: none` on every new full-viewport layer — plus the closed-map discipline on `data-cursor`. Both are source assertions with rendered confirmation. No new dependency, no new IO, no new `href`, no new `dangerouslySetInnerHTML`, no new network path.

## Sources

### Primary (HIGH confidence)
- `docs/mockup-spec.json` → `interactionArchitecture.{cursorSystem, sectionHandoff, microInteractions, fallbackMatrix, performanceBudget, stateTransitions, implementationFiles, qaChecklist}` — read as data this session via `node -e require(...)`; every spec value quoted in this document is verbatim from that read.
- `scripts/probe/{phase-03-raf, phase-03-props, phase-03-budget, phase-03-debug, phase-03-fallback, phase-03-primitives, phase-04-hero, phase-04-about, phase-05-pile, phase-06-projects, phase-06-contact, phase-07-header}.ts` — read this session; all clause quotes verbatim with line ranges.
- `src/lib/motion/{tokens.ts, eases.ts}`, `src/providers/motion-provider.tsx`, `src/components/sections/{section.tsx, hero-seam.tsx, hero-constants.ts, hero-pointer-overlay.tsx, header-constants.ts}`, `src/components/{magnetic-button.tsx, skills/{skill-tile.tsx, category-pills.tsx, skills-constants.ts}, projects/{project-image-slot.tsx, card-arrow.tsx, projects-constants.ts}, experience/experience-constants.ts}`, `src/app/[locale]/{layout.tsx, page.tsx}`, `src/globals.css` — read this session.
- `docs/CONVENTIONS.md`, `.planning/{REQUIREMENTS.md, STATE.md, WINDOWS.md, ROADMAP.md, config.json}`, `.planning/phases/07-…/07-budget-baseline.txt`, `package.json`, `tsconfig.probe.json` — read this session.
- `gsd-tools.cjs query package-legitimacy check --ecosystem npm lighthouse` → verdict `OK` — run this session.

### Secondary (MEDIUM confidence)
- The environment probes (Node 22.16.0, Playwright 1.64.1 + chromium-1248, Chrome/Edge present, `lighthouse` absent, the two uncommitted `.planning` files) — `shell` this session.
- The grep-verified absences (`background-size` 0 hits; `clip-path` only in the curtain + `text-fill`; `z-80` exactly one hit; `data-cursor` 0 hits; `cursor` keys 0 hits; `ScrollTrigger.create(` exactly 2 tree-wide) — `grep` this session.

### Tertiary (LOW confidence)
- The Lighthouse mobile preset's exact throttling constants (4× CPU, ~150 ms RTT, ~1.6 Mbps) are from training knowledge of Lighthouse's defaults; the phase should record the **resolved version and the observed throttling settings** in the evidence file rather than asserting the constants.
- The claim that a Lighthouse lab run yields no INP on a static page is a strong prior, not a verified observation in this session — it is the reason A4/Q4 recommends a scripted fallback. **Confirm at execution time.**

## Metadata

**Confidence breakdown:**
- **Standard stack:** HIGH — no dependency changes; every library already installed and its version read from `package.json`.
- **The probe lattice:** HIGH — every clause read from its file this session with a line range; the two under-counted amendments (A5/A6 and B2) are arithmetic facts, not inferences.
- **Architecture:** HIGH on the cursor and the micro-interactions (the spec and the shipped code agree); **MEDIUM** on the handoff's sticky mechanism, where the UI-SPEC's own statements do not reconcile and the resolution is a reasoned recommendation (A1/A2) rather than a verified fact.
- **Pitfalls:** HIGH — nine of the ten are backed by a specific probe clause or shipped comment; only the Lighthouse INP hazard rests on a training prior (flagged).
- **Hardening reads:** MEDIUM — the tooling availability is verified, but the INP route and the fps framing are recommendations the phase must confirm at execution.

**Research date:** 2026-10-19
**Valid until:** 2026-11-18 (30 days). The probe lattice and the codebase surfaces are stable; re-read the probe files if any earlier phase is amended.

## RESEARCH COMPLETE
