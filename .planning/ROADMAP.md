# Roadmap: portfolio-2

## Overview

Milestone **v1.0 — Portfolio build from MockupSpec** turns the approved `docs/mockup-spec.json` into a
working editorial, scroll-driven portfolio on the existing Next.js 15 scaffold. The journey runs:
foundations (tokens, type scale, stacked-section architecture, grain) → a typed mock data layer that
mirrors the future `portfolio-api` contract → the motion scaffold (one Lenis/GSAP RAF loop, one ease
library, one reveal primitive) → the seven sections built as vertical slices on top of those three
layers → the global chrome that reads the page (header + docked pill, custom cursor, i18n, metadata)
→ the cross-section choreography (6 handoffs, 16 micro-interactions) plus the accessibility,
responsive and performance bar. Eight phases, 59 v1 requirements, every phase ends with a page you
can scroll.

## Milestones

- 🚧 **v1.0 — Portfolio build from MockupSpec** - Phases 1-8 (in progress)

## Phases

**Phase Numbering:**

- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundations & Design System** - Tokens, full type scale, the −56px stacked-section architecture, grain overlay, dark-only runtime (completed 2026-10-16)
- [ ] **Phase 2: Typed Data Layer & API Contract** - Contract types, CV-backed mock data, `NEXT_PUBLIC_USE_MOCK` client, server-first data layer, typed accessors
- [x] **Phase 3: Motion Scaffold & Reveal Primitives** - Lenis + GSAP on one RAF loop, the 5-name ease registry, reusable reveal primitives, fallback matrix scaffold (completed 2026-10-17)
- [ ] **Phase 4: Hero v2 & Sobre** - The entrance sequence, the three-layer masked flashlight, cursor glow, and Sobre rising over the hero
- [x] **Phase 5: Skills Physics Section** - The green section with the dashed box, 27 tiles and a real matter-js drag/throw/stack pile
- [ ] **Phase 6: Projetos, Experiência & Contato** - Stacked sticky project cards, the cream timeline with a scroll-linked rail, and the green closing section + footer
- [x] **Phase 7: Header, i18n & Metadata** - Top nav → Flip docked pill with active-section tracking, locale-complete copy, per-locale metadata
- [ ] **Phase 8: Custom Cursor, Cross-section Motion & Hardening** - Global cursor, the 6 handoffs, the 16 micro-interactions, and the fallback / a11y / responsive / performance bar

## Phase Details

### Phase 1: Foundations & Design System

**Goal**: The page renders as the editorial stacked-panel document — every design token mapped to an existing CSS variable, the full type scale available as reusable classes, grain over the top, dark-only at runtime.
**Why**: Nothing else composes correctly until the seams are right. The −56px overlap, the 56px top radius and the per-section z-index are the one source of truth for layout that the scroll handoffs in Phase 8 depend on — and the type scale is what makes every later section read as editorial design instead of a template.
**Depends on**: Nothing (first phase)
**Requirements**: [FOUND-01, FOUND-02, FOUND-03, FOUND-04, FOUND-05, QUALITY-01, QUALITY-03]
**Deliverable**: Updated `src/globals.css` (token mapping, type-scale utility classes), the app-root layout wrapping 7 stacked section shells with their backgrounds/z-indexes, a mounted-once grain overlay component, and the theme provider forced to dark. This is also where the shadcn conventions and the strict-TypeScript/no-magic-numbers discipline are established as the working standard for every later phase.
**Spec keys**: `designSystem` (colors, typography.scale, radii, shadows, effects.grain, zIndex, layoutRhythm), `pageArchitecture`, `sections[].background | .layout`, `assets.grainFilter`, `implementation.sectionComponents`
**Success Criteria** (what must be TRUE):

  1. Loading the site shows 7 stacked panels — each pulling up −56px over the previous one, each with a 56px top-only radius, its own background and its own z-index — and the overlap is visible at every seam.
  2. A display heading, a mono eyebrow, a serif italic accent line and a body paragraph each render at their spec size / weight / letter-spacing from shared reusable classes rather than one-off inline values.
  3. A single grain overlay covers the whole viewport above every section, never intercepts a click or a text selection, and is mounted exactly once (it does not re-render per section).
  4. There is no theme toggle anywhere in the UI and the site stays dark even when the OS prefers light.
  5. The four mockup-only colours (nav pill surface, nav idle text, deep green, muted-on-cream) match the approved mockup without adding any new `--*` colour variable to the theme block.
  6. `next lint` and `tsc --noEmit` pass, and the husky pre-commit hook refuses a commit that breaks either.
  7. `npx shadcn@latest add <primitive>` still resolves cleanly against `components.json` after the new shared components land.

**Plans:** 5/5 plans complete
Plans:
**Wave 1**

- [x] 01-01-PLAN.md — Class-merge foundation: `TYPE_ROLES` + `extendTailwindMerge`, migrate 7 `cc` call sites to `cn`, retire `classes-combine.ts`
- [x] 01-02-PLAN.md — Token layer in `globals.css`: 13-role type scale, 4 derived colours, radii/shadows/rhythm, self-referential font deletions

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 01-03-PLAN.md — `section.tsx` shell primitive (`data-bg` union, −56px pull-up, 56px top radius, z 1..7) + the 7-shell page

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 01-04-PLAN.md — Grain overlay, dark-only runtime, `docs/CONVENTIONS.md`, strict-TS/shadcn toolchain gate

**Wave 4** *(gap closure — blocked on Wave 3 completion)*

- [x] 01-05-PLAN.md — Gap closure: chrome lifted above the grain (CR-02), green-shell contrast (CR-01) + `CONVENTIONS` (b) rule (WR-01), locale-aware nav links (CR-03), placeholder-bound reconciliation record (gap 2)

