# Phase 3: Motion Scaffold & Reveal Primitives - Research

**Researched:** 2026-10-17
**Domain:** Motion infrastructure in a Next.js 15 App Router / React 19 / GSAP 3.13 / Tailwind v4 codebase — one scroll engine, one RAF loop, one ease registry, reveal primitives, reduced-motion from the first tween, and a structurally-enforced performance budget
**Confidence:** MEDIUM-HIGH (library APIs verified against primary sources — official docs, the published package source, and commands run in this repo; the bundle-budget arithmetic is measured but its *attribution method* is a planning decision, not a verified fact)

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Scroll Engine, Lenis & the Single RAF Loop
- Add the framework-agnostic `lenis` **core** package (not `lenis/react`). Spec
  `interactionArchitecture.scrollEngine.lib` is literally `"lenis"`, and only the core
  package can honour `autoRaf: false` with the RAF handed to `gsap.ticker`.
  `lenis/react` ships its own RAF and would fight the one-loop rule; native CSS
  `scroll-behavior` would drop success criterion 1.
- Lenis config is the spec's values verbatim, as named constants (CONVENTIONS (c) bans
  magic numbers): `lerp 0.09`, `wheelMultiplier 1`, `touchMultiplier 1.5`,
  `smoothWheel true`, `syncTouch false`, `anchors true`, `autoRaf false`.
  `syncTouch: false` is what preserves native touch scrolling (battery + a11y).
- The single RAF loop is the spec's wiring verbatim:
  `lenis.on('scroll', ScrollTrigger.update)` then
  `gsap.ticker.add(t => lenis.raf(t * 1000))` then `gsap.ticker.lagSmoothing(0)`.
  Lenis drives ScrollTrigger; ScrollTrigger does not drive Lenis.
- Register **only** the plugins Phase 3 tweens with — `ScrollTrigger`, `SplitText` —
  inside `src/providers/motion-provider.tsx` (the file `implementationFiles` names).
  Defer `Draggable`, `InertiaPlugin`, `Flip`, `ScrollToPlugin`, `DrawSVGPlugin` and
  `MotionPathPlugin` to the phases that animate with them (Phase 5 pile, Phase 6 rail,
  Phase 7 dock). Registering plugins with no tween pays bundle cost against the ≤60KB gz
  `performanceBudget.jsBudget` with zero function. The spec's `wiring[0]` line is a
  full-milestone register list, not a Phase-3 register list.

#### Ease Registry & Motion Constants
- `src/lib/motion/eases.ts` exports **exactly the spec's 5 names** as a single `as const`
  registry: `entrance` (`expo.out`), `ui` (`power3.out`), `handoff` (`power2.inOut`),
  `magnetic` (`power3.out`), `soft` (`power1.out`). Criterion 4 then reads as a closed
  union that is greppable, not a convention. No 6th `scrub`/`linear` entry.
- Use **built-in GSAP ease strings**, not registered `CustomEase`: all five spec values
  are stock GSAP eases and none needs a custom curve. Zero extra plugin weight.
- Each ease carries a paired `css` string **only where the spec gives one** — `entrance`
  `cubic-bezier(0.16, 1, 0.3, 1)` and `ui` `cubic-bezier(0.33, 1, 0.68, 1)`.
  `handoff`, `magnetic` and `soft` have no `css` key in the spec; inventing a bezier for
  them would be coining a spec value.
- Durations, staggers and thresholds live in a sibling named-constant module
  `src/lib/motion/tokens.ts`, holding the spec's real numbers: `heading.reveal`
  duration 1 / char stagger 0.02 / line stagger 0.08 / trigger "top 82%, once";
  `serifAccent` 1.1 / 0.035 / +0.15s delay; `paragraph.reveal` 0.9 / 0.06;
  `eyebrow.reveal` 0.5 / 0.02; `timeline.entry.reveal` 0.7 / 0.08; hero display unmask
  900ms; blur cap 6px; redraw thresholds. QUALITY-03 + CONVENTIONS (c) require no magic
  numbers, and Phases 4-8 must read these, not retype them. Not in `globals.css` — CSS
  vars are unusable from GSAP tween configs.

#### Reveal Primitive API & Reduced Motion
- Component shape is the spec's two files, exactly: `src/components/motion/reveal.tsx`
  (generic transform/opacity wrapper taking `once`, `y`, `delay`, `threshold`) and
  `src/components/motion/split-reveal.tsx` (the `SplitText` wrapper).
  `implementationFiles` names both; Phase 2's D-21 keeps leaves client-only.
- The spec's `textSystem` variants are expressed as a **closed `variant` union** on
  `SplitReveal`, mapped through `cva` to the spec's own ids — `heading` (lines + chars,
  mask lines), `serifAccent`, `paragraph` (lines), `eyebrow` (chars), `timelineEntry`.
  `cva` is already the CONVENTIONS (a) shape for closed sets, and each spec row's
  `from`/`timing` block then has exactly one home.
