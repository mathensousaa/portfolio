# Phase 6: Projetos, Experiência & Contato - Research

**Researched:** 2026-10-18
**Domain:** Next.js 15 App Router Server Components + GSAP 3 / ScrollTrigger + Tailwind v4 CSS-first, under a committed in-repo probe suite
**Confidence:** HIGH on the probe lattice, the sticky mechanics, the budget routing and the data path (all read from source this session); MEDIUM on two unresolved naming/reading conflicts the planner must lock.

## Summary

Phase 6 is a **content-and-composition phase with an unusually large enforcement surface**. It adds no dependency, registers no GSAP plugin, touches no charged motion-layer byte, and introduces no new colour — and yet it invalidates exactly two committed probe assertions and must not move roughly twenty others. The single highest-risk thing in this phase is not the sticky stack or the rail scrub: it is **the two-pin amendment** (D-09). Phase 5 already exercised that trap once (`phase-03-primitives.ts`'s page-surface tuple `5/4/1/0 → 4/3/1/0` **plus** `phase-04-about.ts`'s four meta-regexes, in one commit); Phase 6 takes the tuple to `0/0/0/0` and must amend both files together or the suite is RED on a correct tree.

Three findings this research settles that the CONTEXT and UI-SPEC leave implicit or wrong:

1. **The sticky stack's container height is the flow height, not `--projects-stack-height`.** `--projects-stack-height` (960px) is the *assembled footprint*; the container's own flow height must be `PROJECT_CARD_COUNT × var(--project-card-height)` (2240px) or four `position: sticky` siblings have no travel and the stack silently collapses. The UI-SPEC states this in prose (`06-UI-SPEC.md:526-534`) but a naive `height: var(--projects-stack-height)` reads as the obvious implementation. This is the phase's one structural trap.
2. **Two of the UI-SPEC's own proposed assertions are RED as written.** `06-UI-SPEC.md:924`'s `grep -c 'variant="tertiary"' src/components/**` returns **1**, not zero (`src/components/download-cv-button.tsx:14`, which is Phase 7's nav affordance). And any assertion of the ordered class string `font-serif italic text-tertiary` will be reordered to `font-serif text-tertiary italic` by `prettier-plugin-tailwindcss` in the pre-commit hook — `about.tsx:54` already ships that order. Both must be scoped/tokenised or the new probes fail on correct code.
3. **`06-CONTEXT.md` D-04 and `06-UI-SPEC.md` name the message namespaces differently** (`projetos`/`experiencia`/`contato` vs `projects`/`experience`/`contact`). The tree's existing convention (`about`, `skills`) and the UI-SPEC's ~10 internal references both point to the English names; the plan must **choose one and record the reading**, because it becomes a probe pin.

**Primary recommendation:** Plan this phase as **five waves**, in this order: (W1) the `page.tsx` move **+ both pin amendments in the same commit**, with the four sections rendering minimal-but-real markup; (W2) the projects stack (server section + client leaf + constants + globals variables + messages); (W3) the experience timeline; (W4) contato + footer + the two client leaves; (W5) the four new probes, `run.cjs` + `tsconfig.probe.json` appends, the phase-local budget baseline, and the rendered-evidence reads. Never let a wave land a section whose `<h2>` still lives in `page.tsx`.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|---|---|---|---|
| Card data (4 projects, 6 roles, profile, social links) | **API / Backend (server)** — `page.tsx`'s one `await getResume()` | — | The five `cache()`-wrapped accessors are a frozen Phase 2 contract (`02-CONTEXT.md` D-16/D-21); sections compose and never fetch (QUALITY-02). D-05. |
| Card variant → surface/title/tint resolution | **Client (build-time constant)** — `PROJECT_CARD_VARIANTS` in `projects-constants.ts` | — | A closed 4-key map consumed by a `cva` variant (CONVENTIONS (a)); no runtime work, no server involvement. |
| The sticky stack (pinning, offsets, local z-index) | **Browser (CSS)** — `position: sticky` per card | **Client** — the section's one pill-stagger `ScrollTrigger` | `projects.cardStack.params.implementation` is "CSS sticky per card + GSAP ScrollTrigger progress"; D-03 refuses `pin` and any plugin. The pinning is pure CSS and survives with JS disabled. |
| The pill stagger | **Client** — `project-stack.tsx`'s one `ScrollTrigger` | — | `microInteractions[pills.stagger]` is a transform/opacity tween; one trigger per section (`mechanics.transitionBudget`). |
| The card hover | **Browser (CSS)** — `@media (hover: hover) and (pointer: fine)` transitions | — | D-16 + `fallbackMatrix[microInteractions].mobile` ("no hover states"); every value is a §3a variable read by a class, so no GSAP, no `will-change`, no new trigger. |
| The tinted image slot + the `next/image` mount | **Client** — `project-image-slot.tsx` (the null + same-origin double guard) | — | The placeholder is the shipped state for all four cards (D-08); the guard is the `about-portrait.tsx` WR-03 fix, which must exist in the client module graph because `next/image`'s `onError` is a client handler. |
| The rail fill (`scaleY`) | **Browser (CSS transform)** driven by **Client** — `timeline.tsx`'s one scrubbed `ScrollTrigger` | — | D-02: `height` is absent from `ANIMATED_PROPERTY_ALLOWLIST`; `scaleY` is present. `performanceBudget.rules` forbids `width`/`height`. |
| The node states (`active` / `past`) and the in-view focus | **Client** — derived in the same scrubbed trigger's `onUpdate` | **Browser (CSS)** for the static/reduced-motion state | D-14 makes the scroll-derived state the runtime truth and the payload's 4/2 split the static fallback; one trigger per section forbids six more. |
| The timeline entries and the ABDOU sub-role | **API / Backend (server)** — the section renders `Experience` rows | **Client** — the reveal tween | Content is data (QUALITY-02); the reveal is `TIMELINE_ENTRY_REVEAL` + `REVEAL_FROM.timelineEntry`, re-exported, never retyped. |
| The Contato email link | **API / Backend (server)** — `Profile.email` (D-06) | **Browser (CSS)** for the hover | Phase 2 D-09 seeded the CV's real address; the spec's `"TODO"` was already replaced. The 3px underline is carried **inside** the `text-email-link` role (`globals.css:446`). |
| The 3 actions (GitHub / LinkedIn / Baixar CV) | **Server** for the two social anchors (`visibleSocialLinks(...)`, D-07) + **Client** for the CV button (`useCvDownload()`) | — | The helper is pure and directive-free, so it runs on the server; the download hook is a client leaf and does not reuse `download-cv-button.tsx` (that one is `variant="tertiary"` and Phase 7's). |
| The footer row | **Server** — `footer.tsx` | — | Three chrome literals; no data, no IO, no trigger. |
| The back-to-top | **Client** — `back-to-top.tsx` via `useLenis()` | **Browser (native anchor)** when Lenis is absent | `microInteractions[backToTop]`; `fallbackMatrix.scrollEngine.reducedMotion` destroys Lenis, so the `href="#top"` is always present and `preventDefault()` runs only when the engine handled the scroll (the `about-cta.tsx` pattern). |
| The three in-scope handoff effects | **Client, Phase 8** — `use-section-handoff.ts` | — | `06-UI-SPEC.md` §Spec conflicts #1: `<domain>` + D-11 win. Phase 6 ships only the rail fill's completion and the node states (ROADMAP criterion 4). |
| The motion budget / plugin set / animated-property set | **Build-time enforcement (probes)** | — | `phase-03-budget`, `phase-03-raf`, `phase-03-props` are set-equality locked; Phase 6's job is to move none of them. |

## User Constraints

<user_constraints>

### Locked Decisions (copied verbatim from `06-CONTEXT.md`)

#### Budget, File Layout & the Charged-Path Boundary
- **D-01:** The four new sections are **server components** at `src/components/sections/{projects,experience,contact,footer}.tsx`, with their client leaves in new **uncharged** directories (`src/components/projects/`, `src/components/experience/`) and their constants in section-local `*-constants.ts` modules. `scripts/probe/phase-03-budget.ts:65-69` charges only `src/lib/motion`, `src/components/motion` and `src/providers/motion-provider.tsx`, and headroom is **85 B** — this is the Phase 4 D-05/D-06 and Phase 5 D-01 routing.
- **D-02:** The timeline rail fill animates with **`scaleY` on a fixed-height rail**. `animations[experience.timelineFill].implementation` says "animate height", but `height` is not on `ANIMATED_PROPERTY_ALLOWLIST` (`phase-03-props.ts:65-103`), while `scaleY` is (`:84-85`) — and `performanceBudget.rules` requires transform/opacity/filter only and forbids width. If a raw `height` write is needed anywhere, it is a `style.*` write inside `onUpdate` with its keys held in a section-local constant (the `hero-seam.tsx` `style.setProperty` and Phase 5 D-06 `BOX_DRAW_ATTR_KEY` precedents), never a tween-config key.
- **D-03:** **No new GSAP plugin.** The card stack is CSS `position: sticky` per card plus one scrubbed ScrollTrigger (`projects.cardStack.params.implementation`); the provider's registered set stays exactly `{ScrollTrigger, SplitText}` (asserted by set equality in `phase-03-raf.ts`). Phase 4 D-08 refused a 9690 B plugin for the same reason.
- **D-04:** Each section ships its **own next-intl chrome block** now (`projetos`/`experiencia`/`contato`/`footer` in `messages/{en,pt-BR}.json`). `messages/` currently holds only `hero/about/skills/header/common/navigation/navbar`, and Phase 4 (`about.*`) and Phase 5 (`skills.*`) each shipped their own chrome keys under D-06's content-vs-chrome split. Deferring all copy to Phase 7 would leave placeholder strings for a whole phase, and hardcoding the spec's pt-BR in components would break I18N-01.

#### The Data Path — Props from the Server Page, No Sixth Accessor
- **D-05:** The 4 cards, 6 roles, profile and social links arrive as **props** from `page.tsx`'s one `await getResume()`. `src/lib/api/accessors.ts:17-51` is five `cache()`-wrapped, server-only projections and that surface is a frozen Phase 2 contract (02-CONTEXT D-16/D-21; Phase 4 D-01; `skills.tsx:17-19`). No sixth accessor, no client-side fetch.
- **D-06:** The Contato email comes from **`Profile.email`** — Phase 2 D-09 seeded the CV's real address, and `sections[contato].content.email` is the spec's `"TODO"` placeholder the data layer already replaced.
- **D-07:** The 3 actions' destinations come from `visibleSocialLinks(ResumeResponse.socialLinks)` (the filtered, `displayOrder`-sorted, `https:`/`mailto:`-guarded helper at `src/lib/presentation/social-links.ts:19-24`) and the existing `useCvDownload()` for locale→PDF. Never the spec's bare `https://github.com` / `https://linkedin.com` literals.
- **D-08:** The cards render the spec's tinted `imageSlot` placeholder (variant 0 `dark@10%`, 1 `dark@18%`, 2 `white@8%`) and keep card 04's bracketed sentinel (`metadata.stub`, Phase 2 D-10) — `public/` has no asset and `next.config.ts` declares no `remotePatterns`. `next/image` is wired behind the null check **and** a same-origin `startsWith('/')` guard (the `about-portrait.tsx` WR-03 fix).

#### The Pinned Probe Surfaces & the Page Move
- **D-09:** The three headings and the footer leave `page.tsx` into the four section components, amending **both** pins in the SAME commit: `scripts/probe/phase-03-primitives.ts:557-566`'s tuple `4/3/1/0` → `0/0/0/0` **and** `scripts/probe/phase-04-about.ts:384-394`'s four meta-regexes. Phase 5 amended both together for the `[ skills ]` move (`phase-04-about.ts:25-28` records it); amending one alone leaves the suite RED on a correct tree. Never loosen either.
- **D-10:** `page.tsx` invariants hold: exactly **one** `await getResume()`, the `<Hero … profile={profile} … socialLinks={socialLinks}>` shape (`phase-04-data.ts:128-137`), and the page stays a directive-free Server Component.
- **D-11:** Each section composes the existing `SplitReveal` (the **one** `SplitText.create` site under `src/`, pinned by `phase-03-primitives.ts:485-498`) and `Reveal`; the rail fill is one scrubbed ScrollTrigger. No second split site, and no more than the UI-SPEC's per-section trigger carve-out (the Phase 5 shell-3 precedent).
- **D-12:** The eyebrow separator `' — '` is declared once **per section file** (the `about.tsx:33` / `skills.tsx:32` precedent) — `phase-04-about.ts:211-217` pins `count(about, 'EYEBROW_SEPARATOR =') === 1` and the exact literal, so lifting it to a shared module would make that probe RED.

#### Section Content, Choreography & Colour
- **D-13:** The card stack is CSS `position: sticky` per card inside a 960px container (`projects.cardStack.containerHeight`), 560px cards (`projectCard.height`, `--radius-project-card: 32px`), offsets `0/130/260/390px`, z-index 1-4, `--shadow-project-card`; reduced motion renders the spec's "simple vertical stack". The shell root stays **unclipped** (no `overflow-hidden`) so the sticky containing block survives.
- **D-14:** The timeline's scroll-derived "fill when passed" is the **runtime truth**; the payload's static split (first 4 `active`, last 2 `past`) is the reduced-motion/static fallback (`timelineFill.fallback`: "rail fully filled").
- **D-15:** The company name on cream reuses the **declared `--green-deep`** (`globals.css:77`) — 10.13:1 on cream, and `01-UI-SPEC.md:347` explicitly blesses it as "Phase 6's company-name colour". No fifth derived variable.
- **D-16:** Only the micro-interactions the phase's own criteria name land now: `card.hover` (y −6px, arrow fills ink, icon +4px, image 1→1.04, `pills.stagger` 0.05), `timeline.node.focus` (1→1.35), `email.hover` (3px→5px, 150ms), and `backToTop` (`lenis.scrollTo(0, 1.6s)`). `magnetic.button`, `email.copy` and the dock/language items stay Phase 7/8 — the full 16-row sweep is MOTION-05 / Phase 8.

### the agent's Discretion (copied verbatim)
- The module split under `src/components/projects/` and `src/components/experience/`, the sticky container's internal structure, the timeline node component's API, and the footer's layout are at the agent's discretion, subject to CONVENTIONS (a)/(c)/(e)/(f) and the ROADMAP success criteria.

### Deferred Ideas (OUT OF SCOPE — copied verbatim)
- The remaining handoffs and `src/lib/motion/use-section-handoff.ts` — Phase 8 (MOTION-02).
- The global custom cursor — Phase 8 (CURSOR-01).
- The nav/dock rework and the Lenis `anchors` reconciliation — Phase 7 (HEADER-01/HEADER-04; the latter is `WINDOWS.md` entry 16).
- The 16 micro-interactions sweep (`magnetic.button`, `email.copy`, dock/language) — Phase 8 (MOTION-05).
- The `ScrollToPlugin` for back-to-top — refused here (Phase 4 D-08 precedent); the `backToTop` action uses `lenis.scrollTo` instead.

### Additional locked surface from `06-UI-SPEC.md` (binding on the planner, not re-openable)

| Lock | Where |
|---|---|
| Phase 6 invokes **no `shadcn add`**; `src/components/ui/` stays **byte-untouched** (57 files, zero commits in the phase window) | `06-UI-SPEC.md:83-86, 954-955` |
| The card composes the **exported** `badgeVariants({ variant: 'outline' })` through `cn`; `variant="tertiary"` is used **nowhere** this phase | `06-UI-SPEC.md:106-107` |
| `src/lib/motion/tokens.ts` gains **nothing**; `phase-03-budget`'s byte line is unchanged after every task | `06-UI-SPEC.md:165-166, 367-369` |
| **No `gsap.registerPlugin` call anywhere** in this phase | `06-UI-SPEC.md:377-378` |
| The four new directories + `src/components/sections/` are all **uncharged**; every §3a value lands in `globals.css`, every §3b value in the four section-local modules | `06-UI-SPEC.md:145-149, 160-166` |
| **No new global z-index**; `docs/CONVENTIONS.md` (e) is not edited; the card z-indices are inline and local to shell 4 | `06-UI-SPEC.md:341-353` |
| `--ease-ui` in `globals.css` must **equal** `EASES.ui.css` in `eases.ts` (the CSS mirror cannot drift) | `06-UI-SPEC.md:222-225, 923` |
| `--muted-foreground` appears **nowhere** on cream or green; `--muted-on-cream` **nowhere** on green | `06-UI-SPEC.md:329-334, 831` |
| `--tertiary` adds **exactly one permit (#3)**, scoped to the rail fill + the node ring + the active node fill — exactly **3** `bg-tertiary`/`border-tertiary` occurrences across `timeline.tsx` + `timeline-node.tsx` | `06-UI-SPEC.md:454-504` |
| The email link sets `overflow-wrap: anywhere` (the single 28-character token cannot wrap at a word boundary) | `06-UI-SPEC.md:797, 902` |
| The one breakpoint this phase introduces is **`lg` (1024px)**; `768px` is **not** reused | `06-UI-SPEC.md:806-810` |
| The shell root and the stack container carry **no `overflow-hidden`**; `overflow-x: hidden` on `html`/`body` is prohibited | `06-UI-SPEC.md:520, 802-804, 904` |

</user_constraints>

## Standard Stack

**Phase 6 installs nothing.** `package.json` and the lockfile are untouched, and the plan must assert that. Every library below is already installed and already used by an earlier phase; the table is a version-pinning reference, not a shopping list.

### Core

| Library | Installed version | Purpose in Phase 6 | Why this and not an alternative |
|---|---|---|---|
| `next` | **15.2.4** | App Router Server Components; `next/image` for the card image slot | The project's framework; `next/image` is the only sanctioned image path (D-08) and the `about-portrait.tsx` guard is its precedent. |
| `react` / `react-dom` | **19.2.0** | Server Components, `useState` in the client leaves | Framework-native. No client cache library (Phase 2 rejected `@tanstack/react-query`). |
| `gsap` | **3.13.0** | `gsap.timeline`, `gsap.from`, `gsap.parseEase` | The spec's `motionLayer`; `ScrollTrigger` + `SplitText` are the only registered plugins. |
| `gsap/ScrollTrigger` | bundled with `gsap` 3.13.0 | The Projetos pill stagger (one trigger) and the Experiência rail scrub (one trigger) | Already registered by the provider. D-03 forbids registering anything else. |
| `@gsap/react` | **2.1.2** | `useGSAP` with `revertOnUpdate` in both new client leaves | The `reveal.tsx`/`split-reveal.tsx` precedent; the raw-`useEffect` form is the shape Phase 3 explicitly replaced. |
| `lenis` | **1.3.27** | `lenis.scrollTo(0, …)` for the back-to-top | `useLenis()` is provider-owned. `ScrollToPlugin` is refused (deferred list). |
| `next-intl` | **4.3.12** | `useTranslations` in the sections; the four new message blocks | The project's i18n layer (I18N-01). |
| `tailwindcss` | **4.1.14** | CSS-first `@theme inline`; the §3a variables | The token surface. `src/globals.css` is the single home for class-readable values. |
| `class-variance-authority` | **0.7.1** | `cva` for the card's closed 4-key variant set and the node's closed 2-key set | CONVENTIONS (a). Already on the motion-layer import allowlist. |
| `lucide-react` | **0.545.0** | The card arrow, the action icons, the back-to-top arrow | The declared icon library. |
| `typescript` | **5.9.3** | Strict mode, no `any` | QUALITY-03. |

### Supporting

| Library | Installed version | Purpose in Phase 6 | When to use |
|---|---|---|---|
| `playwright` | **1.64.1** | The rendered-evidence reads (sticky stack, rail scrub, hovers, back-to-top, 320px) | Ad-hoc scripts under the gitignored `.playwright-mcp/`. **No config file is added** (`03/04/05-RENDERED-EVIDENCE.md` precedent). |
| `prettier` + `prettier-plugin-tailwindcss` | 3.5.3 / 0.6.11 | **Reorders Tailwind classes on commit** via `lint-staged` | This is a *hazard*, not a tool: see Pitfall 6. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff / why refused |
|---|---|---|
| CSS `position: sticky` | `ScrollTrigger` `pin: true, pinSpacing: true` | `mechanics.implementationChoice.reason`: "the CSS overlap (margin-top: -56px + z-index) and ScrollTrigger pin fight each other over spacing; sticky + transform keeps ONE source of truth for layout". D-03. |
| `scaleY` on a fixed rail | a `height` tween (the spec's literal wording) | `height` is absent from `ANIMATED_PROPERTY_ALLOWLIST` and `performanceBudget.rules` forbids width/height. D-02. |
| `clipPath` tween for the n4 unmask | a plugin | `clipPath`/`clip-path` are **already** on the allowlist (`phase-03-props.ts:101-102`), so GSAP core animates it as a plain CSS property. No plugin needed — and the effect is Phase 8's anyway (§Spec conflicts #1). |
| `lenis.scrollTo` | `ScrollToPlugin` + `gsap.to(window, {scrollTo: 0})` | Refused in the deferred list; `ScrollToPlugin` is a registration the plugin-set equality forbids. |
| `AspectRatio` (`@/components/ui/aspect-ratio`) | a fixed ratio on the image slot | `components.projectCard.body` sizes the area by `flex 2` and states **no** aspect ratio, so the slot is flex-sized. The omission is recorded deliberately (`06-UI-SPEC.md:108`). |
| `Skeleton` | a loading affordance over the tinted placeholder | The tinted placeholder **is** the loading state; a second affordance would contradict it (`06-UI-SPEC.md:109, 595`). |
| `Separator` | the timeline rail | The rail is a bespoke 2px element with its own track/fill pair, not a hairline (`06-UI-SPEC.md:110`). |
| A shared `EYEBROW_SEPARATOR` module | per-file declarations | Lifting it makes `phase-04-about.ts:211-217` RED. D-12. |

**Installation:**
```bash
# nothing to install — Phase 6 adds no dependency
```

**Version verification (this session, `node -e require('…/package.json').version`):**

```text
gsap 3.13.0 · @gsap/react 2.1.2 · lenis 1.3.27 · next 15.2.4 · react 19.2.0
next-intl 4.3.12 · lucide-react 0.545.0 · class-variance-authority 0.7.1
tailwindcss 4.1.14 · typescript 5.9.3 · playwright 1.64.1
```

`[VERIFIED: node_modules/<pkg>/package.json, read this session]`

## Package Legitimacy Audit

**Not applicable — this phase installs no package.** `06-UI-SPEC.md:83` binds "Phase 6 invokes no `shadcn add`", the file table's only `package.json`-adjacent row is absent, and `06-CONTEXT.md` records no install. The Package Legitimacy Gate therefore does not run: there is no package to check.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | **No package is installed by this phase** |

**Packages removed due to [SLOP] verdict:** none.
**Packages flagged as suspicious [SUS]:** none.

**Assertion the plan must carry:** `git diff --stat -- package.json package-lock.json` (or `pnpm-lock.yaml`) is **empty for the whole phase window**, and `phase-03-budget`'s `DECLARED_ARTIFACTS` list stays at its fixed five paths (`phase-03-budget.ts:56-62`). Phase 5's D-02 recorded why `matter-js` was never added to that list; the same rule applies here — no new artifact, no new entry.

---

## The Probe Lattice — what Phase 6 moves, and what it must not

> This is the phase's primary risk surface. Phase 5 discovered it the expensive way ("the two-probe amendment trap was exercised rather than discovered", `05-01-SUMMARY.md:172`). The analysis below enumerates **every** committed clause that Phase 6's changes touch, with its verbatim text, and classifies it AMEND or HOLD.

### The suite today

`npm run probe` — **20 probes, all green** on the current tree (measured this session). The budget line reads:

```text
phase-03-budget total 61355 ceiling 61440 headroom 85 (own files 8)
```

`[VERIFIED: npm run probe, run this session]` — and note this **contradicts `06-UI-SPEC.md:362`'s quoted `61358 / 82`**, which `STATE.md:102-104` and `05-01-SUMMARY.md:209` already flag as stale. The UI-SPEC's own text at `:359` says "the live probe's line is the authority", so the plan must capture a **phase-local baseline** (`06-budget-baseline.txt`, the `05-budget-baseline.txt` precedent) rather than asserting either literal.

### AMEND — exactly two clauses, in ONE commit (D-09)

**A1. `scripts/probe/phase-03-primitives.ts:557-566` — clause 11's page-surface tuple.**

Verbatim, read this session:

```ts
  const pageSource = read(PAGE_FILE)
  const splitWraps = count(pageSource, '<SplitReveal')
  const headingWraps = countMatches(pageSource, /variant=["']heading["']/g)
  const eyebrowWraps = countMatches(pageSource, /variant=["']eyebrow["']/g)
  const revealWraps = count(pageSource, '<Reveal')
  if (splitWraps !== 4 || headingWraps !== 3 || eyebrowWraps !== 1 || revealWraps !== 0) {
    fail(
      `the demo surface must carry 4 split wraps (3 heading, 1 eyebrow) and 0 generic wraps — one ScrollTrigger per section, measured ${splitWraps} split / ${headingWraps} heading / ${eyebrowWraps} eyebrow / ${revealWraps} generic`,
    )
  }
```

`[VERIFIED: scripts/probe/phase-03-primitives.ts:557-566]`

Phase 6 takes all four to **`0/0/0/0`**: `page.tsx` renders `<Projects …>`, `<Experience …>`, `<Contact …>`, `<Footer />` inside `<Section index={4..7}>` and carries **zero** `SplitReveal` and **zero** `Reveal` wrappers.

**Three edits in this one clause, not one:**
1. the `if` condition's four literals (`4/3/1/0` → `0/0/0/0`);
2. the `fail(...)` message string (it hard-codes "4 split wraps (3 heading, 1 eyebrow)");
3. the **comment block at `:542-556`**, which currently narrates "Shell 7's footer carries the `SplitReveal` and nothing else, so the section holds exactly one ScrollTrigger" — that paragraph becomes false and must be rewritten. Phase 5 amended "the tuple and its prose" (`05-01-SUMMARY.md:194`); the prose is part of the amendment.

Also the log line at `:582` (`demo surface ${JSON.stringify({ splitWraps, headingWraps, eyebrowWraps, revealWraps })}`) — it prints the live values, so it self-updates; **no edit needed**, but the plan should record it as observed `{0,0,0,0}`.

**A2. `scripts/probe/phase-04-about.ts:384-394` — clause 6's four meta-regexes.**

Verbatim, read this session:

```ts
  const amended: readonly [RegExp, string][] = [
    [/splitWraps\s*!==\s*4/, 'splitWraps !== 4'],
    [/headingWraps\s*!==\s*3/, 'headingWraps !== 3'],
    [/eyebrowWraps\s*!==\s*1/, 'eyebrowWraps !== 1'],
    [/revealWraps\s*!==\s*0/, 'revealWraps !== 0'],
  ]
  for (const [pattern, label] of amended) {
    if (!pattern.test(primitives)) {
      fail(`${PRIMITIVES_FILE}'s page-surface clause is missing ${label}`)
    }
  }
```

`[VERIFIED: scripts/probe/phase-04-about.ts:384-394]`

Phase 6 takes all four to `!== 0`.

**Three edits in this clause too:**
1. the four `[RegExp, string]` pairs (`!== 4/3/1/0` → `!== 0` for all four — note `revealWraps !== 0` is already correct and stays);
2. the clause-6 comment block (`:382` "The page-surface pin is amended, not loosened") — the *narrative* is still true but the numbers it implies change;
3. **the header comment at `:25-28`**, which currently reads "Phase 5 moved the `[ skills ]` heading reveal out of `page.tsx` into `src/components/sections/skills.tsx`, amending both probes in one commit." Phase 6 must extend that sentence to record the second amendment (the Phase 5 precedent did exactly this: `phase-04-about.ts:25-28` is the record of Phase 5's amendment);
4. the **cosmetic log string at `:501`** — `pageSurface 4/3/1/0` → `pageSurface 0/0/0/0`. Phase 5 amended "its log string" too (`05-01-SUMMARY.md:195`).

**Why both, in one commit, and never loosened.** `phase-04-about.ts` clause 6 *asserts the primitives file's own literals by regex*. So the two probes are mutually constraining: amending only `phase-03-primitives.ts` leaves `phase-04-about` looking for `!== 4` and failing; amending only `phase-04-about.ts` leaves `phase-03-primitives` failing on the page it reads. The tuple is kept — not turned into a `>= 0` or deleted — so "a fifth wrap still fails" (`phase-03-primitives.ts:550`).

### HOLD — the clauses Phase 6 must leave green, with the reason it can

**The page-identity pins (`phase-04-data.ts`).** These are the clauses the brief calls "the `phase-04-data.ts` one-`await`/`<Hero>` pin" — they are **HOLDs**, not amendments:

```ts
  const page = stripComments(read(PAGE_FILE))
  if (count(page, 'await getResume()') !== 1) {
    fail(
      `${PAGE_FILE} must await getResume() exactly once, measured ${count(page, 'await getResume()')}`,
    )
  }
  if (!/<Hero[^>]*\bprofile=\{profile\}[^>]*\bsocialLinks=\{socialLinks\}/.test(page)) {
    fail(`${PAGE_FILE} does not pass both profile and socialLinks as props to <Hero`)
  }

  // 4. Neither file carries a client directive.
  for (const file of [PAGE_FILE, HERO_FILE]) {
    if (stripComments(read(file)).includes('use client')) {
      fail(`${file} must stay a Server Component and gain no client directive`)
    }
  }
```

`[VERIFIED: scripts/probe/phase-04-data.ts:129-144]`

**How Phase 6 keeps all three green:** `page.tsx` destructures `projects` and `experiences` from its **existing single** `await getResume()` (never a second call, never an accessor), keeps `<Hero profile={profile} socialLinks={socialLinks} />` with that exact prop order (the regex requires `profile=` before `socialLinks=`), and stays directive-free. The four new sections are Server Components and none carries `'use client'`.

> **Trap:** `page.tsx` must not become `async function Home()` → a second helper, and must not destructure `projects`/`experiences` **before** `profile`/`socialLinks` in a way that reorders the `<Hero>` JSX props. The regex is order-sensitive.

**The split-site pin (`phase-03-primitives.ts:485-498, 500-509`).**

```ts
  const splitHits = walkDir(SRC_DIR)
    .filter(isSourceFile)
    .map((file) => ({ file, count: count(stripComments(read(file)), 'SplitText.create') }))
    .filter((hit) => hit.count > 0)
  const splitTotal = splitHits.reduce((sum, hit) => sum + hit.count, 0)
  if (splitTotal !== 1) { … }
```

`[VERIFIED: scripts/probe/phase-03-primitives.ts:486-498]`

**HOLD because:** the three new sections compose the **existing** `SplitReveal` for their `<h2>` and add no `SplitText.create` call site. `phase-03-primitives.ts:582` must still print `split call sites [{"file":"src/components/motion/split-reveal.tsx","count":1}]` (measured this session).

**Other HOLDs, by file (each verified this session):**

| Clause | File / lines | Why Phase 6 keeps it green |
|---|---|---|
| `usePrefersReducedMotion` read + `if (reducedMotion) return` in both primitives | `phase-03-primitives.ts:516-525` | Both primitives are untouched. |
| The hero references the split path **zero** times | `phase-03-primitives.ts:527-532` | `hero.tsx` is untouched. |
| Both primitives carry `REVEAL_ATTRIBUTE` / `REVEAL_ATTRIBUTE_VALUE` | `phase-03-primitives.ts:534-540` | Untouched. |
| The split primitive reads `HEADING_REVEAL.trigger` | `phase-03-primitives.ts:568-573` | Untouched. |
| The variant union / `REVEAL_FROM` / per-variant timings vs the spec, read at run time | `phase-03-primitives.ts:420-483` | `tokens.ts` gains nothing (D-01); `split-reveal.tsx` untouched. |
| **The registered plugin set is exactly `{ScrollTrigger, SplitText}` by set equality** | `phase-03-raf.ts:97, 544-555` | **No `gsap.registerPlugin` call exists anywhere in Phase 6.** D-03. |
| Zero `requestAnimationFrame(` across `src/` | `phase-03-raf.ts:114-115, 559-571, 627-628` | Both new client leaves drive GSAP from the provider's ticker / ScrollTrigger; neither starts a frame source. Also re-asserted at `phase-04-hero.ts:465-470` and `phase-05-pile.ts:454, 658`. |
| Exactly one `ScrollTrigger.defaults(SCROLLTRIGGER_DEFAULTS)` in the provider | `phase-03-raf.ts:620-623` | The provider is untouched. |
| The one-loop add/remove pairs + lag-smoothing restore in the provider | `phase-03-raf.ts:577-615` | The provider is untouched. |
| **The exception list is exactly two entries and the tree-wide violating-file set equals it by set equality** | `phase-03-props.ts:171-182, 506-534` | **The rail fill uses `scaleY`** (allowlisted) and **no tween config in the new files names a non-allowlisted key**. This is the constraint D-02 exists to satisfy. |
| `ANIMATED_PROPERTY_ALLOWLIST` contains `scaleY` | `phase-03-props.ts:86` | Present. **Note the CONTEXT/UI-SPEC cite `:84-85`, which is `'scale'`/`'scaleX'`; `scaleY` is at `:86`.** The claim is right, the line range is off by one. |
| The three charged paths | `phase-03-budget.ts:65-69` | Every new file lands outside them. |
| The closed 7-entry import allowlist | `phase-03-budget.ts:76-84` | No new module is added to it (`next/image`, `next-intl`, `lucide-react`, `@/lib/presentation/*` are reachable only from uncharged directories). |
| The fixed 5-path `DECLARED_ARTIFACTS` | `phase-03-budget.ts:56-62` | Nothing is installed; no entry is added. |
| The search-params hook appears nowhere under `src/` | `phase-03-debug.ts:206-215` | No new section reads `useSearchParams`. |
| `docs/CONVENTIONS.md`'s declared layer set is exactly `['z-85','z-90']` | `phase-03-debug.ts:236-246` | Phase 6 adds **no** z-token and does not edit CONVENTIONS. §3d. |
| `EYEBROW_SEPARATOR =` exactly once in `about.tsx` + the exact literal | `phase-04-about.ts:211-218` | The new sections declare **their own** copies (D-12); `about.tsx` is untouched. |
| The portrait's `next/image` import, null guard, `onLoad`/`onError`, placeholder triple, `innerHTML` absence, `startsWith('/')` | `phase-04-about.ts:250-276` | `about-portrait.tsx` is untouched. The card slot **mirrors** the guard. |
| `about.tsx`'s one `<h2>`, four `Reveal` leaves, `SOBRE_REVEAL` consumers, offsets | `phase-04-about.ts:219-245, 397-452` | `about.tsx` is untouched. |
| `hero-seam.tsx`: one scrubbed trigger, zero `ScrollTrigger.refresh(`, zero `pin:` | `phase-04-about.ts:340-358` | Untouched. |
| `tokens.ts`'s `SEAM.blurToPx` is `BLUR_CAP_PX`; `SEAM.darkenTo` is 0.35 | `phase-04-about.ts:374-380` | `tokens.ts` gains nothing. |
| Exactly one `ScrollTrigger.create(` across `skills.tsx` + `gravity-box.tsx` | `phase-05-pile.ts:423-427` | **Scoped to two files**; the new triggers live in `src/components/projects/` and `src/components/experience/`. |
| Exactly one `scale(` write site in `gravity-box.tsx` | `phase-05-pile.ts:429-433` | Scoped to one file. |
| Exactly one `import('@/lib/physics/pile-engine')` site tree-wide | `phase-05-pile.ts:576-591` | No new engine import. |
| No bare `text-tertiary`/`bg-tertiary` under `src/components/skills/` | `phase-05-a11y.ts:314-321` | Scoped to `src/components/skills/`. |
| `skills.tsx`: one `<h2>`, the shipped id, the eyebrow `<p>`, `EYEBROW_SEPARATOR` | `phase-05-a11y.ts:293-299, 480-497` | Scoped to `skills.tsx`. |
| `FALLBACK_MATRIX` compared verbatim against the spec, cell by cell | `phase-03-fallback.ts` (whole file) | **`src/lib/motion/fallback-matrix.ts` is inside the charged path and is a must-not-touch file.** Phase 6's reduced-motion behaviour must be *consistent* with those cells, never edited into them. |

### The UI-SPEC's own proposed assertions that are RED as written (new findings)

**F1 — `06-UI-SPEC.md:924`'s third clause is unsatisfiable.** It reads:

> `grep -c "variant=\"tertiary\"" src/components/**` returns zero

Measured this session:

```text
$ grep -rn 'variant="tertiary"' src/
src/components/download-cv-button.tsx:14:      variant="tertiary"
```

`[VERIFIED: grep over src/, this session]`

`download-cv-button.tsx` is the **nav's** CV affordance — Phase 7's file, explicitly excluded by `06-UI-SPEC.md:133` ("It does **not** reuse `src/components/download-cv-button.tsx` — that component is styled and labelled for the nav (`variant="tertiary"`, `navbar.downloadCV`) and is Phase 7's"). **The assertion must be scoped**, not the file changed. Recommended scope: the four new section files + `src/components/projects/**` + `src/components/experience/**` — i.e. `grep -c 'variant="tertiary"'` over exactly those nine paths returns **0**. The plan should carry the scoped form and record why the tree-wide form is impossible.

**F2 — an ordered class-string assertion will be reordered by the pre-commit hook.** `06-UI-SPEC.md:391, 698` write the accent span as `font-serif italic text-tertiary`. Measured on the shipped Sobre accent:

```text
$ grep -n 'text-tertiary' src/components/sections/about.tsx
54:          <span className="font-serif text-tertiary italic">{t('headingAccent')}</span>
```

`[VERIFIED: src/components/sections/about.tsx:54]`

`prettier-plugin-tailwindcss` (0.6.11, wired through `lint-staged` on `src/**/*.{ts,js,jsx,tsx}`) sorts classes, so the shipped order is `font-serif text-tertiary italic`. **A probe asserting the literal ordered string `"font-serif italic text-tertiary"` would be RED after the hook runs.** Assert the three tokens' **co-presence** on the `font-serif` className instead — the `phase-04-about.ts:228-233` shape, which finds the `font-serif` class string and then checks `italic` and `text-tertiary` are both inside it.

**F3 — the `text-tertiary` per-file counts are already correct and safe.** Measured: `about.tsx:54` (1) and `hero.tsx:44, 50` (`text-tertiary/50`, `text-tertiary` — different files). The UI-SPEC's clause is scoped to `projects.tsx` / `experience.tsx` (exactly 1 each) and to `src/components/projects/**`, `src/components/experience/**`, `contact.tsx`, `footer.tsx`, the four constants modules (0 each). Those scopes are satisfied by construction and need no special handling — **but the `hero.tsx` hits prove the clause must stay per-file; a tree-wide "exactly 2 `text-tertiary`" assertion would be RED.**

**F4 — the `bg-tertiary`/`border-tertiary` clause must stay scoped to two files.** Measured tree-wide: `section.tsx:7` (the shell surface map) and `button.tsx:21` (the `tertiary` button variant). The UI-SPEC's clause (`06-UI-SPEC.md:499-504`) is already scoped to `timeline.tsx` + `timeline-node.tsx` with a combined count of **exactly 3**. Keep it scoped.

### What "never loosen" means, operationally

Every amended literal above is a **count with an equality**, and the plan must keep it an equality. Three concrete anti-patterns the plan must forbid:

1. Turning `!== 4` into `>= 0` or `<= 4`.
2. Deleting the `eyebrowWraps`/`revealWraps` captures because they are now zero (a zero literal is the *point* — it is what makes a fifth wrap fail).
3. Widening the tree-wide scopes (`src/components/**`, `src/`) to make F1/F2/F4 pass. Scope the *new* assertion instead.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---|---|---|---|
| A stacked sticky card deck | a `pin: true` ScrollTrigger timeline, or per-card JS position writes | **CSS `position: sticky` + per-card `top` offset + local z-index** | `mechanics.implementationChoice.reason` names the exact failure: pin-spacing fights the −56px overlap and the z-index stack. Sticky keeps one source of truth and survives with JS disabled. |
| A progressively-drawn vertical rail | a `height` tween, or a `clipPath` inset on a growing box | **`scaleY(p)` on a fixed-height fill with `transform-origin: top`** | `height`/`width` are banned by `performanceBudget.rules` and absent from the allowlist; `scaleY` is compositor-friendly and allowlisted. |
| A scroll-linked node state machine | six `ScrollTrigger`s (one per entry), or an `IntersectionObserver` per node | **the one scrubbed trigger's `onUpdate`, reading its own progress** | `mechanics.transitionBudget` closes the count at "one ScrollTrigger per section". Six triggers breaches it and the Phase 5 carve-out does not cover it. |
| A "which node has the rail passed?" computation | DOM measurement per frame | **the fill's own progress against each node's offset within the rail's box** | One `getBoundingClientRect()` per node at trigger creation, then pure arithmetic in `onUpdate` — no per-frame layout reads. |
| A hover lift / arrow fill / image scale | GSAP tweens or a `mousemove` handler | **CSS transitions gated on `@media (hover: hover) and (pointer: fine)`** | `card.hover` is declared CSS-only in §The card hover; `fallbackMatrix[microInteractions].mobile` is "no hover states (tap = active)". |
| An email-underline hover | a `letterSpacing`/`backgroundSize` trick | **`border-bottom-width: 3px → 5px` on the role's own border** | `text-email-link` already carries `border-bottom: 3px solid currentColor` **inside the role** (`globals.css:446`); the spec's `letterSpacing` is not expressible without a tracking utility (conflict #8). |
| A programmatic scroll-to-top | `ScrollToPlugin`, `window.scrollTo({behavior:'smooth'})`, or a raw `gsap.to` | **`useLenis()` + `lenis.scrollTo(0, {duration, easing})` with the native `href="#top"` fallback** | `ScrollToPlugin` is a forbidden registration; `window.scrollTo` bypasses the engine; the `about-cta.tsx` pattern already handles all three fallback axes. |
| A tech pill / tag pill | a new primitive under `src/components/ui/` | **`badgeVariants({ variant: 'outline' })` composed through `cn`** | `src/components/ui/` must stay byte-untouched so `components.json` keeps resolving (QUALITY-01). `badgeVariants` is exported (`badge.tsx:37`). |
| An image slot | a bespoke `<img>`, or a `next/image` without a guard | **the tinted placeholder + `next/image` behind the null **and** `startsWith('/')` double guard** | With no `remotePatterns`, a remote `src` makes `next/image` **throw during render**, before `onError` can fire — the placeholder degradation would never run (WR-03). |
| A locale-aware CV download | a second download implementation | **the existing `useCvDownload()`** | D-07; the hook already owns the locale→PDF map and its own `try/catch` → `window.open` fallback. |

**Key insight:** every "don't hand-roll" item above is already decided by a locked artifact, and every one of them is *cheaper* than the custom solution — the discipline in this phase is refusing to write code, not writing it well.

## Architecture Patterns

### System Architecture Diagram

```text
                       ┌──────────────────────────────────────────────┐
                       │  src/app/[locale]/page.tsx  (Server)         │
                       │  const { profile, socialLinks, projects,     │
                       │          experiences } = await getResume()   │
                       │  ← ONE await. Directive-free. D-10.          │
                       └───────────────┬──────────────────────────────┘
                                       │ props (D-05)
        ┌──────────────┬───────────────┼───────────────┬──────────────┐
        ▼              ▼               ▼               ▼              ▼
  <Section idx=4> <Section idx=5> <Section idx=6> <Section idx=7>  <Section 1..3>
        │              │               │               │            (untouched)
        ▼              ▼               ▼               ▼
  <Projects>     <Experience>     <Contact>        <Footer>
  (Server)       (Server)         (Server)         (Server)
   ├ eyebrow <p>  ├ eyebrow <p>    ├ eyebrow <p>    └ <footer>
   ├ SplitReveal  ├ SplitReveal    ├ SplitReveal      ├ <p> copyright
   │  └ <h2 id=   │  └ <h2 id=     │  └ <h2 id=       ├ <p> domain
   │    projetos- │    experiencia-│    contato-      └ <BackToTop/>
   │    heading>  │    heading>    │    heading>          │  (Client)
   ├ <p> range    ├ <p> hint       ├ <a mailto:email>      │ useLenis()
   └ <ProjectStack>└ <Timeline>    └ <ContactCvAction/>    └ lenis.scrollTo(0,…)
      (Client)        (Client)        (Client)                or href="#top"
        │               │              useCvDownload()
        │               │
        ├ container     ├ rail (2px, left 19px, top 10px)
        │  height =     │   ├ track  (--timeline-track, ink@18%)
        │  4 × 560px    │   └ fill   (bg-tertiary, scaleY(p), origin top)
        ├ card 01  top:0    z:1   ├ 6 × <li> entries (company → role → period
        ├ card 02  top:130  z:2   │    → meta → text → tags) + ABDOU sub-role
        ├ card 03  top:260  z:3   └ 6 × node (16px, ring border-tertiary,
        └ card 04  top:390  z:4        fill tertiary=active | primary=past)
             │
             ├ number + title + <CardArrow> (48px <a> or <span>)
             ├ serif description + 3 × <CardPill> (badgeVariants outline)
             └ <ProjectImageSlot>  ← null + startsWith('/') double guard
                  ├ tinted placeholder  [PRINT DO PROJETO]   ← SHIPPED STATE
                  └ next/image (never mounts: every imageUrl is null)

  MOTION SEAMS (exactly two new triggers in the whole phase)
  ┌──────────────────────────────────────────────────────────────────────┐
  │ shell 4: ONE ScrollTrigger  start 'top 82%', once:true               │
  │          → one timeline: 4 card groups × 3 pills, stagger 0.05       │
  │ shell 5: ONE ScrollTrigger  scrub:0.6, start 'top 82%',              │
  │          end 'bottom 20%'                                            │
  │          → one timeline: rail fill scaleY 0→1  + 6 entry reveals     │
  │            (y:24, opacity:0, duration 0.7, stagger 0.08)             │
  │          → onUpdate: node active/past from fill progress;            │
  │            node scale 1→1.35 + company x 0→4px from entry centring   │
  │ shell 6: ZERO new triggers (only the heading's SplitReveal)          │
  │ shell 7: ZERO new triggers (one generic <Reveal>)                    │
  └──────────────────────────────────────────────────────────────────────┘
```

### Recommended Project Structure

```text
src/
├── app/[locale]/page.tsx            # edit: 4 sections replace 3 headings + the footer eyebrow wrap
├── components/
│   ├── sections/
│   │   ├── projects.tsx             # NEW Server Component — eyebrow, <h2>, range, <ProjectStack>
│   │   ├── experience.tsx           # NEW Server Component — eyebrow, <h2>, hint, <Timeline>
│   │   ├── contact.tsx              # NEW Server Component — eyebrow, <h2>, email, actions row
│   │   ├── footer.tsx               # NEW Server Component — <footer>, 3 lines
│   │   ├── contact-cv-action.tsx    # NEW Client leaf — Baixar CV → useCvDownload()
│   │   ├── back-to-top.tsx          # NEW Client leaf — voltar ao topo → useLenis()
│   │   ├── contact-constants.ts     # NEW uncharged constants
│   │   └── footer-constants.ts      # NEW uncharged constants
│   ├── projects/                    # NEW uncharged directory
│   │   ├── project-stack.tsx        # Client leaf: container, ONE ScrollTrigger, DOM queries
│   │   ├── project-card.tsx         # cva over the closed 4-key variant set
│   │   ├── card-arrow.tsx           # 48px circle <a> | <span>
│   │   ├── card-pill.tsx            # composes badgeVariants({variant:'outline'})
│   │   ├── project-image-slot.tsx   # tinted placeholder + guarded next/image
│   │   └── projects-constants.ts    # §3b values
│   └── experience/                  # NEW uncharged directory
│       ├── timeline.tsx             # Client leaf: rail, fill, 6 nodes, ONE scrubbed trigger
│       ├── timeline-node.tsx        # cva over the closed 2-key active|past set
│       ├── timeline-entry.tsx       # one role + the ABDOU sub-role
│       └── experience-constants.ts  # §3b values
├── globals.css                      # edit: the §3a variables (uncharged)
└── (src/lib/motion/tokens.ts)       # UNTOUCHED — 85 B headroom, D-01
scripts/probe/
├── phase-06-projects.ts             # NEW
├── phase-06-timeline.ts             # NEW
├── phase-06-contact.ts              # NEW
├── phase-06-a11y.ts                 # NEW
├── phase-03-primitives.ts           # EDIT — the tuple + its prose
├── phase-04-about.ts                # EDIT — the four regexes + its header + log
└── run.cjs                          # EDIT — append the four labels
tsconfig.probe.json                  # EDIT — include the four constants modules
```

### Pattern 1: The section-local constants module (the uncharged half of the token split)

**What:** every number, key and string a section's own client leaf reads lives in `src/components/<section>/<section>-constants.ts` — including *tween property keys* and *re-exported* shared tokens.
**When to use:** always, for any value that exactly one section reads. `src/lib/motion/tokens.ts` holds only values shared across sections or phases, because it is inside the charged path.
**Example (the precedent, verbatim):**

```ts
// Source: src/components/skills/skills-constants.ts:1-20 (read this session)
/**
 * The skills section's section-local constants — the uncharged half of the Phase 5 token split
 * (D-01, D-04).
 *
 * A value that exactly one section's client leaf reads is a section-local named constant, even
 * when a GSAP tween config or a matter-js option reads it; `src/lib/motion/tokens.ts` holds only
 * values shared across sections or phases, and its own header warns that it is charged against the
 * motion budget's headroom. `scripts/probe/phase-03-budget.ts:65-69` sums exactly three
 * motion-layer paths …
 */
```

**Constraint the constants modules inherit:** they must stay **runtime-import-free** (no `gsap`, no `react`, no `next/*`), because `tsconfig.probe.json`'s `include` gains them and a probe `require`s them in process. A type-only import and a re-export from an import-light module are both fine — `skills-constants.ts` re-exports `BOX_WIDTH`/`TILE_SIZE` from `@/lib/presentation/tiles`, and `05-01-SUMMARY.md:253` records that as the module's one edge.

### Pattern 2: The server section that composes a client leaf which renders `children` verbatim

**What:** the Server Component owns the heading, the eyebrow, the copy and the data mapping; the client leaf owns the trigger and the DOM writes. The leaf receives **props** (never JSX children it must re-render) and reaches its DOM targets by a unique `data-*` attribute + `document.querySelector` — the `gravity-box.tsx` `[data-hint]` precedent (`skills.tsx:82-91`).
**When to use:** for both `ProjectStack` and `Timeline`.
**Two shapes exist and they are not interchangeable:**
- `Reveal`/`SplitReveal` take `children` and render them **verbatim**, which is what keeps a Server Component's `<h2>` out of the client module graph (`reveal.tsx:41-47`).
- `GravityBox` takes `tiles`/`categories` **props** and renders the DOM itself (`gravity-box.tsx`). Phase 6's `ProjectStack`/`Timeline` follow this second shape for the parts that need a trigger, and the first shape for the heading.

**Design decision the planner must make explicit:** the UI-SPEC's file table says `project-stack.tsx` "Renders its `children` verbatim so the server-rendered cards never enter the client module graph" (`06-UI-SPEC.md:123`). That means `projects.tsx` renders the four `<ProjectCard>` elements as `children` of `<ProjectStack>` and the leaf only holds the container, the trigger and the `querySelectorAll('[data-project-card]')` that reaches them. **Follow that** — it keeps the four card components out of the client bundle.

### Pattern 3: The `cva` closed set for a spec-declared variant map

**What:** a closed variant union becomes a `cva` variant key set, with the runtime key set and the spec row compared by **set equality** in a probe (CONVENTIONS (a)).
**When to use:** `PROJECT_CARD_VARIANTS` (4 keys) and the node's `active`/`past` (2 keys).
**Example (the precedent, verbatim):**

```ts
// Source: src/components/skills/skill-tile.tsx — the closed fill set (TILE_FILLS)
// Source: src/components/motion/split-reveal.tsx:75-86 — the closed variant set
const splitRevealVariants = cva('', {
  variants: {
    variant: { heading: '', serifAccent: '', paragraph: '', eyebrow: '', timelineEntry: '' },
  },
  defaultVariants: { variant: 'heading' },
})
```

**Note:** the node's closed set is `Experience.node: 'active' | 'past'` (`src/types/entities.ts:120`) — the probe must compare the `cva` key set to **that contract union**, not to a hand-typed list.

### Pattern 4: "The server output IS the visible state"

**What:** every reveal applies a `from` state **in the script** and never ships a hidden state in the markup, so the reduced-motion / no-JS render is the visible render.
**When to use:** the pill stagger, the rail fill, the entry reveals, and the footer's `Reveal`.
**Example (the precedent, verbatim):**

```tsx
// Source: src/components/motion/reveal.tsx:81-113 (read this session)
  useGSAP(
    () => {
      if (reducedMotion) return
      const target = rootRef.current
      if (!target) return
      if (hasPassedStart(target, threshold ?? REVEAL_DEFAULTS.threshold)) return

      gsap.from(target, {
        y: y ?? REVEAL_DEFAULTS.y,
        opacity: 0,
        …
        onComplete: () => { target.style.willChange = '' },
        onInterrupt: () => { target.style.willChange = '' },
        scrollTrigger: { trigger: target, start: `top ${…}%`, once },
      })
    },
    { scope: rootRef, dependencies: [reducedMotion, y, delay, duration, threshold, once], revertOnUpdate: true },
  )
```

**Applied to Phase 6:** the rail fill element ships with **no inline transform** (equivalently `scaleY(1)`), and the script applies `fromTo(fill, {scaleY: 0}, {scaleY: 1})`; the pills and the six entries ship visible and the tweens apply the `from` state. This is what makes `06-UI-SPEC.md:830` (A13: "no `prefers-reduced-motion` state leaves anything hidden") a property of the code rather than of each call site.

### Anti-Patterns to Avoid

- **`height: var(--projects-stack-height)` on the stack container.** Collapses the whole stack — see Pitfall 1.
- **Wrapping a sticky card in `Reveal` (or any wrapper that writes `transform`/`will-change: transform`).** A transformed ancestor is the classic way to break `position: sticky`; the cards' entrance is the pill stagger and the stacking itself, and nothing else. Do **not** wrap the stack in `Reveal`.
- **`overflow-hidden` on `<Section index={4}>` or on the stack container.** Clipping an ancestor of a sticky element kills the sticky containing block (`01-UI-SPEC.md:416-419`, `CONVENTIONS.md:40`).
- **A second `ScrollTrigger.create` in either new leaf.** One per section, `mechanics.transitionBudget`.
- **An `IntersectionObserver` per node, or an `IntersectionObserver` for the entry reveals.** The observer belongs to the pile's lifecycle (Phase 5 D-10), not here; six observers would be a second, undeclared mechanism for a fact the rail's own progress already carries.
- **A raw `height`/`width`/`top`/`left` key inside a `gsap.*(` call's arguments.** `phase-03-props` walks the balanced call arguments and the tree-wide violating-file set is set-equality locked to two pre-existing entries. If a raw write is unavoidable, hold the key in a section-local constant (the `BOX_DRAW_ATTR_KEY` / `NAV_STAGGER_TO` precedents).
- **A bare `--tertiary` on anything the permit list does not name** — not the eyebrow, not body copy, not a focus ring, not a hairline, not the Contato heading, not the card arrow fill, not the footer.
- **Lifting `EYEBROW_SEPARATOR` into a shared module.** Makes `phase-04-about.ts:211-217` RED.
- **`variant="tertiary"` on any of the three contact actions.** The spec's solid button is **ink on green** (`components.buttons.solid`), not a `--tertiary` fill — permit #4 stays unconsumed.
- **A `messages` key naming a tag, a project name, a role, a period or a social label.** Those are data (`skills.tsx:52-53`'s "Not chrome — data" rule).
- **`dangerouslySetInnerHTML` / `innerHTML` for any placeholder label.** The `about-portrait.tsx` T-4-13 precedent renders the label as a text node.

---

## The Settled Mechanics

> Answers to the eight questions the research brief names. Each is settled to the level the planner can write tasks against.

### M1. The sticky stack mechanics (brief item 2)

**The container.** Two distinct heights, and conflating them is the phase's one structural trap.

| Height | Value | What it is |
|---|---|---|
| `--projects-stack-height` | **960px** | The **assembled footprint**: `lastOffset + cardHeight = 390 + 560 = 950 ≤ 960`. It is the spec's `projects.cardStack.params.containerHeight` and the value the four offsets are consistent with. |
| the container's **flow** height | **`PROJECT_CARD_COUNT × var(--project-card-height)` = 4 × 560 = 2240px** | The travel four `position: sticky` siblings need. |

`06-UI-SPEC.md:526-534` states this in prose: *"The container's **flow** height is the four cards' own sum (`4 × var(--project-card-height)` = 2240px), because four `position: sticky` siblings need flow travel to pin at all: a container of literally 960px would give card 04 ten pixels of travel."* `[CITED: .planning/phases/06-projetos-experi-ncia-contato/06-UI-SPEC.md:526-534]`

**Implementable form:** the stack container carries `min-height: calc(var(--project-card-height) * 4)` (or the equivalent Tailwind arbitrary value reading the two variables), **not** `height: var(--projects-stack-height)`. `--projects-stack-height` stays declared in `globals.css` as the documented assembled-footprint constant that the probe asserts against the spec's `containerHeight` — it is a *declared spec value with a probe consumer*, not the container's own height. (This mirrors `RAIL_FILL_SAMPLE_PERCENT`: declared, probe-read, not a component value. `06-UI-SPEC.md:255`.)

**Why each card pins.** Four `position: sticky` siblings, each with its own `top`:

| Card | `top` | local `z-index` | shadow |
|---|---|---|---|
| 01 | `var(--project-card-offset-0)` = 0px | 1 | none |
| 02 | `var(--project-card-offset-1)` = 130px | 2 | `--shadow-project-card` |
| 03 | `var(--project-card-offset-2)` = 260px | 3 | `--shadow-project-card` |
| 04 | `var(--project-card-offset-3)` = 390px | 4 | `--shadow-project-card` |

Card *n* pins when its top edge reaches `offset_n` from the viewport top and stays pinned until its containing block (the stack container) has scrolled past; card *n+1* has a larger `top` and a larger `z-index`, so it rises **over** card *n*, leaving `offset_{n+1} − offset_n` = 130px of the previous card visible. At the end state the assembled footprint is `390 + 560 = 950px`, inside the declared 960px.

**The interaction with the Phase 1 −56px shell overlap and the unclipped root (D-13).**

- The −56px overlap is `margin-top: var(--section-overlap)` on the **shell** (`section.tsx:53`), never a `transform` — `STATE.md`'s Phase 1 record: *"The -56px overlap is margin-top from --section-overlap, never a transform, so the sticky containing block Phases 6/8 depend on is preserved; the shell root never sets overflow-hidden."* `[VERIFIED: src/components/sections/section.tsx:50-59]` A negative top margin on the shell shifts the whole shell up 56px over the previous one; it creates no scroll container and no clipping box, so it is **invisible to the sticky computation**. The sticky containing block is the stack container, and the sticky *scrollport* is the document — neither is affected.
- The shell is `position: relative` with an inline `zIndex: 4` (`section.tsx:50, 59`). That makes shell 4 a **stacking context**, which is exactly why the cards' 1–4 are local and cannot reach the global scale (§3d). A stacking context does **not** interfere with sticky.
- The shell root must stay **unclipped**. `overflow: hidden` (or `clip`) on any ancestor between a sticky element and its scrollport destroys the sticky containing block. Measured: **no `overflow-hidden` exists on the shell or anywhere on the shell-4 ancestor chain** — the only `overflow-hidden` under `src/` that is a section ancestor at all is `gravity-box.tsx:962`'s box root (shell 3, a different subtree). `[VERIFIED: grep over src/, this session]`
- Lenis is **not** a hazard here. The provider constructs `new Lenis(LENIS_CONFIG)` with no `wrapper`, and Lenis's default is native window scrolling (`wrapper = window`, using `window`'s `scrollTo`/`scrollTop`). `[VERIFIED: node_modules/lenis/dist/lenis.mjs — `wrapper = window`, `scrollTo(target, options)`; lenis 1.3.27]` `position: sticky` therefore behaves exactly as it does on an un-enhanced page. **Conditional hazard:** `lenis/dist/lenis.css` declares `.lenis:not(.lenis-autoToggle).lenis-stopped { overflow: clip; }` on `<html>` — inert today because the provider never calls `lenis.stop()`, but if any later phase stops the engine, sticky breaks until it resumes. Record it.

**What the one scrubbed ScrollTrigger actually drives — the reveal, not the pin.** D-03 is explicit: `projects.cardStack.params.implementation` is *"CSS sticky per card + GSAP ScrollTrigger progress"*. The one trigger in shell 4 is `STACK_REVEAL_TRIGGER` (`start: 'top 82%'`, `once: true`) and it drives **only** the pill stagger timeline (`PILL_STAGGER`: `duration 0.5`, `stagger 0.05`, `y: 10`, `opacity 0→1`, ease `'ui'`). It has **no `scrub`**, **no `pin`**, and it never touches a card's `top` or `transform`. The pinning is 100% CSS. Consequence the plan must assert: **with JavaScript disabled the stack still runs** — `position: sticky` needs no script (`06-UI-SPEC.md:523`).

**Reduced motion / below `lg`:** no `position: sticky`, no offsets, no local `z-index`, no `--shadow-project-card`; the four cards render in flow at `--radius-project-card` with `min-height: var(--project-card-height)` and `height: auto` — the spec's fallback verbatim, *"cards in a simple vertical stack"* (`animations[projects.cardStack].fallback.reducedMotion`). The breakpoint is **`lg` (1024px)**, the same one the Sobre row uses (`04-UI-SPEC.md:477`); `768px` is not reused.

### M2. The rail fill (brief item 3)

**The mechanism, exactly.**

```text
rail element (position: absolute; left: 19px; top: 10px; width: 2px; height: <container height>)
  └ track: background var(--timeline-track)      ← ink @18% over cream; no palette colour
  └ fill:  position: absolute; inset: 0;
           transform-origin: top;                ← 50% 0%
           transform: scaleY(p);                 ← p ∈ [0,1]
           background: bg-tertiary (permit #3)
```

- **`transform-origin: top`** (= `50% 0%`) is what makes `scaleY` grow **downward** from the rail's top edge. `transform-origin: bottom` would grow it upward and read as filling backwards. The horizontal component is irrelevant to a `scaleY`-only transform.
- **`scaleY` 0 → 1, `ease: 'none'`** — a linear map of scroll progress to fill, so the fill's leading edge tracks the scrollbar rather than easing. `scrub: 0.6` is the smoothing (`mechanics.scrub`).
- **No `height` write and no `height` tween-config key.** `height` is absent from `ANIMATED_PROPERTY_ALLOWLIST` (`phase-03-props.ts:65-103`); `scaleY` is present at **`:86`** (`84: 'scale', 85: 'scaleX', 86: 'scaleY'`). `performanceBudget.rules` requires transform/opacity/filter only and forbids width. `[VERIFIED: scripts/probe/phase-03-props.ts:84-86]`
- **Trigger:** `RAIL_FILL = { scrub: 0.6, start: 'top 82%', end: 'bottom 20%' }`. `scrub` is the spec's `mechanics.scrub`; `start` is the locked `REVEAL_DEFAULTS.threshold` (82); `end` is a **† resolved default** locked once in the UI-SPEC.
- **Reversal:** a scrubbed trigger is inherently reversible — scrolling up reverses cleanly with no snap and no `toggleActions` pair. ROADMAP criterion 4 requires exactly this.

**How "nodes fill when passed" is derived at runtime (D-14).**

The **runtime truth** is scroll-derived; the payload's static 4/2 split is the **fallback only**. Recommended derivation, inside the one scrubbed trigger:

```text
At trigger creation (once), for each node i:
    nodeOffset_i = node_i.getBoundingClientRect().top - rail.getBoundingClientRect().top
    railHeight   = rail.getBoundingClientRect().height

In the timeline's onUpdate (reading the SMOOTHED playhead):
    p = tl.progress()                       ← the scrubbed progress, not ScrollTrigger's raw self.progress
    fill.style.transform = `scaleY(${p})`   ← only if the fill is NOT the tween target
    for each node i:
        past = (p * railHeight) >= nodeOffset_i
        node_i.dataset.state = past ? 'past' : 'active'
```

**Two implementation choices the planner must fix, with a recommendation each:**

1. **Drive the fill with a tween or with a raw `style.transform` write?** Recommended: a **`gsap.fromTo(fill, {scaleY: 0}, {scaleY: 1, ease: 'none'}, …)` inside the scrubbed timeline**. `scaleY` is allowlisted, so it can be a legitimate tween key — no `style.*` write is needed and no section-local key constant is needed. The `style.setProperty` precedent (`hero-seam.tsx`) and the `BOX_DRAW_ATTR_KEY` precedent exist for keys that are *not* allowlisted; `scaleY` is, so use the ordinary form.
2. **Read `self.progress` (raw) or `tl.progress()` (smoothed)?** Recommended: **`tl.progress()`** from the timeline's own `onUpdate`, because it is the value the fill is actually showing. Reading ScrollTrigger's `self.progress` in the trigger's `onUpdate` is the raw scroll fraction, which leads the smoothed fill by up to the `scrub` lag — the nodes would flip slightly *before* the fill reached them. A one-line note in the code records which was chosen.

**Reduced-motion fallback — "rail fully filled", the spec's wording verbatim** (`animations[experience.timelineFill].fallback.reducedMotion`). Expressed as: **the fill element renders with no inline transform at all** (which is `scaleY(1)` — the natural state of a `position: absolute; inset: 0` element), **and no `ScrollTrigger` is created**. The nodes render the payload's static split (first 4 `active`, last 2 `past`) and the focus tween does not run. `[CITED: 06-UI-SPEC.md:614, 752, 755]`

**No-JS:** the server renders `scaleY(1)` (fully filled) because the script only ever applies a `from` state; the entries and pills render visible. This is Pattern 4.

**The `62%` sample.** `RAIL_FILL_SAMPLE_PERCENT = 62` is the mockup's captured sample, **declared as the mockup's sample, never a target** (`06-UI-SPEC.md:255, 612`). A probe may assert the constant equals the spec's `mockupSample`; **no component may read it**, and no code may stop the fill at 62%. The spec's `transitions[4].extra[0]` ("the timeline rail completes 62% → 100% during the handoff") is **Phase 8's** — §Spec conflicts #1.

### M3. The three in-scope handoffs (brief item 4)

**Settled by `06-UI-SPEC.md` §Spec conflicts #1: `<domain>` plus D-11 win over `<specifics>`.** Verbatim:

> **`<domain>` and D-11 win.** The handoff **choreography** — `transitions[3]`'s darken 0.6 + `clip-path inset` unmask + the last card's `+15%` pin extension, `transitions[4]`'s rail `62% → 100%` continuation + the last node's `1 → 1.3 → 1` pulse, `transitions[5]`'s footer-line stagger `0.06` — is **Phase 8's**, because the phase's own seven criteria name none of those effects and D-11 caps this phase at "no more than the UI-SPEC's per-section trigger carve-out". Phase 6 ships the rail fill over the **section's own** scroll (0 → 1) and the node states, which is what criterion 4 names.
`[CITED: .planning/phases/06-projetos-experi-ncia-contato/06-UI-SPEC.md:966]`

| Spec row | Effect | Owner | Phase 6 does |
|---|---|---|---|
| `transitions[3]` (n4, projetos→experiencia) | darken 0.6 · `clip-path inset` unmask · last card pinned `+15%` | **Phase 8** (`use-section-handoff.ts`) | **records it only** — no code |
| `transitions[4]` (n5, experiencia→contato) | rail `62% → 100%` continuation · last node pulse `1 → 1.3 → 1` (600 ms) | **Phase 8** | ships the rail fill over the **section's own** scroll, and the node states (criterion 4) |
| `transitions[5]` (n6, contato→footer) | footer lines stagger `0.06` | **Phase 8** | ships **one generic `Reveal`** over the footer row (conflict #9) |

**How the `clip-path inset` unmask (n4) is authored without registering a plugin** — the question the brief asks, answered for the record even though Phase 8 authors it:

`clipPath` and `clip-path` are **already on `ANIMATED_PROPERTY_ALLOWLIST`** (`phase-03-props.ts:101-102`). `[VERIFIED: scripts/probe/phase-03-props.ts:101-102]` So the unmask is an ordinary GSAP tween on a plain CSS property — `gsap.fromTo(section, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)' })` — which GSAP core animates with **no plugin** (`clipPath` is not an SVG-only or plugin-gated property for this shape). No `gsap.registerPlugin` call, no `style.*` write, no section-local key constant. **Phase 6 writes none of this**; the finding exists so Phase 8's plan inherits it and so a reader knows the plugin question is already closed. The `split-reveal.tsx:178-186` header already records the sibling fact ("If you are here to add a hero reveal, the spec's own `instead` field is the implementation: unmask the whole three-layer wrapper with `clip-path`, never `SplitText`").

**What Phase 6 must do about these three rows:** record them in the phase's own deferred-items surface (the `04-07-SUMMARY.md` G2 pattern — *"recorded rather than fixed, deliberately"*) so no effect is silently lost, and make **no** `ScrollTrigger` for any of them. The two new triggers are the pill stagger and the rail fill; shell 6 and shell 7 get **zero** new triggers.

### M4. The `next/image` + tinted placeholder path (brief item 5)

**The shipped state is the placeholder for all four cards.** Measured:

```text
$ grep -n 'imageUrl' src/lib/mock/projects.ts
26:    imageUrl: null,      # Taskion
41:    imageUrl: null,      # orcaAi
56:    imageUrl: null,      # Wedhub
70:    imageUrl: null,      # [NOME DO PROJETO]  (metadata: { variant: 3, stub: true })
```

`[VERIFIED: src/lib/mock/projects.ts:19-78]` and `next.config.ts` declares **no** `images` key at all — `const nextConfig: NextConfig = { /* config options here */ }`, wrapped only in `withNextIntl`. `[VERIFIED: next.config.ts]`

**The double guard, in this order:**

```tsx
const isServable = !imageUrl ? false : imageUrl.startsWith('/')   // same-origin only
// placeholder renders when: !isServable || failed || !loaded
// <Image> mounts only when: imageUrl && !failed && isServable
```

This is the `about-portrait.tsx:41-42, 83-93` shape verbatim (`isServable` + `showPlaceholder` + a two-branch render). **Why the guard exists, in the file's own words:** *"A **remote** `src` is not silently skipped: with no allow-listed host, `next/image` throws `Invalid src prop … hostname not configured under images` *during render*, before any `onError` can fire — so the `<Image>` is gated on a same-origin path (`startsWith('/')`), and every other source degrades to the dashed placeholder rather than to the locale error boundary the render throw would trigger."* `[VERIFIED: src/components/sections/about-portrait.tsx:17-23]`

**Consequences the plan must carry:**

- With the shipped payload **`next/image` never mounts** — the probe asserts the guard order, and the rendered read counts **4 placeholders, 0 `<Image>` mounts** at 1440px.
- The placeholder **is** the loading state and **is** the error state: one fallback node, one code path, so a broken URL degrades to the honest empty state rather than a broken-image glyph (`06-UI-SPEC.md:596, 884`).
- Placeholder and image share the **same flex-sized box**, so the swap produces zero layout shift (CLS < 0.05).
- `alt=""` with the slot `aria-hidden` when it is the placeholder; a real `alt` when a real image mounts.
- The label is the spec's bracketed sentinel **`[PRINT DO PROJETO]`** (pt-BR) / the `en` mirror, from `projects.imagePlaceholder`, in `text-mono-tiny`, rendered as a **text node** (never `innerHTML` — the T-4-13 precedent).

**How card 04's stub sentinel is preserved honestly.** `metadata: { variant: 3, stub: true }` (`projects.ts:77`) is the Phase 2 D-10 marker. Card 04's `name`, `description` and three `techStack` entries are the spec's own bracketed sentinels (`[NOME DO PROJETO]`, `[DESCRIÇÃO DO PROJETO EM UMA OU DUAS LINHAS]`, `[TECH]` ×3) and they render **verbatim**. The **arrow** still needs an accessible name, which is why `projects.openProject` is a chrome **template** (`Ver {name}` / `View {name}`) interpolated with the data's `name` — so a card whose visible text is a sentinel still has a name (`06-UI-SPEC.md:703, 826`). Card 04's `url` and `githubUrl` are both `null`, so its arrow renders as a **non-link `<span>` with the same ring** — never a broken `href=""` (row 18 of the UI-SPEC's considerations).

**Two partial-state facts the probe must assert rather than the component branching on:**

- `orcaAi`'s `techStack` is `[]` → **zero pills**, no placeholder pill, no `[TECH]` fallback. The pill map has **no length conditional**.
- `Wedhub`'s `githubUrl` is `null` (its `url` is not) → the arrow's element type is chosen by the presence of `url`, not by a `githubUrl` check.

### M5. The back-to-top affordance (brief item 6)

**`lenis.scrollTo(0, …)` without `ScrollToPlugin` — and it needs no plugin.** `lenis.scrollTo` is Lenis's own API; `ScrollToPlugin` is a *GSAP* plugin for `gsap.to(window, {scrollTo})` and is irrelevant to this call. `[VERIFIED: node_modules/lenis/dist/lenis.mjs — `scrollTo(target, options)`]` The signature `{ offset, duration, easing }` is already proven in this tree by `about-cta.tsx:36-40`.

**The exact shape — the `about-cta.tsx` pattern, verbatim:**

```tsx
// Source: src/components/sections/about-cta.tsx:33-41 (read this session)
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!lenis) return
    event.preventDefault()
    lenis.scrollTo('#experiencia', {
      offset: LENIS_ANCHOR_OFFSET,
      duration: LENIS_ANCHOR_DURATION,
      easing: gsap.parseEase(EASES.handoff.gsap),
    })
  }