**UI hint**: yes
**Engineering standards**: QUALITY-01 (shadcn convention + valid `components.json`) and QUALITY-03 (strict TS, no `any`, no magic numbers, lint + `tsc --noEmit` green) are delivered and verified here. QUALITY-02, QUALITY-04, QUALITY-05 and QUALITY-06 are binding on this phase too, but are closed in Phases 2 and 8.

### Phase 2: Typed Data Layer & API Contract

**Goal**: Every section reads its content through typed accessors that serve CV-backed mock data today and the live `portfolio-api` tomorrow, behind a single `NEXT_PUBLIC_USE_MOCK` switch, resolved on the server.
**Why**: The types are the contract the backend must honour, and they are what stops a section from ever fetching and rendering at the same time. Sections built in Phases 4-6 have nothing to render until this exists, so it lands before them.
**Depends on**: Phase 1
**Requirements**: [DATA-01, DATA-02, DATA-03, DATA-04, DATA-05, QUALITY-02]
**Deliverable**: `src/types/` contract mirroring the backend entities (Profile, SocialLink, SkillCategory, Skill, Experience, ExperienceBullet, SideProject, ResumeResponse), a mock dataset populated from `../../career-ops/cv.md`, a **server-first** API client honouring `NEXT_PUBLIC_USE_MOCK`, and the typed accessors (`getProfile`, `getResume`, `getExperiences`, `getSkills`, `getProjects`) — async functions that run in Server Components and pass their result down as props. No client cache library. A UI-only presentation layer holds the tile x/y/rotation/fill fields so they never leak into the API type.
**Spec keys**: `implementation.dataContract`, `data.nav`, `data.skillCategories`, `data.skillTiles`, `data.projectCards`, `data.experiences`, `data.socialLinks`, `data.resume`, `data.contact`
**Success Criteria** (what must be TRUE):

  1. With `NEXT_PUBLIC_USE_MOCK=true`, a scratch page resolves real content through the data layer's typed accessors — the profile, 6 skill categories, 27 tiles, 4 projects and 6 roles all arrive from the data layer, not from strings inside components.
  2. Flipping `NEXT_PUBLIC_USE_MOCK` to false sends the same accessors at the live backend base URL with zero component edits: requests go out, and a failure surfaces as an error state (Next.js error boundary) instead of a crash.
  3. The mock content matches the CV — 6 roles including the ABDOU sub-role, 27 tiles at the spec's seeded positions, 4 projects with the spec's colour variants — spot-checked line by line against `career-ops/cv.md`.
  4. A single page load issues exactly one aggregate data request: every section on the scratch page is served by one server-side `getResume()` call, and no client component fetches data on its own.
  5. No component file imports the fetch layer: replacing the API client implementation changes zero component or section files (Dependency Inversion).
  6. The mock payload the client returns contains API fields only — tile positions, rotations and fills are added by the UI layer, so the same response could feed a different layout.

**Plans:** 7/7 plans executed

Plans:

**Wave 1**

- [x] 02-01-PLAN.md — Tracer: the two env constants, the contract types, the server-first fetch surface with both halves of the `NEXT_PUBLIC_USE_MOCK` seam, the typed accessors, and the temporary scratch route

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 02-02-PLAN.md — The CV/spec-backed career mock: profile, two approved social links, six experiences including the ABDOU sub-role, four project cards (three real + one declared stub)
- [x] 02-03-PLAN.md — The UI-only presentation layer holding the 27 tiles' `fill`/`x`/`y`/`rotation` outside the API type, the single content-locale resolver, and the four bilingual nav items

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 02-04-PLAN.md — The spec's six skill categories with all 27 tiles nested, the four remaining CV resources, and the executed comparator that proves the dataset against both sources
- [x] 02-06-PLAN.md — Criterion 2's failure path: the locale-segment error boundary, the typed-error and rendered-boundary probes, the contract barrel, and the tracked `.env.example`

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 02-05-PLAN.md — The full-coverage scratch surface, the six success criteria proven and the evidence captured, then the scratch route deleted so the shipped tree is clean

**Wave 5** *(gap closure — blocked on Wave 4 completion)*

- [x] 02-07-PLAN.md — Gap closure for `G-02-3`: the locale error boundary's rendered surface (a headed document carrying a locked type role, a token-driven ring-offset so the white halo is gone, the server's `digest` instead of the raw error message, and a home affordance), the probe assertions that can observe all four on rendered markup, and the additive error-surface addendum that closes the contract hole the omissions shipped through

**UI hint**: no
**Engineering standards**: QUALITY-02 (one component per file; section components compose and never fetch) is delivered and verified here. QUALITY-01, QUALITY-03, QUALITY-04, QUALITY-05 and QUALITY-06 remain binding.

### Phase 3: Motion Scaffold & Reveal Primitives

**Goal**: One scroll engine, one RAF loop, one five-name ease library and one family of reveal primitives power the whole site — with reduced-motion honoured from the first tween.
**Why**: Motion is a parallel system, not code sprinkled through sections. Building it once here (and reusing it in Phases 4-8) is what keeps eight sections feeling like one coherent site instead of a demo reel.
**Depends on**: Phase 1
**Requirements**: [MOTION-01, MOTION-04, MOTION-07]
**Deliverable**: `src/providers/motion-provider.tsx` (Lenis instance + `gsap.ticker` wiring, plugin registration, reduced-motion context), `src/lib/motion/eases.ts` (exactly 5 named eases), `src/components/motion/reveal.tsx` and `src/components/motion/split-reveal.tsx`, plus the fallback-matrix declaration surface and the `?debug=1` instrumentation overlay.
**Spec keys**: `interactionArchitecture.scrollEngine`, `interactionArchitecture.eases`, `interactionArchitecture.textSystem`, `interactionArchitecture.implementationFiles`, `interactionArchitecture.performanceBudget`, `interactionArchitecture.fallbackMatrix`
**Success Criteria** (what must be TRUE):

  1. Scrolling is smoothed by Lenis and a single shared RAF loop drives both Lenis and the GSAP ticker — a demo reveal animates in lockstep with scroll, with no jitter, double-tick or lag spike.
  2. With `prefers-reduced-motion: reduce`, Lenis is destroyed (native scrolling takes over) and every reveal appears instantly with nothing left hidden — and toggling the OS setting applies without a reload.
  3. The reveal primitives cover heading lines + chars, the serif italic accent, paragraph lines and eyebrow chars, and the hero title is deliberately never split.
  4. The ease library exposes exactly 5 named eases, and every tween written in later phases references one of those names.
  5. A `?debug=1` query flag overlays live fps, the count of active ScrollTriggers and the physics body count.
  6. The motion layer stays within the ≤60KB gz budget, and no tween animates width, height, top or left (progress bars use `scaleX` on a fixed-width element).
  7. ScrollTrigger refreshes after fonts and images load, and no trigger uses `invalidateOnRefresh: false`.

