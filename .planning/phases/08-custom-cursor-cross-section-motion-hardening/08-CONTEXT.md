# Phase 8: Custom Cursor, Cross-section Motion & Hardening - Context

**Gathered:** 2026-10-19
**Status:** Ready for planning
**Mode:** Smart discuss (autonomous) — all four grey areas accepted as recommended.
The user was unavailable for the acceptance pause; the orchestrator accepted every
recommended answer on the user's behalf and recorded that acceptance here.

<domain>
## Purpose

The cross-section layer — the global custom cursor, the 6 section handoffs and the 16
micro-interactions — plus the fallback, accessibility, responsive and performance bar the
whole site must clear.

These are the effects that compose *across* sections, so they can only be built and tuned
once every section, the chrome and the data are in place. The same phase is where the
remaining engineering standards become verifiable, because a11y, 320px behaviour and
Lighthouse numbers are only meaningful against the finished page.

In scope: `custom-cursor.tsx` (dot + trailing ring, the 7-state machine, blend inversion
with an `elementFromPoint` fallback, i18n labels), `use-section-handoff.ts` (sticky +
scrubbed ScrollTrigger per section), the 6 handoff choreographies and the remaining 16
micro-interactions across all targets, `magnetic.tsx` applied site-wide, and the completed
fallback matrix with the `?debug=1` performance verification.

Out of scope: `email.copy` (POLISH-04 is a v2 requirement), and the v2 polish items
(`POLISH-01`…`POLISH-05`).
</domain>

<decisions>
## Implementation Decisions

### Charged-Path Routing, the Plugin Set & Tween-Key Hoisting
- **D-01:** `custom-cursor.tsx` lives in a **section-local uncharged** dir (e.g.
  `src/components/cursor/`), **not** the spec path `src/components/motion/`. The budget
  probe charges `src/components/motion` (`phase-03-budget.ts:65-69`) and headroom is
  **62 B**. This is exactly Phase 7 D-04's routing for `magnetic-button.tsx`.
- **D-02:** The handoff orchestration lives at `src/hooks/use-section-handoff.ts`
  (**uncharged**). The spec's `implementationFiles` puts it in charged `src/lib/motion/`, but
  Phase 7 D-05 already moved `use-active-section`/`use-scroll-progress` into `src/hooks/`
  under the same routing rule.
- **D-03:** **No new plugin.** The registered set stays exactly
  `{ScrollTrigger, SplitText}` by set equality (`phase-03-raf.ts:97,543-556`). `Flip` is
  9,566 B gz (Phase 7 D-01), `DrawSVGPlugin` 2,210 B (Phase 5 D-05), `MotionPathPlugin`
  9,690 B (Phase 4 D-08) — each refused on the same grounds.
- **D-04:** Any new tween key (the clip-path unmask, the cursor scale) is **hoisted into a
  named constant and spread**. `phase-03-props.ts:65-103,110-165` is a *positive* allowlist
  and `:534` locks the tree-wide violating-file set to exactly two entries; the
  `NAV_STAGGER_TO` / `hero-seam.tsx:126` hoist is the precedent.

### The Cursor: State Machine, Inversion, Labels & Mount Gate
- **D-05:** State detection is a `data-cursor='<state>'` attribute on targets plus **one
  delegated `pointerover`/`pointerout`** — the spec's own `states[].trigger` names
  `a, button, [data-cursor='link']`, and `elementFromPoint` is reserved for the inversion
  fallback only (never a per-frame hit-test).
- **D-06:** Inversion ships **both**: `mix-blend-mode: difference` on the cursor layer as
  primary, with the spec's `elementFromPoint` + `closest('[data-bg]')` → `currentColor`
  toggle as the fallback — success criterion 2 requires no unreadable seam on all three
  backgrounds. Per-section CSS is explicitly rejected by the spec.
- **D-07:** Cursor labels are **message keys** (`cursor.drag`/`cursor.view`/`cursor.open`) in
  `messages/{en,pt-BR}.json` (spec `labels.i18nKeys` + `keysToAdd` + I18N-02), rendered
  JetBrains Mono **11px/500/uppercase/0.06em**, revealed at **160 ms** with `soft`. No cursor
  key exists in `messages/` yet.
- **D-08:** The component renders **`null`** unless an effect-resolved
  `(hover: hover) and (pointer: fine)` matches **and** `usePrefersReducedMotion()` is false,
  with `cursor: none` applied to the app root inside that media query — the spec's
  `fallback.touch` "never mounts" and `fallback.reducedMotion` "native cursor" are literal.
  Unlike `magnetic-button.tsx`, the cursor carries no SSR attribute, so no hydration gate is
  needed.