```

**Phase 6's back-to-top is the same shape with different arguments:**

```tsx
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!lenis) return
    event.preventDefault()
    lenis.scrollTo(BACK_TO_TOP.target /* 0 */, {
      duration: BACK_TO_TOP.durationS /* 1.6 */,
      easing: gsap.parseEase(EASES[BACK_TO_TOP.ease /* 'handoff' */].gsap),
    })
  }
  // <a href="#top" …>  — the href is ALWAYS present
```

**The three properties that make it correct, and each must be asserted:**

1. **`href="#top"` is unconditional.** The hero shell renders `id="top"` (`section.tsx:15, 47` — `anchor: '#top'` → `id={shell.anchor?.slice(1)}`). With JS disabled, and before the engine mounts, the browser performs its own anchor jump.
2. **`preventDefault()` runs only inside the `if (!lenis) return` branch's continuation** — i.e. only when the engine actually handled the scroll. Calling it unconditionally would leave the control dead on the reduced-motion, no-JS and pre-mount paths. `[VERIFIED: src/components/sections/about-cta.tsx:12-27 — the header states this reasoning explicitly]`
3. **`BACK_TO_TOP.ease = 'handoff'`** — a **registry key** into `eases.ts`, never a raw ease string. `EASES.handoff = { gsap: 'power2.inOut' }` (`eases.ts:17`). `[VERIFIED: src/lib/motion/eases.ts:14-20]`

**Reduced-motion behaviour.** `fallbackMatrix.scrollEngine.reducedMotion` = *"destroy Lenis, native scroll"* and the provider implements it by **destroying** the instance (`motion-provider.tsx:126-132, 156`), so `useLenis()` returns `null` and the handler falls through to the native `href="#top"` anchor jump. **The plan must not claim a "smooth" jump under reduce** — the honest claim is the native jump, and the rendered read asserts `window.scrollY → 0` **with no Lenis instance present**.

**A nuance worth recording (the `WINDOWS.md` entry 16 family).** `LENIS_CONFIG.anchors: true` (`tokens.ts:21`) installs Lenis's own **document-level** anchor interception at offset 0. For `#top`, offset 0 is exactly the right landing, so the pre-existing interception is **harmless here** — unlike the `#experiencia` CTA, where the −56px offset is inert. Phase 4's 04-07 recorded that the *silence*, not the behaviour, was the gap; Phase 6 should therefore record **one sentence** stating that `#top` needs no offset reconciliation, so no reader mistakes this for a second instance of entry 16.