**Plans:** 5/5 plans complete

Plans:

**Wave 1**

- [x] 03-01-PLAN.md — Tracer: the `lenis` install behind a blocking legitimacy checkpoint, the ease registry + motion constants, the provider that owns the one Lenis instance and the one `gsap.ticker` loop, the layout mount and the reduced-motion override

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 03-02-PLAN.md — The enforcement surface: the single-loop / destroy / refresh assertions, the ≤60 KB artifact-sum budget probe with its import allowlist, and the animated-property allowlist with its closed exception list — both negative assertions proven RED against a mutant

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 03-03-PLAN.md — The reveal primitives (`Reveal`, `SplitReveal` with its five-variant union and its spec-id/split-config maps), the six placeholder headings wrapped on the shipped shells, and the spec-bound primitives probe

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 03-04-PLAN.md — The eight-system × four-axis fallback declaration with the hero non-split fact, the typed physics-count registry, the `?debug=1` instrumentation overlay on its own documented layer, and their probes

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 03-05-PLAN.md — The browser-only reads recorded as evidence (one loop in dev and prod, reduced motion before/after a live toggle, the three readouts, the no-JS page, and the reload at a scrolled position that falsifies or confirms assumption A5) plus the phase gate

> **Phase 3 is plan-complete and its gate is green, but it is NOT verified.** The rendered
> evidence (`03-RENDERED-EVIDENCE.md`, read 3b) falsified the live-toggle half of criterion 2 in
> the scrolled case: toggling the OS reduced-motion preference back to `no-preference` while the
> page is scrolled past the later reveals throws inside a scroll-trigger creation and renders the
> locale error boundary, in development and in a production build. A gap-closure plan naming that
> broken claim must land before `/gsd-verify-work 3`. Assumption A5 itself is **confirmed** on the
> load path. Tracked as `.planning/WINDOWS.md` entry 11.

