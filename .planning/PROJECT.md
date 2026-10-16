# portfolio-2

## What This Is

Matheus de Sousa's personal portfolio frontend — a fully dynamic, editorial-style Next.js site that showcases his work as an AI Full-Stack Engineer. Built frontend-first with a typed mock data layer that mirrors the future `portfolio-api` backend response shape, so the same components seamlessly switch to live data via a single environment flag.

## Core Value

A visually distinctive, scroll-driven portfolio that makes a strong first impression on senior/staff technical recruiters and clients — every section reads as intentional editorial design, not a template.

## Current Milestone: v1.0 Portfolio build from MockupSpec

**Goal:** Ship the full editorial, scroll-driven portfolio frontend from the approved mockup spec (`docs/mockup-spec.json`) — 7 sections plus the complete motion system — on the existing Next.js 15 scaffold, with a typed mock-data layer that mirrors the future `portfolio-api` contract.

**Target features:**
- Design system + stacked-section architecture (tokens mapped to existing CSS vars, full type scale, 56px-radius sections, grain overlay)
- Typed data layer + API contract (Profile, SocialLink, SkillCategory+Skill, Experience+ExperienceBullet, SideProject, ResumeResponse) with mock content from `../../career-ops/cv.md`
- Motion layer: Lenis scroll engine, 6 section handoffs (sticky + scrubbed ScrollTrigger), entrance sequence, SplitText reveals, complete fallback matrix
- Global context-aware custom cursor (dot + ring, inverts on light sections, i18n labels)
- Header: top nav + docked pill (Flip morph, active-section tracking, progress bar, per-background theme inversion)
- Hero v2 (3-layer masked flashlight, cursor glow + ring, socials)
- Sobre (portrait slot + scroll-driven reveals)
- Skills (dashed physics box, 27 tiles, matter-js drag/throw pile, category pills highlight tiles)
- Projetos (4 stacked sticky cards, hover details)
- Experiência (vertical timeline, scroll-linked rail fill, 6 real roles with tags)
- Contato + Footer
- i18n (en + pt-BR) for every new string
- PROJECT.md corrections (GSAP licensing, skills pile, experience layout)

**Engineering standards (binding on every phase):**
- **shadcn/ui is the component standard.** Check `src/components/ui/` (60+ primitives already installed) before writing anything new. New primitives follow the shadcn convention — `src/components/ui/`, Radix + `cva` variants + `cn()`, `asChild`/`Slot`, `data-slot` attributes — and keep `components.json` valid so `npx shadcn@latest add <x>` keeps working. Never fork a shadcn primitive into `src/components/sections/`; compose it.
- **Single responsibility.** One component per file, one reason to change. A section component renders and composes; it never fetches and renders. Data lives in hooks (`useResume`, `useProfile`, …), types live in the contract, presentation lives in components.
- **SOLID, applied not quoted.** Open/Closed through variants and props instead of editing internals; Interface Segregation through narrow prop interfaces; Dependency Inversion through components depending on contract types, never on the fetch implementation.
- **Clean code.** Strict TypeScript, no `any`, no magic numbers (every value is a design token or a named constant), small pure helpers extracted and testable, names that state intent, ESLint + Prettier clean.
- **Composition over inheritance**, colocate by feature, no god-components.

**Locked decisions:**
- Reference class: GSAP Showcase award-site patterns (Lenis + ScrollTrigger + SplitText + context-aware cursor)
- Skills pile engine: `matter-js`
- The 4 mockup-only colors (nav pill surface, nav idle text, deep green, muted-on-cream) become named variables holding the spec's exact literals — no new *palette* colours are invented (amended Phase 1, D-10..D-13)
- Domain research skipped for this milestone

## Requirements

### Validated

<!-- Shipped and confirmed valuable. -->

- ✓ Next.js 15 + React 19 + TypeScript scaffold — existing
- ✓ Tailwind CSS v4 + OkLCh color system (primary/secondary/tertiary/muted/accent CSS variables) — existing
- ✓ shadcn/ui (60+ components installed) + `components.json` CLI workflow — existing
- ✓ next-intl i18n setup with `en` and `pt-BR` message files — existing
- ✓ GSAP + Framer Motion installed; all GSAP plugins are now free (Webflow) — the paid-plugin restriction is retired
- ✓ Theme provider (light/dark) — existing, will be overridden to dark-only
- ✓ Initial Hero, Header (navbar), LoadingScreen (GSAP entrance), LanguageSwitcher — existing, will be reworked
- ✓ Approved design + motion spec — `docs/mockup-spec.json` (7 sections, 17 animations, 16 micro-interactions, 6 handoffs) with integrated mockups in `../mockups/`