### M6. The `page.tsx` move (brief item 7)

**Before (verbatim, read this session):**

```tsx
// src/app/[locale]/page.tsx:18-66
export default async function Home() {
  const { profile, socialLinks, skills } = await getResume()

  return (
    <>
      <LoadingScreen />
      <Header className="max-w-[1920px]" />
      <Section index={1}><Hero profile={profile} socialLinks={socialLinks} /></Section>
      <Section index={2}><About avatarUrl={profile.avatarUrl} /></Section>
      <Section index={3}><Skills skillCategories={skills} /></Section>
      <Section index={4}>
        <SplitReveal variant="heading">
          <h2 id="projetos-heading" className="text-mono-tiny text-muted-foreground">
            [ projetos ]
          </h2>
        </SplitReveal>
      </Section>
      <Section index={5}>
        <SplitReveal variant="heading">
          <h2 id="experiencia-heading" className="text-mono-tiny text-muted-on-cream">
            [ experiencia ]
          </h2>
        </SplitReveal>
      </Section>
      <Section index={6}>
        <SplitReveal variant="heading">
          <h2 id="contato-heading" className="text-mono-tiny text-tertiary-foreground">
            [ contato ]
          </h2>
        </SplitReveal>
      </Section>
      <Section index={7}>
        <footer>
          <SplitReveal variant="eyebrow">
            <p aria-hidden="true" className="text-mono-tiny text-muted-foreground">
              [ footer ]
            </p>
          </SplitReveal>
        </footer>
      </Section>
    </>
  )
}
```