**Engineering standards**: QUALITY-03 (strict TS, no magic numbers — every duration, ease and threshold is a named constant) and QUALITY-06 (the performance budget's rules are structurally enforced by this layer) are the primary standards here. QUALITY-01, QUALITY-02, QUALITY-04 and QUALITY-05 remain binding.

### Phase 4: Hero v2 & Sobre

**Goal**: The first scroll reads as one continuous scene — an entrance that ignites the hero, then Sobre rising over it as the hero yields.
**Why**: This is the first impression the whole portfolio is judged on, and it is also the first proof that the three foundation layers (architecture, data, motion) compose: the hero consumes the data hooks, the entrance consumes the motion primitives, and the hero→Sobre seam is the first real test of the stacked architecture.
**Depends on**: Phases 1, 2, 3
**Requirements**: [MOTION-03, HERO-01, HERO-02, HERO-03, HERO-04, ABOUT-01, ABOUT-02, ABOUT-03, ABOUT-04]
**Deliverable**: Reworked `src/components/sections/hero.tsx` with the three masked flashlight layers, cursor glow + 28px ring and data-driven lead + socials; the restyled existing loading screen wired into the global entrance timeline; new `src/components/sections/about.tsx` with the portrait slot, scroll-driven reveals and the CTA.
**Spec keys**: `sections[hero]`, `sections[sobre]`, `animations[hero.flashlight.idle | hero.flashlight.pointer | hero.flashlight.touch | hero.glowCursor | hero.cursorRing | sobre.reveal.scroll | global.entrance]`, `interactionArchitecture.entranceSequence`, `interactionArchitecture.sectionHandoff.transitions[1]`, `implementation.sectionComponents.hero | .sobre`
**Success Criteria** (what must be TRUE):

  1. Loading the page runs the full entrance in order — curtain wipes up → flashlight ignites → title unmasks → nav items stagger → lead + socials stagger — and it plays once per session, never replaying on scroll.
  2. Moving the pointer over the hero moves the flashlight across three layers (green base/mid, cream core) with the 180/80 idle and 300/130 pointer radii, while the 520px glow at 22% and the 28px ring follow; after 4s of stillness the light breathes.
  3. On a touch device the torch auto-drifts along its path instead of following a pointer, and no cursor ring is mounted.
  4. Under reduced-motion the hero renders a static cream core at centre with no breathing and no ring.
  5. The hero lead paragraph and the GitHub / LinkedIn socials render from the Phase 2 hooks — changing the mock payload changes the hero copy with no component edit.
  6. Scrolling from the hero into Sobre makes the hero scale down, blur and darken while Sobre rises over the seam (lead + socials fade out first, the flashlight collapses, the scroll cue leaves); scrolling back up reverses cleanly with no snap.
  7. Sobre shows eyebrow `01` and a display heading carrying the serif italic accent; the portrait renders through `next/image` and falls back to the dashed placeholder style while empty or loading.
  8. Sobre's paragraphs and photo reveal on scroll, and the "Ver experiência" CTA jumps to `#experiencia`.
  9. At 320px the hero title and the Sobre heading wrap without horizontal overflow.

**Plans:** 7 plans (7 executed — both gap-closure plans landed)

Plans:

**Wave 1**

- [x] 04-01-PLAN.md — Tracer: the hero end-to-end (the aggregate → props → a three-layer data-driven title → a lit flashlight), plus the pre-paint `data-entrance` gate, the server-rendered curtain on `z-85`, the section-local constants module with the budget routing split, and the two new probes

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 04-02-PLAN.md — The six `data-nav-item` carriers, `phase-04-entrance.ts`, and the F1–F5 reconciliation of `04-UI-SPEC.md` against what the phase ships
- [x] 04-03-PLAN.md — The flashlight's full state machine (pointer tracking, the 4s stillness gate and breath, the coarse-pointer drift with `MotionPathPlugin` superseded) plus the 520px glow and the 28px ring

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 04-04-PLAN.md — Sobre: the section, the dashed portrait slot, the CTA's Lenis fallthrough, the `Reveal` duration prop, the hero→Sobre seam, and the page-surface pin amendment

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 04-05-PLAN.md — The scoped CR-01 fix on the primitives' re-creation path, the nine rendered reads recorded as `04-RENDERED-EVIDENCE.md`, and the phase gate

**Wave 5** *(gap closure — blocked on Wave 4 completion)*

- [x] 04-06-PLAN.md — Gap closure for `WINDOWS.md` entry 14 / criterion 1's nav-stagger step (G1): the explicit-end `fromTo` with a completion `clearProps` so no `[data-nav-item]` carrier can be left hidden, the `phase-04-entrance` clause that pins the mechanism, the re-taken M1 rendered read, and the ledger entry's corrected attribution (Phase 4 introduced it — 04-01 `bdf209d` + 04-02 `55fac04`)

**Wave 6** *(gap closure — blocked on Wave 5 completion)*

- [x] 04-07-PLAN.md — Gap closure for G2 (the inert `−56px` anchor offset): the `WINDOWS.md` entry recording the deliberate Phase 7 (HEADER-04) deferral of the `LENIS_CONFIG.anchors: true` reconciliation, and the deferral cited in read N so criterion 8's evidence carries it

**UI hint**: yes
**Engineering standards**: QUALITY-02 (hero/section components compose, hooks fetch), QUALITY-03 (no `any`, no magic numbers in the flashlight radii / reveal timings), QUALITY-04 (decorative flashlight and glow layers `aria-hidden`, one real heading per section) and QUALITY-05 (320px) are all in play. QUALITY-01 and QUALITY-06 remain binding.

### Phase 5: Skills Physics Section

**Goal**: The green skills section renders a dashed box, 27 tiles and a real physics pile users can grab, throw and stack — with an honest static fallback everywhere physics cannot run.
**Why**: The pile is the mockup's signature interaction and the only place that needs a physics engine, so it carries its own lifecycle, performance and accessibility obligations. It also proves the data layer renders something genuinely interactive.
**Depends on**: Phases 2, 3, 4
**Requirements**: [SKILLS-01, SKILLS-02, SKILLS-03, SKILLS-04, SKILLS-05, SKILLS-06, SKILLS-07]
**Deliverable**: New `src/components/sections/skills.tsx`, `src/components/skills/gravity-box.tsx` and `src/lib/motion/pile-engine.ts` (matter-js bodies, bounds from the box inner rect, dynamic import, pause/resume/destroy lifecycle), the 6 category pills, 27 monochrome tile icons and a visually hidden skills list.
**Spec keys**: `sections[skills]`, `animations[skills.pile.physics | skills.tile.fall | skills.hint.bounce]`, `interactionArchitecture.dragSystem`, `interactionArchitecture.sectionHandoff.transitions[2] | .transitions[3]`, `components.tile`, `components.pills`, `data.skillTiles`, `implementation.sectionComponents.skills`
**Success Criteria** (what must be TRUE):

  1. Scrolling to the green section draws the dashed box (DrawSVG, ~1.2s) at 40% visibility, then the 27 tiles drop in and fall, collide and settle into a stable pile.
  2. Dragging a tile moves it and releasing throws it with inertia; tiles genuinely stack on one another and against the walls and floor derived from the box's inner rect.
  3. Clicking a category pill highlights its matching tiles and dims the others to 40% — no tile is ever removed from the pile.
  4. Leaving the section fires one upward impulse so the pile jiggles on the way out, once per session.
  5. Below 768px, with `prefers-reduced-motion: reduce`, or with JS disabled, the section renders a static pile at the spec's deterministic rest positions with tap-to-highlight on mobile — and the engine is never loaded in those cases.
  6. The engine is fetched lazily via dynamic import only when the section is near the viewport, pauses while off-screen or when the tab is hidden, and is destroyed on unmount and on resize below 768px.
  7. A visually hidden text list exposes all 27 skills to screen readers while every tile is `aria-hidden`, so dragging is never the only way to read the content.
  8. The pile holds ≥45fps with 27 bodies under a 4× CPU throttle, and tile SVG icons render in `currentColor` (no brand colours).

**Plans:** 5/5 plans complete

Plans:

**Wave 1**

- [x] 05-01-PLAN.md — Tracer: the green section end-to-end — the aggregate's `skills` slice merged once into 27 server-rendered tiles inside a plugin-free drawn dashed box, mounted from `page.tsx` with **both** committed probe pins amended in the same commit; plus the §3a variables, the `skills.*` copy, the section-local constants module, and the `phase-05-pile`/`phase-05-a11y` enforcement surface

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 05-02-PLAN.md — The 22 monochrome Simple Icons logos with the prototype-safe conditional logo slot, the six real-button category pills with their reversible 40 % dim, the visually-hidden 27-item list the pills point at, and the hint line
- [x] 05-03-PLAN.md — The engine: the `matter-js` + `@types/matter-js` install behind the recorded `OK` legitimacy audit, `src/lib/physics/pile-engine.ts` (pure, config-injected, DOM-free), the injected engine configuration, and the probe clauses that construct a real 27-body engine in process

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 05-04-PLAN.md — The client lifecycle: the single guarded dynamic import, the 200px `IntersectionObserver` load/pause/resume, the fixed-delta step on the provider's one ticker, the jump-free handover and staggered drop, drag/throw through a hand-built mouse, the hover lift, the once-per-session impulse, the full teardown — plus `phase-05-fallback`

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 05-05-PLAN.md — The nine rendered reads recorded as `05-RENDERED-EVIDENCE.md` (the draw, the drag, the three zero-request axes, the dim, the 767px pile, the no-JS list, the tap-to-highlight, the impulse, the 45fps read under a 4× CPU throttle, the 320px wrap) and the phase gate

**UI hint**: yes
**Engineering standards**: QUALITY-02 (`pile-engine.ts` is a pure non-React module; the section composes it), QUALITY-03 (body count, restitution, friction and timings as named constants, no `any`), QUALITY-04 (hidden text list, tiles `aria-hidden`, 44px targets) and QUALITY-06 (lazy load, pause off-screen, ≥45fps under throttle) are delivered and verified here. QUALITY-01 and QUALITY-05 remain binding.

### Phase 6: Projetos, Experiência & Contato

**Goal**: The dark project stack, the cream timeline with its scroll-linked rail, and the green closing section plus footer complete the page's editorial arc — the full seven-section document scrolls end to end.
**Why**: These three sections are structurally simpler than the pile but carry the actual career payload (4 projects, 6 roles) and the conversion surface (email + actions). Building them together finishes the content spine, which is the last thing the global chrome in Phase 7 needs before it can read the page.
**Depends on**: Phases 2, 3, 5
**Requirements**: [PROJ-01, PROJ-02, PROJ-03, PROJ-04, EXP-01, EXP-02, EXP-03, CONTACT-01, CONTACT-02, CONTACT-03]
**Deliverable**: New `src/components/sections/projects.tsx` (4 stacked sticky card variants), `src/components/sections/experience.tsx` (vertical timeline + rail fill + node states), `src/components/sections/contact.tsx` and `src/components/sections/footer.tsx`, all composed from shadcn primitives and fed by the Phase 2 hooks.
**Spec keys**: `sections[projetos]`, `sections[experiencia]`, `sections[contato]`, `sections[footer]`, `animations[projects.cardStack | experience.timelineFill | contact.emailHover]`, `components.projectCard`, `components.timelineNode`, `components.buttons`, `data.projectCards`, `data.experiences`, `data.contact`, `interactionArchitecture.sectionHandoff.transitions[4] | .transitions[5] | .transitions[6]`
**Success Criteria** (what must be TRUE):

  1. Projetos shows eyebrow `03`, "Selected Projects" with the serif italic accent and the year range, and 4 sticky cards (560px tall, 32px radius) rising over one another in the 4 colour variants.
  2. Each card shows its number, title, arrow circle, serif description, 3 tech pills and an image via `next/image`; hovering a card lifts it, fills the arrow, scales the image and staggers the pills.
  3. Experiência (cream) shows eyebrow `04` with the serif italic heading and hint line, and a vertical timeline listing all 6 real roles with their tags and the ABDOU sub-role.
  4. The timeline rail fills as you scroll (scrubbed, not stepped), nodes read active green while in view and past cream once passed, and entries reveal on enter — reversing cleanly on scroll-up.
  5. Contato (green) shows eyebrow `05`, "vamos conversar?" with the serif italic accent, a large email link with the 3px underline and the 3 actions (GitHub, LinkedIn, Baixar CV), all rendered from the data layer.
  6. The footer carries the copyright and domain, and back-to-top scrolls smoothly to the top through Lenis.
  7. Scrolling the whole page top to bottom and back leaves all three sections legible — no stuck overlap, no unreadable text, and at 320px no heading collides with the timeline rail and nothing overflows horizontally.

**Plans:** 5/5 plans executed
**UI hint**: yes
**Engineering standards**: QUALITY-02 (cards, timeline nodes and pills are separate single-purpose files; the sections compose them and never fetch), QUALITY-01 (project cards and buttons are shadcn primitives/variants, not forked copies), QUALITY-03 (card heights, radii and stagger timings as tokens/constants) and QUALITY-05 (320px, heading vs rail collision) are delivered and verified here. QUALITY-04 and QUALITY-06 remain binding.

Plans:

**Wave 1**

- [x] 06-01-PLAN.md — Tracer: the `page.tsx` move (the three headings + the footer out into four new directive-free Server Components) with **both** committed probe pins amended in the same commit, the §3a `globals.css` block, the four English `messages` namespaces, the phase-local budget baseline, and `phase-06-a11y.ts`'s shell-shape half

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 06-02-PLAN.md — Projetos: the CSS-`sticky` stack (container flow height 2240px, four cards at 560px / 32px radius / offsets 0-130-260-390 / local z-index 1-4), the closed 4-key variant map, the card's anatomy (arrow, badge-composing pill, double-guarded image slot), the capability-gated hover block, and `phase-06-projects.ts`

**Wave 3** *(blocked on Wave 1 completion)*

- [x] 06-03-PLAN.md — Experiência: the cream timeline (rail, `scaleY` fill, six nodes, the ABDOU sub-role) with the section's one scrubbed `ScrollTrigger` deriving the node states, and `phase-06-timeline.ts`

**Wave 4** *(blocked on Wave 1 completion)*

- [x] 06-04-PLAN.md — Contato & the footer: the `mailto:` email link with its 3px underline and hover, the data-driven actions row (two `visibleSocialLinks` anchors + the ink-on-green CV button), the Lenis back-to-top with its native fallback, and `phase-06-contact.ts`

**Wave 5** *(blocked on Waves 2-4 completion)*

- [x] 06-05-PLAN.md — The a11y probe's cross-section clauses (the `<ol>` shape, the rail's parentage, the decorative set, the colour prohibitions) and the eight rendered reads R-1…R-8 recorded as `06-RENDERED-EVIDENCE.md`, then the clean-build phase gate