- **D-08b (the z-index collision):** `hero-pointer-overlay.tsx:159` already uses `z-80`, and
  the spec says the cursor **supersedes** the hero-only ring (HERO-03's 520px glow + 28px
  ring). The cursor takes the `z-80` cursor layer; the hero ring is retired (or the overlay's
  layer is re-declared) so two surfaces do not share the cursor layer.

### The 6 Handoffs: Per-Transition Rows, Reuse & the Trigger Budget
- **D-09:** **Per-transition rows win where present**; `mechanics.outgoing` supplies shared
  defaults. The five darken values differ (0.4 / 0.35 / **0.6** / 0.3-ink / 0.25) and
  `mechanics`' single `0.35` cannot express them; incoming `from` differs too
  (60/55/45/—/50/40 vh).
- **D-10:** `transitions[1]`'s blur is **8px** but `BLUR_CAP_PX = 6` — **cap at 6px** and
  record the divergence. `performanceBudget.rules` says "blur … capped at 6px" and
  `hero-seam.tsx:126` already ships 6.
- **D-11:** Handoff #4 (projetos→experiência) implements the **clip-path inset unmask**
  (`clipPath` is allowlisted, `phase-03-props.ts:101`); the **+15% pin is skipped** —
  `implementationChoice.recommended` is sticky, never pin, and success criterion 3 explicitly
  names the unmask.