`[VERIFIED: src/app/[locale]/page.tsx:18-66]` — note the file is 66 lines and its **only** imports beyond the sections are `SplitReveal` and `getResume`.

**After (the target shape):**

```tsx
export default async function Home() {
  const { profile, socialLinks, skills, projects, experiences } = await getResume()

  return (
    <>
      <LoadingScreen />
      <Header className="max-w-[1920px]" />
      <Section index={1}><Hero profile={profile} socialLinks={socialLinks} /></Section>
      <Section index={2}><About avatarUrl={profile.avatarUrl} /></Section>
      <Section index={3}><Skills skillCategories={skills} /></Section>
      <Section index={4}><Projects projects={projects} /></Section>
      <Section index={5}><Experience experiences={experiences} /></Section>
      <Section index={6}>
        <Contact email={profile.email} socialLinks={socialLinks} />
      </Section>
      <Section index={7}><Footer /></Section>
    </>
  )
}
```

**Invariants, and how each survives:**

| Invariant | Pin | Survives because |
|---|---|---|
| exactly **one** `await getResume()` | `phase-04-data.ts:130-134` | `projects`/`experiences` are destructured from the **same** call; no accessor is called, no second await added. |
| the `<Hero … profile={profile} … socialLinks={socialLinks}>` shape | `phase-04-data.ts:135-137` | the hero JSX is **byte-unchanged**, including prop order (the regex is order-sensitive). |
| `page.tsx` stays directive-free | `phase-04-data.ts:140-144` | the four new sections are Server Components; the client leaves are grandchildren. |
| `SplitReveal` import removal | `phase-03-primitives.ts:558-561` | `page.tsx`'s only remaining import from `@/components/motion/` disappears; `page.tsx` still imports nothing client. |