### Phase 7: Header, i18n & Metadata

**Goal**: A header that reads the page — top nav that Flip-morphs into a docked pill with active-section tracking — plus locale-complete copy and correct per-locale metadata.
**Why**: The header is the only element that spans all seven sections, so it can only be built once they exist: the dock's label, progress bar and theme inversion are all driven by which section is actually on screen. The same pass closes the i18n and metadata obligations, because nav, dock and cursor labels are shared vocabulary.
**Depends on**: Phase 6
**Requirements**: [HEADER-01, HEADER-02, HEADER-03, HEADER-04, I18N-01, I18N-02, I18N-03, SEO-01]
**Deliverable**: Reworked `src/components/sections/header.tsx` + `navbar.tsx` + `navbar-link.tsx` (top state, sliding indicator, magnetic CV button), new `src/components/sections/dock.tsx`, the `use-active-section` and `use-scroll-progress` hooks, completed `messages/en.json` + `messages/pt-BR.json` for every string introduced in Phases 4-6, and per-locale metadata in the app layout.
**Spec keys**: `components.header` (top, docked, cvButton, languageToggle), `interactionArchitecture.stateTransitions.dockMorph | .activeSection | .dockTheme | .anchorNavigation`, `interactionArchitecture.implementationFiles` (`use-active-section.ts`, `use-scroll-progress.ts`, `dock.tsx`), `implementation.i18n`, `data.nav`, `meta.defaultLocale | .locales`, `sections[].anchor | .index`
**Success Criteria** (what must be TRUE):

  1. At the top of the page the header shows the `ms` logo, a 4-item nav pill whose indicator slides to the hovered item in 350ms and returns to the first item on mouse-leave, the PT-BR / EN toggle, and a magnetic "Baixar CV" button that leans toward the cursor at 35%.
  2. After 80px of scroll the nav morphs via Flip into the docked pill (ms badge, `02 · skills`-style mono label, progress bar, CV icon) in ~380ms; scrolling back above 80px morphs it back into the full nav.
  3. The dock label, the progress bar and the dock's colours all track the section actually on screen — the pill reads `02 · skills` while Skills is active, the bar reflects scroll progress through that section, and the surface swaps between its dark / green / cream variants as the background changes.
  4. Clicking a nav anchor scrolls smoothly with the −56px offset over ~1.2s and moves keyboard focus to the target section heading.
  5. Switching to EN or PT-BR flips every label on the page — nav, dock, cursor labels, buttons, headings and body copy — with the Flip pill animation, and no English or Portuguese string is left hardcoded inside a component.
  6. Each locale serves its own `<html lang>`, title, description and OG image for the AI Full-Stack positioning, verified through a share-preview render of both locales.