- Reduced motion is resolved **once**, provider-owned: `usePrefersReducedMotion()` as
  context from `motion-provider.tsx` (per `implementationFiles` "reduced-motion +
  motion-toggle context"), backed by `matchMedia` **with a change listener**, because
  criterion 2 requires the OS toggle to apply without a reload. Content renders
  **visible** and JS applies the `from` state on init, so `fallbackMatrix.textSystem.noJs`
  ("plain text") holds and nothing is ever left hidden. A
  `@media (prefers-reduced-motion: reduce)` CSS rule is the no-JS belt. Criterion 3 keeps
  the hero title out of the split path entirely.
- `SplitText` lifecycle uses `@gsap/react`'s `useGSAP({ scope, revertOnUpdate })` with
  `SplitText.create(el, { type: 'lines,chars', mask: 'lines', autoSplit: true, onSplit })`,
  gated behind `document.fonts.ready`. `useGSAP`'s automatic revert on unmount satisfies
  the spec rule "revert splits on route change / unmount; never split the same node twice".
  `@gsap/react` ^2.1.2 is installed and currently unused anywhere in `src/`.

#### Verification Surface, `?debug=1` & Budget Enforcement
- Criterion 1's demo reveal goes on the 7 shells Phase 1 already ships
  (`src/app/[locale]/page.tsx`, each `min-h-svh`, `src/components/sections/section.tsx`),
  reusing their existing placeholder headings. Seven viewports of real scroll already
  exist, so no new route is needed and nothing has to be deleted at phase end (avoids the
  temporary-scratch-route churn of Phase 2's D-18).
- `?debug=1` is **one client component** driven by the same `gsap.ticker` the phase
  already owns: fps from the ticker delta, active trigger count from
  `ScrollTrigger.getAll().length`, physics body count from a typed registry that returns
  `0` until Phase 5 registers the pile engine (spec `performanceBudget.instrumentation`;
  roadmap criterion 5 requires the physics count now, so it cannot be deferred).
  Kept behind the query flag and `aria-hidden` so it never ships to a normal visitor.
- The budget is **structurally enforced** by extending the existing probe harness
  (`scripts/probe/run.cjs` via `npm run probe`, which is also `workflow.test_command`):
  (a) a built-chunk gzip assertion against the ≤60KB motion budget, and (b) a negative
  source grep for `width`/`height`/`top`/`left` inside tween configs. Each built-output
  assertion travels with a source assertion, per CONVENTIONS (f).
- ScrollTrigger refresh policy is implemented in the provider: refresh after
  `document.fonts.ready` and after images load, `invalidateOnRefresh: true` on every
  trigger, plus an assertion that no trigger carries `invalidateOnRefresh: false`.
  SplitText mis-measures lines before fonts resolve.

### the agent's Discretion
- Exact file-internal structure of `motion-provider.tsx` (sub-hooks vs. inline effects),
  the precise shape of the physics-body-count registry stub, the debug overlay's visual
  treatment, and the probe module's internal helper layout are at the agent's discretion,
  subject to CONVENTIONS (a)/(c)/(e)/(f) and the ROADMAP success criteria.

### Deferred Ideas (OUT OF SCOPE)
- Sticky/pinned ScrollTrigger handoffs — Phase 8 (`use-section-handoff.ts`, MOTION-02).
- The 16 micro-interactions — Phase 8 (MOTION-05).
- Physics body count becomes non-zero only when Phase 5 registers the pile engine; the
  Phase 3 registry stub returns `0` by design.
- `Draggable`, `InertiaPlugin`, `Flip`, `ScrollToPlugin`, `DrawSVGPlugin`,
  `MotionPathPlugin` registration — deferred to Phases 5-7 that tween with them.
</user_constraints>

## Project Constraints (from AGENTS.md)

No `AGENTS.md` exists anywhere in this repository (checked: repo root, `.opencode/AGENTS.md`,
`.claude/skills/`, `.agents/skills/` — none present; `glob **/AGENTS.md` returns no files).
The binding project directives are therefore `docs/CONVENTIONS.md`. Their operative
requirements for this phase:

- **(a) Component convention** — shadcn shape for every primitive: `cn` from `src/lib/utils`,
  a `data-slot` attribute on the root, props spread, `className` merged **last** via
  `cn(base, className)`; `cva` for closed variant sets; one component per file; **no new file
  under `src/components/ui/`** (keeps `components.json` resolvable). [VERIFIED: docs/CONVENTIONS.md:5-10]
- **(c) No magic numbers** — "Every radius, shadow, spacing, duration and threshold lives as a
  named CSS variable or a named TypeScript constant." [VERIFIED: docs/CONVENTIONS.md:22-24]
- **(d) Strict TypeScript** — no explicit `any`; `npx tsc --noEmit && npx next lint` green on
  every commit (enforced by the husky pre-commit hook, `.husky/pre-commit`). [VERIFIED: docs/CONVENTIONS.md:27-29]
- **(e) Layering** — shells 1–7, grain 60, chrome 70, cursor 80; a full-viewport overlay keeps
  pointer events disabled; the shell root must not clip its overflow. [VERIFIED: docs/CONVENTIONS.md:32-38]
- **(f) Verification integrity** — "A built-output assertion (grepping the compiled stylesheet)
  is only valid when paired with a **source-file assertion** that the mandated source actually
  uses the class." Plus: `.planning/**` is inside Tailwind's auto-detected scan set, so a passing
  built-CSS grep does not by itself prove application source uses a class.
  [VERIFIED: docs/CONVENTIONS.md:41-43]
- **(b) Surfaces** — semantic theme tokens only, never a hex/oklch literal in a component, never a
  `dark:` prefix. [VERIFIED: docs/CONVENTIONS.md:13-19]

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| MOTION-01 | Lenis and the GSAP ticker share a single RAF loop; reduced-motion destroys Lenis and falls back to native scroll | The spec's wiring is quoted verbatim below and matches the Lenis README's own GSAP ScrollTrigger setup block. **The critical finding is that `respectReducedMotion` (Lenis default `true`) does NOT satisfy criterion 2** — it forces `lerp = 1` for user input and `immediate` for programmatic scrolls but keeps the instance alive, so `lenis.destroy()` must be called explicitly. Source-verified at `lenis.mjs:752-760`, `:493-505`. See Pitfall 1 and Pitfall 2. |
| MOTION-04 | SplitText reveal primitives (heading lines+chars, serif accent, paragraph lines, eyebrow chars); the hero title is never split | `SplitText.create()` config verified against the official 3.13+ docs: `type`, `mask`, `autoSplit`, `onSplit`. The `autoSplit` **caution** (animations must be created inside `onSplit()` and *returned*) is the load-bearing detail — see Pitfall 3. The hero-title ban is a spec rule with a stated reason (`hero.display.reason`) and is implemented as an **absence**, not a flag — see Pitfall 6. |
| MOTION-07 | Performance budget enforced — 8ms frame target, ≤60KB motion JS, never animate width/height, blur desktop-only | Measured gzip of every dependency's published dist this session: GSAP core 27.5 KB + ScrollTrigger 17.4 KB + SplitText 3.4 KB + Lenis 5.3 KB + `@gsap/react` ~1.0 KB ≈ **54.6 KB gz for third-party runtime alone** (55,899 B measured) against a ≤60 KB budget. The 60 KB budget is reachable but leaves ~5.4 KB. The enforcement *method* (how bytes are attributed to "the motion layer" in a Node probe) is the phase's hardest verification problem — see Validation Architecture §"Budget measurement design". |
</phase_requirements>

---

## Summary

Phase 3 is a **plumbing phase whose correctness is almost entirely a set of negative properties**. Nothing it ships is visible on its own: it ships one provider that must not double-tick, one ease registry of exactly five names, two wrapper components, a registry stub that returns `0`, and an overlay nobody normally sees. Every one of the seven success criteria is a *prohibition* — no double-tick, nothing left hidden, no sixth ease, no `width` tween, no `invalidateOnRefresh: false`, no split hero title, no debug overlay for a normal visitor. That shape is why the phase's verification design (Validation Architecture, below) matters more than its implementation design.

The stack is small and settled, and this session confirmed each piece against a primary source. `lenis` core is the right package and its README ships the exact GSAP wiring the spec quotes. GSAP 3.13.0 on disk includes free `SplitText` with the `mask`/`autoSplit`/`onSplit` API the phase needs. `@gsap/react` 2.1.2 is installed and its `useGSAP` hook auto-reverts `SplitText` instances created during hook execution — which is precisely the spec's "revert splits on route change / unmount" rule, satisfied structurally rather than by discipline.

Three findings change how the plan should be written, and each is a case where the *obvious* implementation passes a shallow test while failing the stated criterion. First: Lenis 1.3.x now honours `prefers-reduced-motion` **by default**, disabling smoothing while keeping the instance alive and its `raf` running inside `gsap.ticker` — so an implementation that relies on the default will look and feel correct under reduced motion while failing criterion 2's literal "Lenis is destroyed". Second: Next.js 15 App Router enables React Strict Mode by default, so every provider effect runs twice in development, which is *exactly* the "double-tick" criterion 1 forbids — the provider must be idempotent with total cleanup, and the criterion must be verified in a **production** build, not `next dev`. Third: the ≤60 KB budget is consumed almost entirely by the third-party runtime (measured ≈54.4 KB gz), leaving ~5 KB for the phase's own modules, so "tree-shaken plugins" is the difference between passing and failing, and the budget assertion needs an attribution method the probe can actually run.

**Primary recommendation:** build the phase as four independent constant/module files (`eases.ts`, `tokens.ts`, the fallback-matrix declaration, the physics registry stub) plus one provider that owns *all* lifecycle, then plan the verification as its own unit of work — the provider effect must be StrictMode-idempotent and the budget probe must measure pinned dependency artifacts rather than a whole built chunk.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Scroll engine (Lenis instance lifecycle) | Browser / Client | — | Lenis wraps `window` scroll and calls `matchMedia`/`document.documentElement` at construction; it cannot exist on the server. The provider is a `'use client'` leaf mounted once. |
| Single RAF loop (`gsap.ticker` → `lenis.raf`) | Browser / Client | — | One animation frame source can only exist in the browser. Ownership belongs to the provider so no other module may add a competing loop (spec: "one RAF loop for everything"). |
| Plugin registration (`ScrollTrigger`, `SplitText`) | Browser / Client (module scope) | — | `gsap.registerPlugin` mutates a global registry; it must run in the client module graph, before any tween, and exactly once. Side-effect-on-import is deliberate here. |
| ScrollTrigger refresh policy (fonts + images + `invalidateOnRefresh`) | Browser / Client | — | `document.fonts.ready` and `image.decode()` are browser APIs; `ScrollTrigger.getAll()` is a client global. |
| Ease registry (5 names) | Shared constant module (isomorphic) | — | Pure `as const` data with zero imports and zero side effects. Must be importable from a Server Component (e.g. a future static fallback) and from a client tween without dragging either runtime in. No `'use client'`, no `'server-only'`. |
| Motion token constants (durations, staggers, thresholds) | Shared constant module (isomorphic) | — | Same reasoning as the ease registry. Deliberately **not** CSS variables — GSAP tween configs cannot read CSS custom properties (CONTEXT, locked). |
| Fallback-matrix declaration surface | Shared constant module (isomorphic) | — | It is typed data (system → reducedMotion/mobile/lowEnd/noJs), greppable and testable in Node with no DOM. Its *declaration* is the deliverable; its *honouring* spans Phases 4–8. |
| Reveal primitives (`Reveal`, `SplitReveal`) | Browser / Client (client leaves) | Frontend Server (RSC) composes them | The providers of DOM measurement/animation must be client components. **They must accept `children`** so the RSC tree passes already-rendered server output through them (Phase 2 D-21: leaves are client, sections stay server). |
| Reduced-motion resolution (`usePrefersReducedMotion`) | Browser / Client (provider context) | Build/stylesheet (the CSS belt) | Resolution happens once, in the provider, so no leaf re-reads `matchMedia`. The belt is a `@media (prefers-reduced-motion: reduce)` rule in `globals.css` — a stylesheet-tier guarantee that holds before and without JS. |
| Debug overlay (`?debug=1`) | Browser / Client | — | Reads `window.location.search` in an effect (not `useSearchParams`, see Pitfall 5) and reads `gsap.ticker`/`ScrollTrigger` globals. |
| Physics body count | Shared typed registry (isomorphic) | Browser / Client populates it | The Phase 3 deliverable is only the typed accessor that returns `0`; Phase 5's engine writes into it. If it lived in the client provider, Phase 5 would have to import the provider to register. |
| Performance-budget enforcement | Build / Tooling (probe) | Node process (probe harness) | Asserted over pinned dependency artifacts + source text, from `scripts/probe/*.ts` under `npm run probe`. It cannot be a browser measurement: the probe harness has no browser. |
| Zero-`width`/`height`/`top`/`left` tween rule | Build / Tooling (probe) | Browser / Client (obeys) | A negative source assertion is the only enforceable form available pre-Phase-4; see Pitfall 8 for why the naive grep is unusable. |

**Tier-misassignment traps this table is meant to prevent**

1. Putting the ease registry or tokens inside `motion-provider.tsx`. That would drag `lenis` + `gsap` into any module that merely wants a duration number, and would make the "exactly 5 names" assertion un-greppable (a registry inside a `'use client'` file cannot be imported by a Node probe).
2. Re-reading `matchMedia` in `Reveal`/`SplitReveal`. Criterion 2 requires *one* resolution point; two readers desynchronise when the OS toggles.
3. Making `Reveal` a Server Component. It cannot be — it owns an effect. The correct composition is a client wrapper with server children.
4. Measuring the budget inside the browser (or with Lighthouse inside the probe). The probe runs in Node with no browser; the budget claim must be built from artifacts the probe can `stat`/`gzip`.

---

## Standard Stack

### Core

| Library | Version (verified on disk / registry) | Purpose | Why Standard |
|---------|---------------------------------------|---------|--------------|
| `lenis` [WARNING: flagged as suspicious — verify before using.] | **not installed**; latest stable **1.3.27** (published 2026-10-15) | Smooth scroll engine, `autoRaf: false` with the RAF handed to `gsap.ticker` | The spec names it literally (`scrollEngine.lib: "lenis"`) and its official README documents the exact GSAP ScrollTrigger integration the spec quotes. Runs on native scroll, so `position: sticky`, anchors and a11y keep working. **Seam verdict `SUS` (reason `too-new`) — see Package Legitimacy Audit; the planner must gate the install behind a `checkpoint:human-verify` task.** [CITED: https://github.com/darkroomengineering/lenis] |
| `gsap` | **^3.12.7 → 3.13.0 on disk** (lockfile-pinned) | Tween/timeline engine, `gsap.ticker` as the single RAF source | Already a dependency; 3.13.0 is where `SplitText` became free, and the spec's plugin list assumes it. [VERIFIED: node_modules/gsap/package.json → 3.13.0; pnpm-lock.yaml:2190 `gsap@3.13.0`] |
| `gsap/ScrollTrigger` | ships with gsap 3.13.0 | Scroll-driven trigger creation + refresh lifecycle | The spec's `wiring[0]`, `notes.refresh` and `performanceBudget.rules` all assume it. No alternative is considered — the whole milestone's scroll choreography is ScrollTrigger-shaped. |
| `gsap/SplitText` | ships with gsap 3.13.0 (`SplitText.create()`, `mask`, `autoSplit`, `onSplit`) | Text splitting for heading/paragraph/eyebrow reveals | Free since 3.13; its `autoSplit` + `onSplit` behaviour is what makes the "fonts load late, lines mis-measure" problem a non-issue. [CITED: https://gsap.com/docs/v3/Plugins/SplitText/] |
| `@gsap/react` | **^2.1.2 installed**, version 2.1.2 on disk, currently imported nowhere in `src/` | `useGSAP()` — `useEffect` replacement with automatic `gsap.context()` cleanup | Auto-reverts the GSAP objects (including `SplitText` instances) created during hook execution on unmount, which *is* the spec rule "revert splits on route change / unmount". [CITED: https://gsap.com/resources/React/] |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `next/font` + `document.fonts.ready` | Next 15.2.4 (in place) | The gate before splitting text | Always. The spec rule and the GSAP docs agree: splitting before fonts resolve mis-measures lines. `autoSplit: true` is the second belt. |
| `cva` (`class-variance-authority`) | ^0.7.1 (installed) | The `variant` union on `SplitReveal` | Required by CONVENTIONS (a) for closed sets and by the CONTEXT locked decision. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `lenis` (core) | `lenis/react` | **Rejected by locked decision.** `lenis/react` ships its own RAF; it would fight the one-loop rule that criterion 1 tests. [CITED: https://github.com/darkroomengineering/lenis/blob/main/packages/react/README.md] |
| `lenis` | native CSS `scroll-behavior: smooth` | **Rejected by locked decision.** No lerp, no `scrollTo` offset/duration control, no `gsap.ticker` handoff — criterion 1 becomes unachievable. |
| `lenis` | GSAP `ScrollSmoother` | Would collapse scroll-engine and ScrollTrigger into one package and *remove* the ScrollTrigger↔Lenis integration the spec describes. Also a plugin the spec does not name. |
| built-in GSAP ease strings | registered `CustomEase` | **Rejected by locked decision.** All five spec values are stock GSAP eases; `CustomEase` is extra plugin weight for zero behavioural gain. |
| `useGSAP` | raw `useEffect` + manual `gsap.context()` | Rejected by locked decision. `entrance-screen.tsx` currently uses raw `useEffect` with no autorevert and is the precedent this phase replaces. |
| `useSearchParams()` for `?debug=1` | `window.location.search` in an effect | **Recommend the latter.** `useSearchParams()` in a statically-prerendered route forces a `Suspense` boundary and otherwise deopts the whole page to client rendering. See Pitfall 5. [CITED: https://nextjs.org/docs/messages/missing-suspense-with-csr-bailout] |

### Installation

```bash
# pnpm is the package manager of record here: node_modules/.pnpm exists and pnpm-lock.yaml is tracked.
# (There is no package-lock.json. Note the repo's own .npmrc carries pnpm-style public-hoist-pattern keys.)
pnpm add lenis@^1.3.27
```

**Do NOT** install `lenis@next`, `lenis@dev`, or any `2.0.0-dev.*` — the registry's `dev` dist-tag
currently points at `2.0.0-dev.5` and `latest` at `1.3.27`.
[VERIFIED: `npm view lenis dist-tags` this session → `{ framer: '1.3.25-framer', latest: '1.3.27', dev: '2.0.0-dev.5' }`]

### Version verification

Every version above was confirmed against the correct registry or the file on disk this session:

```bash
node -e "['gsap','@gsap/react'].forEach(p=>console.log(p, require('./node_modules/'+p+'/package.json').version))"
#   gsap 3.13.0
#   @gsap/react 2.1.2
ls node_modules/lenis            # → ENOENT (absent)
npm view lenis version            # → 1.3.27
npm view lenis dist-tags          # → { latest: '1.3.27', dev: '2.0.0-dev.5', ... }
npm view gsap version             # → 3.15.0 (latest) — the project stays on the lockfile's 3.13.0
```

**Do not bump GSAP.** `^3.12.7` permits 3.15.0, but `pnpm-lock.yaml` pins 3.13.0 and this session
measured against 3.13.0. `pnpm add lenis` does **not** re-resolve gsap because it is already locked.

TTM: GSAP `^3.12.7` resolves on disk to **3.13.0** (not 3.12.x) — `SplitText` is free at that
version, which is why the spec treats it as available. [VERIFIED: node_modules/gsap/package.json]

## Package Legitimacy Audit

> Run via the seam: `gsd_run query package-legitimacy check --ecosystem npm lenis` (executed this session).

| Package | Registry | Age (package) | Latest publish | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|---------------|----------------|-----------|-------------|---------|-------------|
| `lenis` | npm | created **2023-04-03** (3.5 yrs, 121 versions) | **2026-10-15** (2 days before research) | **1,910,264 / week** | `github.com/darkroomengineering/lenis` | **SUS** — reason: `too-new` | **Flagged — planner must add `checkpoint:human-verify` before install** |
| `gsap` | npm | already a dependency, lockfile-pinned 3.13.0 | — | 6,044,062 / week | `github.com/greensock/GSAP` | OK (no new install) | Approved (no action) |
| `@gsap/react` | npm | already a dependency, 2.1.2 on disk | — | — | `github.com/greensock/react` | OK (no new install) | Approved (no action) |

**Reading the `SUS` verdict honestly.** The seam's only reason is `too-new`, which keys on the
**latest version's publish timestamp** (1.3.27 landed 2026-10-15, two days before this research),
not on package age. Every other signal is clean and strong: `exists: true`, `deprecated: false`,
`postinstall: null`, a real source repo, and ~1.9M weekly downloads. The package is 3.5 years old
with 121 published versions. The verdict is therefore a **recency** flag, not a legitimacy flag.
[VERIFIED: `gsd_run query package-legitimacy check --ecosystem npm lenis` → `{"name":"lenis","verdict":"SUS","signals":{"exists":true,"publishedAt":"2026-10-15T15:44:06.231Z","weeklyDownloads":1910264,"repoUrl":"git+https://github.com/darkroomengineering/lenis.git","deprecated":false,"postinstall":null,"ecosystem":"npm"},"reasons":["too-new"]}`]

**Two acceptable mitigations — the planner should choose one and record it:**

1. **Pin to the previous patch, `lenis@1.3.26`** (published 2026-08-05, ~10 weeks old → would not
   trip `too-new`). This is the conservative choice and costs nothing Phase 3 needs: the
   `respectReducedMotion` / `anchors` / `autoRaf` API surface used here is present in 1.3.26.
   *Caveat:* the source-verified line numbers in this document are from **1.3.27**, so a pin to
   1.3.26 moves them; the *behaviours* cited were introduced well before 1.3.26 but were not
   re-read on that exact version.
2. **Install `lenis@^1.3.27` behind a `checkpoint:human-verify` task**, on the recorded basis that
   the SUS verdict is `too-new` on a 3.5-year-old, 1.9M-downloads-per-week package with no
   postinstall script.

*Per the protocol, `lenis` is **not** tagged `[VERIFIED: npm registry]`: a `SUS` verdict forbids
that tag regardless of registry existence. Every claim about it below is tagged `[CITED]` against
its official README/source, or `[ASSUMED]` where it is a projection.*

**Packages removed due to `SLOP` verdict:** none.
**Packages flagged as suspicious `SUS`:** `lenis` (reason: `too-new` — planner inserts
`checkpoint:human-verify` before the install task).

---

## Architecture Patterns

### System Architecture Diagram

```text
                        SERVER (RSC) — rendered once per locale, prerendered
  ┌──────────────────────────────────────────────────────────────────────────────────┐
  │  src/app/[locale]/layout.tsx                                                    │
  │    <html class="dark"> <body>                                                    │
  │      ThemeProvider → NextIntlClientProvider                                     │
  │        ├── <MotionProvider>            ← FIRST provider mount (client boundary)  │
  │        │     └─ {children}                                                      │
  │        └── <GrainOverlay/>            (unchanged, z-60)                          │
  │                                                                                  │
  │  src/app/[locale]/page.tsx  (SERVER) — 7 <Section> shells, min-h-svh             │
  │      <Section index={2}>                                                         │
  │        <SplitReveal variant="heading">   ← CLIENT leaf                           │
  │          <h2 id="sobre-heading">…</h2>   ← SERVER-rendered, passed as children    │
  │        </SplitReveal>                                                            │
  └──────────────────────────────────────────────────────────────────────────────────┘
                    │ (client boundary: only the wrappers, not the shells)
                    ▼
  ╔══════════════════════════════ BROWSER / CLIENT ══════════════════════════════════╗
  ║                                                                                  ║
  ║  MotionProvider  (mounts ONCE — StrictMode-idempotent)                            ║
  ║    │                                                                             ║
  ║    ├─ resolve reduced motion ONCE                                                ║
  ║    │    matchMedia('(prefers-reduced-motion: reduce)')                           ║
  ║    │        │                                                                    ║
  ║    │        ├── matches === false ──►  new Lenis({ …7 spec constants })          ║
  ║    │        │                            lenis.on('scroll', ScrollTrigger.update)║
  ║    │        │                            gsap.ticker.add(tick)                   ║
  ║    │        │                            gsap.ticker.lagSmoothing(0)             ║
  ║    │        │                                    │                               ║
  ║    │        │                                    ▼                               ║
  ║    │        │                        ┌─────── ONE RAF LOOP ────────┐             ║
  ║    │        │                        │  gsap.ticker (requestAF)    │             ║
  ║    │        │                        │    ├─ gsap globalTimeline   │             ║
  ║    │        │                        │    ├─ lenis.raf(t * 1000)   │             ║
  ║    │        │                        │    └─ debug overlay listener│             ║
  ║    │        │                        └────────────┬────────────────┘             ║
  ║    │        │                                     │ scroll position              ║
  ║    │        │                                     ▼                              ║
  ║    │        │                        lenis.on('scroll') → ScrollTrigger.update   ║
  ║    │        │                                     │                              ║
  ║    │        │                                     ▼                              ║
  ║    │        │                        ScrollTrigger.onEnter → tween runs           ║
  ║    │        │                                                                     ║
  ║    │        └── matches === true ───►  NO Lenis instance at all                   ║
  ║    │                                    native scroll; no ticker scroll bridge    ║
  ║    │                                    every reveal = instant visibility         ║
  ║    │                                                                              ║
  ║    ├─ provide usePrefersReducedMotion() via context                               ║
  ║    │                                                                              ║
  ║    └─ refresh policy                                                              ║
  ║         document.fonts.ready → ScrollTrigger.refresh()                            ║
  ║         images loaded        → ScrollTrigger.refresh()                            ║
  ║                                                                                   ║
  ║  Reveal / SplitReveal  (client leaves, accept `children`)                          ║
  ║    ├─ reducedMotion ─► render children visible, mount NO tween                    ║
  ║    └─ else ─► gsap.set(from state) on init, then ScrollTrigger once at the         ║
  ║              spec threshold → tween to the `to` state                             ║
  ║                                                                                   ║
  ║  SplitReveal internals                                                            ║
  ║    useGSAP({ scope, revertOnUpdate }, [fontReady, reducedMotion])                  ║
  ║      └─ SplitText.create(el, { type:'lines,chars', mask:'lines',                   ║
  ║                              autoSplit:true, onSplit(self) {                       ║
  ║                                 return gsap.from(self.chars|lines, …tokens)         ║
  ║                              } })                                                 ║
  ║      ↑ useGSAP reverts the SplitText instance on unmount (spec rule, structurally) ║
  ║                                                                                   ║
  ║  DebugOverlay (?debug=1)  — reads window.location.search in an effect              ║
  ║    fps  ◄── gsap.ticker listener (time, deltaTime, frame)                          ║
  ║    active triggers ◄── ScrollTrigger.getAll().length                              ║
  ║    physics bodies  ◄── physicsBodyCount() registry stub → 0                        ║
  ╚═══════════════════════════════════════════════════════════════════════════════════╝
                    ▲
                    │ imports (constants only, no runtime)
                    │
  ╔══════════════ SHARED CONSTANT MODULES (isomorphic, zero side effects) ════════════╗
  ║  src/lib/motion/eases.ts          — exactly 5 names, `as const`                   ║
  ║  src/lib/motion/tokens.ts         — durations / staggers / thresholds             ║
  ║  src/lib/motion/fallback-matrix.ts— declaration surface (typed)                   ║
  ║  src/lib/motion/physics-registry.ts— body-count accessor, returns 0 in Phase 3    ║
  ╚═══════════════════════════════════════════════════════════════════════════════════╝
                    ▲
                    │ read (never imported)
                    │
  ╔════════════════════ BUILD / TOOLING — `npm run probe` (Node, no browser) ═════════╗
  ║  scripts/probe/phase-03-*.ts   (compiled CJS → .next/gsd-probe, run by run.cjs)   ║
  ║    • source assertions  : registry shape, 5 ease names, no 6th, layout-property    ║
  ║                           absence, no `invalidateOnRefresh: false`, hero-title     ║
  ║                           never inside a SplitText path                            ║
  ║    • built-output assertions : gzip of pinned dependency artifacts vs ≤60 KB       ║
  ║    • CONVENTIONS (f): every built-output claim travels with a source claim         ║
  ╚═══════════════════════════════════════════════════════════════════════════════════╝
```

**Reading the diagram:** the primary use case is *scroll → reveal*. A wheel event enters Lenis
(reduced-motion false), which writes a smoothed scroll position; the same `requestAnimationFrame`
that runs `lenis.raf` also runs the GSAP global timeline; Lenis emits `scroll`, which calls
`ScrollTrigger.update`; ScrollTrigger evaluates progress and fires `onEnter`; the reveal tween
plays. There is exactly **one** green arrow through the whole chain, which is why the loop must be
owned in one place. Under reduced motion the entire Lenis/Lenis-scroll/ScrollTrigger-update spine is
**absent** and the reveal resolves immediately — the diagram's lower branch.

### Recommended Project Structure

```text
src/
├── providers/
│   └── motion-provider.tsx          # Lenis lifecycle + gsap.ticker wiring + plugin
│                                    #   registration + reduced-motion context + refresh policy
├── lib/
│   └── motion/
│       ├── eases.ts                 # exactly 5 named eases (as const)
│       ├── tokens.ts                # durations, staggers, thresholds, refresh policy values
│       ├── fallback-matrix.ts       # the declaration surface (content deferred per-system owner)
│       └── physics-registry.ts      # typed body-count accessor; returns 0 until Phase 5
├── components/
│   └── motion/
│       ├── reveal.tsx               # generic transform/opacity wrapper  ('use client')
│       ├── split-reveal.tsx         # SplitText wrapper, cva variant union ('use client')
│       └── debug-overlay.tsx        # ?debug=1 instrumentation ('use client', aria-hidden)
└── app/[locale]/layout.tsx          # (edit) mount MotionProvider + import lenis CSS
```

Naming convention: **kebab filenames, camelCase exports** — the existing repo convention
(`use-cv-download.ts` → `useCvDownload`, `grain-overlay.tsx` → `GrainOverlay`).
`src/components/motion/` mirrors the existing `src/components/sections/` shape;
`src/providers/` is a new folder named by the spec's `implementationFiles`.
**No file goes under `src/components/ui/`** (CONVENTIONS (a)).

### Pattern 1: The single-RAF wiring (spec verbatim, README-matched)

**What:** hand Lenis's frame step to `gsap.ticker` and disable GSAP's lag smoothing.
**When to use:** always, once, in `MotionProvider`.
**Why it is correct:** `gsap.ticker` is already driven by `requestAnimationFrame` and already runs
the GSAP global timeline, so attaching `lenis.raf` to it makes the smoothed scroll position and the
tweens that consume it update in the *same* frame. A second RAF (Lenis's own `autoRaf: true`, or a
hand-rolled `requestAnimationFrame` loop) produces a one-frame offset between scroll position and
tween progress — the jitter criterion 1 forbids.

```js
// Source: docs/mockup-spec.json → interactionArchitecture.scrollEngine.integration.wiring (verbatim)
// Source: https://github.com/darkroomengineering/lenis (official README, "GSAP ScrollTrigger" setup)

// wiring[0] — Phase 3 registers ONLY ScrollTrigger + SplitText (locked decision);
// the remaining six names are the full-milestone list, not this phase's.
gsap.registerPlugin(ScrollTrigger, SplitText)

const lenis = new Lenis({ /* the 7 spec constants */ })

// wiring[1]
lenis.on('scroll', ScrollTrigger.update)

// wiring[2] — gsap.ticker's first callback arg is SECONDS; lenis.raf wants MILLISECONDS.
gsap.ticker.add((t) => lenis.raf(t * 1000))
gsap.ticker.lagSmoothing(0)
```

### Pattern 2: `useGSAP` as the cleanup mechanism, `onSplit` as the animation factory

**What:** create the `SplitText` instance inside `useGSAP`, and create the tween inside `onSplit`,
**returning** it.
**When to use:** every `SplitReveal` instance.

```tsx
// Source: https://gsap.com/docs/v3/Plugins/SplitText/#responsive-line-splitting (official docs, verbatim shape)
// Source: https://gsap.com/resources/React/ (useGSAP config object + automatic revert of SplitText instances)
useGSAP(
  () => {
    SplitText.create(element, {
      type: 'lines,chars',
      mask: 'lines',
      autoSplit: true,
      onSplit(self) {
        // MUST be created here, and MUST be returned.
        return gsap.from(self.chars, { ...TOKENS.heading, ...EASES.entrance })
      },
    })
  },
  { scope: containerRef, dependencies: [fontsReady, reducedMotion], revertOnUpdate: true },
)
```

### Pattern 3: Client wrapper, server children

**What:** `Reveal`/`SplitReveal` are `'use client'` and render `{children}` verbatim.
**When to use:** everywhere a Server Component's heading or paragraph needs a reveal.

```tsx
// From a SERVER component (page.tsx):
<SplitReveal variant="heading">
  <h2 id="sobre-heading" className="text-mono-tiny text-muted-foreground">[ sobre ]</h2>
</SplitReveal>
```

The `<h2>` is server-rendered and passed as an *already-rendered* prop, so it never enters the
client module graph — the Next.js docs state this explicitly: `"use client"` "does not apply to
Server Components passed as children or other props. Those components are not imported into the
Client Component's module graph."
[CITED: https://nextjs.org/docs/app/getting-started/server-and-client-components]

This is what keeps Phase 2's D-21 promise ("sections stay Server Components; only interactive
leaves are client components") true while criterion 3's reveals still land on the shells.

### Pattern 4: Reduced motion resolved once, at the provider

**What:** one `matchMedia` subscription in the provider, published through context; every consumer
reads the context.
**When to use:** always. Criterion 2's "toggling the OS setting applies without a reload" is a
property of the *subscription*, so it must live in exactly one place.

```tsx
// Source: pattern from React docs (useSyncExternalStore + matchMedia), standard practice.
const QUERY = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener('change', onChange)
  return () => mql.removeEventListener('change', onChange)
}

// useSyncExternalStore keeps the value React-correct (no tearing) AND gives
// a server snapshot of `false`, so SSR renders the visible state and hydration matches.
const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
```

### Anti-Patterns to Avoid

- **`autoRaf: true`, or a second `requestAnimationFrame` loop.** Violates the one-loop rule and
  breaks criterion 1 even when the page *looks* smooth.
- **Calling `lenis.raf` and letting ScrollTrigger also poll scroll.** The spec is explicit:
  "Lenis drives ScrollTrigger, ScrollTrigger does not drive Lenis." No `scrollerProxy` is needed
  because Lenis scrolls `window` (`ScrollTrigger.scrollerProxy not needed (Lenis scrolls window)`).
- **Registering all eight plugins now.** Six of them have no tween in Phase 3. Each is measured
  bytes against the ≤60 KB budget for zero function (locked decision).
- **Reading `prefers-reduced-motion` in each leaf.** Two readers desync on OS toggle.
- **Using `useSearchParams()` for the debug flag.** Deopts the prerendered page to client
  rendering. See Pitfall 5.
- **Relying on Lenis's `respectReducedMotion` default instead of calling `destroy()`.** Passes a
  "smooth scroll is off" observation while failing the criterion's literal requirement. Pitfall 1.
- **A `motion-provider.tsx` exported from a Server Component.** The provider owns effects; it must
  be a client module, and the layout must remain a Server Component that renders it.
- **Putting duration/stagger literals in the component files.** `tokens.ts` is the single home
  (QUALITY-03, CONVENTIONS (c)); Phases 4–8 read them.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Smooth scroll with a controllable frame step | A custom wheel listener + lerp loop | `lenis` core with `autoRaf: false` | Lenis already handles touch/wheel classification, nested-scroll opt-out (`data-lenis-prevent`), anchor interception, `autoResize` via `ResizeObserver`, overscroll, `scrollend` events, and native-scroll passthrough. A hand-rolled loop re-derives all of it and gets the iOS/selection edge cases wrong. [CITED: https://github.com/darkroomengineering/lenis] |
| Splitting text into lines/words/chars | Manual `innerHTML` splitting, `Range` measurement, or a `getClientRects`-per-word walk | `SplitText.create()` | Line detection via range measurement, re-split on resize *and* on font load (`autoSplit`), resuming in-flight animations across re-splits, masking wrappers, `deepSlice` for nested inline elements, and automatic `aria-label`/`aria-hidden` are all built in. The docs warn that splitting before fonts load mis-measures lines — `autoSplit` is the fix, and it is not something a hand-rolled splitter gets for free. [CITED: https://gsap.com/docs/v3/Plugins/SplitText/] |
| Reduced-motion detection | A `useState` + `useEffect` + `matchMedia` per component | Provider-owned `useSyncExternalStore` subscription | Avoids hydration mismatch (server snapshot `false`), avoids tearing, and centralises the one subscription criterion 2 depends on. |
| Cleanup of GSAP objects on unmount / dep change | Manual `gsap.killTweensOf`, manual `split.revert()`, manual `ScrollTrigger.getAll().kill()` | `useGSAP({ revertOnUpdate })` | `useGSAP` wraps `gsap.context()`: every animation, ScrollTrigger, Draggable and SplitText created during hook execution is recorded and reverted together. The spec's "never split the same node twice" rule and the "revert splits on unmount" rule become structural, not remembered. [CITED: https://gsap.com/resources/React/] |
| A frame-rate readout for the debug overlay | A bespoke `performance.now()` RAF sampler | `gsap.ticker.add((time, deltaTime, frame) => …)` | The ticker already reports `deltaTime` in milliseconds on every frame the phase already owns; `fps ≈ 1000 / deltaTime`. A second sampler would add a competing frame source — the exact thing this phase forbids. [CITED: https://gsap.com/docs/v3/GSAP/gsap.ticker/] |
| Trigger position recalculation after late layout shifts | Manual `ScrollTrigger.getAll().forEach(t => t.kill())` + recreate | `invalidateOnRefresh: true` on each trigger + `ScrollTrigger.refresh()` | `refresh()` recomputes start/end; `invalidateOnRefresh` additionally flushes the tween's cached `from` values. Without the flag, the positions update but the tween's recorded start values stay stale — the classic "reveal plays from the wrong offset after a font load". [CITED: https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.refresh/] |
| Zero-`width` tween compliance | A lint rule | A source assertion in the probe | Crafted by hand only because no existing mechanism covers it; see Pitfall 8 for the *shape* the assertion must take. |

**Key insight:** in this domain every "small" custom implementation is a re-derivation of a
solved edge case (font-load re-split, iOS touch inertia, lag smoothing, context-scoped teardown).
The phase's job is to *wire* those solutions into one loop and one registry — not to reimplement
any of them.

---

## Common Pitfalls

> Ordered by how expensive the failure is. Pitfalls 1–3 each silently pass a shallow test while
> failing a stated success criterion, which is the worst failure shape available in this phase.

### Pitfall 1: `respectReducedMotion` satisfies the *observation* but not the *criterion*

**What goes wrong:** the implementer reads Lenis's option table, sees
`respectReducedMotion` default `true`, concludes reduced motion is already handled, and does not
call `destroy()`. The page then behaves *almost* right under reduced motion — scrolling tracks the
input device 1:1, anchor jumps are instant — while criterion 2's literal requirement ("Lenis is
destroyed (native scrolling takes over)") is unmet, `window.lenis` stays populated, the Lenis
instance keeps running inside `gsap.ticker`, and the `lenis` class stays on `<html>`.

**Why it happens:** Lenis 1.3.x added real reduced-motion support. Its README says smoothing is
disabled and the preference is picked up live without a reload — which is true. The subtlety is
*how*: the instance keeps running and neutralises itself per call, rather than shutting down.

**The source-verified mechanism** (Lenis 1.3.27, `dist/lenis.mjs`):

```js
// lenis.mjs:752-760  — scrollTo(), verbatim
scrollTo(_target, { offset = 0, immediate = false, lock = false, programmatic = true,
  lerp = programmatic ? this.options.lerp : void 0,
  duration = programmatic ? this.options.duration : void 0,
  easing = programmatic ? this.options.easing : void 0,
  onStart, onComplete, force = false, userData } = {}) {
  if (this.prefersReducedMotion) if (programmatic) immediate = true;
  else {
    lerp = 1;
    duration = void 0;
    easing = void 0;
  }
```

So **user input** (`programmatic: false`, which is what `onVirtualScroll` passes for wheel and
touch) gets `lerp = 1` — 1:1 tracking, no smoothing — and **programmatic** scrolls become
`immediate`. The getter is `lenis.mjs:1033-1034`:
`return this.options.respectReducedMotion && this.reducedMotionMediaQuery.matches`.

**How to avoid:**

```tsx
// The criterion's literal requirement, satisfied explicitly.
if (reducedMotion) {
  lenis?.destroy()      // removes listeners, destroys virtualScroll + dimensions,
                        //   cancels autoRaf, and cleanUpClassName() strips every `lenis*` class
  return                // no ticker entry at all
}
```

`destroy()` is thorough — verified verbatim at `lenis.mjs:493-505`, it removes the native-scroll,
`scrollend`, `pointerdown` and (when `anchors`) `click` listeners, destroys `virtualScroll` and
`dimensions`, calls `cleanUpClassName()` (which removes `lenis` **and** every `lenis-*` class), and
cancels the raf id. Re-enabling on an OS toggle-back means constructing a **new** instance, because
a destroyed instance is not restartable.

**Warning signs:** `document.documentElement.className.includes('lenis')` is still true under
reduced motion; `window.lenis` is still an object; `lenis.prefersReducedMotion === true` (that
getter can only be true if the instance exists — which is itself the tell).

---

### Pitfall 2: Strict Mode double-invokes the provider effect — the literal "double-tick"

**What goes wrong:** criterion 1 forbids "no jitter, double-tick or lag spike". Next.js App Router
enables React Strict Mode **by default**, so in development every effect mounts, unmounts and
remounts. A provider whose effect is not idempotent-with-total-cleanup ends up with **two** Lenis
instances (the first leaked), **two** `gsap.ticker` callbacks calling `lenis.raf`, and a
`lagSmoothing(0)` applied twice. `ScrollTrigger.update` fires twice per scroll event.

**Why it happens:** the failure is invisible in a production build (Strict Mode only double-invokes
in development), so a plan that verifies criterion 1 with `npm run dev` alone will not see it — and
a plan that verifies only in production will ship a dev experience that misleads every later phase.

**Evidence it applies here:** "Since Next.js 13.5.1, Strict Mode is `true` by default with `app`
router". This repo is on **next 15.2.4**.
[CITED: https://nextjs.org/docs/app/api-reference/config/next-config-js/reactStrictMode]

**How to avoid:**

1. Make the effect's cleanup **total and symmetric**: `gsap.ticker.remove(tick)`, restore
   `gsap.ticker.lagSmoothing(500, 33)` (the documented defaults) or simply accept that one global
   value persists — but *document the choice*; `lenis.destroy()`; `mql.removeEventListener`.
2. Prefer `useGSAP` where a GSAP context is the right cleanup unit (it reverts animations,
   ScrollTriggers, Draggables **and SplitText instances** created during hook execution).
3. Verify criterion 1 in **both** modes, and say which one carries the claim. Recommended split:
   the *structural* claim (one ticker entry, one Lenis instance) is asserted in the probe against
   source; the *rendered* claim (no visible jitter) is a headless-browser read against
   `npm run dev` **and** against `npm run build && npm start`, because that is where the two
   differ.

**Warning signs:** `gsap.ticker`'s internal listener list has more than one entry for the phase's
callback; two `lenis` objects reachable; scroll events dispatched twice per wheel tick in devtools.
An easy detector to build into the debug overlay: render `ScrollTrigger.getAll().length` — it
double-counts immediately if triggers were created twice.

---

### Pitfall 3: Splitting before fonts resolve, and `autoSplit` animations created outside `onSplit`

**What goes wrong:** the split measures line boxes against fallback font metrics; when Inter /
Source Serif 4 / JetBrains Mono swap in, every line re-flows. Lines are then the wrong height, the
masked wrappers clip the wrong spans, and reveals look sheared. Downstream of that,
`invalidateOnRefresh` does not save you — it flushes *tween* `from` values, not the *split
structure*.

**Why it happens:** the spec's rule ("wait for `document.fonts.ready` before splitting (avoids
mis-measured lines)") is easy to read as optional. GSAP's docs go further and state that with
`autoSplit: true` you **must** create animations inside `onSplit()` — otherwise a re-split produces
fresh line/char elements that no existing tween references, and the animation silently detaches.

**How to avoid:** the three-part belt the locked decisions already prescribe — (a) gate on
`document.fonts.ready`; (b) `autoSplit: true`; (c) create the tween inside `onSplit` and **return**
it so SplitText cleans up the previous animation and applies its saved `totalTime()`. The docs
state the return-value behaviour verbatim: "If you `return` the animation in the `onSplit()`,
SplitText will automatically clean up and synchronize the animation on each re-split."
[CITED: https://gsap.com/docs/v3/Plugins/SplitText/]

**Two further SplitText traps worth knowing now** (both from the same docs page):

- Per-character splitting loses kerning, so characters "shift slightly". The documented remedy is
  `font-kerning: none; text-rendering: optimizeSpeed;` on the split element. This affects the
  `heading` and `eyebrow` variants (both split chars). It is a *rendered* fidelity detail — decide
  it now, in `tokens.ts`/`globals.css`, rather than discovering it in Phase 4.
- `text-wrap: balance` "interferes with clean text splitting" — so a later phase must not add it to
  a heading that `SplitReveal` targets. Worth a one-line note in the fallback-matrix declaration
  surface's neighbourhood, because nothing else will catch it.

**Warning signs:** masks clipping mid-glyph; line counts changing between first paint and after
swap; the reveal replaying from the start on a window resize.

---

### Pitfall 4: `?debug=1` read through `useSearchParams()` deopts the prerendered page

**What goes wrong:** the simplest way to read a query flag in a client component is
`useSearchParams()`. In a statically-rendered route that forces a `Suspense` boundary around the
tree up to the closest boundary — and without one, it "will opt the entire page into client-side
rendering", which for this project means the prerendered shells (`generateStaticParams` for
`en`/`pt-BR`) stop being prerendered. A debug affordance nobody sees in production would then cost
the milestone's LCP target and CLS target (spec: LCP < 2.0s, CLS < 0.05).

**Why it happens:** the flag is conceptually "query data", so the hook looks right. But the overlay
is *instrumentation*, not rendering — the page's markup does not depend on the flag at all.

**How to avoid:** read it in an effect and never render any part of the query string:

```tsx
'use client'
const [enabled, setEnabled] = useState(false)
useEffect(() => {
  // window.location.search is fully client-side; no Suspense boundary, no CSR bailout.
  if (new URLSearchParams(window.location.search).get('debug') === '1') setEnabled(true)
}, [])
```

Next.js's own guidance endorses exactly this: "if you're only reading search params to do something
like send a logging event, you can read `window.location.search` in an Effect or an event handler."
[CITED: https://nextjs.org/docs/app/api-reference/functions/use-search-params]

**Second-order benefit:** the `useEffect` path makes the overlay structurally invisible to SSR, so
"never ships to a normal visitor" is a property of the code shape, not of a conditional.
**Security note (see Security Domain):** the overlay must render **no** value derived from the query
string — only a boolean — or it becomes a reflective-injection surface.

**Warning signs:** a `Suspense` boundary appearing in `layout.tsx`/`page.tsx` that exists only to
placate a debug overlay; the build log reporting the route as dynamic; `useSearchParams` appearing
anywhere in `src/`.

---

### Pitfall 5: The bundle budget is consumed before the phase's own code is written

**What goes wrong:** the ≤60 KB gz `jsBudget` is described as "motion layer <= 60KB gz total
(Lenis 3KB + GSAP core + tree-shaken plugins)". Measured this session on the artifacts actually on
disk and on the registry:

| Artifact | gzip -9 (bytes) | ≈ KB | Source |
|---|---|---|---|
| `gsap/dist/gsap.min.js` | 28,114 | 27.5 | measured on `node_modules/gsap@3.13.0` |
| `gsap/dist/ScrollTrigger.min.js` | 17,841 | 17.4 | measured |
| `gsap/dist/SplitText.min.js` | 3,449 | 3.4 | measured |
| `lenis/dist/lenis.min.js` | 5,425 | 5.3 | measured on the published 1.3.27 tarball via unpkg |
| `lenis/dist/lenis.mjs` (the module Next actually bundles) | 8,238 | 8.0 | measured (pre-minification; the bundler will minify) |
| `@gsap/react/dist/index.js` | 1,070 | 1.0 | measured on 2.1.2 |
| **Third-party subtotal** | **55,899** | **≈ 54.6** | `gsap.min + ScrollTrigger.min + SplitText.min + lenis.min + @gsap/react/dist` |

That is **≈54.6 KB of a 60 KB budget**, leaving **≈5.4 KB** for `motion-provider.tsx`, `eases.ts`,
`tokens.ts`, the fallback matrix, `reveal.tsx`, `split-reveal.tsx`, `debug-overlay.tsx` **and** the
`lenis.css` import. The spec's own "Lenis 3KB" is optimistic by ~2.3 KB against the published
minified build.

**Why it happens:** "tree-shaken plugins" is doing a lot of work in that sentence. GSAP core is not
meaningfully tree-shakeable by module (it is one side-effect-bearing engine), so the *only* lever
the phase controls is **which plugins are registered** — which is exactly why the locked decision
trims the register list from eight names to two.

**How to avoid:**

1. Register **only** `ScrollTrigger` and `SplitText` (locked). Each deferred plugin is real bytes:
   `Draggable.min.js`, `Flip.min.js`, `ScrollToPlugin.min.js`, `DrawSVGPlugin.min.js`,
   `MotionPathPlugin.min.js`, `InertiaPlugin.min.js` all exist as separate dist files.
2. Keep the phase's own modules **constant-only**. `eases.ts` and `tokens.ts` must have zero imports
   (not even a type import from a runtime module) so they minify to a few hundred bytes.
3. Import `@gsap/react`'s `useGSAP` — do **not** ship `gsap/dist/gsap.js`'s full UMD build; the
   bundler resolves `gsap`'s `module` entry (`index.js`) and tree-shakes from the ESM source.
4. Measure the *bundled* result once, early, and record the number — do not leave the budget to the
   end of the phase. See Validation Architecture §"Budget measurement design" for the method.

**Note on an important asymmetry:** `gsap` is **already in the client bundle** today —
`src/components/sections/entrance-screen.tsx`, `src/components/ui/number-ticker.tsx` and
`src/components/ui/text-fill.tsx` all `import gsap from 'gsap'`, and two built chunks already
contain gsap markers (measured: `.next/static/chunks/0b0944fb-*.js` 19,582 B gz and
`.next/static/chunks/729-*.js` 21,457 B gz). So GSAP core is a **sunk cost**, and Phase 3's
*incremental* addition is ScrollTrigger + SplitText + Lenis + `@gsap/react` + its own modules
(≈28 KB gz). A 60 KB *incremental* framing would therefore be very loose; the criterion must be
read as the spec writes it — a **total** for the motion layer, which is the tight reading and the
honest one. **This framing decision belongs in the plan**, because it determines whether the
assertion is easy or hard to pass.

**Warning signs:** any `.min.js` of a plugin in the diff; a `tokens.ts` that imports something;
`import * as gsap from 'gsap'`.

---

### Pitfall 6: "The hero title is never split" is an *absence* — and absences regress silently

**What goes wrong:** criterion 3 says "the hero title is deliberately never split". There is no
runtime flag for this; there is only the *absence* of a `SplitReveal` wrap. In Phase 4, someone
restyling the hero sees an existing `SplitReveal` next to the hero markup and wraps the title in
it — the lightest possible change — and the criterion is broken with no error.

**Why it happens:** the spec supplies the reason in the data (`hero.display.reason`: "the title
renders as 3 pixel-aligned masked layers (base / mid / core). Splitting one layer desynchronizes the
others") but the reason lives in a JSON file nobody opens while editing a component.

**How to avoid:**

1. Make the ban **greppable as a statement**, not merely as an omission. The fallback-matrix /
   declaration surface should carry the `hero.display` row with its `split: 'NONE'` and reason, in
   the same typed module the probe reads — so criterion 3's hero clause is asserted against a
   declared value, not against the page source.
2. Add a **source assertion** that no `SplitReveal` (and no `SplitText.create`) call site is inside
   `src/components/sections/hero.tsx`. That is the enforceable half, and it is cheap. (Note: Phase 4
   rewrites `hero.tsx`; the assertion must be phrased so it survives a rewrite — assert on the file,
   not on a line.)
3. Carry the reason as a comment at the `SplitReveal` component's export, where a Phase 4 author
   will actually be reading.

**Warning signs:** a `variant` value on `SplitReveal` that does not correspond to a spec
`textSystem.primitives` id; a `SplitReveal` wrapping a `clip-path`-animated wrapper.

---

### Pitfall 7: The `from`-state flash, and what "nothing left hidden" actually requires

**What goes wrong:** the locked decision renders content **visible** on the server and applies the
`from` state in JS on init. Without reduced motion that means: server HTML arrives fully legible,
then on hydrate the elements jump to `yPercent: 100; opacity: 0`, then reveal on scroll. For
anything above the fold that is a visible jump. Under reduced motion it is worse in the other
direction: if a consumer forgets the guard, a reveal that *did* apply the `from` state and whose
ScrollTrigger never fires (because there is no scroll smoothing and possibly no scroll at all)
leaves content hidden — the exact failure criterion 2 names.

**Why it happens:** the decision is a deliberate trade (it is what makes `noJs: "plain text"` hold),
but it moves the burden onto two places: the CSS belt, and every consumer's reduced-motion guard.

**How to avoid:**

1. The `@media (prefers-reduced-motion: reduce)` rule in `globals.css` must be written so it
   **overrides any inline transform/opacity the JS may have set** — i.e. it must include
   `!important`-equivalent specificity for the animated properties, not merely "don't animate".
   This is the belt, and it must hold even if JS ran and set the `from` state before the guard was
   consulted.
2. Build the guard into the primitives, not into consumers: `Reveal`/`SplitReveal` must read
   `usePrefersReducedMotion()` themselves and, when true, mount **no** tween and set **no** `from`
   state. Then "nothing left hidden" is a property of two files rather than of every future call
   site.
3. Add a `once: false` vs `once: true` note: criterion 3's spec rows use `once` for `heading.reveal`;
   a `once` trigger whose `onEnter` is missed (element already scrolled past on a deep link, or
   restored scroll position on reload) never fires, leaving content hidden. Assert a "start
   position already passed" path — for example `ScrollTrigger` fires `onEnter` on creation when the
   start is already scrolled past, but that behaviour is worth an explicit check rather than an
   assumption.
4. Verify the no-JS state by disabling JS in the browser: all seven shell headings must be legible.

**Warning signs:** a Rise reveal that never plays on a page loaded at a deep anchor; content
visible in "View Source" but blank after hydration.

---

### Pitfall 8: The negative "no `width`/`height`/`top`/`left`" grep will false-positive immediately

**What goes wrong:** the locked decision prescribes "a negative source grep for
`width`/`height`/`top`/`left` inside tween configs". Taken literally over `src/`, that grep **cannot
pass on correct code**, because the phase's own token module must contain the spec's trigger
strings and dimension-ish keys. `tokens.ts` legitimately holds the `heading.reveal` trigger
`"top 82%, once"` — which contains the word `top` — and the spec also names a `hero.display` unmask
duration and `blur` cap whose config keys sit beside geometric values. A bare `grep -c 'top'` is
exactly the false-positive family Phase 2 already hit three times (deferred-items items 4 and 6;
`WINDOWS.md` #6, where the bare word `scratch` matched a comment in `error.tsx` and had to be
reworded).

**Why it happens:** "inside tween configs" is a semantic qualifier that grep cannot express. The
assertion must be written so that it means what it says.

**How to avoid — pick one shape and state it:**

- **Preferred: a positive allowlist of animated properties.** Assert that every property key
  appearing in a tween-object literal is drawn from a declared allowlist
  (`transform`, `opacity`, `filter`, `y`, `yPercent`, `x`, `xPercent`, `rotation`, `skewY`,
  `scaleX`, `clipPath`, `autoAlpha`, `willChange`, `duration`, `ease`, `stagger`, `delay`,
  `scrollTrigger`, `immediateRender`, `overwrite`, …). This is checked by a small, explicit
  extraction pass in the probe rather than by grep, and it is a *total* claim: it catches
  `margin`, `padding`, `inset` and anything else geometric, not just the four named ones. It also
  makes the property set reviewable, which is what the criterion is really about.
- **Acceptable: a scoped negative grep with an explicit, asserted exclusion list.** e.g. match
  `\b(width|height|top|left)\s*:` only inside files under `src/components/motion/` and
  `src/providers/`, and exclude the token/declaration modules by name — then **assert the exclusion
  list itself** (so the exclusion cannot silently grow to swallow the violation).

Either way: **the assertion must be shown RED against a deliberately violating mutant** before it is
trusted, exactly as Phase 2's plan 02-07 did ("showed each new rendered assertion RED against the
unfixed component before the fix landed"). An assertion that has never failed has not been tested.
The cheapest mutant for this one: add `width: '50%'` to a tween config and watch the probe fail.

**Also worth stating explicitly in the plan:** "never animate width/height" and the `scaleX`
substitute are a *rule for Phases 4–8*, not something Phase 3 can demonstrate (it ships no progress
bar and no dock). Phase 3's deliverable is the **assertion machinery** plus the token that names the
technique. Saying so prevents an unsatisfiable acceptance criterion — the same failure Phase 2 hit
with `isVisible` (`WINDOWS.md` #3).

**Warning signs:** a grep gate whose count is non-zero on the initial, correct commit and gets
"fixed" by rewording a comment (Phase 2 `WINDOWS.md` #6 is the precedent — and the *rewording* was
the defect, not the code).

---

### Pitfall 9: Verify-chain ordering / a stale `.next` makes the probe and the build non-deterministic

**What goes wrong:** the probe compiles to `.next/gsd-probe`, which lives **inside** `.next/`.
`next build` wipes `.next/`. A verify chain that runs `npm run probe` before `npm run build`
silently discards the compiled probes; a verify chain that runs `npx tsc --noEmit` or `next build`
against a stale `.next` has produced, in this exact environment, "Cannot find module for page:
/robots.txt" on an unchanged tree and `TS2307` carrying generated route types for a deleted page.

**Why it happens:** documented environment hazard, already waived with a written reason
(`.planning/WINDOWS.md` #5, status `waived`).

**How to avoid:** the ordering rule Phase 2 established and recorded is binding here too —

```bash
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npm run probe
```

and every per-task verify command must place `npm run probe` **after** any `next build`.
`pnpm add lenis` changes the dependency graph, so the **first** plan of this phase must run the
clean build, not assume the existing `.next` is usable.

**Warning signs:** `✗ <probe>: not compiled` from `run.cjs`; a build that fails on a route nobody
touched; type errors naming files that no longer exist.

---

### Pitfall 10: The probe harness cannot import the motion layer — so don't try

**What goes wrong:** the natural instinct is a probe that imports `MotionProvider` (or `eases.ts`
through the provider) and asserts its shape at runtime. Under `tsconfig.probe.json` that probe is
compiled to **CommonJS** with `moduleResolution: 'node'` and `jsx: 'react-jsx'`, then `require`d by
Node — and `motion-provider.tsx` imports `'use client'` modules, React and a CSS file. Requiring it
fails.

**Verified facts that shape the probe design (all measured this session):**

- `tsconfig.probe.json` has `"include": ["scripts/probe/**/*.ts"]` and emits to `.next/gsd-probe`
  with `module: "commonjs"` — so a probe runs in a CJS process with an `@/` resolver shim.
  [VERIFIED: tsconfig.probe.json:3-20; scripts/probe/run.cjs:69-80]
- `lenis` is **ESM-only** (`"main": "./dist/lenis.mjs"`, `exports["."].default = './dist/lenis.mjs'`).
  It *does* import cleanly in Node v22.16.0 — I ran both `require('./lenis.mjs')` (OK, `default` is a
  function) and `await import('./lenis.mjs')` (OK) — but no module-scope DOM access exists, so this
  works; constructing an instance does not (the constructor reads `window.lenisVersion`,
  `navigator.userAgent`, `document.documentElement`).
- `.next/static/chunks/` contains **zero** `.js.map` files (`find … -name '*.js.map' | wc -l` → 0),
  so per-module byte attribution from the build output is not available.
- The two existing chunks that contain gsap markers are 51,354 B raw / 19,582 B gz and 59,398 B
  raw / 21,457 B gz — i.e. a chunk is **not** a single library; gzipping a whole chunk would
  attribute React and everything else to the motion budget.

**How to avoid:** design the probes as **text-and-artifact** assertions, which is forced by the
harness anyway and is what the locked decision already describes ("a built-chunk gzip assertion …
and a negative source grep"):

1. **Source assertions** — read the module source with `node:fs` from `process.cwd()` and assert on
   its text/shape: the ease registry's key list and count; the variant union; the declared property
   allowlist; the absence of `invalidateOnRefresh: false`; the hero-title ban.
2. **Artifact assertions** — `stat`/`require`/`gzip` **pinned dependency artifacts** rather than
   built chunks (see Validation Architecture §"Budget measurement design").
3. Where a probe genuinely wants to *execute* motion code, it must construct a minimal DOM or skip
   it — and neither is warranted here.

**Warning signs:** a probe file with `import { MotionProvider }`; a probe that needs `jsdom` (a new
dependency the no-install posture forbids).

---

## Code Examples

> All spec values below are quoted **verbatim** from `docs/mockup-spec.json`, extracted with `node`
> this session (per the phase instruction not to dump the whole file).

### The ease registry — the spec's five names, verbatim

```json
// Source: docs/mockup-spec.json → interactionArchitecture.eases  [VERIFIED: extracted via node 2026-10-17]
{
  "$comment": "Register as CustomEase/GSAP eases once in src/lib/motion/eases.ts. Keep the library to 5 names — variety of easings is what makes a site feel incoherent.",
  "entrance": { "gsap": "expo.out",    "css": "cubic-bezier(0.16, 1, 0.3, 1)", "use": "reveals, image unmask, dock morph" },
  "ui":       { "gsap": "power3.out",  "css": "cubic-bezier(0.33, 1, 0.68, 1)", "use": "hovers, pill fills, nav indicator" },
  "handoff":  { "gsap": "power2.inOut",                                       "use": "section pushes and scroll-scrubbed transforms" },
  "magnetic": { "gsap": "power3.out",                                         "use": "magnetic buttons, cursor follow" },
  "soft":     { "gsap": "power1.out",                                         "use": "fades, color swaps, theme transitions" }
}
```

**Shipped shape** (closed union, greppable, exactly five keys — cargo-culting the JSON's `$comment`
key would break criterion 4's count assertion):

```ts
// src/lib/motion/eases.ts — zero imports, `as const`, exactly 5 keys.
// Only `entrance` and `ui` carry `css`; the spec gives no `css` key for the other three and
// inventing one would be coining a spec value (locked decision).
export const EASES = {
  entrance: { gsap: 'expo.out',    css: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  ui:       { gsap: 'power3.out',  css: 'cubic-bezier(0.33, 1, 0.68, 1)' },
  handoff:  { gsap: 'power2.inOut' },
  magnetic: { gsap: 'power3.out' },
  soft:     { gsap: 'power1.out' },
} as const

export type EaseName = keyof typeof EASES   // 'entrance' | 'ui' | 'handoff' | 'magnetic' | 'soft'
```

> **`gsap.registerEase` is not needed.** All five values are stock GSAP ease strings, resolved by
> `gsap.parseEase` at tween creation. There is nothing to register.

### The scroll engine config — the spec's seven constants, verbatim

```json
// Source: docs/mockup-spec.json → interactionArchitecture.scrollEngine  [VERIFIED: extracted via node 2026-10-17]
{
  "lib": "lenis",
  "config": { "lerp": 0.09, "wheelMultiplier": 1, "touchMultiplier": 1.5,
              "smoothWheel": true, "syncTouch": false, "anchors": true, "autoRaf": false },
  "integration": {
    "reason": "one RAF loop for everything — Lenis drives ScrollTrigger, ScrollTrigger does not drive Lenis",
    "wiring": [
      "gsap.registerPlugin(ScrollTrigger, SplitText, Draggable, InertiaPlugin, Flip, ScrollToPlugin, DrawSVGPlugin, MotionPathPlugin)",
      "const lenis = new Lenis({...}); lenis.on('scroll', ScrollTrigger.update)",
      "gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0)",
      "ScrollTrigger.scrollerProxy not needed (Lenis scrolls window)"
    ]
  },
  "notes": {
    "touch": "syncTouch false — native touch scrolling on mobile (accessibility + battery). The smoothing is a desktop luxury.",
    "anchors": "intercept section links and use lenis.scrollTo with offset -56 and duration 1.2",
    "refresh": "ScrollTrigger.refresh() after document.fonts.ready and after images load; use invalidateOnRefresh on every trigger"
  },
  "fallback": { "reducedMotion": "lenis.destroy(), native scroll, ScrollTrigger still works" }
}
```

**How each value compares to the Lenis 1.3.27 defaults** (verified against the option table and the
constructor, so the plan knows which are *deviations* and which are *restatements*):

| Spec value | Lenis 1.3.27 default | Status |
|---|---|---|
| `lerp: 0.09` | `0.1` | **deviation** — must be passed |
| `wheelMultiplier: 1` | `1` | restatement (pass explicitly for single-sourcing) |
| `touchMultiplier: 1.5` | `1` | **deviation** — must be passed |
| `smoothWheel: true` | `true` | restatement |
| `syncTouch: false` | `false` | restatement — and the value that preserves native touch |
| `anchors: true` | `false` | **deviation** — must be passed |
| `autoRaf: false` | `false` | restatement — and the value criterion 1 depends on |

[CITED: https://github.com/darkroomengineering/lenis (settings table); VERIFIED: `node_modules`-equivalent
source read of the published `lenis@1.3.27` `dist/lenis.mjs` line 434 constructor defaults]

**`lerp` wins over `duration`.** The README states `duration` is "Useless if lerp defined". So the
spec's `duration: 1.2` (from `notes.anchors`) is meaningful **only** as a `scrollTo` option, not as
a constructor default. That is exactly the split the spec describes: `lerp 0.09` on the instance,
`{ offset: -56, duration: 1.2 }` on the anchor call.

### The reduced-motion contract — the spec's fallback rows, verbatim

```json
// Source: docs/mockup-spec.json → interactionArchitecture.fallbackMatrix  [VERIFIED: extracted via node 2026-10-17]
[
  { "system": "scrollEngine", "reducedMotion": "destroy Lenis, native scroll", "mobile": "Lenis active but syncTouch false",
    "lowEnd": "same as mobile", "noJs": "native scroll, fully readable" },
  { "system": "sectionHandoff", "reducedMotion": "plain stacked document (keep the -56px overlap, drop scale/blur/darken)",
    "mobile": "keep it, but drop blur (darken overlay only)", "lowEnd": "translate + darken only", "noJs": "static stack" },
  { "system": "entranceSequence", "reducedMotion": "200ms page fade", "mobile": "same steps, curtain shortened to 400ms",
    "lowEnd": "skip curtain", "noJs": "content visible immediately" },
  { "system": "textSystem", "reducedMotion": "no split, instant visibility", "mobile": "lines only (no per-char)",
    "lowEnd": "opacity fade", "noJs": "plain text" },
  { "system": "cursorSystem", "reducedMotion": "native cursor", "mobile": "never mounts",
    "lowEnd": "never mounts if frames < 50fps for 1s", "noJs": "native cursor" },
  { "system": "dragSystem", "reducedMotion": "static pile", "mobile": "static pile + tap-to-highlight",
    "lowEnd": "static pile", "noJs": "static pile via inline styles" },
  { "system": "microInteractions", "reducedMotion": "hover color/underline changes only, 120ms",
    "mobile": "no hover states (tap = active)", "lowEnd": "same", "noJs": "CSS :hover only" },
  { "system": "dockMorph", "reducedMotion": "appear/disappear instantly", "mobile": "dock shown, morph simplified",
    "lowEnd": "same", "noJs": "static header" }
]
```

> **Scope note for the declaration surface.** The matrix has **eight** systems; Phase 3 owns the
> *declaration* of all eight and the *implementation* of one (`scrollEngine`) plus the text-system
> reduced-motion path. `sectionHandoff` is Phase 8, `entranceSequence` Phase 4, `cursorSystem`
> Phase 8, `dragSystem` Phase 5, `microInteractions` Phase 8, `dockMorph` Phase 7. Declaring all
> eight now is what lets MOTION-06 (Phase 8) audit against something rather than invent it — and it
> is why the declaration must be **typed data in a shared module**, not prose.

### The text system — the spec's primitives, verbatim (the `variant` union's source)

```json
// Source: docs/mockup-spec.json → interactionArchitecture.textSystem.primitives  [VERIFIED: extracted via node 2026-10-17]
[
  { "id": "heading.reveal", "split": "lines + chars", "mask": "lines (overflow hidden wrapper per line)",
    "from": { "yPercent": 100, "rotation": 5 }, "to": { "yPercent": 0, "rotation": 0 },
    "timing": { "duration": 1, "ease": "entrance", "stagger": { "chars": 0.02, "lines": 0.08 } },
    "trigger": "top 82%, once" },
  { "id": "heading.serifAccent",
    "note": "the italic accent word (mim / & stack / Projects / ência / conversar?) gets its own tween",
    "from": { "yPercent": 100, "skewY": 4, "opacity": 0 },
    "timing": { "duration": 1.1, "ease": "entrance", "stagger": 0.035, "delay": "+0.15s after heading.reveal" } },
  { "id": "hero.display", "split": "NONE — do not SplitText the hero title",
    "reason": "the title renders as 3 pixel-aligned masked layers (base / mid / core). Splitting one layer desynchronizes the others.",
    "instead": "unmask the whole 3-layer wrapper with clip-path: inset(0 0 100% 0) -> inset(0 0 0% 0), 900ms expo.out" },
  { "id": "paragraph.reveal", "split": "lines", "from": { "yPercent": 120, "opacity": 0 },
    "timing": { "duration": 0.9, "ease": "entrance", "stagger": 0.06 } },
  { "id": "eyebrow.reveal", "split": "chars", "from": { "y": 6, "opacity": 0 },
    "timing": { "duration": 0.5, "ease": "ui", "stagger": 0.02 } },
  { "id": "timeline.entry.reveal", "from": { "y": 24, "opacity": 0 },
    "timing": { "duration": 0.7, "ease": "entrance", "stagger": 0.08 },
    "trigger": "each job row, tied to the rail fill" }
]
```

...and the rules list, verbatim, which is the phase's implementation checklist:

```json
// Source: docs/mockup-spec.json → interactionArchitecture.textSystem.rules
[
  "SplitText.create(el, { type: 'lines,chars', mask: 'lines', autoSplit: true, onSplit: (self) => gsap.from(...) })",
  "wait for document.fonts.ready before splitting (avoids mis-measured lines)",
  "revert splits on route change / unmount; never split the same node twice",
  "set will-change: transform only during the tween, then clear it",
  "never split text inside the physics box or inside masked/flashlight layers"
]
```

**Mapping to the locked `variant` union** (note the deliberate gap and the deliberate omission):

| spec `id` | locked `variant` | `type` | `mask` | `ease` | In Phase 3? |
|---|---|---|---|---|---|
| `heading.reveal` | `heading` | `'lines,chars'` | `'lines'` | `entrance` | ✅ implemented |
| `heading.serifAccent` | `serifAccent` | (its own tween) | — | `entrance` | ✅ implemented |
| `hero.display` | *(none — never a variant)* | — | — | — | ✅ asserted absent |
| `paragraph.reveal` | `paragraph` | `'lines'` | — | `entrance` | ✅ implemented |
| `eyebrow.reveal` | `eyebrow` | `'chars'` | — | `ui` | ✅ implemented |
| `timeline.entry.reveal` | `timelineEntry` | (no split declared) | — | `entrance` | ✅ implemented (as a variant) |
| `counter.scramble` | — *(Phase 8)* | — | — | — | ❌ deferred |

**Two details the union must not lose:**
- `heading` is the only variant with a **two-level stagger** (`chars: 0.02` *and* `lines: 0.08`),
  because it splits `'lines,chars'`. `paragraph` splits `'lines'` only, so its `0.06` stagger
  applies to lines. Conflating them would change the reveal's feel.
- `serifAccent` has **`skewY: 4`** and a `delay` expressed relationally ("+0.15s after
  `heading.reveal`"), not absolutely. The relational form is a choreography fact that belongs to
  Phase 4's timeline; Phase 3's token is the numeric `0.15`.

### The budget rules, verbatim (the negative-assertion source)

```json
// Source: docs/mockup-spec.json → interactionArchitecture.performanceBudget  [VERIFIED: extracted via node 2026-10-17]
{
  "frameBudget": "8ms main-thread per frame; target 60fps on a mid-tier Android",
  "jsBudget": "motion layer <= 60KB gz total (Lenis 3KB + GSAP core + tree-shaken plugins)",
  "rules": [
    "only transform / opacity / filter are animated",
    "progress bars animate scaleX on a fixed-width element, never width",
    "blur is desktop-only (>=1024px) and capped at 6px; mobile uses the darken overlay",
    "will-change applied only during the active tween, then removed",
    "one ScrollTrigger per section; invalidateOnRefresh: true; ScrollTrigger.refresh() after fonts + images",
    "physics: 27 bodies max, DPR capped at 2, engine paused off-screen and when the tab is hidden",
    "physics engine loaded via dynamic import, only >=768px, only when 200px from the viewport",
    "grain: single fixed SVG overlay, never re-rendered per section",
    "images: next/image, AVIF/WebP, priority only on the hero portrait",
    "avoid content-visibility: auto on sections — it interferes with ScrollTrigger measurement"
  ],
  "instrumentation": [
    "a ?debug=1 flag that overlays fps + active ScrollTriggers + physics body count",
    "Lighthouse targets: LCP < 2.0s, CLS < 0.05, INP < 200ms",
    "verify on a throttled 4x CPU / slow 4G profile before shipping"
  ]
}
```

Note the **property set** the first rule declares — `transform / opacity / filter` — which is the
natural source for the allowlist Pitfall 8 recommends, and note that `content-visibility: auto` is
an explicit prohibition (it breaks ScrollTrigger measurement).

### The provider's refresh policy

```ts
// Source: docs/mockup-spec.json → scrollEngine.notes.refresh (verbatim intent)
//         + https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.refresh()

// After fonts resolve — SplitText mis-measures lines before this.
document.fonts.ready.then(() => ScrollTrigger.refresh())

// After images load. `decode()` is the reliable per-image signal; `complete` is the cheap one.
// Whichever is chosen, it must be paired with `ScrollTrigger.refresh()` — GSAP does not watch
// either event on its own.
```

`ScrollTrigger.refresh()` recomputes start/end from the current DOM; **`invalidateOnRefresh: true`
additionally calls the tween's `invalidate()`** so its recorded `from` values are re-read.
`ScrollTrigger.refresh(safe)` accepts an optional `safe: Boolean` that waits at least one
rAF tick and up to ~200 ms before refreshing — useful when the DOM change that prompted the refresh
has not painted yet. [CITED: https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.refresh()]

### The debug overlay's three data sources

```tsx
// fps — gsap.ticker already reports deltaTime in MILLISECONDS (2nd callback arg)
// Source: https://gsap.com/docs/v3/GSAP/gsap.ticker/
gsap.ticker.add((_time, deltaTime) => {
  // fps ≈ 1000 / deltaTime; smooth it over a small window before rendering
})

// active ScrollTriggers
ScrollTrigger.getAll().length

// physics body count — registry stub, returns 0 until Phase 5 registers the pile engine
getPhysicsBodyCount()
```

`ScrollTrigger.getAll()` is a documented static returning every ScrollTrigger instance on the page.
Because Phase 3 creates no ScrollTriggers of its own, the count in Phase 3 is "however many the
demo reveal creates" — which makes it a working detector for Pitfall 2's double-creation failure.

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|---|---|---|---|
| GSAP `SplitText` was a Club GreenSock (paid) plugin | SplitText is **free** and fully rewritten — "half the size, 14 new features", with `mask`, `autoSplit`, `onSplit`, `deepSlice`, `ignore`, `propIndex` | GSAP **3.13.0** | The spec's whole text system (`mask: 'lines'`, `autoSplit`, `onSplit`) is only expressible on 3.13+. This repo resolves to 3.13.0 — the reason `^3.12.7` is adequate. [CITED: https://gsap.com/docs/v3/Plugins/SplitText/] |
| `SplitText` was created with `new SplitText(el, vars)` | `SplitText.create(el, vars)` | 3.13.0 | `SplitText.create()` is the documented API the spec uses verbatim. |
| GSAP's licensing was a per-plugin decision (Club membership for Draggable/Inertia/Flip/etc.) | GSAP is 100% free; all plugins permitted | Retroactively (Webflow acquisition) | Already recorded in REQUIREMENTS.md "Out of Scope" as retired. No licensing gate on this phase. |
| Lenis ignored `prefers-reduced-motion` | Lenis honours it by default (`respectReducedMotion: true`) — smoothing forced to 1:1, programmatic scrolls instant, live without reload | Lenis 1.3.x | **This is the change that makes Pitfall 1 possible.** Before it, an implementer could not accidentally conflate the default with the criterion; now the default produces a plausible-looking correct result that fails the criterion's literal text. |
| `useGSAP` did not exist | `@gsap/react`'s `useGSAP()` — a `useEffect`/`useLayoutEffect` drop-in with `gsap.context()` cleanup, auto-reverting animations, ScrollTriggers, Draggables and SplitText | `@gsap/react` 2.x | Turns "revert splits on unmount / never split the same node twice" from a discipline into a mechanism. |
| `gsap.ticker` had only `add(fn)` | `add(fn, once?, prioritize?)` and a three-arg callback `(time, deltaTime, frame)` | GSAP 3.10.0 | `deltaTime` is what the debug overlay's fps readout needs; no second sampler required. |
| Reading URL query in App Router: `useSearchParams()` | Effect + `window.location.search` for non-rendering reads | Next.js 14→15 (the `missingSuspenseWithCSRBailout` escape hatch was removed in 15) | The old workaround no longer exists; the effect read is the path. [CITED: https://nextjs.org/docs/messages/missing-suspense-with-csr-bailout] |
| Global CSS importable only in the root layout by convention | Global CSS technically importable anywhere in `app/`, but **node_modules CSS is explicitly documented as importable anywhere including deep components**; the root layout is still the recommendation | App Router, ongoing | `lenis/dist/lenis.css` can be imported from the root layout (recommended) rather than from the provider. [CITED: Next.js styling docs] |

**Deprecated / outdated in this repo's context:**

- **Raw `useEffect` GSAP usage** — `src/components/sections/entrance-screen.tsx:65,77,80` uses
  `gsap.to` inside a plain `useEffect` with no autorevert. It is the precedent this phase replaces;
  Phase 4 rewrites the entrance, so the plan should *not* migrate it here (out of scope) but must
  not copy its shape either.
- **`@gsap/react` imported nowhere** — installed since before Phase 1 and unused. This phase is its
  first consumer, so the plan should expect no prior art in the repo for its usage.
- **`next lint`** — still functional in Next 15.2.4 and wired into the husky hook (`.husky/pre-commit`
  runs `npx lint-staged`, `npx next lint --fix`, `npx tsc --noEmit`), but it is on a deprecation path
  upstream. Not this phase's problem; flagged only so a future phase does not treat its removal as a
  regression.

---

## Assumptions Log

> Every claim below is tagged `[ASSUMED]` because it rests on absence, on a projection, or on
> training knowledge rather than on a source I read or a command I ran this session.

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The 55,899 B gz third-party subtotal approximates what the **bundler** emits. It is measured from each dependency's **published dist** artifact (`*.min.js`), not from the built chunk. The ESM source Next actually bundles is unminified (`lenis.mjs` = 8,238 B gz before minification), and minifier/tree-shaking differences will move the number. | Pitfall 5 | The budget assertion could be calibrated against a number that is 10–20% off in either direction. **Mitigation:** measure the bundled result once, early, and pin the assertion to that measurement (see §"Budget measurement design"). |
| A2 | Phase 3's own modules (`provider` + 4 constant modules + 2 primitives + overlay) fit inside the residual ~5.4 KB gz. No measurement exists — the code is unwritten. | Pitfall 5 | If they do not fit, the budget fails on a correct implementation and the plan must either loosen the reading (incremental rather than total) or shrink the layer. **This is the single most likely place this phase fails its criteria.** |
| A3 | `lenis@1.3.26` carries the same `respectReducedMotion` / `anchors` / `autoRaf` / `autoResize` behaviour as 1.3.27. I read the 1.3.27 source only; 1.3.26's source was not read. | Pitfall 1; Package Legitimacy Audit mitigation 1 | If 1.3.26 differs, the pin mitigation changes the reduced-motion behaviour and criterion 2's implementation. **Mitigation:** read `1.3.26`'s `dist/lenis.mjs` before pinning to it, or accept 1.3.27 behind the checkpoint. |
| A4 | `next build` with Turbopack-vs-webpack does not change the *presence* of the gsap/lenis modules in the client graph. The repo's `dev` script uses `--turbopack`; `build` does not. I did not run a build this session, so the production bundler's output for the new modules is unverified. | Pitfall 5 | The measured baseline chunks are webpack-produced; a Turbopack production build could differ. **Mitigation:** the budget assertion must be authored against whatever `npm run build` produces, and re-checked if `build` ever gains `--turbopack`. |
| A5 | `ScrollTrigger` fires `onEnter` at creation when the trigger's start position is already scrolled past, so a reveal on a deep-linked page is not left hidden. Widely relied upon but **not** confirmed in the docs I read this session. | Pitfall 7 | If false, criterion 2's "nothing left hidden" fails on a reload at a scrolled position — and the failure is only visible with the reduced-motion guard absent. **Mitigation:** probe it explicitly in a headless read before relying on it. |
| A6 | `document.fonts.ready` resolves only after the fonts *currently requested* by the document have loaded, so with `next/font`'s default `display: 'swap'` a font that no element uses yet may not be in the loading set at the moment the gate resolves. Not verified this session. | Pitfall 3 | The gate could resolve "too early" for a font that a heading will use. **Mitigation:** `autoSplit: true` is the second belt and is required regardless — this is exactly the failure `autoSplit` exists to absorb. |
| A7 | `lenis/dist/lenis.css` is required for correct rendering in this app. Its rules are: `html.lenis, html.lenis body { height: auto }`, `.lenis:not(.lenis-autoToggle).lenis-stopped { overflow: clip }`, `[data-lenis-prevent*] { overscroll-behavior: contain }`, and `.lenis.lenis-smooth iframe { pointer-events: none }`. Phase 3 only strictly needs the first (the others concern `stop()` and iframes, both unused here). | Standard Stack; Open Questions | Importing it costs ~250 B and is harmless; **omitting** it could leave `html`/`body` height semantics interacting oddly with the shells' `min-h-svh` and `100svh`. **Recommendation:** import it in the root layout. |

**If this table were empty:** it is not — A1, A2 and A5 are the three items a discuss-phase or
plan-check pass should not skip, because each is a place where a plausible plan passes a shallow
check and fails a criterion.

---

## Open Questions (RESOLVED)

> Every question below carries an explicit recommendation, and every recommendation is executed by a
> named task in `03-01`…`03-05`. Each question now closes with a `**RESOLVED:**` line naming the task
> that implements it, so planning does not proceed on an unresolved question.

### 1. `anchors: true` (boolean) versus `anchors: { offset: -56, duration: 1.2 }` (object) — a direct spec ambiguity

- **What we know:** the spec's `scrollEngine.config.anchors` is the literal boolean `true`, **and**
  its `notes.anchors` says "intercept section links and use `lenis.scrollTo` with offset -56 and
  duration 1.2". The Lenis source accepts both: `anchors` may be a boolean **or** a
  `ScrollToOptions` object (`lenis.mjs:549-552`: `const options = typeof this.options.anchors ===
  "object" && this.options.anchors ? this.options.anchors : void 0`). The boolean form installs a
  `click` listener on the wrapper (`lenis.mjs:477`) and uses `offset = 0`.
- **What's unclear:** the two readings are not equivalent. `anchors: true` means Lenis handles the
  click itself with **offset 0**, so a second, hand-written `scrollTo(…, { offset: -56 })` handler
  would double-handle the same click. The spec text describes the *second* mechanism while its
  config names the *first*.
- **Recommendation:** treat this as a **Phase 7 decision, not a Phase 3 one**. Phase 3 has no
  anchors and no nav links to intercept (the header's `#section` anchors are HEADER-04, Phase 7).
  Ship `anchors: true` verbatim as a named constant now (single-sourcing the spec's literal), and
  record in the tokens' comment that the −56/1.2 offset is an *anchor-call* concern that Phase 7
  must reconcile — either by switching the constant to the object form, or by setting `anchors:
  false` and owning the interception. **Do not silently pick one now**; Phase 2's whole decision
  history is a record of resolving ambiguities explicitly rather than by convenience.

**RESOLVED:** ship the boolean form verbatim as a named constant in `03-01` Task 3 (`src/lib/motion/tokens.ts`), with its comment recording that the −56 / 1.2 offset is an *anchor-call* concern Phase 7 must reconcile. No `scrollTo` call site is written in this phase, and no second click handler is added.

### 2. Is the ≤60 KB budget `total` or `incremental`?

- **What we know:** the spec says "motion layer <= 60KB gz total (Lenis 3KB + GSAP core +
  tree-shaken plugins)" — the word is **total**, and GSAP core is inside it. Measured third-party
  subtotal is **≈54.6 KB gz** (Pitfall 5), and GSAP core is **already in the client bundle today**
  via `entrance-screen.tsx` / `number-ticker.tsx` / `text-fill.tsx`.
- **What's unclear:** whether the criterion should be asserted against (a) the sum of the motion
  layer's third-party artifacts, (b) that sum plus the phase's own modules, or (c) the delta in
  built first-load JS between the pre- and post-phase trees. Reading (a)/(b) is the spec's literal
  meaning and is the tight reading; reading (c) would be nearly free to pass because GSAP core is
  already paid for.
- **Recommendation:** **assert the tight reading** — a declared allowlist of third-party artifacts,
  summed by gzip, **plus** the phase's own `src/lib/motion/**` + `src/components/motion/**` +
  `src/providers/motion-provider.tsx` files gzipped. That makes A2's ~5.4 KB residual explicit and
  makes the criterion falsifiable. State the reading in the plan's must-haves so the assertion's
  meaning is reviewable, and prefer an honest failure over a loose reading that cannot fail.

**RESOLVED:** the tight reading wins — `03-02` Task 2 clause 1 sums the declared artifact allowlist (in the `03-01` SUMMARY) plus the phase's own modules, both gzipped, and clause 2 bounds what the sum covers with the import allowlist.

### 3. Does `--56px` anchor offset need `lenis.scrollTo` to be *called* in Phase 3?

- **What we know:** the spec's `notes.anchors` names the offset; `section.tsx` already implements
  the 56px as `margin-top: var(--section-overlap)`, and `01-UI-SPEC.md` records `--section-overlap`
  as the single source.
- **What's unclear:** whether Phase 3 must ship any `scrollTo` helper at all (there is no anchor to
  click) or merely the named constant.
- **Recommendation:** ship the constant only. No `scrollTo` call site in Phase 3 — there is no
  consumer, and CONVENTIONS/QUALITY-02 forbid building for a hypothetical caller. Phase 7 owns the
  call.

**RESOLVED:** ship the constants only — `LENIS_ANCHOR_OFFSET` and `LENIS_ANCHOR_DURATION` in `src/lib/motion/tokens.ts` (`03-01` Task 3), with no `scrollTo` call site; Phase 7 owns the call.

### 4. Where does the `@media (prefers-reduced-motion: reduce)` belt live, and how strong is it?

- **What we know:** CONTEXT requires the belt ("A `@media (prefers-reduced-motion: reduce)` CSS rule
  is the no-JS belt") and `01-UI-SPEC.md:677-679` records reduced-motion as a binding axis for
  Phases 3–8 while Phase 1 shipped zero animation. `src/globals.css` currently contains **no**
  reduced-motion rule at all (grepped).
- **What's unclear:** whether the belt is a *rule* (disable transitions/animations) or an
  *override* (force the animated properties back to their visible values). Pitfall 7 argues for the
  latter, because the locked decision renders content visible and applies the `from` state in JS —
  so the belt must defeat a JS-applied inline `transform`/`opacity`, not merely skip a CSS
  animation.
- **Recommendation:** write the belt as an override scoped to the motion layer's own element
  selector, and — because it lands in `globals.css` — pair it with a source assertion per
  CONVENTIONS (f) (a built-CSS grep alone is invalid, and `.planning/**` is inside Tailwind's scan
  set, so planning prose can itself compile the rule into the stylesheet).

**RESOLVED:** the override form, scoped to the reveal root's data attribute and carrying the important flag, added as one top-level block in `src/globals.css` by `03-01` Task 3; paired with a source assertion in `03-02` Task 1, which asserts the block and the attribute constant rather than the compiled stylesheet alone.

### 5. Should the probe be extended by *appending* probe entries, or by a second runner?

- **What we know:** `scripts/probe/run.cjs` holds a `PROBES` array with a fixed `conditions` field
  per probe (six under `--conditions=react-server`, one without). All Phase 3 probes are
  text/artifact assertions needing neither React nor `server-only`.
- **What's unclear:** whether a Phase 3 probe should run with or without `--conditions=react-server`.
- **Recommendation:** extend the existing runner's `PROBES` array (the locked decision says "extend
  the existing probe harness") and run the Phase 3 probes **with** `--conditions=react-server` for
  consistency with the majority — *unless* a probe needs to `require` a module that resolves
  differently under that condition. Since all Phase 3 probes read files rather than require modules,
  the condition is inert; pick it once and say so in the probe header, as Phase 2 does.

**RESOLVED:** extend the existing `PROBES` array and record `conditions: ['react-server']` per probe — `03-02` Tasks 1–3, `03-03` Task 3 and `03-04` Task 3 each append their entry with a one-line comment recording why the condition is inert for a text-reading probe.

### 6. Which criterion can the committed probe actually carry, and which must be a rendered read?

- **What we know:** criteria 1, 2, 3, 5, 6, 7 have both a structural half and a rendered half.
  Criterion 4 is purely structural. The probe has no browser. Phase 2's precedent (plan 02-05) is
  that **rendered** evidence is a headless-browser read recorded in the plan SUMMARY, while the
  **committed** evidence is a structural probe that survives a clean clone.
- **What's unclear:** nothing substantive — but the *plan* must say which half each criterion's
  verdict rests on, or the phase closes with an unproven "it looked fine".
- **Recommendation:** see Validation Architecture §"Phase Requirements → Test Map", which assigns
  every criterion to structural / rendered / manual and names the artifact that carries it.

**RESOLVED:** the structural half lives in the committed probes (`03-02` Tasks 1–3, `03-03` Task 3, `03-04` Task 3) and the rendered half in `03-RENDERED-EVIDENCE.md` (`03-05` Task 1). Criterion 4, the one purely structural criterion, is carried by the ease-registry clause added to `phase-03-raf` in `03-02` Task 1 — previously it existed only as acceptance-criteria prose.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|---|---|---|---|---|
| Node.js | probe harness, next build | ✓ | **v22.16.0** | — |
| `pnpm` | adding `lenis`; `node_modules/.pnpm` exists, `pnpm-lock.yaml` tracked, no `package-lock.json` | ✓ (lockfile present) | — | `npm install` would fight the pnpm store; do not mix |
| `next` | every script | ✓ | 15.2.4 | — |
| `gsap` | all tweens | ✓ | **3.13.0 on disk** (package.json says `^3.12.7`; lockfile pins 3.13.0) | gsap 3.12.x lacks the free SplitText API — do not downgrade |
| `gsap/ScrollTrigger` | triggers, refresh | ✓ | ships with gsap 3.13.0 | — |
| `gsap/SplitText` | reveal primitives | ✓ | ships with gsap 3.13.0 | Free since 3.13.0 |
| `@gsap/react` | `useGSAP` | ✓ | 2.1.2 (installed, unused) | Raw `useEffect` + `gsap.context()` — but this is the precedent the phase replaces |
| `lenis` | scroll engine | **✗** | — | **None.** Criterion 1 is unachievable without it. This is the phase's one blocking install (behind the `checkpoint:human-verify` the SUS verdict requires). |
| `typescript` | `tsc --noEmit`, probe compile | ✓ | ^5 | — |
| `playwright` | *optional* headless-browser rendered reads | ✓ | ^1.64.1 (devDependency); a `.playwright-mcp/` dir exists | Fall back to a documented manual browser check |
| `git` | phase commits | ✓ | — | — |
| `gzip` | the budget assertion | ✓ | present (used this session to produce every byte figure above) | Node's `zlib.gzipSync` — use this instead, so the probe has no external binary dependency |

**Missing dependencies with no fallback:**
- **`lenis`** — blocks MOTION-01 and criteria 1 and 2 entirely. Install it (with the Package
  Legitimacy Audit's checkpoint), or pin `1.3.26` per A3.

**Missing dependencies with fallback:**
- None otherwise. `playwright` is a devDependency, not required.

**Determinism hazards in this environment (measured, not assumed):**
- `next build` wipes `.next/`, and `.next/gsd-probe` lives inside `.next/` → probe compiles must be
  ordered **after** the build. [VERIFIED: scripts/probe/run.cjs:35 (`OUT_DIR = .next/gsd-probe`)]
- `next build` and `npx tsc --noEmit` are non-deterministic against a **stale** `.next` in this
  environment (`.planning/WINDOWS.md` #5, waived with a written reason). The clean-build ordering
  rule is therefore mandatory for this phase's first plan, because `pnpm add lenis` changes the
  module graph.
- `.next/static/chunks/` contains **zero** `.js.map` files, so the built output cannot be
  attributed per module.

---

## Validation Architecture

> `workflow.nyquist_validation` is **absent** from `.planning/config.json`, so per the workflow rule
> it is treated as **enabled** and this section is required.
> [VERIFIED: .planning/config.json contains only `workflow.use_worktrees: false`, `workflow.test_command: "npm run probe"`, `workflow._auto_chain_active: false`]

### Test Framework

| Property | Value |
|----------|-------|
| **Framework** | **None installed** — and none should be installed (the no-install posture is Phase 2's supply-chain control, inherited). The phase's executable evidence is the committed CommonJS probe harness: `tsc -p tsconfig.probe.json` emits `scripts/probe/*.ts` to `.next/gsd-probe`, then `scripts/probe/run.cjs` spawns one Node child per probe with a `Module._resolveFilename` shim mapping `@/x` → `<out>/src/x`. |
| **Config file** | `tsconfig.probe.json` (probe program — `include: ["scripts/probe/**/*.ts"]`, `module: "commonjs"`, `outDir: ".next/gsd-probe"`, `"@/*": ["./src/*"]`) + `scripts/probe/run.cjs` (runner, `PROBES` array) |
| **Quick run command** | `npm run probe` |
| **Full suite command** | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npm run probe` |
| **Estimated runtime** | ~90–180 s (build-dominated; Phase 3 adds one `pnpm add` re-install to the first run only) |
| **Ordering rule (binding, not cosmetic)** | Clear `.next` **first**, then `tsc` → `lint` → `build` → `probe`. `next build` wipes `.next/gsd-probe`; both `next build` and `npx tsc --noEmit` are non-deterministic against a stale `.next` (`.planning/WINDOWS.md` #5). |
| **Existing suite** | 7 probes, all green: `phase-02-{tracer,career,presentation,content,criteria,failure,boundary}`. Phase 3 adds to this set — it must not regress it. |

### Budget measurement design (the phase's hardest verification problem)

The locked decision says "a built-chunk gzip assertion". This session established that a **whole-chunk**
gzip assertion is not available:

- `.next/static/chunks/` has **no source maps** (`find … -name '*.js.map' | wc -l` → 0), so per-module
  bytes cannot be attributed from the build output.
- The chunks that contain gsap also contain React and everything else. Measured:
  `0b0944fb-*.js` = 51,354 B raw / **19,582 B gz**; `729-*.js` = 59,398 B raw / **21,457 B gz**.
  Gzipping a chunk would attribute unrelated libraries to the motion budget — a **false failure** on
  correct code, which is worse than no assertion.

**Recommended method (deterministic, Node-only, re-runnable from a clean clone):**

```text
budgetBytes = gzip-9( lenis/dist/lenis.min.js )
            + gzip-9( gsap/dist/gsap.min.js )
            + gzip-9( gsap/dist/ScrollTrigger.min.js )
            + gzip-9( gsap/dist/SplitText.min.js )
            + gzip-9( @gsap/react/dist/index.js )
            + gzip-9( concat of every file under src/lib/motion/ , src/components/motion/ ,
                      src/providers/motion-provider.tsx )
assert budgetBytes <= 60 * 1024
```

Use Node's `zlib.gzipSync` (no external `gzip` binary in the probe), with a fixed compression level
so the number is reproducible. Pair it, per CONVENTIONS (f), with the **source assertion** that the
motion layer's third-party import set is exactly the declared allowlist:

```text
allowlist = { 'lenis', 'gsap', 'gsap/ScrollTrigger', 'gsap/SplitText', '@gsap/react' }
assert the set of external (non-relative, non-@/) module specifiers reachable from
  src/providers/motion-provider.tsx + src/components/motion/** + src/lib/motion/**
  is a SUBSET of allowlist
```

That pairing is what makes the sum *mean* "the motion layer's bytes": the first clause bounds the
number, the second bounds what the number covers. **Ship this as its own plan task**, because
deferring it makes A2 (the residual ~5.4 KB) an end-of-phase surprise instead of a mid-phase
correction.

**Honest bound to state in the plan:** the method measures the *published* artifacts, not the
bundler's output (A1). State that as the assertion's declared scope rather than presenting the
number as the shipped bundle size.

### Phase Requirements → Test Map

| Req ID | Criterion | Behavior | Test Type | Automated command / artifact | File Exists? |
|--------|-----------|----------|-----------|------------------------------|--------------|
| MOTION-01 | 1 | One RAF loop: exactly one `gsap.ticker.add` call site, one `lagSmoothing` call, one `new Lenis`, and `lenis.raf(t * 1000)` inside the ticker callback | unit (source) | `npm run probe` → `phase-03-raf` asserts: `grep -c 'gsap.ticker.add' src/providers/motion-provider.tsx` == 1; `grep -c 'lagSmoothing' …` == 1; `grep -c 'new Lenis' …` == 1; `grep -c 'lenis.raf(' …` == 1; `grep -rn 'requestAnimationFrame\|autoRaf: true' src/` == 0 | ❌ Wave 0 |
| MOTION-01 | 1 | Lenis drives ScrollTrigger, not the reverse: `lenis.on('scroll', ScrollTrigger.update)` present, and no `ScrollTrigger.scrollerProxy` | unit (source) | same probe: `grep -c "lenis.on('scroll', ScrollTrigger.update)"` == 1; `grep -c 'scrollerProxy' src/` == 0 | ❌ Wave 0 |
| MOTION-01 | 2 | Reduced motion **destroys** Lenis: a `lenis.destroy()` call exists on the reduced-motion branch | unit (source) | same probe: `grep -c 'lenis.destroy()' …` == 1 **and** the call is inside the `reducedMotion` branch (assert by proximity/extraction, not by bare grep) | ❌ Wave 0 |
| MOTION-01 | 2 | The OS toggle applies without a reload: `matchMedia` is subscribed with an `addEventListener('change')` and the subscription is torn down | unit (source) | same probe: `grep -c "addEventListener('change'"` ≥ 1 and `grep -c "removeEventListener('change'"` ≥ 1, in the reduced-motion hook | ❌ Wave 0 |
| MOTION-01 | 1 | **Rendered:** a demo reveal animates in lockstep with scroll, no jitter / double-tick / lag spike | manual + headless | `npm run build && npm start`, then a headless read at `?debug=1` checking `active ScrollTriggers` count after one full scroll pass; **plus** the same read against `npm run dev` (where Strict Mode double-invokes) — criterion 1's double-tick failure is dev-only | ⚠️ manual/headless (see Manual-Only below) |
| MOTION-01 | 2 | **Rendered:** with the OS preference set, nothing is left hidden and toggling applies live | manual + headless | headless read with `page.emulateMedia({ reducedMotion: 'reduce' })`: assert `document.documentElement.className` contains **no** `lenis` token, `window.lenis` is `undefined`, and all 7 shell headings have non-zero `getBoundingClientRect().height`; then toggle to `no-preference` and back without reload | ⚠️ manual/headless |
| MOTION-04 | 3 | `SplitReveal`'s `variant` union covers exactly the spec's five ids (`heading`, `serifAccent`, `paragraph`, `eyebrow`, `timelineEntry`) and nothing else | unit (source) | `npm run probe` → `phase-03-primitives`: assert the `cva` variant key set equals the declared list (extract + set-compare, not grep) | ❌ Wave 0 |
| MOTION-04 | 3 | Each variant maps to its spec `type`/`mask`/`ease` from `textSystem.primitives` (esp. `heading` = `'lines,chars'` + `mask: 'lines'`; `paragraph` = `'lines'`; `eyebrow` = `'chars'`) | unit (source) | same probe: compare the shipped mapping against the values read **from `docs/mockup-spec.json`** rather than transcribed into the probe (the Phase 2 precedent: "expectations read from the spec JSON, not transcribed") | ❌ Wave 0 |
| MOTION-04 | 3 | `autoSplit: true` and `onSplit` are both present at the single `SplitText.create` call site, and `onSplit` **returns** its tween | unit (source) | same probe: `grep -c 'SplitText.create'` == 1; `grep -c 'autoSplit: true'` == 1; `grep -c 'onSplit'` ≥ 1; `grep -c 'return gsap'` inside the `onSplit` body ≥ 1 | ❌ Wave 0 |
| MOTION-04 | 3 | **The hero title is never split** — asserted as a declared fact plus a file-scoped absence | unit (source) | same probe: the declaration surface carries the `hero.display` row with its `split: 'NONE'` marker and its reason string; **and** `grep -c 'SplitReveal\|SplitText' src/components/sections/hero.tsx` == 0 | ❌ Wave 0 |
| MOTION-07 | 6 | The motion layer's bytes ≤ 60 KB gz, measured by the declared method, with the import allowlist asserted | unit (artifact + source) | `npm run probe` → `phase-03-budget` (see §"Budget measurement design"). Must be shown **RED** against a mutant (add a sixth import, or a second registered plugin) before it is trusted | ❌ Wave 0 |
| MOTION-07 | 6 | No tween animates `width` / `height` / `top` / `left` | unit (source) | `npm run probe` → `phase-03-props`: the allowlist-extraction form of Pitfall 8 (preferred), not a bare negative grep. Must be shown **RED** against a mutant (`width: '50%'` in a tween config) | ❌ Wave 0 |
| MOTION-07 | 7 | Every ScrollTrigger carries `invalidateOnRefresh: true` and **none** carries `invalidateOnRefresh: false` | unit (source) | same probe: zero occurrences of `invalidateOnRefresh: false` across `src/`; and every `scrollTrigger:` config literal includes `invalidateOnRefresh: true` | ❌ Wave 0 |
| MOTION-07 | 7 | Refresh after fonts and images: `document.fonts.ready` is awaited and documented as paired with `ScrollTrigger.refresh()`; an image-load refresh path exists | unit (source) | same probe: `grep -c 'document.fonts.ready' src/providers/motion-provider.tsx` == 1; `grep -c 'ScrollTrigger.refresh()' …` ≥ 1; an image-load handler exists (assert by the documented shape the plan chooses) | ❌ Wave 0 |
| MOTION-07 | 5 | `?debug=1` overlays fps + active ScrollTriggers + physics body count, and is not reachable without the flag | unit (source) + manual | `npm run probe`: the overlay reads `window.location.search` (not `useSearchParams`) and renders exactly the three readouts; `grep -rn 'useSearchParams' src/` == 0. Manual: load `/?debug=1` and confirm three live values; load `/` and confirm the overlay is absent from the DOM | ❌ Wave 0 |
| MOTION-01/04 | — | The fallback matrix is a **typed declaration** covering all 8 systems × 4 fallback axes | unit (source) | `phase-03-fallback`: assert the declared system key set equals the 8 spec systems and each row has all four axes non-empty; compare against `fallbackMatrix` **read from the spec JSON** | ❌ Wave 0 |
| MOTION-01 | — | Regression: the existing 7 Phase 2 probes stay green | integration | `npm run probe` (unchanged suite) | ✅ exists |
| QUALITY-03 | — | Strict TS + lint clean with the new modules | static | `npx tsc --noEmit && npm run lint` (husky also runs both) | ✅ exists |
| QUALITY-01 | — | No new file under `src/components/ui/`; `components.json` still resolvable | static | `git status --porcelain src/components/ui/ \| wc -l` == 0; `npx shadcn@latest add` still resolves (Phase 1's criterion 7 check) | ✅ pattern exists |

### Sampling Rate

- **Per task commit:** `npm run probe` (the quick command — ~20–40 s once compiled, if `.next` is
  not cleared by a preceding build)
- **Per wave merge:** the full suite —
  `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npm run probe`
- **Phase gate:** the full suite must be green **before** `/gsd-verify-work`, with the rendered
  criteria recorded as evidence rather than asserted from a SUMMARY
- **Max feedback latency:** ~180 s (build-dominated)
- **Ordering rule:** as recorded in the Test Framework table and Pitfall 9.

### Wave 0 Gaps

Wave 0 for this phase is **small but load-bearing**. Nothing about the framework is missing; what is
missing is the probe surface and the modules it asserts against.

- [ ] `scripts/probe/phase-03-raf.ts` — the single-loop / `destroy()` / `matchMedia`-subscription assertions (MOTION-01)
- [ ] `scripts/probe/phase-03-primitives.ts` — the variant union, the spec-mapping comparison, `autoSplit`/`onSplit`, and the hero-title absence (MOTION-04, criterion 3)
- [ ] `scripts/probe/phase-03-budget.ts` — the artifact-sum gzip assertion plus the import-allowlist assertion (MOTION-07, criterion 6)
- [ ] `scripts/probe/phase-03-props.ts` — the animated-property allowlist (MOTION-07, criterion 6). May be folded into `phase-03-budget.ts`.
- [ ] `scripts/probe/phase-03-fallback.ts` — the declared fallback-matrix shape vs the spec (criterion 3's declaration half)
- [ ] `scripts/probe/run.cjs` — **extend the existing `PROBES` array** (the locked decision names the existing harness); choose and record the `conditions` value per probe
- [ ] `scripts/probe/phase-03-props.ts` needs a **mutant test**: run the assertion against a deliberately violating tree and capture the RED output in the plan SUMMARY (Phase 2 plan 02-07 precedent — "showed each new rendered assertion RED against the unfixed component before the fix landed")
- [ ] **No framework install.** Do not add `jest`, `vitest`, `jsdom`, or `@next/bundle-analyzer`. The no-install posture is the phase's supply-chain control; `lenis` is the *only* new dependency.
- [ ] If any Wave 0 probe asserts a value the plan also changes, state the source boundary: expectations read from `docs/mockup-spec.json` at run time, never transcribed (Phase 2 precedent: "expectations read from the spec JSON, not transcribed").

### Manual-Only / Rendered Verifications

These are the criteria no Node probe can carry. Per Phase 2's precedent (plan 02-05 performed
"headless-browser reads … against `npm run dev`"), they are recorded as evidence in the plan's
SUMMARY, with the exact command and observation — not asserted.

| # | Criterion | Why it is not probeable | How to record it |
|---|-----------|-------------------------|------------------|
| M1 | 1 — "no jitter, double-tick or lag spike" | A frame-timing property of a live browser. `pip`-without a browser, `gsap.ticker` has no callbacks and no clock. | Headless read against **both** `npm run dev` (Strict Mode: the double-tick case) and `npm run build && npm start` (production). Observation: `/?debug=1` → `active ScrollTriggers` after a full page scroll, and fps stability. |
| M2 | 2 — "every reveal appears instantly with nothing left hidden … toggling applies without a reload" | `matchMedia` and visibility are browser facts. | Headless read with `emulateMedia({ reducedMotion: 'reduce' })`: no `lenis` class on `<html>`, `window.lenis === undefined`, every shell heading has height > 0; then toggle to `no-preference` and back with no reload and re-assert. A **no-JS** read (JS disabled) must also show all 7 headings legible. |
| M3 | 1 — "a demo reveal animates in lockstep with scroll" | Requires a real scroll. | Headless read: scroll a known offset, sample the reveal target's `transform` at two points, assert monotonic progress. |
| M4 | 5 — the overlay's live values | Requires a live ticker. | Headless read of `/?debug=1`: three readouts present, fps in a plausible range, trigger count non-zero after scroll, physics count exactly `0`. |
| M5 | A5 — reveal not left hidden on a deep-linked / restored scroll position | Precisely the assumption flagged `[ASSUMED]`. | Headless read: load the page, scroll to the bottom, reload with scroll restoration, assert the last shell's reveal is in its `to` state. **This is the check that would falsify A5** — if it fails, criterion 2's `once: true` triggers need a start-position guard. |
| M6 | `lenis/dist/lenis.css` necessity (A7) | Stylesheet behaviour under Lenis's classes. | Load `/?debug=1`, confirm `html` carries `lenis` (with `no-preference`) and page height/scroll works with `min-h-svh` shells. |

---

## Security Domain

> `security_enforcement` is not set to `false` in `.planning/config.json`, so this section is enabled.

This phase ships **no** authentication, session, access-control, or cryptographic surface. It has
exactly **one** input: the `?debug=1` query flag. Its security profile is therefore dominated by
**supply chain** and **information disclosure**, not by the classic OWASP categories.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | **no** | No auth surface anywhere in this milestone (backend is a separate repo; all data is mocked). |
| V3 Session Management | **no** | Nothing is stored server-side; motion state is in-memory client state. |
| V4 Access Control | **no** | There is one public prerendered page and no privileged operation. The debug overlay is a *developer affordance*, not an access-control boundary — it exposes only `fps`, trigger count and a constant `0`. |
| V5 Input Validation | **yes (narrow)** | The single input is a query-string flag. Control: parse with `new URLSearchParams(window.location.search).get('debug')` and compare to the literal `'1'`; **never** render, echo, log or reflect any part of the query string into the DOM. Strict-mode TS already forbids `any` on the result. |
| V6 Cryptography | **no** | No secrets, tokens, hashes or signatures in this phase. Nothing to hand-roll — and the rule stands: no crypto is ever hand-rolled. |
| V7 Error Handling & Logging | **yes (narrow)** | The provider must not throw into the RSC tree: a motion failure must degrade to the visible-content state (which the "render visible, hide in JS" decision gives for free), not to a blank page. No motion module may log visitor-identifying data. |
| V14 Configuration | **yes** | The registered plugin list is an explicit allowlist (two names). The install is pinned. `.env` is untouched by this phase. |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| **Slopsquatting / typosquatting on the single new dependency** — `lenis` is 3.5 years old with 1.9M weekly downloads, but the seam flags the *latest patch* `too-new`. A developer told to "add lenis" could reach for a look-alike, or for `lenis@dev` (`2.0.0-dev.5`). | Spoofing / Tampering | Install `lenis@^1.3.27` (or the pinned `1.3.26` mitigation) **by exact name from the registry**, never from a search result or a README badge; verify `repoUrl === git+https://github.com/darkroomengineering/lenis.git`; verify `postinstall: null`; never pass a `dev`/`next` dist-tag. |
| **`postinstall` script exfiltrating or executing code** | Tampering / Elevation | Verified `postinstall: null` for `lenis` this session. Keep the check in the plan's install task (the protocol's Step 3) so it is re-run at install time, not assumed from this document. |
| **Reflective injection through the debug overlay** — rendering `location.search`, `location.href`, `document.referrer` or any parsed query value into the overlay's DOM. | Tampering / Information Disclosure | Read the flag as a boolean and render **only** three numeric/derived readouts. Nothing derived from the URL reaches the DOM. This is why the flag comparison is `=== '1'` and not a rendered value. |
| **Debug surface leaking to real visitors** — the overlay shipping to a normal visitor and disclosing internal counts, timings or (later) physics internals. | Information Disclosure | Three independent controls: (a) gate on the query flag; (b) `aria-hidden` (accessibility-tree removal, and a second structural signal); (c) the `useEffect` read means it is never in the SSR HTML. |
| **Client-bundle growth past the budget as a denial-of-service on low-end devices** — the ≤60 KB / 8 ms-frame budget exists because a mid-tier Android must hold 60 fps. | Denial of Service | The `phase-03-budget` probe assertion; the two-plugin register list; `content-visibility: auto` prohibited; blur desktop-only and capped at 6 px. QUALITY-06's Lighthouse targets are the external check. |
| **Unbounded ScrollTrigger / SplitText creation** — recreating triggers on every render, or splitting the same node twice, degrades the page and contradicts the spec rule "never split the same node twice". | Denial of Service | `useGSAP`'s automatic revert + `revertOnUpdate: true`; the `phase-03-raf` assertion that `SplitText.create` has exactly one call site; the debug overlay's live trigger count as the runtime detector (Pitfall 2). |
| **Motion as the sole carrier of meaning** (a11y, not confidentiality) | — | Not a security threat, but the same "silently broken for some visitors" class: under reduced motion every reveal resolves immediately, so no content is conveyed *only* by an animation. Criterion 2 and the CSS belt together enforce it. |

**Residual risk accepted and recorded:** `lenis`'s `anchors: true` installs a `click` listener on the
window wrapper. It intercepts same-page anchor clicks to smooth-scroll them. That is its documented
purpose, it is the spec's configured value, and it is transparent to the visitor. No mitigation
required; noted so that a later security pass does not flag it as unexpected global handling.

---

## Sources

### Primary (HIGH confidence — official docs, published source, or a command run this session)

- **`docs/mockup-spec.json` → `interactionArchitecture.*`** — read via `node` this session (not
  dumped in full, per the phase instruction). Keys extracted verbatim: `scrollEngine`, `eases`,
  `textSystem`, `implementationFiles`, `performanceBudget`, `fallbackMatrix`. Every "spec verbatim"
  quote in this document is from that extraction.
- **https://github.com/darkroomengineering/lenis** (official README, `main`) — the GSAP
  ScrollTrigger setup block; the settings table (defaults for `lerp`, `wheelMultiplier`,
  `touchMultiplier`, `smoothWheel`, `syncTouch`, `anchors`, `autoRaf`, `duration`, `autoResize`,
  `respectReducedMotion`); the Methods/Events tables; the Reduced-motion section; the Limitations
  list; `packages/core/lenis.css`. Current stable documented in-page as `1.3.27`.
- **`lenis@1.3.27` published source, `dist/lenis.mjs`** — downloaded from unpkg and read this
  session. Verbatim line references used in this document: `:382` (`reducedMotionMediaQuery =
  window.matchMedia("(prefers-reduced-motion: reduce)")`), `:434` (constructor defaults),
  `:477` (the `anchors`/`stopInertiaOnNavigate` click listener), `:493-505` (`destroy()`),
  `:549-552` (the `anchors`-as-object branch), `:582` (the `onVirtualScroll` reduced-motion
  behaviour), `:752-760` (`scrollTo` defaults + the `prefersReducedMotion` branch),
  `:1033-1034` (`prefersReducedMotion` getter), `:1039-1055` (`className` getter + class cleanup).
- **https://gsap.com/docs/v3/Plugins/SplitText/** — the `SplitText.create()` API, the full config
  object (`type`, `mask`, `autoSplit`, `onSplit`, `revert`, `aria`, `smartWrap`, `deepSlice`,
  `ignore`, `propIndex`, `prepareText`, `reduceWhiteSpace`, `tag`, `wordDelimiter`,
  `charsClass`/`linesClass`/`wordsClass`), the `autoSplit` caution, the `onSplit` return-value
  semantics, the screen-reader `aria` behaviour, and the Tips/Limitations block (kerning fix,
  font-load gate, `text-wrap: balance` interference, SEO note, standalone-plugin note).
- **https://gsap.com/resources/React/** — `useGSAP()` config object (`dependencies`, `scope`,
  `revertOnUpdate`), the automatic revert of animations/ScrollTriggers/Draggables/**SplitText**,
  the `"use client"` requirement for app-router RSC, and the interaction-vs-context-safe rule.
- **https://gsap.com/docs/v3/GSAP/gsap.ticker/** — the three callback parameters
  `(time, deltaTime, frame)` with `deltaTime` in milliseconds; `add(fn, once?, prioritize?)`;
  `fps()`; `deltaRatio()`; `lagSmoothing(threshold, adjustedLag)` defaults `500`/`33` and
  `lagSmoothing(0)` to disable; hidden-tab throttling.
- **https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.refresh()** — `refresh(safe)` semantics,
  the refresh step list, `refreshInit`/`refresh` events, and the difference between `refresh()` and
  `update()`. Plus the official `invalidateOnRefresh` description ("the animation associated with
  the ScrollTrigger will have its `invalidate()` method called whenever a `refresh()` occurs … This
  flushes out any internally-recorded starting values") and the function-based-value requirement
  from https://gsap.com/resources/st-mistakes/.
- **https://nextjs.org/docs/app/api-reference/config/next-config-js/reactStrictMode** — "Since
  Next.js 13.5.1, Strict Mode is `true` by default with `app` router" (the basis for Pitfall 2).
- **https://nextjs.org/docs/messages/missing-suspense-with-csr-bailout** and
  **https://nextjs.org/docs/app/api-reference/functions/use-search-params** — the CSR-bailout
  behaviour of `useSearchParams()` and the "read `window.location.search` in an Effect" guidance
  (the basis for Pitfall 4). Also: `missingSuspenseWithCSRBailout` was removed in 15.
- **https://nextjs.org/docs/app/getting-started/server-and-client-components** — "`"use client"`
  … does not apply to Server Components passed as children or other props" (the basis for Pattern 3).
- **Next.js styling guidance** (`node_modules` CSS importable anywhere in `app/`; root layout
  recommended for global CSS) — the basis for the `lenis/dist/lenis.css` recommendation.
- **Commands run this session** — `npm view lenis` / `dist-tags` / `time` / `versions`;
  `npm view gsap version`; `npm view @gsap/react version`; `npm view lenis exports main module types`;
  `curl https://api.npmjs.org/downloads/point/last-week/{lenis,gsap}`; `node -e` reads of
  `node_modules/{gsap,@gsap/react}/package.json`; `gzip -9` over every `*.min.js`/`*.mjs` cited;
  `require('./lenis.mjs')` and `await import('./lenis.mjs')` under Node v22.16.0;
  `gsd_run query package-legitimacy check --ecosystem npm lenis`;
  `gsd_run query classify-confidence --provider {context7,websearch}`;
  `find .next/static/chunks -name '*.js.map' | wc -l` → `0`;
  `grep -l gsap .next/static/chunks/*.js` + `gzip -9` of the two matches;
  `node --version` → `v22.16.0`.

### Secondary (MEDIUM confidence — verified against an official source or a repo artifact)

- `https://annnimate.com/learn/scroll/invalidate-on-refresh` — a clear third-party explanation of
  `invalidateOnRefresh`'s distinction from `ScrollTrigger.refresh()` (trigger positions vs cached
  tween `from` values). Its claims match the official description quoted above; used only to phrase
  *why* the flag matters, never as the authority for the flag's existence.
- Existing repo artifacts, read this session: `.planning/phases/03-CONTEXT.md`,
  `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md` (Phase 3 section),
  `.planning/STATE.md`, `.planning/WINDOWS.md`, `.planning/config.json`,
  `.planning/phases/01-foundations-design-system/01-CONTEXT.md`,
  `.planning/phases/01-foundations-design-system/01-UI-SPEC.md`,
  `.planning/phases/02-typed-data-layer-api-contract/02-CONTEXT.md`,
  `.planning/phases/02-typed-data-layer-api-contract/02-VALIDATION.md`,
  `docs/CONVENTIONS.md`, `scripts/probe/run.cjs`, `scripts/probe/phase-02-criteria.ts`,
  `tsconfig.probe.json`, `package.json`, `src/app/[locale]/layout.tsx`,
  `src/app/[locale]/page.tsx`, `src/components/sections/section.tsx`.

### Tertiary (LOW confidence — marked for validation)

- The residual-budget estimate (Pitfall 5, A2) is arithmetic over measured third-party artifacts
  plus an unwritten app layer. It is a projection, not a measurement.
- A3 (Lenis 1.3.26 behavioural parity), A4 (Turbopack-vs-webpack output parity), A5 (`onEnter` on an
  already-passed start), A6 (`document.fonts.ready` completeness for `next/font`) are all
  `[ASSUMED]` and each carries a named falsification in the Assumptions Log or the Manual-Only table.

---

## Metadata

**Confidence breakdown:**

- **Standard stack: HIGH.** Every version was read from disk or the registry this session; the
  API surfaces (`SplitText.create` config, `useGSAP` config, `gsap.ticker` callback signature,
  Lenis options/`destroy`/`scrollTo`) were confirmed against official docs *and*, for Lenis, against
  the published source with line numbers. The one caveat is the `SUS` verdict on `lenis`, which is a
  `too-new` recency flag on a 3.5-year-old, 1.9M-downloads-per-week package.
- **Architecture: HIGH.** The four-way split (client provider / shared constant modules / client
  leaves with server children / build-tier probe) follows directly from the locked decisions, from
  Phase 2's D-21 client/server rule, and from the harness's own constraint that probes cannot import
  DOM-dependent modules. The threshold for this judgment is high; the one genuinely open item is
  whether the debug overlay belongs in the provider's module graph or beside it (a size question,
  not a tier question).
- **Pitfalls: HIGH for mechanisms, MEDIUM for impact.** Pitfalls 1, 2, 4, 8, 9 and 10 are each
  grounded in a source I read or a command I ran, and each has a named detector. Pitfalls 3, 5, 6
  and 7 are grounded in official docs plus repo history; their *likelihood* in this codebase is a
  judgment.
- **Budget: MEDIUM.** The numbers are measured; the method of attributing them to "the motion
  layer" is a design decision this document recommends but cannot verify, because the built output
  carries no source maps.
- **Rendered criteria: MEDIUM.** Criteria 1, 2 and 5 have rendered halves that no Node probe
  carries. The plan must state which half each verdict rests on, and Phase 2's precedent is that the
  rendered half is a recorded headless read, not a claim.

**Research date:** 2026-10-17
**Valid until:** ~2026-11-16 for the repo-side facts (30 days — stable codebase). **Re-verify sooner
for**: the `lenis` version (a patch release landed 2 days before this research and the seam's
`too-new` signal tracks exactly that), and any GSAP patch that changes the SplitText or
`gsap.ticker` surface (this document is written against 3.13.0, while `^3.12.7` in `package.json`
would permit 3.15.0 on a future fresh resolve — the lockfile is what holds it at 3.13.0).

**Provenance note on the package-name rule:** `lenis` returned `SUS` from
`gsd-tools query package-legitimacy check`, which **forbids** the `[VERIFIED: npm registry]` tag
regardless of registry existence. Every `lenis` claim in this document is therefore tagged
`[CITED: <official source>]` or `[ASSUMED]`, and the package carries the required inline
`[WARNING: flagged as suspicious — verify before using]` marker with a `checkpoint:human-verify`
gate in the audit table. `gsap` and `@gsap/react` are already dependencies and are not new installs.