**Two decisions the planner must lock explicitly:**

1. **Does `footer.tsx` own the `<footer>` element, or does `page.tsx` keep it?** The UI-SPEC's file table says `footer.tsx` is *"The Server Component section: the copyright / domain / back-to-top row **inside the existing `<footer>` landmark**"* (`06-UI-SPEC.md:122`). Both readings satisfy A3 ("shell 7 is a `<footer>` landmark with no heading"). **Recommended:** `footer.tsx` renders `<footer>` itself and `page.tsx` becomes `<Section index={7}><Footer /></Section>` — this matches `about.tsx`/`skills.tsx`, which own their own content, and it makes the section self-contained for Phase 7's nav/dock reads. The plan records the choice; A3 is satisfied either way.
2. **`Contact` needs both `email` and `socialLinks`.** `profile.email` and the `socialLinks` slice are both already destructured; pass them as props (D-05/D-06/D-07) rather than re-reading anything.

**The `eyebrow`-variant consumer count goes 1 → 0 tree-wide.** Measured: `variant="eyebrow"` has exactly one consumer, `page.tsx:57`. `[VERIFIED: grep over src/, this session]` After the move, the `eyebrow` variant has **no consumer** (conflict #9). No probe pins that count — the `phase-03-primitives.ts` pin is scoped to `PAGE_FILE` — and the variant keeps its declaration and its `SPLIT_CONFIG_BY_VARIANT` entry for Phase 7/8's use. Record it because it changes a tree-wide count, exactly as conflict #9 does.

### M7. The four new probes' shape (what the phase's own enforcement surface looks like)

The UI-SPEC names four probes and their assertion sets (`06-UI-SPEC.md:935-940`). Two implementation constraints the planner must carry:

- **Append, never replace.** `run.cjs`'s `PROBES` array is a narrative-order list; Phase 5 appended its three labels after the Phase 4 entries and stated the standing rule (`run.cjs:86`). Phase 6 appends `projects`, `timeline`, `contact`, `a11y` after `pile-fallback`, taking the suite from 20 to **24**.
- **`tsconfig.probe.json`'s `include` gains all four constants modules** so a probe can `require` them in process (C9). Current include: `scripts/probe/**/*.ts`, `src/lib/motion/physics-registry.ts`, `src/components/skills/skills-constants.ts`, `src/lib/physics/pile-engine.ts`. `[VERIFIED: tsconfig.probe.json]` The four new modules must stay **runtime-import-free** for this to work (Pattern 1).
- **Each probe reads files as text with `node:fs` and never imports anything under `src/`** except a constants module that is in `include` — the Phase 2/3/4/5 standing rule (`phase-04-about.ts:38-42`).
- **Each probe reads the spec at run time** (`docs/mockup-spec.json`) rather than transcribing it. **The spec's collections are arrays of rows keyed by `id`**, so `spec.sections.projetos` is `undefined`; `find(row => row.id === 'projetos')` is the only correct read (`phase-04-about.ts:33-36`). Verified: `s.sections.find(x => x.id === 'projetos')` resolves and `s.animations.find(x => x.id === 'projects.cardStack')` resolves. `[VERIFIED: node -e over docs/mockup-spec.json, this session]`
- **CONVENTIONS (f): a built-output assertion must travel with a source assertion.** Every probe's built-output clause must print its skip state rather than pass silently when no build is present (`phase-04-entrance.ts` precedent).

### M8. What the phase needs from rendered reads (brief item 8)

No in-process probe can reach any of these. Each becomes a read in `06-RENDERED-EVIDENCE.md`, following `05-RENDERED-EVIDENCE.md`'s harness rules (one command plus one observed value per read, port + build mode named, limits stated, failures verbatim, **no `next dev` alongside a production server**).

| Read | Port / mode | What it observes | Why no probe can |
|---|---|---|---|
| **R-1 the sticky stack** | 1440px, production | the four cards pin at 0/130/260/390; the assembled footprint is **950px**; the container's flow height is **2240px**; the shell and container carry no computed `overflow: hidden`; card 1 is still pinned while card 4 is pinned | `position: sticky` is a browser layout fact; the container's computed height and each card's pinned rect are unreachable from Node |
| **R-1b the `lg` / reduce fallback** | 1023px and `reducedMotion: 'reduce'` | four cards in flow, no inline `position`, no inline `top`, no inline `zIndex`, no `--shadow-project-card` | the fallback is a CSS media-query outcome |
| **R-2 the rail scrub** | 1440px, production | the fill's computed `transform` matrix's `scaleY` grows monotonically with scroll and **decreases** on scroll-up; each node's state flips `active`→`past` as the fill passes it; the rail's ancestor chain excludes the `<h2>` | a scrubbed transform is a frame-by-frame browser fact; reversal is the ROADMAP criterion 4 clause |
| **R-3 the card hover** | 1440px with a real pointer | card `translateY(-6px)`; arrow circle background → ink and icon → cream; arrow icon `translateX(4px)`; image `scale(1.04)`; the three pills stagger in | `:hover` requires a pointer; `(hover: hover) and (pointer: fine)` cannot be evaluated in process |
| **R-3b the hover under reduce** | 1440px + `reduce` | **only** the arrow's colour change survives, at `120ms`; the lift, the image scale and the icon shift do **not** | the reduced-motion override is a CSS custom-property swap |
| **R-4 the email hover** | 1440px, production | `border-bottom-width` 3px → **5px**, transition-duration `150ms` (and `120ms` under `reduce`) | computed style transition |
| **R-5 the back-to-top** | 1440px, production + `reduce` + `javaScriptEnabled:false` | `window.scrollY` → 0 with a Lenis instance present (smooth), and with **no** Lenis instance under reduce (native jump), and natively with JS off | the engine's existence and the scroll landing are runtime facts |
| **R-6 the 320px aggregate backstop** | 320px, production | `documentElement.scrollWidth <= 320`; computed `overflow-x` is **`visible`** on `html` and `body`; the email link's computed `overflow-wrap` is `anywhere` and its `scrollWidth <= clientWidth`; the card's body is a single column; both rows wrap | the UI-SPEC's one `backstop` row; held-out visual check |
| **R-7 the no-JS axis** | `javaScriptEnabled: false` | 4 cards in flow, 6 `<li>` entries, the rail **fully filled**, the back-to-top jumping natively, 4 tinted placeholders | no hydration signal is possible on this axis — state that rather than inventing one |
| **R-8 `next/image` never mounts** | 1440px, production | **4** tinted placeholders, **0** `next/image` mounts; each card's tint resolves from its variant | the guard is a runtime branch on a null prop |

**Environment note:** Playwright **1.64.1** is installed. `[VERIFIED: node_modules/playwright/package.json]` `.playwright-mcp/` is gitignored. `[VERIFIED: .gitignore]` Port convention: 3000 is occupied on this machine, so the phase uses a fresh port (Phase 5 used 3511; earlier waves used 3001/3111/3311/3411).

## Common Pitfalls

### Pitfall 1: The stack container's height is the assembled footprint, not the flow height
**What goes wrong:** `height: var(--projects-stack-height)` (960px) on the stack container. Four `position: sticky` siblings of 560px each need flow travel; with a 960px container, card 04's natural top is already 1680px below the container's top, so it gets essentially no travel and the stack collapses — cards 03 and 04 never pin, and the whole effect is gone while `npm run probe` stays green.
**Why it happens:** `--projects-stack-height` is literally named "stack height" and its spec source is `containerHeight`, so it reads as the container's `height`.
**How to avoid:** the container carries `min-height: calc(var(--project-card-height) * PROJECT_CARD_COUNT)` (= 2240px). `--projects-stack-height` stays declared as the assembled-footprint constant with a **probe** consumer. The UI-SPEC states the distinction in prose; make the plan quote it.
**Warning signs:** cards 03/04 never pin; the container's computed height is ~960px; R-1's measured footprint is not 950px.

### Pitfall 2: A `transform` (or `will-change: transform`) on an ancestor of a sticky element
**What goes wrong:** wrapping the card stack in `Reveal` (which writes `y` and `will-change: transform` during its tween), or applying a `transform` to the stack container for the entrance. The sticky cards then misbehave or stop pinning.
**Why it happens:** `Reveal` is the obvious wrapper and every other section uses it.
**How to avoid:** the cards' entrance **is** the pill stagger plus the scroll-driven stacking. Do not wrap `<ProjectStack>` in `Reveal`. The heading's `SplitReveal` is a **sibling**, not an ancestor.
**Warning signs:** R-1 measures a card whose pinned `top` is not 0/130/260/390.

### Pitfall 3: `overflow-hidden` on the shell or the stack container
**What goes wrong:** sticky dies. The `overflow-hidden` usually arrives as a reflexive "prevent horizontal overflow" fix — which is exactly the wrong fix (QUALITY-05 requires no `overflow-x: hidden` on `html`/`body` and no fixed `min-width` on a shell; the wrap properties are the real fix).
**Why it happens:** `06-UI-SPEC.md:802-804` lists `overflow-x: hidden` as prohibited, but a `overflow-hidden` on the *section* feels different and isn't.
**How to avoid:** a probe asserts **zero** `overflow-hidden` on `<Section index={4}>`'s file and the stack container.
**Warning signs:** R-1's computed `overflow` on the shell is not `visible`.

### Pitfall 4: Amending one probe pin instead of both
**What goes wrong:** the suite is RED on a **correct** tree. `phase-04-about.ts` clause 6 asserts `phase-03-primitives.ts`'s own literals by regex, so the two are mutually constraining.
**Why it happens:** the page move looks like a one-file change.
**How to avoid:** both edits in the **same commit** as the `page.tsx` move (D-09). Run `npm run probe` **before** committing and confirm 24/24.
**Warning signs:** `phase-04-about` reports `page-surface clause is missing splitWraps !== 4` while the page is correct.

### Pitfall 5: A count assertion widened instead of scoped
**What goes wrong:** F1's `grep -c 'variant="tertiary"' src/components/**` returns **1** (Phase 7's nav button) and F4's tree-wide `bg-tertiary` returns **2** (`section.tsx`, `button.tsx`). The naive fix — deleting the assertion or widening its tolerance — removes the enforcement the clause existed for.
**Why it happens:** the clause was authored against the phase's mental model of the tree, not against the tree.
**How to avoid:** scope the assertion to the nine paths the phase actually owns; keep it an equality; record why the tree-wide form is impossible.
**Warning signs:** a new probe's negative clause fails on the first run against untouched files.