**Plans**: 5/5 plans executed

Plans:
**Wave 1**

- [x] 07-01-PLAN.md — The one shared node, both states and one click: the header root, its morphing nav child, the always-mounted dock, the anchor path and the one charged `anchors` amendment (wave 1, tracer)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 07-02-PLAN.md — The detector, the progress write and the dock theme: six `IntersectionObserver`s, the fixed 96px bar and one change-guarded colour tween (wave 2)
- [x] 07-03-PLAN.md — Locale-complete copy and per-locale metadata: the message sweep, the toggle, `DEFAULT_LOCALE`, the six metadata facts and the build-time `next/og` image (wave 2)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 07-04-PLAN.md — The top nav, the sliding indicator and the magnetic CV affordance: the spec's own geometry, a real `<a href download>` and the section-local magnet (wave 3)

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 07-05-PLAN.md — The six remaining rendered reads, the coverage ledger and the canonical phase gate (wave 4)

**UI hint**: yes
**Engineering standards**: QUALITY-04 (nav items are real keyboard-reachable links, dock progress exposes an accessible value, 44px targets, visible focus) is the primary standard here alongside QUALITY-02 (the dock is its own file; the section-tracking hooks own the IO). QUALITY-01 (nav pill and button compose shadcn primitives), QUALITY-03, QUALITY-05 and QUALITY-06 remain binding. Note: `interactionArchitecture.microInteractions` entries `nav.item.hover`, `nav.indicator.slide` and `magnetic.button` are delivered here as part of HEADER-01; the unified 16-item sweep and its audit are Phase 8's MOTION-05.

### Phase 8: Custom Cursor, Cross-section Motion & Hardening