### Active

<!-- Current scope. Building toward these. -->

**Foundations:**
- [ ] Token mapping + type scale + stacked-section page architecture (from `docs/mockup-spec.json`)
- [ ] Typed API contract mirroring backend entities (Profile, SocialLink, SkillCategory+Skill, Experience+ExperienceBullet, SideProject, Education, Language, Volunteering, GitHubMetric, ResumeResponse)
- [ ] Mock data layer populated with real CV content from `career-ops/cv.md`
- [ ] API client with `NEXT_PUBLIC_USE_MOCK` flag (mock now, real backend later)
- [ ] Server-first data layer with typed accessors consumed by Server Components
- [ ] Typed accessors (`getResume`, `getProfile`, `getExperiences`, etc.)
- [ ] Motion layer scaffold: Lenis provider, ease registry, reusable reveal primitives

**Sections + interaction:**
- [ ] Hero v2 — 3-layer masked flashlight, cursor glow + ring, socials
- [ ] Global custom context-aware cursor (inverts on light sections)
- [ ] Header — top nav + docked pill with Flip morph, active-section tracking, progress, theme inversion
- [ ] Sobre — portrait slot + scroll-driven text reveals
- [ ] Skills — dashed physics box, 27 tiles, matter-js drag/throw pile, category pills highlight
- [ ] Projetos — 4 stacked sticky cards with hover details
- [ ] Experiência — vertical timeline with scroll-linked rail fill
- [ ] Contato + Footer
- [ ] Section handoff choreography (6 transitions) + entrance sequence
- [ ] Micro-interactions (16 from the spec) + magnet buttons + link underlines
- [ ] Reduced-motion + mobile fallback matrix for every effect
- [ ] i18n translations (en + pt-BR) for all new sections

### Out of Scope

<!-- Explicit boundaries. Includes reasoning to prevent re-adding. -->

- Backend implementation (`portfolio-api` NestJS service) — separate sibling repo; this milestone focuses entirely on the frontend
- Real GitHub API integration — mocked until backend caches it via `github_metrics` table
- Admin UI — backend uses API key auth, no admin panel needed (manage data directly via API)
- Light mode — design language is dark-only (lusion / dennissnellenberg aesthetic). Theme provider exists but will be forced to `dark`
- Inventing new *palette* colours — must use existing OkLCh tokens in `src/globals.css`; the 4 mockup-only values live as named variables holding the spec's exact literals
- Education / Languages / Volunteering section — deferred to a later milestone; the mockup does not cover it and it needs its own design pass
- GitHub Metrics section — deferred to a later milestone (depends on the backend `github_metrics` cache anyway)
- ~~Paid GSAP plugins (SplitText, ScrollSmoother)~~ — **retired**: GSAP is 100% free, all plugins are permitted

## Context

**Design + motion spec (source of truth):** `docs/mockup-spec.json` — design tokens, type scale, page architecture, all 7 sections, 27 skill tiles with exact coordinates, 4 project card variants, 6 real experiences (pt-BR/en), 17 animations, a full `interactionArchitecture` chapter (scroll engine, handoffs, text system, cursor, drag, micro-interactions, fallback matrix, performance budget), plus divergences and open questions. Visually approved mockups live in `../mockups/`.

**Backend contract reference:** The backend (`portfolio-api`, NestJS 11 + TypeORM + PostgreSQL) has its data model documented in `../portfolio-api/docs/tasks/phase-1-entities.md` and the workspace-level `../CLAUDE.md`. TypeScript types in this frontend mirror those entities and become the contract the backend must honor when implemented.

**Real CV source:** `../../career-ops/cv.md` is the canonical resume content used to populate mock data.

**Visual references (locked direction — hybrid editorial + scroll-driven GSAP):**
- lusion.co — dark cinematic, serif/sans mix, scroll as scenes
- dennissnellenberg.com — pinned sections, horizontal scroll, marquee, magnetic cursor
- hubble.social — editorial headlines, smooth scroll
- rauno.me — surgical microinteractions
- sierra.studio — minimalism refinement
- GSAP Showcase (gsap.com/showcase) — the motion *vocabulary* for this milestone (Lenis smooth scroll, pinned/stacked handoffs, SplitText masked reveals, context-aware cursor)

**Existing code:** Brownfield project. Existing Hero, Header, LoadingScreen, and Theme provider will be reworked in later phases (Hero v2). Treat existing code as a starting point — not locked.

**Codebase mapping skipped:** User opted to skip `/gsd-map-codebase` because the structure is small, well-known, and the major components will be reworked anyway. The architecture is documented inline in this PROJECT.md and the workspace `CLAUDE.md`.