### Pitfall 6: Asserting an ordered Tailwind class string
**What goes wrong:** `"font-serif italic text-tertiary"` is reordered to `"font-serif text-tertiary italic"` by `prettier-plugin-tailwindcss` in the pre-commit hook — so the probe is green before the commit and RED after it.
**Why it happens:** the UI-SPEC writes the classes in a readable order.
**How to avoid:** assert **token co-presence** on the `font-serif` className, the `phase-04-about.ts:228-233` shape.
**Warning signs:** a probe that passes locally and fails on a re-run after `git commit`.

### Pitfall 7: A non-allowlisted tween key inside a `gsap.*(` call
**What goes wrong:** `phase-03-props` walks the balanced arguments of every `gsap.to/from/fromTo/set/timeline` head, extracts property keys, and compares the **tree-wide violating-file set to the two-entry exception list by set equality**. A literal `attr:`/`stroke-dashoffset:`/`height:`/`top:` in a tween config registers as a new tree-wide violation.
**Why it happens:** the natural way to write the tween is to write the key.
**How to avoid:** `scaleY`, `transform`, `opacity`, `clipPath` are allowlisted — use them. For anything else, hold the key in a section-local constant and assemble the config outside the call (the `BOX_DRAW_ATTR_KEY` / `NAV_STAGGER_TO` precedents). The plan should run `npm run probe` after **every** task and confirm `phase-03-props` still reports exactly the two declared entries.
**Warning signs:** `phase-03-props tree-wide violating files` lists a new path.

### Pitfall 8: A sixth `ScrollTrigger` "because the trigger already exists"
**What goes wrong:** a second `ScrollTrigger.create` in `src/components/projects/` or `src/components/experience/` — e.g. one for the entry reveals, or one per node. `mechanics.transitionBudget` is "one ScrollTrigger per section", and D-11 caps this phase at the UI-SPEC's carve-out.
**Why it happens:** six entries each want their own "in view" trigger, and the spec's `pills.stagger.trigger` literally says "card / job in view".
**How to avoid:** one trigger per section; derive everything else from its progress. The UI-SPEC records the per-card trigger as a **refused** resolution, not a loosening (`06-UI-SPEC.md:574`).
**Warning signs:** a probe counting `ScrollTrigger.create(` in the new directories returns > 1.

### Pitfall 9: `--tertiary` leaking into a seventh use
**What goes wrong:** the eyebrow, a hairline, body copy, the Contato heading, the card arrow fill, or a focus ring gets `text-tertiary`/`bg-tertiary`/`border-tertiary`. Permit #3's scope is the rail fill + the node ring + the active node fill — **three sub-surfaces, exactly three occurrences across two files**.
**Why it happens:** `--tertiary` is the brand green and looks right in many places.
**How to avoid:** the §Color per-file count clause; `--ring` for every focus ring; `--tertiary-foreground` on green; `--green-deep` for the company name and the two card-title substitutions.
**Warning signs:** the per-file count exceeds the declared value.

### Pitfall 10: `--muted-foreground` on cream or green
**What goes wrong:** a timeline period/meta line, an Experiência hint, or a Contato line gets the dark-surface muted token. Measured contrast: 2.03:1 on green, and prohibited on cream. `CONVENTIONS.md:17-19`.
**Why it happens:** `text-muted-foreground` is the default muted class everywhere else in the app.
**How to avoid:** `text-muted-on-cream` on cream (8.91:1); `text-tertiary-foreground` on green (5.03:1). The probe asserts **zero** `text-muted-foreground` in the Experiência and Contato trees and **zero** `text-muted-on-cream` in the Contato tree.
**Warning signs:** a probe grep over the cream/green files returns a hit.

### Pitfall 11: The email's 28-character single token at 320px
**What goes wrong:** `mhenrique.sousa43@gmail.com` at `text-email-link`'s 24px floor measures ≈300px against a 280px box. It **cannot** wrap at a word boundary, so without `overflow-wrap: anywhere` the page gains horizontal scroll — and the reflexive fix (`overflow-x: hidden` on `body`) is prohibited.
**Why it happens:** it is the only unbreakable long token in the phase.
**How to avoid:** `overflow-wrap: anywhere` on the email link (source assertion) **plus** R-6's rendered read asserting `scrollWidth <= clientWidth` at 320px.
**Warning signs:** R-6 reports `documentElement.scrollWidth > 320`.

### Pitfall 12: The rail's parent being the section instead of the timeline container
**What goes wrong:** the rail is positioned against the section, so at 320px the Experiência `<h2>` collides with it — ROADMAP criterion 7's named risk.
**Why it happens:** `position: absolute` needs a positioned ancestor and the shell already is one.
**How to avoid:** the rail's parent is the **timeline container**; the `<h2>` and the eyebrow are siblings of that container. A probe asserts the rail's ancestor chain does not contain the `<h2>`, plus R-6 at 320px.
**Warning signs:** the rail's computed `left` resolves against the section's box, not the timeline's.

### Pitfall 13: A `messages` key naming data
**What goes wrong:** `projects.cardTitle` or `experience.company` keys appear, so the CV content becomes chrome and a locale switch silently renames a company.
**Why it happens:** it is tempting to treat every visible string as copy.
**How to avoid:** the `skills.tsx:52-53` "Not chrome — data" rule. Chrome keys are only: the eyebrows' words, the headings + accents, the hint, the year-range sentinel, the image-placeholder sentinel, the arrow's `openProject` template, `contact.downloadCv`, and the footer's three lines.
**Warning signs:** a `messages` diff containing a project name, a role, a period, a tag, or a social label.

### Pitfall 14: Reading `self.progress` where the smoothed `tl.progress()` is meant
**What goes wrong:** the nodes flip `active`→`past` up to the `scrub` lag **before** the fill visually reaches them, so the state and the fill disagree.
**Why it happens:** `onUpdate` on the ScrollTrigger is the obvious hook.
**How to avoid:** read `tl.progress()` from the scrubbed **timeline**'s own `onUpdate`.
**Warning signs:** R-2 shows a node flipping while the fill's leading edge is still above it.

### Pitfall 15: The budget moving because a value landed in a charged path
**What goes wrong:** a tween timing, a trigger config or a shared selector is added to `src/lib/motion/tokens.ts` "because it's a motion value". Headroom is **85 B** — one small object literal blows it.
**Why it happens:** `tokens.ts` is the named motion registry and its own header invites additions.
**How to avoid:** D-01. Every §3b value lands in one of the four section-local modules; every §3a value in `globals.css`. Run `npm run probe` after every task and confirm `phase-03-budget`'s `total` is **identical** to the phase-local baseline.
**Warning signs:** `phase-03-budget total` differs from the baseline file.

### Pitfall 16: The UI-SPEC's stale budget literal
**What goes wrong:** the plan asserts `61358 / 82` (from `06-UI-SPEC.md:362` and `STATE.md`) and the probe reports `61355 / 85`, so a correct tree looks wrong.
**Why it happens:** the figure is copied forward between phases.
**How to avoid:** capture a **phase-local baseline file** at phase start (the `05-budget-baseline.txt` precedent) and assert the byte line **relative to that file**, never against an absolute literal. The probe's gzip output is zlib-version-sensitive.
**Warning signs:** a plan verify step comparing against a literal.

---

## Code Examples

### The rail's `scaleY` fill with a derived node state (the phase's most intricate mechanic)

```tsx
// Shape only — the real file splits across timeline.tsx + experience-constants.ts + timeline-node.tsx.
// Source of every value: src/components/experience/experience-constants.ts (§3b), which is
// runtime-import-free so tsconfig.probe.json can require it.
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'

import { EASES } from '@/lib/motion/eases'
import { RAIL_FILL, ENTRY_REVEAL, ENTRY_REVEAL_FROM, NODE_FOCUS, NODE_FOCUS_COMPANY_SHIFT_PX }
  from '@/components/experience/experience-constants'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

export function Timeline({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useGSAP(
    () => {
      if (reducedMotion) return                       // no trigger, no tween — Pattern 4
      const root = rootRef.current
      const fill = fillRef.current
      const rail = railRef.current
      if (!root || !fill || !rail) return

      // One rect read per node, at creation — never per frame.
      const railTop = rail.getBoundingClientRect().top
      const railHeight = rail.getBoundingClientRect().height
      const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-timeline-node]'))
      const entries = Array.from(root.querySelectorAll<HTMLElement>('[data-timeline-entry]'))
      const offsets = nodes.map((n) => n.getBoundingClientRect().top - railTop)

      const tl = gsap.timeline({
        scrollTrigger: { trigger: root, start: RAIL_FILL.start, end: RAIL_FILL.end, scrub: RAIL_FILL.scrub },
        onUpdate: () => {
          const p = tl.progress()                     // the SMOOTHED playhead, not self.progress
          nodes.forEach((node, i) => {
            node.dataset.state = p * railHeight >= offsets[i] ? 'past' : 'active'
          })
          // The in-view focus rides the same pass: an entry centred in the viewport.
          entries.forEach((entry, i) => {
            const r = entry.getBoundingClientRect()
            const centred = Math.abs(r.top + r.height / 2 - window.innerHeight / 2) < r.height / 2
            gsap.to(nodes[i], { scale: centred ? NODE_FOCUS.scale : 1, duration: NODE_FOCUS.duration,
                                ease: EASES[NODE_FOCUS.ease].gsap, overwrite: 'auto' })
          })
        },
      })

      // The fill is the timeline's first child at position 0; scaleY is allowlisted (phase-03-props.ts:86).
      tl.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: 1 }, 0)
      // The six entries reveal in parallel, with the spec's scroll-mapped stagger.
      tl.from(entries, { ...ENTRY_REVEAL_FROM, duration: ENTRY_REVEAL.duration,
                         stagger: ENTRY_REVEAL.stagger, ease: EASES.entrance.gsap }, 0)
    },
    { scope: rootRef, dependencies: [reducedMotion], revertOnUpdate: true },
  )

  return (
    <div ref={rootRef}>
      {/* the rail: position:absolute; left:19px; top:10px; width:2px — inside the TIMELINE CONTAINER */}
      <div ref={railRef} aria-hidden="true" className="absolute left-[var(--timeline-rail-left)] top-[var(--timeline-rail-top)] h-full w-[var(--timeline-rail-width)] bg-[var(--timeline-track)]">
        <div ref={fillRef} aria-hidden="true" className="absolute inset-0 origin-top bg-tertiary" />
      </div>
      <ol className="pl-[var(--timeline-entry-inset)]">{children}</ol>
    </div>
  )
}
```

> **Note the `origin-top` class:** Tailwind's `origin-top` compiles to `transform-origin: top` — the exact value the mechanism requires.

### The card hover, entirely in CSS (D-16)

```css
/* Shape only. Every value is a §3a variable; no GSAP, no will-change, no new trigger. */
@media (hover: hover) and (pointer: fine) {
  .project-card {
    transition: transform var(--card-hover-duration) var(--ease-ui);
  }
  .project-card:hover { transform: translateY(var(--project-card-hover-lift)); }
  .project-card:hover .card-arrow-circle {
    background: var(--primary-foreground);
    color: var(--primary);
  }
  .project-card:hover .card-arrow-icon { transform: translateX(var(--project-card-hover-icon-shift)); }
  .project-card:hover .project-image-inner { transform: scale(var(--project-card-hover-image-scale)); }
}

/* fallbackMatrix[microInteractions].reducedMotion — "hover color/underline changes only, 120ms" */
@media (prefers-reduced-motion: reduce) and (hover: hover) and (pointer: fine) {
  .project-card { transition-duration: var(--micro-hover-duration-reduced); }
  .project-card:hover { transform: none; }              /* the -6px lift is dropped */
  .project-card:hover .card-arrow-icon { transform: none; }   /* the 4px shift is dropped */
  .project-card:hover .project-image-inner { transform: none; } /* the 1.04 scale is dropped */
  /* the arrow's colour change SURVIVES */
}
```

### The back-to-top client leaf

```tsx
'use client'

import gsap from 'gsap'
import type { MouseEvent } from 'react'

import { BACK_TO_TOP } from '@/components/sections/footer-constants'
import { EASES } from '@/lib/motion/eases'
import { useLenis } from '@/providers/motion-provider'

export function BackToTop() {
  const lenis = useLenis()

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!lenis) return                       // reduce / no-JS / pre-mount → native anchor jump
    event.preventDefault()                   // ONLY after the engine handled it
    lenis.scrollTo(BACK_TO_TOP.target, {
      duration: BACK_TO_TOP.durationS,
      easing: gsap.parseEase(EASES[BACK_TO_TOP.ease].gsap),
    })
  }

  return <a href="#top" onClick={onClick} className="…">{/* t('backToTop') */}</a>
}
```

### The four `--project-image-tint-*` values introduce no palette colour

```css
/* globals.css — the Phase 5 `--stroke-box` mechanism: a *tint* token, not a derived colour. */
--project-image-tint-dark-10: color-mix(in oklab, var(--primary-foreground) 10%, transparent);
--project-image-tint-dark-18: color-mix(in oklab, var(--primary-foreground) 18%, transparent);
--project-image-tint-white-8: color-mix(in oklab, var(--primary) 8%, transparent);
--timeline-track:            color-mix(in oklab, var(--primary-foreground) 18%, transparent);
```

`01-UI-SPEC.md`'s "**No fifth variable.**" holds: each is `--primary-foreground` (ink) or `--primary` (cream) at a spec alpha, so the derived-colour set stays at four. The existing `--stroke-box` (`globals.css:313`) is the precedent.

### Asserting the accent span without pinning class order (the F2 fix)