**Goal**: The cross-section layer — the global custom cursor, the 6 section handoffs and the 16 micro-interactions — plus the fallback, accessibility, responsive and performance bar the whole site must clear.
**Why**: These are the effects that compose *across* sections, so they can only be built and tuned once every section, the chrome and the data are in place. The same phase is where the remaining engineering standards become verifiable, because a11y, 320px behaviour and Lighthouse numbers are only meaningful against the finished page.
**Depends on**: Phase 7
**Requirements**: [CURSOR-01, CURSOR-02, CURSOR-03, MOTION-02, MOTION-05, MOTION-06, QUALITY-04, QUALITY-05, QUALITY-06]
**Deliverable**: `src/components/motion/custom-cursor.tsx` (dot + trailing ring, 7-state machine, blend inversion with an `elementFromPoint` fallback, i18n labels), `src/lib/motion/use-section-handoff.ts` (sticky + scrubbed ScrollTrigger per section), the 6 handoff choreographies and the remaining 16 micro-interactions across all targets, `src/components/motion/magnetic.tsx` applied site-wide, and the completed fallback matrix with the `?debug=1` performance verification.
**Spec keys**: `interactionArchitecture.cursorSystem`, `interactionArchitecture.sectionHandoff` (all 6 transitions), `interactionArchitecture.microInteractions` (all 16), `interactionArchitecture.fallbackMatrix`, `interactionArchitecture.stateTransitions`, `interactionArchitecture.performanceBudget`, `interactionArchitecture.qaChecklist`, `animations[].fallback`
**Success Criteria** (what must be TRUE):

  1. On a desktop pointer the native cursor is replaced by a dot with a trailing ring that scales and labels itself per context — "arraste" over the pile, "ver projeto" over a project card, "abrir" over images, a smaller ring over the email link — and it mounts only on `(hover: hover) and (pointer: fine)`, never on touch, and is removed entirely under reduced-motion.
  2. Scrolling through dark, green and cream the cursor stays visible and inverts correctly on all three backgrounds, with no unreadable moment at any seam.
  3. All 6 section handoffs play — the outgoing panel scales to ~0.94, blurs and darkens while the next rises over it — and every one reverses perfectly on a fast scroll-up with no snap, no stuck pin and no lost blur; the projetos→experiência handoff reads as a clip-path unmask and the skills exit impulse fires once.
  4. All 16 micro-interactions fire on their targets (nav underline, nav indicator, magnetic buttons, link underline reveal, image unmask, card hover, pill highlight, email hover, back-to-top, …).
  5. With `prefers-reduced-motion: reduce`, the whole page is a clean static stacked document: no Lenis, no physics, no scrubbing, no custom cursor, nothing hidden, and the timeline rail fully filled — and every effect's declared fallback in the matrix matches what actually happens.
  6. Keyboard tabbing runs nav → sections → project cards → contact with a visible focus ring and no trap, interactive targets are ≥44px, and every decorative layer (flashlight, glow, grain, cursor, tiles) is `aria-hidden` with one real heading per section.
  7. At 320px there is no horizontal overflow on any section and no heading collides with the timeline rail.
  8. On a throttled slow-4G / 4× CPU profile, Lighthouse reports LCP < 2.0s, CLS < 0.05 and INP < 200ms, the handoffs hold ~60fps and the physics stays ≥45fps.

**Plans**: 6/6 plans executed

Plans:

**Wave 1**

- [x] 08-01-PLAN.md — Tracer: the cursor end-to-end (the `z-80` root mounted inside the provider, the delegated pointer pair, the closed 7-state machine, the blend inversion, the mount gate and the low-end gate) with the overlay deleted, the 520px glow re-parented and `phase-04-hero.ts`'s **six** clause groups amended in the same commit; plus the handoff constants surface (wave 1)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 08-02-PLAN.md — The handoff hook: the inline sticky, five scrubbed triggers from one config site, the created darken scrim, the one clip-path unmask and the six seams' rendered reads (wave 2) — `src/hooks/use-section-handoff.ts` writes `position: sticky; top: 0` inline on the five outgoing shells of rows 2–6, creates the five scrubbed triggers from **one** config site in the shipped #1's own form, creates and removes the per-shell darken scrim, implements the one unmask with the `+15%` pin skipped, and tears every write down symmetrically; the one client leaf mounts inside `<MotionProvider>`; M-4a … M-4d are recorded in `08-RENDERED-EVIDENCE.md`, with the projects-stack finding falsified verbatim rather than smoothed

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 08-03-PLAN.md — The owed micro-interactions: the `scaleX` underline on four enumerated carriers, the persistent image marker with its unmask, the 600 ms hover duration split, the pill highlight's ring/lift/scale and the tile label's opacity (wave 3) — the underline is a `scaleX(0 → 1)` rule on an enumerated four-file set with `background-size` appearing nowhere in the tree, the unmask rides the section's **existing** trigger on a now-**persistent** inner marker (`data-card-image-inner` on the wrapper, `data-card-image-content` on the always-mounted inner), the image element's duration splits to `600ms` while `--project-card-hover-image-scale` stays the shared `1.04`, the highlight writes a per-tile state attribute from the same effect that writes the `0.4` dim (a cream `2px` **outline**, no count branch, no body removed — `bodies 27` before and after), and the label lands at `0.2` / `ui`; the ledger closes at **11 shipped / 4 owed / 1 out-of-scope**, `phase-08-micro` is registered as the suite's **31st** probe, and M-5a … M-5d are recorded in `08-RENDERED-EVIDENCE.md`

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 08-04-PLAN.md — The magnet site-wide with `data-cv-top` as a prop, and `phase-07-header.ts`'s **two** clauses amended in one commit with the `MAGNET_TARGETS` widening; the 16-row ledger closure (wave 4) — `MAGNET_TARGETS` is the spec's **closed four-name set** with `MAGNET_TARGET_ATTR` beside it and every name asserted to resolve to **exactly one** `data-magnet-target` carrier in `src/`; `data-cv-top` became an **opt-in `cvTop` prop** present only on the CV instance, so the docked-hide rule cannot reach the contact actions, the project arrow or the back-to-top; the **two** `phase-07-header.ts` clauses the widening breaks travelled in **one** commit — B1's expected value became the closed set and B2 became an **EQUALITY**, because the old strict-narrowing form read `4 >= 4` and was true — with B3 and the three held clauses byte-untouched; the 16-row ledger is declared **as data** (`MICRO_LEDGER`, 16 ordered `{id, status}` rows) and `email.copy` has no implementation site; M-5e, M-5f and M-5g are recorded in `08-RENDERED-EVIDENCE.md`, and the canonical chain is green at **31** probes with the byte line unmoved at `61378 / 61440 / 62`

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 08-05-PLAN.md — The hardening bar: the a11y and 320px enforcement with their rendered reads, the Lighthouse run with INP's scripted trace, the two frame-delta samples and `FPS_FLOOR`'s first consumer closing `WINDOWS.md` entry 18 (wave 5) — `phase-08-a11y.ts` asserts the five named cursor layer kinds `aria-hidden` with **zero** tab stops in `src/components/cursor/**`, the nine decorative layer kinds by file, every full-viewport scrim's `pointer-events: none`, the belt's exactly-one head with the phase's overrides inside its brace span, `overflow-x: visible` with no `overflow-x: hidden`, the page-surface tuple at `0/0/0/0` and the `?debug=1` overlay's three readouts held at three; M-6 records the tab order nav → sections → cards → contact with **0** interactive targets below **44px** at both widths, a visible focus ring at every step and a click at the cursor's coordinates reaching the element beneath, and M-8 records `overflow-x` literally `visible` at 320/768/1440 and `scrollWidth <= 320` with the cursor mounted, the highlight active, the magnet engaged and each of the six seams sampled; `phase-08-perf.ts` parses R1–R7 out of `08-RENDERED-EVIDENCE.md` and asserts them — Lighthouse **12.8.2** per locale, INP **96 ms** from a scripted interaction trace, the handoff **minimum** frame delta **16.64 ms** against `1000 / HANDOFF_FPS_FLOOR`, the physics frame delta **16.97 ms** against `1000 / FPS_FLOOR` (**`FPS_FLOOR`'s first code consumer**), the hook's own five-invocation count with the five rows proven to resolve on the shipped DOM, the frame budget and the at-rest `will-change`; the suite is **33** probes and the canonical gate is green with the byte line unmoved at `61378 / 61440 / 62`