## Constraints

- **Tech stack**: Next.js 15 (App Router) + React 19 + TypeScript + Tailwind v4 — already chosen, do not swap
- **Styling**: OkLCh CSS variables only (`--primary`, `--secondary`, `--tertiary`, `--muted`, `--accent`, etc.) — no new **palette** colours. Values the approved mockup needs but the palette lacks are added as named variables holding the spec's exact literals (4 as of Phase 1: nav pill surface, nav idle text, deep green, muted-on-cream)
- **Components**: shadcn/ui is the standard — check `src/components/ui/` before building; new primitives follow the shadcn convention (Radix + `cva` + `cn`, `asChild`, `data-slot`) and keep `components.json` valid
- **Code standards**: strict TypeScript (no `any`), single-responsibility components (one per file), IO/data logic in hooks (components never fetch and render), pure helpers extracted, no magic numbers, ESLint + Prettier clean via lint-staged
- **Fonts**: Inter (sans), Source Serif 4 (serif), JetBrains Mono (mono) — already loaded, no new fonts
- **Animations**: GSAP with **all plugins free** (ScrollTrigger, SplitText, Draggable, Inertia, Flip, DrawSVG, MotionPath, ScrambleText, CustomEase) + Framer Motion; Lenis is the smooth-scroll engine; `matter-js` for the skills pile. Every effect ships with a reduced-motion and mobile fallback
- **Data fetching**: **Server-first** — Server Components fetch the aggregate and pass data down as props. No client cache library (supersedes the `@tanstack/react-query` decision on 2026-10-16: static CV content needs no client cache, and server fetching keeps data out of the client bundle)
- **i18n**: Every user-facing string in en + pt-BR — no hardcoded copy
- **Theme**: Dark-only at runtime — light mode CSS stays in `globals.css` but is unreachable via UI
- **Mock-first**: All content via API client with `NEXT_PUBLIC_USE_MOCK=true` until backend exists; types are the contract

## Key Decisions

<!-- Decisions that constrain future work. Add throughout project lifecycle. -->

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Build frontend-first with typed mock layer mirroring backend response shape | Faster iteration on the visual differentiator; types become the contract the backend must honor | — Pending |
| Server-first data fetching (RSC + pass-down props) | One request per page render; zero client cache code; keeps data out of the client bundle | — Pending (superseded the `@tanstack/react-query` decision, 2026-10-16) |
| `NEXT_PUBLIC_USE_MOCK` env flag to toggle mock vs real API | Single switch, zero refactor when backend ships | — Pending |
| Dark mode forced (no toggle in UI) | Coherent with lusion / dennissnellenberg aesthetic; reduces design surface | — Pending |
| Hybrid editorial + GSAP scroll-driven style (not pure-Sierra minimalism, not pure-awwwards showcase) | Reads as senior/staff portfolio without veering into either "designer" or "demo-reel" extremes | ✓ Good |
| Skip `/gsd-map-codebase` | Codebase is small, well-known, and major components will be reworked | ✓ Good |
| Skip the 4-researcher parallel research phase | Stack and visual direction already decided; no domain ambiguity to resolve — the approved spec supersedes discovery | ✓ Good |
| Mock data uses real CV content from `career-ops/cv.md` | Single source of truth for resume content across portfolio + CV PDF | — Pending |
| shadcn/ui is the component standard | Consistency with the 60+ primitives already installed and the `components.json` CLI workflow; avoids a parallel hand-rolled component set | ✓ Good |
| Skills pile uses `matter-js` rather than GSAP-only dragging | Real collisions and stable stacking are the point of the mockup's "empilhe"; lazy-loaded, desktop-only and paused off-screen to protect performance | ✓ Good |
| The 4 mockup-only colors become named vars holding the spec's exact literals | Fidelity to the approved mockup beat palette derivation; the constraint was amended from "no new colour variables" to "no new palette colours" (Phase 1, D-10..D-13). `photoPlaceholder` was dropped from the list — it is exactly `--card` | ✓ Good |
| GSAP plugins unlocked (all free) | Webflow made GSAP 100% free; SplitText/Draggable/Inertia/Flip remove hand-rolled split and drag code | ✓ Good |
| Lenis as the smooth-scroll engine | One RAF loop shared with the GSAP ticker; native touch scrolling preserved for accessibility and battery | ✓ Good |
| Section handoffs use sticky + scrubbed ScrollTrigger (not `pin`) | The existing −56px margin overlap and ScrollTrigger `pin` fight over spacing; sticky keeps one source of truth for layout | ✓ Good |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-10-15 — milestone v1.0 started (Portfolio build from MockupSpec)*