- **D-12:** **Reuse** `hero-seam.tsx` as transition #1 (do not rebuild it), build #2-#6 in the
  shared hook, and keep each section's own content trigger
  (`project-stack.tsx:87`, `timeline.tsx`'s rail, `gravity-box.tsx:865`) as that section's
  content trigger — total **new** handoff triggers = 5, honouring
  `performanceBudget.rules`' "one ScrollTrigger per section".

### The Hardening Bar: A11y, 320px, Fallback & Performance
- **D-13:** The accessibility floor: the cursor layer + dot + ring + labels all
  `aria-hidden="true"`; every interactive target keeps `min-height: var(--touch-target)`
  (**44px**); keyboard order nav → sections → cards → contact with a visible focus ring; one
  real heading per section — QUALITY-04, `01-UI-SPEC.md:670-672,:166`.
- **D-14:** The **320px** floor is verified by a **rendered read** in
  `08-RENDERED-EVIDENCE.md` (`scrollWidth` 320, `overflow-x: visible`,
  `overflow-wrap: anywhere`), lifting the UI-SPEC row as `verification: backstop`.
  **Never** `overflow-x: hidden` (`01-UI-SPEC.md:653`).
- **D-15:** Assert the existing **8×4 = 32-cell fallback matrix** against actual behaviour and
  change **no cell** — `phase-03-fallback.ts` compares every cell full-text against the spec.
  Rely on the `globals.css` belt (`[data-reveal='true']` transform/opacity/filter
  `!important`, `phase-03-raf.ts:473-501`) and the payload's static rail split (Phase 6 D-14)
  for "nothing hidden".
- **D-16:** The perf bar (Lighthouse **LCP < 2.0 s / CLS < 0.05 / INP < 200 ms** on 4× CPU /
  slow-4G, handoffs **~60 fps**, physics **≥45 fps**) is carried by a **rendered read +
  Lighthouse run** in `08-RENDERED-EVIDENCE.md` — those numbers are runtime, not
  probe-able. The overlay's **exactly 3** readouts stay at 3 (`phase-03-debug.ts` locks it),
  and `FPS_FLOOR` gets its first consumer, closing `WINDOWS.md` entry 18.

### the agent's Discretion
- The cursor component's internal structure, the handoff hook's per-transition data shape,
  the micro-interaction implementations, and the Lighthouse run's exact configuration are at
  the agent's discretion, subject to CONVENTIONS (a)/(c)/(e)/(f) and the ROADMAP success
  criteria.
</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/components/motion/debug-overlay.tsx` — the 3 readouts (fps, triggers, bodies); the
  layout mount precedent for a global client leaf.
- `src/components/motion/{reveal,split-reveal}.tsx`, `src/lib/motion/{eases,tokens,fallback-matrix,physics-registry}.ts`.
- `src/providers/motion-provider.tsx` — one Lenis engine, one ticker, the reduced-motion
  context, the plugin registration site.
- `src/components/sections/hero-seam.tsx` — transition #1 already shipped (the `SEAM` block,
  `tokens.ts:172-183`).
- `src/components/sections/{hero-pointer-overlay,hero-flashlight}.tsx` — the hero's pointer
  layers (the ring the cursor supersedes).
- `src/components/{projects/project-stack,experience/timeline,skills/gravity-box}.tsx` — the
  section-local content triggers.
- `src/components/sections/{dock,navbar-link,magnetic-button}.tsx` — the Phase 7 chrome
  (the magnet is wired only in `header.tsx` today; this phase applies it site-wide).
- `src/hooks/*` — six hooks; `use-active-section`/`use-scroll-progress` are the routing
  precedent for the new hook.
- `scripts/probe/` — 28 probes via `npm run probe`; the fallback probe's 32 cells; the props
  probe's closed allowlists; the raf probe's plugin set; the budget probe's charged paths.

### Established Patterns
- Strict TypeScript, no `any`, no magic numbers (QUALITY-03).
- One component/concern per file (QUALITY-02); `cva` for closed sets (CONVENTIONS (a)).
- The z-index set is closed (CONVENTIONS (e): shells 1-7, grain 60, chrome 70, cursor 80,
  curtain 85, instrumentation 90).
- Decorative layers `aria-hidden`; one real heading per section; 44px targets; visible focus
  (QUALITY-04).
- A built-output assertion must travel with a source assertion (CONVENTIONS (f)).
- 320px is a binding width (QUALITY-05); `overflow-x: hidden` is prohibited.
- Section/chrome code stays in uncharged dirs rather than widening the motion ceiling.
- Every tween key is either allowlisted or hoisted into a spread constant.

### Integration Points
- `src/app/[locale]/layout.tsx` — the global client-leaf mount point.
- `messages/{en,pt-BR}.json` — gains `cursor.*`.
- `docs/mockup-spec.json` — `interactionArchitecture.{cursorSystem,sectionHandoff,microInteractions,fallbackMatrix,stateTransitions,performanceBudget,qaChecklist}`.
- `scripts/probe/phase-03-{raf,props,budget,fallback,debug}.ts` and `phase-03-primitives.ts` /
  `phase-04-about.ts` — the pinned surfaces (HOLDs unless a clause genuinely moves).
- `WINDOWS.md` — entries 4 and 18 this phase may close; 15 and 19 stay open.
</code_context>

<specifics>
## Specific Ideas

- Cursor: dot **8px**/`primary`/lerp 1; ring **28px**, `1.5px solid currentColor`,
  `gsap.quickTo` **lerp 0.14**; 7 states — default (1), link (1.7, dot 0, 300 ms `magnetic`),
  nav (1.3), drag (**2.4**, "arraste"), view (**3.2**, "ver projeto", `primary@92%`/ink),
  media (**2**, "abrir"), text (**0.6**, dot 1). Fixed, `pointer-events: none`,
  `translate3d`, never `setState` on `mousemove`. Labels JetBrains Mono 11px/500/uppercase/
  0.06em at 160 ms `soft`. z-index **80** (`01-UI-SPEC.md:429`, `CONVENTIONS.md:35`).
- Handoffs: shared `mechanics.outgoing` = scale 1→0.94, y 0→−48px, blur 0→6px (desktop),
  darken 0→0.35, origin center top, `scrub 0.6`; per-transition scales/darkens diverge
  (0.96/8px, 0.94/5/0.4, 0.94/6/0.35, 0.94/6/**0.6**, 0.94/5/**0.3 ink**, 0.96/4/0.25) and
  incoming `from` = 60/55/45/—/50/40 vh.
- Owed micro-interactions (grep-verified absent): `link.underline.reveal` (no
  `background-size` anywhere), `image.unmask` (no `clip-path` in `sections/`/`projects/`/
  `experience/`), `image.hover` (no `1.04` image scale), plus `magnetic.button` **site-wide**.
- Perf/QA: 8 ms/frame, ≤60 KB gz, Lighthouse LCP < 2.0 s / CLS < 0.05 / INP < 200 ms on 4×
  CPU / slow-4G, handoffs ~60 fps, physics ≥45 fps.
</specifics>

<deferred>
## Deferred Ideas

- `email.copy` (clipboard + "copiado ✓") — POLISH-04, a v2 requirement.
- `POLISH-01` marquee band, `POLISH-02` footer motion toggle, `POLISH-03` footer live clock,
  `POLISH-05` image parallax — v2.
- `EDUC-01` (education/languages/volunteering), `GHMT-01` (GitHub metrics), `LIVE-01`
  (`NEXT_PUBLIC_USE_MOCK=false` against the shipped backend) — v2.
</deferred>