**Wave 6** *(blocked on Wave 5 completion)*

- [x] 08-06-PLAN.md — The 32-cell fallback ledger with no cell changed, the UI-considerations coverage ledger, the clause-level pin-amendment record and the canonical phase gate at 34 probes (wave 6) — `phase-08-fallback.ts` requires **32 named observations** in `08-RENDERED-EVIDENCE.md`, one per `(system, axis)` pair, each with the axis, the spec's cell text **verbatim** and a non-empty observed behaviour, failing **by name** on a missing pair or a misquoted cell and carrying **no** skip route; the charged declaration stays **byte-untouched** and `phase-03-fallback.ts` gains no phase-8 clause, so the 8 × 4 full-text comparison stays green and unamended (D-15); the four axes are read on a production build in four contexts — under `reducedMotion: 'reduce'` the cursor layer count is **0**, the document `cursor` is **`auto`**, **0** elements sit at an inline `opacity: 0`, the scoped inline `position`/`top`/`transform` count is **0** with the pre-existing inline `zIndex` **7** recorded as **excluded**, the rail and image slots resolve to their **identity** and `[data-handoff-darken]` children read **0** against **5**; at 390px with a coarse pointer the layer is absent, the hover moves nothing, the blur is dropped while the scrim computes `0.2562` and a tap paints **5** highlighted tiles; the `lowEnd` axis is recorded **forced** (a 1300ms main-thread block starves the shared ticker, 5 → 0); and with `javaScriptEnabled: false` the **7** shells stack statically, the rail is fully filled, the slots are unmasked and the native cursor is present. The phase's completeness statement is recorded in the same file — the UI-SPEC's §UI Considerations ledger lifted whole (**50** pairs numbered 1–50, the aggregate **row 51** as `{ statement, verification: backstop }`, all twelve **`C1`–`C12`** considerations and the **`E12`** stateless record), the `## Pin amendments` record at clause level (`phase-04-hero.ts`'s **A1–A6** with commit `6918c93`, A5 **split not deleted**; `phase-07-header.ts`'s **B1**/**B2** with commit `ebe2c8b` and **B3** untouched), and the `## Requirement closure` table with all nine ids. The plan's Rule 2 deviation makes the `cursorSystem.noJs` cell true: the capability block gains `and (scripting: enabled)`, because `cursor: none` was unconditional CSS and left a JS-disabled visitor with **no pointer at all**. The canonical gate is green at **34** probes with the byte line unmoved at `61378 / 61440 / 62`.
**UI hint**: yes
**Engineering standards**: QUALITY-04, QUALITY-05 and QUALITY-06 are delivered and verified in this phase; QUALITY-01, QUALITY-02 and QUALITY-03 remain binding (the cursor and handoff code is strict-typed, constant-driven and split into single-purpose files).

## Deferred (v2 — not phased)

Tracked in `REQUIREMENTS.md` under **v2 Requirements**; deliberately excluded from this roadmap.
`EDUC-01` (education / languages / volunteering section — needs its own design pass), `GHMT-01`
(GitHub metrics section — needs the backend `github_metrics` cache), `LIVE-01` (flip
`NEXT_PUBLIC_USE_MOCK=false` against the shipped backend), and the optional polish items
`POLISH-01` marquee band, `POLISH-02` footer motion toggle, `POLISH-03` footer live clock,
`POLISH-04` email copy-to-clipboard, `POLISH-05` image parallax.

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundations & Design System | 5/5 | Complete    | 2026-10-16 |
| 2. Typed Data Layer & API Contract | 7/7 | In Progress|  |
| 3. Motion Scaffold & Reveal Primitives | 5/5 | Complete    | 2026-10-17 |
| 4. Hero v2 & Sobre | 7/7 | In Progress|  |
| 5. Skills Physics Section | 5/5 | Complete    | 2026-10-18 |
| 6. Projetos, Experiência & Contato | 5/5 | Complete |  |
| 7. Header, i18n & Metadata | 5/5 | Complete | 2026-10-19 |
| 8. Custom Cursor, Cross-section Motion & Hardening | 5/6 | In Progress |  |