```ts
// The phase-04-about.ts:228-233 shape — token co-presence, not an ordered string.
const accent = about.match(/className="([^"]*)"/g)?.find((match) => match.includes('font-serif'))
if (!accent || !accent.includes('italic') || !accent.includes('text-tertiary')) {
  fail(`${FILE}'s accent span must carry font-serif, italic and text-tertiary together — measured ${accent}`)
}
```

---

## Runtime State Inventory

**Not applicable — this is a greenfield composition phase, not a rename/refactor/migration.** Nothing is renamed, no string is replaced, and no runtime system carries a name that changes. For completeness:

| Category | Items Found | Action Required |
|---|---|---|
| Stored data | **None.** No database, no datastore, no key. The only stored string this phase touches is `sessionStorage['portfolio_visited']` (Phase 4's entrance flag) and `sessionStorage['portfolio_pile_impulsed']` (Phase 5's impulse flag) — **neither is read or written by Phase 6**. | none |
| Live service config | **None.** No external service is configured by this phase, and no configuration lives outside git. | none |
| OS-registered state | **None.** No task scheduler entry, pm2 process, launchd plist or systemd unit is involved. | none |
| Secrets / env vars | **None new.** `NEXT_PUBLIC_USE_MOCK` and `NEXT_PUBLIC_API_URL` are unchanged and unread by this phase (the four sections receive props). | none |
| Build artifacts | **One, and it is deliberate:** `.next/gsd-probe/` holds the compiled probe program; `next build` **wipes `.next/`**, so the probe compile must run **after** the build. `tsconfig.probe.json`'s `include` gains four paths, which changes what the compile emits. | the canonical gate ordering (`rm -rf .next && tsc --noEmit && lint && build && tsc -p tsconfig.probe.json && probe`) — already the standing rule (`05-VALIDATION.md`) |

**The canonical question — "after every file in the repo is updated, what runtime systems still have the old string cached, stored, or registered?" — has one answer: the compiled probe program under `.next/gsd-probe/`, which is regenerated by `npm run probe` and is never stale by design.**

---

## State of the Art

| Old Approach | Current Approach in This Repo | When Changed | Impact on Phase 6 |
|---|---|---|---|
| `ScrollTrigger` `pin: true` for a stacked deck | CSS `position: sticky` per card + one non-pinning trigger | Phase 1's sticky-preserving shell + Phase 6 D-03 | The pin is CSS; JS only reveals the pills. Survives no-JS. |
| Animating `height` for a progress rail | `scaleY` on a fixed-height fill | Phase 6 D-02 | `height` is banned by the allowlist and by `performanceBudget.rules`. |
| Registering `DrawSVGPlugin` / `MotionPathPlugin` / `ScrollToPlugin` | Plugin-free substitutions (`stroke-dashoffset`, a looping `x`/`y` tween, `lenis.scrollTo`) | Phase 4 D-08, Phase 5 D-05/D-07, Phase 6 deferred list | The registered set is set-equality locked at `{ScrollTrigger, SplitText}`. |
| A client cache library (`@tanstack/react-query`) | Server-first: one `cache()`-wrapped `getResume()` + props | Phase 2 (re-planned server-first) | The four sections receive props and never fetch. |
| CSS custom properties for motion numbers | TypeScript constants in a section-local module (a GSAP config cannot read a CSS variable) | Phase 3 `tokens.ts` header, Phase 4 D-05/D-06, Phase 5 D-01 | Two homes: `globals.css` for class-readable values, `*-constants.ts` for config-readable ones. |
| A generic `Reveal` wrapper on everything | `Reveal` for one-off reveals; section-owned `SplitReveal` for headings; section-owned triggers for scroll choreography | Phase 3 → Phase 4 → Phase 5 → Phase 6 | The footer keeps one generic `Reveal`; the stack and the timeline use their own triggers. |

**Deprecated / do not reintroduce:**
- The raw-`useEffect` GSAP form (`entrance-screen.tsx`). `useGSAP` with `revertOnUpdate` is the standing pattern (`reveal.tsx:34-39`).
- `Matter.Runner` and any hand-rolled `requestAnimationFrame` — banned tree-wide by `phase-03-raf.ts`, re-asserted by `phase-04-hero.ts` and `phase-05-pile.ts`.
- `min-h-screen` (compiles to `100vh` and feeds the mobile address-bar resize into ScrollTrigger). `min-h-svh` only.
- `overflow-x: hidden` on `html`/`body` as an overflow fix.

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|---|---|---|
| A1 | The four next-intl namespaces should be the **English** names (`projects`, `experience`, `contact`, `footer`) rather than D-04's Portuguese ones (`projetos`, `experiencia`, `contato`). | Open Question 1 | The namespace becomes a probe pin; renaming later is a diff across both message files, the four sections and the probes. **Low-moderate.** The tree convention (`about`, `skills`) and the UI-SPEC's ~10 internal references both support the English form, but D-04 is a locked decision and its literal text names the Portuguese form. |
| A2 | The stack container's `min-height` is `calc(var(--project-card-height) * PROJECT_CARD_COUNT)` and `--projects-stack-height` (960px) is **not** the container's `height`. | Pitfall 1, M1 | **High if wrong.** A 960px container collapses the stack silently while the suite stays green. The UI-SPEC's prose (`:526-534`) supports the reading, but the plan must record it explicitly because the variable's name and spec source both point the other way. |
| A3 | The one scrubbed trigger drives the fill **and** the six entry reveals from **one** timeline, with the reveals at position 0 (parallel with the fill). | M2 | **Moderate.** The UI-SPEC binds "the section's one scrubbed trigger drives a single timeline for all six entries" and "one new trigger", but does not bind the timeline's internal ordering. A serial layout would make the fill complete partway through the section's scroll. |
| A4 | The node state and the in-view focus are derived in the scrubbed timeline's `onUpdate` from `tl.progress()`, not from a second mechanism. | M2, Pitfall 14 | **Moderate.** The alternative (raw `self.progress`) produces a visible lead/lag between the fill and the nodes. |
| A5 | The footer's `Reveal` wraps the row, and `footer.tsx` owns the `<footer>` element. | M6 | **Low.** A3 (the accessibility rule) is satisfied either way; the UI-SPEC's file table reads slightly the other way. |
| A6 | `footer.tsx` renders the three lines in the order copyright → domain → back-to-top, stacked below `md` and space-between at `md+`. | `06-UI-SPEC.md:679-684` | **Low.** The spec's `sections[6].layout` says "space-between row, mono 13px, mutedForeground"; the stacking breakpoint is a † resolved default. |
| A7 | The `Contact` component takes `email` and `socialLinks` as props and appends the CV button unconditionally, so 0 socials renders 1 action and 1 social renders 2. | `06-UI-SPEC.md:671, 895` | **Low.** Data-driven by contract; no empty state, no placeholder. |
| A8 | The two new probes' `ScrollTrigger.create(` count assertions are scoped per-directory, not tree-wide. | M7 | **Low-moderate.** A tree-wide count would include Phase 3/4/5 triggers and be RED immediately. |
| A9 | `clipPath` needs no plugin, so Phase 8's n4 unmask is a plain tween. | M3 | **Low** — the effect is Phase 8's, and `clipPath`/`clip-path` are verifiably on the allowlist. |
| A10 | The phase needs no `data-*` attribute beyond `[data-project-card]`, `[data-timeline-node]`, `[data-timeline-entry]` and the variant/tint reads. | M1, M2 | **Low.** The attribute-only DOM contract is the established mechanism (`data-nav-item`, `data-hint`, `data-hero-*`). |

**If this table were empty:** it is not. A1 and A2 in particular are decisions the planner must **record explicitly in the plan** rather than inherit silently — the repo's own precedent for this is `04-07-SUMMARY.md`'s "the silence, not the behaviour, was the gap".

---

## Open Questions (RESOLVED)

### 1. Which namespace names do the four `messages` blocks use?
- **What we know:** `06-CONTEXT.md` D-04 names `projetos`/`experiencia`/`contato`/`footer`. `06-UI-SPEC.md` names `projects`/`experience`/`contact`/`footer` in its file table (`:139`) and in every row of §Copywriting Contract (`:697-717`). The tree's existing namespaces are all English section names (`hero`, `about`, `skills`, `header`, `common`, `navigation`, `navbar`). `06-UI-SPEC.md` §Spec conflicts recorded lists **ten** conflicts and does **not** list this one.
- **What's unclear:** whether D-04's parenthetical names the *namespaces* or merely the *sections* (the spec's own section ids are Portuguese).
- **RESOLVED:** use the **English** namespaces (`projects`, `experience`, `contact`, `footer`). Reasons: (a) the tree convention is English section names, and Phase 4/5 each shipped their own block under that convention; (b) the UI-SPEC — the artifact the planner reads as the design contract — uses the English names consistently in ~10 places, so any other choice contradicts the contract the checker verified; (c) `next-intl` namespaces are internal keys, so the visitor-visible outcome is identical either way, and the cost of being wrong is a mechanical rename. **The plan must record this as a reading of D-04, with the reason, in the same commit that adds the keys** — never silently.

### 2. Is the stack container's height 960px or 2240px?
- **What we know:** `projects.cardStack.params.containerHeight` is `"960px"`; `lastOffset + cardHeight = 390 + 560 = 950 ≤ 960`; four `position: sticky` siblings need flow travel; `06-UI-SPEC.md:526-534` states the flow height is `4 × cardHeight`.
- **What's unclear:** whether the container should *also* be constrained to 960px (it must not be).
- **RESOLVED:** `min-height: calc(var(--project-card-height) * PROJECT_CARD_COUNT)` (= 2240px) on the stack container; `--projects-stack-height` (960px) is the **assembled-footprint** constant, declared in `globals.css` and read only by `phase-06-projects` against the spec's `containerHeight`. The assembled footprint is measured in R-1 as card 01's pinned top to card 04's pinned bottom = **950px**. This mirrors `RAIL_FILL_SAMPLE_PERCENT`'s "declared, probe-read, not a component value" shape.

### 3. Does the phase author any of `transitions[3]`, `[4]`, `[5]`?
- **What we know:** `06-CONTEXT.md` `<domain>` puts "the remaining handoffs" out of scope; `<specifics>` lists the three rows as "handoffs in scope"; `06-UI-SPEC.md` §Spec conflicts #1 resolves it; ROADMAP criteria 1-7 name none of the handoff effects except criterion 4's rail fill and node states.
- **RESOLVED:** **Phase 6 authors none of them.** It ships the rail fill over the section's own scroll (0 → 1) and the node states — which is what criterion 4 names — and records the six deferred effects (darken 0.6, the `clip-path inset` unmask, the `+15%` pin, the `62% → 100%` continuation, the last-node pulse, the footer-line stagger) in the phase's deferred-items surface so none is silently lost. The two new triggers are the pill stagger and the rail fill; shells 6 and 7 get zero new triggers.

### 4. How many new probes, and do they replace anything?
- **What we know:** `06-UI-SPEC.md:932-940` names four (`phase-06-projects`, `phase-06-timeline`, `phase-06-contact`, `phase-06-a11y`) with their assertion sets. `run.cjs:86` records Phase 5's standing rule ("appended, never replacing an entry"). The suite is at 20.
- **RESOLVED:** four new probes, **appended** after `pile-fallback`, taking the suite to **24**. `tsconfig.probe.json`'s `include` gains the four constants modules. `run.cjs` gains four `{ file, label, conditions: ['react-server'] }` entries.

### 5. Does `page.tsx` keep the `<footer>` element?
- **What we know:** the UI-SPEC's file table says the footer row lives "inside the existing `<footer>` landmark"; A3 requires shell 7 to be a `<footer>` landmark with no heading; `page.tsx` currently renders `<Section index={7}><footer><SplitReveal variant="eyebrow">…</SplitReveal></footer></Section>`.
- **RESOLVED:** `footer.tsx` owns the `<footer>` element and `page.tsx` becomes `<Section index={7}><Footer /></Section>`. This matches `about.tsx`/`skills.tsx` (each owns its own content) and makes the section self-contained for Phase 7's reads. A3 is satisfied either way; the plan records the choice.

### 6. Is the `eyebrow`-variant consumer count (1 → 0) safe to change?
- **What we know:** `variant="eyebrow"` has exactly one consumer (`page.tsx:57`); conflict #9 removes it; the `phase-03-primitives.ts` pin is scoped to `PAGE_FILE`; the variant keeps its declaration and its `SPLIT_CONFIG_BY_VARIANT` entry.
- **RESOLVED:** safe. No probe pins the tree-wide `eyebrow`-wrap count. Record it because it changes a tree-wide count — the same discipline conflict #9 applies.

### 7. Does the back-to-top need the `LENIS_ANCHOR_OFFSET` reconciliation that `WINDOWS.md` entry 16 defers?
- **What we know:** `LENIS_CONFIG.anchors: true` installs Lenis's own document-level anchor interception at offset 0. The `#experiencia` CTA needs −56px and its offset is inert (entry 16, Phase 7's). The back-to-top targets `0` (the document top), where offset 0 is correct.
- **RESOLVED:** no reconciliation is needed, and the phase must **say so in one sentence** rather than leave it silent — Phase 4's recorded gap was the *silence*, not the behaviour (`04-07-SUMMARY.md`). `BACK_TO_TOP.target = 0` and the pre-existing interception agree; no `WINDOWS.md` entry is opened for this.

### 8. How does the phase prove `next/image` never mounts?
- **What we know:** all four `imageUrl`s are `null`; `next.config.ts` declares no `images.remotePatterns`; the guard is `!imageUrl ? false : imageUrl.startsWith('/')`.
- **RESOLVED:** two halves, per CONVENTIONS (f). **Source:** `phase-06-projects` asserts the guard's order (the null check, then `startsWith('/')`) and that the placeholder render is unconditional. **Rendered:** R-8 counts **4** tinted placeholders and **0** `next/image` mounts at 1440px. A stubbed non-null `imageUrl` variant would additionally prove the loading swap produces zero layout shift, but it requires mutating the payload — the UI-SPEC records it as an option, not a requirement (`06-UI-SPEC.md:881`).

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|---|---|---|---|---|
| Node.js | everything | ✓ | (the runtime executing `npm run probe`) | — |
| `npm` | `npm run probe`, `npm run build` | ✓ | — | — |
| TypeScript compiler | `tsc --noEmit`, `tsc -p tsconfig.probe.json` | ✓ | **5.9.3** | — |
| Next.js build toolchain | the phase gate's `npm run build` | ✓ | **next 15.2.4** | — |
| Playwright + bundled Chromium | the rendered reads (R-1…R-8) | ✓ | **1.64.1** | Manual browser reads, recorded with their limits (the `03/04/05-RENDERED-EVIDENCE.md` precedent already allows ad-hoc scripts) |
| A free TCP port | the production server for the rendered reads | ✓ | — | Port 3000 is **occupied** on this machine; use a fresh explicit port (Phase 5 used 3511) |
| `docs/mockup-spec.json` | every new probe's run-time spec reads | ✓ | — | None — the probes must not transcribe the spec |
| `.playwright-mcp/` (gitignored scratch dir) | the rendered-read scripts | ✓ | — | Created on demand; gitignored (`\.gitignore`) |

**Missing dependencies with no fallback:** none.

**Missing dependencies with fallback:** none. Every dependency this phase needs is installed and used by an earlier phase.

**One process hazard, carried forward verbatim:** `next dev` (Turbopack) rewrites `.next/`, so a production server started before a dev server serves 400s for its own chunks and the page hydrates with **no JavaScript at all** — then looks clean for the wrong reason. Every read must name its port and build mode, and **no read may be taken with both servers running** (`05-RENDERED-EVIDENCE.md`'s `process_hazard` frontmatter and its four harness rules).

---

## Validation Architecture

> `workflow.nyquist_validation` is **absent** from `.planning/config.json` (`{"workflow":{"_auto_chain_active":false,"use_worktrees":false,"test_command":"npm run probe"}}`), so per the key-absent rule this section is **included**. `[VERIFIED: .planning/config.json]`

### Test Framework

| Property | Value |
|---|---|
| **Framework** | **The project's probe harness — nothing else.** No jest/vitest/playwright *config* exists in this repo (Playwright is used ad-hoc for rendered reads, with no config file). Probes are authored as `scripts/probe/phase-06-*.ts`, compiled by `tsc -p tsconfig.probe.json` to CommonJS under `.next/gsd-probe`, and executed by `scripts/probe/run.cjs` via `npm run probe`. |
| **Config file** | `tsconfig.probe.json` (compile; `include` gains the four `*-constants.ts` modules) + the `PROBES` array in `scripts/probe/run.cjs` (**20 → 24 entries**) |
| **Quick run command** | `npx tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs --run-probe "$(pwd)/.next/gsd-probe/scripts/probe/phase-06-projects.js" projects` — one probe, no build. **The path must be absolute**: Node treats `.next/…` as a bare specifier and the child fails to resolve the module (recorded defect across 04-01…04-04). |
| **Full suite command** | `npm run probe` — all 24 probes; **recompiles first**, because the probe compile is inside `run.cjs`. It prints `✓ all 24 probes passed`. |
| **Phase gate command** | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` — **the canonical clean-build ordering, verbatim and binding.** Clear `.next` first (a stale cache made `next build` and `tsc --noEmit` non-deterministic; `WINDOWS.md` entry 5, waived), and the probe compile must come **after** `next build` because `next build` wipes `.next/` — which holds the probe output. |
| **Estimated runtime** | ~120–200 s for the full suite (build-dominated, +4 probes). ~20–40 s for the quick command once `.next` is warm. |
| **Rendered-read harness** | Ad-hoc Playwright scripts under the gitignored `.playwright-mcp/`. Required APIs for this phase: `browser.newContext({ reducedMotion: 'reduce' })` as a **top-level context option** (the `newContext({ emulateMedia })` form is a silent no-op — 05-05 deviation 2); `browser.newContext({ javaScriptEnabled: false })`; `page.setViewportSize({width: 1440 | 1023 | 320})`; `document.documentElement.scrollWidth`; `getComputedStyle` for `transform`, `overflow`, `border-bottom-width`, `overflow-wrap`, `transition-duration`; `page.hover()` for the pointer reads; `window.scrollY` sampling for the rail scrub and the back-to-top. |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|---|---|---|---|---|
| **PROJ-01** | Dark section with eyebrow `03`, "Selected Projects" + serif italic accent, the year-range sentinel; one `<h2 id="projetos-heading">` | unit (source + spec) | `phase-06-projects` — the eyebrow's `03` literal, the heading's `text-section-display-lg` role, `text-tertiary` ×1 on the accent span, the `projects.range` key present | ❌ Wave 0 (new probe) |
| **PROJ-02** | 4 stacked sticky cards, 560px, 32px radius, rising over each other, 4 colour variants | unit + **rendered** | `phase-06-projects` (the four offset variables, `PROJECT_CARD_Z` set equality with the spec's `zIndex`, the closed 4-key variant map, no `overflow-hidden`, no fixed `min-width`) + **R-1** (the pinning, the 950px footprint, the 2240px flow height) | ❌ Wave 0 + rendered |
| **PROJ-03** | Card anatomy: number, title, arrow circle, serif description, 3 tech pills, image via `next/image` | unit + **rendered** | `phase-06-projects` (`PROJECT_TECH_PILL_COUNT` 3; the pill composes `badgeVariants`; the arrow is an `<a>` with a non-empty `aria-label`, or a `<span>` when `url` is null; the double guard's order) + **R-8** (4 placeholders, 0 `Image` mounts) | ❌ Wave 0 + rendered |
| **PROJ-04** | Hover: card lift, arrow fill, image scale, pill stagger | unit + **rendered** | `phase-06-projects` (every hover value is a §3a variable; the gate is `(hover: hover) and (pointer: fine)`; `PILL_STAGGER` matches the spec) + **R-3** / **R-3b** | ❌ Wave 0 + rendered |
| **EXP-01** | Cream section, eyebrow `04`, serif italic heading, hint line | unit | `phase-06-timeline` (the `04` literal, `text-section-display-md`, `text-tertiary` ×1 on the accent, the `experience.hint` key) + `phase-06-a11y` (the eyebrow is a `<p>`; `EYEBROW_SEPARATOR` once + the exact literal) | ❌ Wave 0 |
| **EXP-02** | Vertical timeline: 6 roles (pt-BR + en), tags, the ABDOU sub-role | unit + **rendered** | `phase-06-timeline` (6 `<li>`, 1 nested `<li>`; the sub-role is conditional; no null column is read; the reveal re-exports `TIMELINE_ENTRY_REVEAL` / `REVEAL_FROM.timelineEntry` rather than retyping) + **R-7** (6 `<li>` with JS off) | ❌ Wave 0 + rendered |
| **EXP-03** | Scrubbed rail fill + node states (`active` green / `past` cream) + entry reveals, reversing on scroll-up | unit + **rendered** | `phase-06-timeline` (the geometry variables vs the spec; the fill is `scaleY`; **no `height` write and no `height` tween key**; the node `cva`'s closed 2-key set; the payload's 4/2 split consumed **only** on the static path; exactly one `ScrollTrigger` with `scrub: 0.6` in shell 5; exactly 3 `bg-tertiary`/`border-tertiary` across the two files) + **R-2** | ❌ Wave 0 + rendered |
| **CONTACT-01** | Green section, eyebrow `05`, "vamos conversar?" + serif italic accent (no colour change) | unit | `phase-06-contact` (the `05` literal, `text-section-display-xxl`, **zero** `text-tertiary` in the contact tree, the heading has no accent colour) + `phase-06-a11y` | ❌ Wave 0 |
| **CONTACT-02** | Large email link (3px underline) + 3 actions (GitHub, LinkedIn, Baixar CV) from the data layer | unit + **rendered** | `phase-06-contact` (the email is `Profile.email`, no `TODO`/`[seu@email.com]` literal survives; `overflow-wrap: anywhere`; the actions map `visibleSocialLinks(...)` + the CV button; `CONTACT_ACTION_COUNT` 3; the hook's `catch` → `window.open` call site unchanged) + **R-4** | ❌ Wave 0 + rendered |
| **CONTACT-03** | Footer with copyright, domain, back-to-top scrolling via Lenis | unit + **rendered** | `phase-06-contact` (the three footer keys resolve; `BACK_TO_TOP.durationS` 1.6; the `href` is `#top`; `--ease-ui === EASES.ui.css`) + `phase-06-a11y` (shell 7 carries zero `<h2>`; the three lines are `<p>`/`<a>`) + **R-5** | ❌ Wave 0 + rendered |
| **Criterion 7** (ROADMAP, 320px + the heading-vs-rail collision) | no horizontal overflow at 320px; no heading meets the rail | unit + **rendered** | `phase-06-a11y` (the rail's ancestor chain excludes the `<h2>`; the stack container has no fixed `min-width`) + **R-6** | ❌ Wave 0 + rendered |
| **The budget / plugin / property invariants** (D-01, D-02, D-03) | `tokens.ts` gains nothing; the byte line is unmoved; the plugin set is unchanged; no non-allowlisted tween key | unit | `phase-03-budget` (the byte line vs `06-budget-baseline.txt`), `phase-03-raf` (set equality), `phase-03-props` (the two-entry exception list) — **all three already exist and must stay green** | ✅ existing |
| **The two amended pins** (D-09) | the page-surface tuple is `0/0/0/0` and `phase-04-about`'s four regexes follow it | unit | `phase-03-primitives` + `phase-04-about` — **amended, never loosened** | ✅ existing (amended) |

### Sampling Rate

- **Per task commit:** `npx tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs --run-probe "$(pwd)/.next/gsd-probe/scripts/probe/phase-06-<x>.js" <x>` for the probe the task owns, **plus** `npm run probe` for the two amendment tasks and any task that touches a charged-adjacent surface.
- **Per wave merge:** `npm run probe` (all 24). Confirm `phase-03-budget total` is **identical** to `06-budget-baseline.txt` and that `phase-03-props` reports exactly the two declared exception entries.
- **Phase gate:** the canonical clean-build chain (`rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe`) **plus** the rendered reads in `06-RENDERED-EVIDENCE.md`, green before `/gsd-verify-work 6`.

### Wave 0 Gaps

- [ ] `scripts/probe/phase-06-projects.ts` — covers PROJ-01…PROJ-04, criterion 7's stack half
- [ ] `scripts/probe/phase-06-timeline.ts` — covers EXP-01…EXP-03
- [ ] `scripts/probe/phase-06-contact.ts` — covers CONTACT-01…CONTACT-03, the `--ease-ui` mirror
- [ ] `scripts/probe/phase-06-a11y.ts` — covers the one-`<h2>`-per-shell rule, the eyebrow `<p>` + `EYEBROW_SEPARATOR` per file, the `<ol>` shape, the rail's ancestor chain, the decorative `aria-hidden` set, the colour-token prohibitions
- [ ] `scripts/probe/run.cjs` — append four `{ file, label, conditions: ['react-server'] }` entries (never replace)
- [ ] `tsconfig.probe.json` — `include` gains `src/components/projects/projects-constants.ts`, `src/components/experience/experience-constants.ts`, `src/components/sections/contact-constants.ts`, `src/components/sections/footer-constants.ts`
- [ ] `.planning/phases/06-projetos-experi-ncia-contato/06-budget-baseline.txt` — the phase-start byte line (the `05-budget-baseline.txt` precedent)
- [ ] `.planning/phases/06-projetos-experi-ncia-contato/06-RENDERED-EVIDENCE.md` — R-1…R-8, each as one command plus one observed value
- [ ] Framework install: **none** — the harness exists

**Manual-only / rendered verifications (no in-process assertion is honest for these):**

| Read | Justification |
|---|---|
| **R-1 / R-1b** the sticky stack | `position: sticky` pinning is a browser layout fact; the container's computed height and each card's pinned rect are unreachable from Node |
| **R-2** the rail scrub | a frame-by-frame scrubbed transform and its reversal are runtime facts; the criterion-4 clause is explicitly about scroll-up |
| **R-3 / R-3b** the card hover | `:hover` requires a pointer; the `(hover: hover) and (pointer: fine)` gate cannot be evaluated in process |
| **R-4** the email hover | computed `border-bottom-width` and `transition-duration` |
| **R-5** the back-to-top | the engine's existence and the scroll landing (`window.scrollY`) are runtime facts |
| **R-6** the 320px aggregate | the UI-SPEC's one `backstop` row — a held-out visual UI-state check |
| **R-7** the no-JS axis | **no hydration signal is possible** on this axis; state that rather than inventing one |
| **R-8** `next/image` never mounts | the guard is a runtime branch on a null prop |

### Nyquist note for the VALIDATION.md generator

`06-VALIDATION.md` is generated from this section. Two properties it must inherit honestly, because `05-VALIDATION.md` set the precedent:

1. **`nyquist_compliant: false` is the likely honest value.** Every requirement above has a green automated assertion for its **structural** half, but PROJ-02/03/04, EXP-02/03, CONTACT-02/03 and criterion 7 all have a **rendered** half that no in-process harness can reach. That is the same shape Phase 5 recorded as PARTIAL.
2. **`wave_0_complete: true` only after the four probes, the two appends, the `include` change and the baseline file exist.** `05-VALIDATION.md` records `wave_0_complete: true`; do not claim it before the harness is real.

---

## Security Domain

> `security_enforcement` is absent from `.planning/config.json`, which means **enabled**. This phase's security surface is small but real, and it is concentrated in **two input-validation boundaries**.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---|---|---|
| **V2 Authentication** | **No** | The four sections render public read-only content. No auth, no session, no credential. |
| **V3 Session Management** | **No** | The only session storage in the app (`sessionStorage['portfolio_visited']`, `['portfolio_pile_impulsed']`) belongs to Phases 4/5 and is untouched. |
| **V4 Access Control** | **No** | No privileged operation exists in this phase. |
| **V5 Input Validation** | **Yes — the phase's one real boundary.** Two stored strings reach an `href`: `SideProject.url` / `SocialLink.url`. | **`visibleSocialLinks`' scheme guard** (`src/lib/presentation/social-links.ts:22`: `link.url.startsWith('https:') || link.url.startsWith('mailto:')`) for the two social actions, and a `mailto:` built from `Profile.email` for the email link. **The card arrow's `url` is NOT passed through `visibleSocialLinks`** — it is a `SideProject.url` read directly. |
| **V6 Cryptography** | **No** | Nothing is encrypted, hashed or signed. Never hand-roll. |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation | Phase 6's concrete control |
|---|---|---|---|
| **`javascript:` / `data:` URI in a stored social URL reaching an `href`** | Tampering / Elevation | Scheme allow-list at the presentation boundary | `visibleSocialLinks` already filters on `https:`/`mailto:` and is pinned by `phase-04-data.ts:111-115`. **D-07 requires the actions to use it.** The probe asserts the helper is the source, and that no bare `https://github.com` / `https://linkedin.com` literal survives. |
| **`javascript:` in `SideProject.url` reaching the card arrow's `href`** | Tampering / Elevation | Scheme allow-list at the boundary | **A new sub-boundary this phase introduces.** `SideProject.url` is read directly (it is not a `SocialLink` and `visibleSocialLinks` does not apply). The shipped payload's four `url`s are all `https:` or `null`, but the live-backend switch (`NEXT_PUBLIC_USE_MOCK=false`) is a real vector. **The plan must add a same-origin-or-`https:` guard on the arrow's `href`, or record the omission explicitly** — this is the phase's one genuinely new input-validation decision and it must not be left silent. |
| **`mailto:` injection via `Profile.email`** | Tampering | Construct the `mailto:` from a validated value; never interpolate raw markup | Build the href as `` `mailto:${profile.email}` `` and render the address as a **text node**. **Never** `dangerouslySetInnerHTML` — the `about-portrait.tsx` T-4-13 precedent. A `javascript:`-shaped email is not reachable because the scheme is a literal prefix. |
| **`next/image` render throw from an un-allow-listed remote host** | Denial of Service | Same-origin guard before the component mounts | The `startsWith('/')` guard (D-08). Without it, a remote `src` throws **during render** and takes the locale error boundary down — the WR-03 defect, already fixed once. |
| **Raw internal leaking into the DOM** (a URL, an error text, a digest) | Information Disclosure | No raw internal is ever rendered | A6 in the UI-SPEC's a11y contract: "No string this phase adds is a raw internal". The only URLs rendered are scheme-guarded `SocialLink.url`s or the `mailto:`. |
| **`dangerouslySetInnerHTML` in the four new sections** | Tampering | Forbidden | The `about-portrait.tsx` precedent forbids it for a placeholder label; the probe asserts `innerHTML` is absent. |
| **Focus-ring token confusion** (`--tertiary` as a ring) | — | `--ring` only | `01-UI-SPEC.md:288-289` bars `--tertiary` from any focus ring; the probe asserts zero `ring-tertiary`. |

### The phase's threat-model summary

| # | Threat | Mitigation | Verification |
|---|---|---|---|
| T-6-01 | A stored `javascript:` `SideProject.url` reaches the card arrow's `href` | scheme guard on the arrow's href (new; **must be decided explicitly**) | `phase-06-projects` asserts the guard or the plan records its absence |
| T-6-02 | A stored `javascript:` `SocialLink.url` reaches an action's `href` | `visibleSocialLinks` (existing) | `phase-06-contact` asserts the helper is the source; `phase-04-data` already pins the guard |
| T-6-03 | A `mailto:` built from an unvalidated `Profile.email` | literal `mailto:` prefix + a text node | `phase-06-contact` asserts the href starts with `mailto:` and contains no `TODO` |
| T-6-04 | `next/image` throws during render on a remote source, taking the error boundary down | the null + `startsWith('/')` double guard | `phase-06-projects` asserts the guard order |
| T-6-05 | A placeholder label rendered through `innerHTML` | text node only | `phase-06-projects` asserts `innerHTML` is absent |
| T-6-06 | A raw internal (URL / error / digest) rendered | none added; A6 | `phase-06-a11y` asserts no raw internal in the four files |

---

## Sources

### Primary (HIGH confidence — read this session)

- `scripts/probe/phase-03-primitives.ts:485-498, 516-573, 575-584` — the split-site pin, the reduced-motion guards, the hero non-split clause, the page-surface tuple (`557-566`) and its prose (`542-556`).
- `scripts/probe/phase-04-about.ts:25-28, 195-245, 250-276, 340-405, 480-506` — the `EYEBROW_SEPARATOR` pin (`211-218`), the accent-span shape (`228-233`), the portrait guard, the seam clause, the four meta-regexes (`384-394`) and the log string.
- `scripts/probe/phase-04-data.ts:94-149` — the one-`await` pin, the `<Hero>` prop-shape regex, the directive clause.
- `scripts/probe/phase-03-raf.ts:90-118, 540-628` — the plugin allowlist and set equality (`97, 544-555`), the `requestAnimationFrame` ban (`114-115`), the one-loop counts and teardown pairs.
- `scripts/probe/phase-03-props.ts:60-189, 506-540` — the allowlist (`scaleY` at `:86`), the non-property config keys, the two-entry exception list, the tree-wide set-equality clause.
- `scripts/probe/phase-03-budget.ts:50-84` — the fixed 5-path `DECLARED_ARTIFACTS`, the three charged paths (`65-69`), the closed 7-entry import allowlist (`76-84`).
- `scripts/probe/phase-03-debug.ts:206-260` — the search-params-hook ban and the declared layer set `['z-85','z-90']`.
- `scripts/probe/phase-05-pile.ts:400-446, 575-614` — the one-trigger budget (`423-427`), the one-scale-site clause, the single engine-import clause.
- `scripts/probe/phase-05-a11y.ts:293-321, 480-497` — the one-`<h2>` clause, the eyebrow `<p>` clause, the tertiary-class scope.
- `scripts/probe/run.cjs:50-88, 127-177` — the `PROBES` array, the compile-before-run ordering, the child-process conditions.
- `tsconfig.probe.json` — the current `include` array.
- `src/app/[locale]/page.tsx:1-66` — the before state of the page move.
- `src/components/sections/section.tsx:1-63` — the shell's `SURFACES`, `SHELLS` (index 4 = dark/projetos, 5 = cream/experiencia, 6 = green/contato, 7 = dark/footer), `PADDING`, the `margin-top: var(--section-overlap)`, the inline `zIndex`, and the `#top` anchor.
- `src/components/sections/about-portrait.tsx:17-93` — the `next/image` null + `startsWith('/')` guard, the one-fallback-node shape.
- `src/components/sections/about-cta.tsx:12-52` — the `useLenis()` + `preventDefault()`-only-when-handled pattern.
- `src/components/sections/skills.tsx:26-114` — the section-local `EYEBROW_SEPARATOR`, the "Not chrome — data" rule, the `[data-hint]` DOM-query hook.
- `src/components/skills/gravity-box.tsx:1-140` — the client-leaf doctrine, the one-scale-write, the `data-*` query pattern.
- `src/components/skills/skills-constants.ts:1-284` — the section-local constants doctrine and its runtime-import-free constraint.
- `src/components/sections/hero-constants.ts:1-102` — the Phase 4 precedent for the same routing.
- `src/components/motion/reveal.tsx:1-133` and `src/components/motion/split-reveal.tsx:1-332` — the primitives, the `hasPassedStart` guard, the closed variant set, the one `SplitText.create` site.
- `src/providers/motion-provider.tsx:17-167` — the registered plugin set, the deferred refresh, the reduced-motion teardown, `usePrefersReducedMotion` / `useLenis`.
- `src/lib/motion/tokens.ts:1-172` and `src/lib/motion/eases.ts:1-26` — every reused token and the 5-name ease registry.
- `src/lib/motion/fallback-matrix.ts:19-131` — the eight systems × four axes, verbatim.
- `src/lib/presentation/social-links.ts:19-24` — the scheme guard.
- `src/hooks/use-cv-download.ts:20-52` — the locale→PDF map and the `catch` → `window.open` fallback.
- `src/lib/mock/projects.ts:19-78` and `src/lib/mock/experiences.ts:1-80` — the four cards (all `imageUrl: null`, card 04 `metadata.stub`) and the six roles (4 `active`, 2 `past`, the ABDOU sub-role at index 3).
- `src/types/entities.ts:86-153, 195-207` — `Experience` (incl. `node: 'active' | 'past'`, `sub`, `period`/`meta`/`text`), `SideProject`, `ResumeResponse` (incl. `experiences`, `projects`).
- `src/lib/api/accessors.ts:1-51` — the five `cache()`-wrapped projections.
- `docs/CONVENTIONS.md:1-45` — (a)–(f).
- `docs/mockup-spec.json` — `sections[3..6]`, `components.projectCard|timelineNode|buttons|pills`, `animations[projects.cardStack|experience.timelineFill|contact.emailHover]`, `interactionArchitecture.microInteractions`, `.sectionHandoff.mechanics|transitions[4,5,6]`, `.fallbackMatrix`, `.textSystem.primitives[5]`, `data.projectCards|experiences|contact`, `implementation.sectionComponents` — all read with `node` at run time, never transcribed.
- `next.config.ts` — no `images` key, therefore no `remotePatterns`.
- `node_modules/lenis/dist/lenis.mjs` + `lenis.css` — `wrapper = window`, native scrolling, the `lenis-stopped { overflow: clip }` rule.
- `.planning/config.json`, `.planning/ROADMAP.md:272-292`, `.planning/REQUIREMENTS.md:73-90, 187-196`.
- `npm run probe` — **20/20 green**, `phase-03-budget total 61355 ceiling 61440 headroom 85`.
- `grep` measurements over `src/`: `variant="tertiary"` (1 hit, `download-cv-button.tsx:14`), `text-tertiary` (5 hits, 3 files), `bg-tertiary`/`border-tertiary` (2 hits, 2 files), `overflow-hidden` (many, none on a shell-4 ancestor), `<SplitReveal`/`<Reveal` in `page.tsx` (4/0), `variant="eyebrow"` (1 hit, `page.tsx:57`), `src/components/ui/*.tsx` (57 files).

### Secondary (MEDIUM confidence — in-repo planning artifacts, read this session)

- `.planning/phases/06-projetos-experi-ncia-contato/06-UI-SPEC.md` (990 lines) — the binding design contract; §Spec conflicts recorded; the four probes' assertion sets; the 36 UI-consideration rows; the 13 binding considerations C1–C13.
- `.planning/phases/06-projetos-experi-ncia-contato/06-CONTEXT.md` — D-01…D-16.
- `.planning/phases/05-skills-physics-section/05-01-SUMMARY.md` — the two-probe amendment precedent, the budget routing, the deviations.
- `.planning/phases/05-skills-physics-section/05-RENDERED-EVIDENCE.md` — the harness rules (port convention, build mode, the `.next` process hazard, the hydration-signal rule).
- `.planning/phases/05-skills-physics-section/05-VALIDATION.md` — the validation-strategy template, the canonical gate ordering, the `nyquist_compliant: false` precedent.
- `.planning/phases/05-skills-physics-section/05-CONTEXT.md` D-01…D-07 and `05-UI-SPEC.md:420-444` — the per-section trigger carve-out and the plugin-free draw precedent.
- `.planning/phases/02-typed-data-layer-api-contract/02-CONTEXT.md` D-09/D-10/D-16/D-21 — the real-email seeding, the card-04 stub, the single aggregate fetch, the no-provider posture.
- `.planning/STATE.md:1-160` — the Phase 1 sticky-preserving-shell decision, the Phase 4 budget record, the stale-budget-literal note, the five open `WINDOWS.md` entries.

### Tertiary (LOW confidence — not independently verified this session)

- The claim that no `transform` on an ancestor of a sticky element is *universally* harmful. It is a well-established practitioner rule and the safe design here (Pitfall 2), but the exact engine behaviour for a `will-change: transform` ancestor is not something this session measured. **Mitigation:** the plan simply avoids the pattern, so the claim never has to be load-bearing.

---

## Metadata

**Confidence breakdown:**

- **Standard stack: HIGH** — every version read from `node_modules/<pkg>/package.json` this session; no package is installed by this phase.
- **Architecture: HIGH** — the section/leaf/constants split, the sticky mechanics, the rail fill, the `next/image` guard and the page move are all read from shipped source, and each has a shipped precedent from Phases 1/3/4/5.
- **The probe lattice: HIGH** — every clause was read verbatim with its line range, and the two amendments are named exactly.
- **Pitfalls: HIGH** — each is either a measured fact this session (F1, F2, F4, the sticky ancestor chain, the Lenis scroll mechanism) or a recorded failure from an earlier phase (the two-pin trap, the non-allowlisted tween key, the budget literal).
- **The two naming/reading conflicts: MEDIUM** — Open Questions 1 and 2 are *resolved with recommendations* but require the plan to record the reading explicitly; they are the phase's two places where a silent choice would be the defect.
- **Rendered-read feasibility: HIGH** — Playwright 1.64.1 is installed and Phases 3/4/5 each shipped the same reads.

**Research date:** 2026-10-18
**Valid until:** ~2026-11-17 (30 days — the tree is stable, no dependency moves, and every claim is anchored to a line range that a later phase's diff would make visible).

---

## RESEARCH COMPLETE

