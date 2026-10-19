# Requirements: portfolio-2

**Defined:** 2026-10-15
**Core Value:** A visually distinctive, scroll-driven portfolio that makes a strong first impression on senior/staff technical recruiters and clients — every section reads as intentional editorial design, not a template.

**Source of truth:** `docs/mockup-spec.json` (design tokens, page architecture, per-section specs, animation + interaction architecture, data, implementation map).

## v1 Requirements

### Foundations

- [x] **FOUND-01**: Every design token in the spec maps to a declared CSS variable — the spec's 8 base colours to the existing palette, and the 4 mockup-only values (nav pill surface, nav idle text, deep green, muted-on-cream) to named variables holding the spec's exact literals. No new *palette* colours are invented (amended in Phase 1, D-10..D-13)
- [x] **FOUND-02**: Full type scale implemented as reusable classes (display sizes, eyebrows, serif lead, body, mono)
- [x] **FOUND-03**: Page architecture is 7 stacked sections with −56px overlap, 56px top radius, and per-section z-index
- [x] **FOUND-04**: Grain overlay mounted once at the app root (feTurbulence, opacity 0.15, z-60, `pointer-events: none`)
- [x] **FOUND-05**: Dark-only at runtime — theme provider forced to dark, no theme toggle in the UI

### Data layer

- [x] **DATA-01**: Typed contract for `Profile`, `SocialLink`, `SkillCategory`, `Skill`, `Experience`, `ExperienceBullet`, `SideProject`, `ResumeResponse` — mirroring the backend entities
- [x] **DATA-02**: Mock data populated with real CV content (6 roles, 27 skills, 4 projects) sourced from `career-ops/cv.md`
- [x] **DATA-03**: API client honoring `NEXT_PUBLIC_USE_MOCK` — the same components serve mock data or the live backend
- [x] **DATA-04**: A server-first data layer plus typed accessors (`getProfile`, `getResume`, `getExperiences`, `getSkills`, `getProjects`) consumed by Server Components
- [x] **DATA-05**: Components depend on contract types, never on the fetch implementation (Dependency Inversion)

### Motion system

- [x] **MOTION-01**: Lenis and the GSAP ticker share a single RAF loop; reduced-motion destroys Lenis and falls back to native scroll
- [x] **MOTION-02**: 6 section handoffs (sticky + scrubbed ScrollTrigger, scale/blur/darken) that reverse cleanly on scroll-up
- [x] **MOTION-03**: Entrance sequence (curtain → flashlight ignite → title unmask → nav/lead stagger) plays once per session
- [x] **MOTION-04**: SplitText reveal primitives (heading lines+chars, serif accent, paragraph lines, eyebrow chars); the hero title is never split
- [x] **MOTION-05**: All 16 micro-interactions from the spec (nav underline, magnetic buttons, image unmask, card hover, pill highlight, …)
- [x] **MOTION-06**: Every effect declares its reduced-motion / mobile / low-end / no-JS behaviour and the fallback matrix is honored
- [x] **MOTION-07**: Performance budget enforced — 8ms frame target, ≤60KB motion JS, never animate width/height, blur effects desktop-only

### Custom cursor

- [ ] **CURSOR-01**: Custom cursor (dot + trailing ring) with the 7 context states and i18n labels
- [ ] **CURSOR-02**: Cursor inverts correctly over dark, green and cream backgrounds (blend-mode difference with an `elementFromPoint` fallback)
- [ ] **CURSOR-03**: Cursor mounts only on `(hover: hover) and (pointer: fine)`, never on touch devices, and is removed under reduced-motion

### Header

- [x] **HEADER-01**: Top state — `ms` logo, nav pill with 350ms sliding indicator, 4 nav items, language toggle, magnetic CV button (35%)
- [x] **HEADER-02**: Docked pill appearing after 80px of scroll via Flip (ms badge, `02 · skills` label, progress bar, CV icon)
- [x] **HEADER-03**: Active-section tracking drives the dock label and progress bar; the dock theme inverts per section background
- [x] **HEADER-04**: Anchor clicks scroll through Lenis with the −56px offset and move focus to the target heading

### Hero

- [x] **HERO-01**: Three masked flashlight layers (green base/mid, cream core) with 180/80 idle and 300/130 pointer radii
- [x] **HERO-02**: 4s idle breathing, rAF pointer tracking, and auto-drift on touch devices — delivered as a looping two-axis `x`/`y` tween; `MotionPathPlugin` is superseded (D-08) and is registered nowhere under `src/`
- [x] **HERO-03**: Cursor glow (520px at 22%) plus 28px ring; reduced-motion renders a static core with no breathing
- [x] **HERO-04**: Lead paragraph and socials (GitHub, LinkedIn) rendered from the data layer

### About

- [x] **ABOUT-01**: Sobre section with eyebrow (01) and display heading featuring the serif italic accent
- [x] **ABOUT-02**: Portrait rendered via `next/image`, with the dashed placeholder style as its empty/loading state
- [x] **ABOUT-03**: Scroll-driven reveals for the paragraphs and the photo
- [x] **ABOUT-04**: "Ver experiência" CTA targeting `#experiencia`

### Skills

- [x] **SKILLS-01**: Green section — eyebrow (02), 6 category pills, hint line, and the dashed physics box with a DrawSVG draw-in
- [x] **SKILLS-02**: 27 tiles rendered from the data layer with monochrome Simple Icons SVGs using `currentColor` (no brand colors)
- [x] **SKILLS-03**: matter-js pile — gravity, real collisions, drag and throw, with bounds derived from the box rect
- [x] **SKILLS-04**: Engine lifecycle — lazy-loaded, desktop-only, paused while off-screen or the tab is hidden, destroyed on unmount
- [x] **SKILLS-05**: Category pills highlight matching tiles and dim the others to 40% (bodies are never removed)
- [x] **SKILLS-06**: Static fallback uses the deterministic rest positions with tap-to-highlight
- [x] **SKILLS-07**: A visually hidden text list carries the same skills for screen readers (tiles are `aria-hidden`)

### Projects

- [x] **PROJ-01**: Dark section — eyebrow (03), "Selected Projects" with serif italic, and the year range
- [x] **PROJ-02**: 4 stacked sticky cards (560px, 32px radius) rising over each other, using the 4 colour variants
- [x] **PROJ-03**: Card anatomy — number, title, arrow circle, serif description, 3 tech pills, image via `next/image`
- [x] **PROJ-04**: Hover details — card lift, arrow fill, image scale, and pill stagger

### Experience

- [x] **EXP-01**: Cream section — eyebrow (04), serif italic heading, hint line
- [x] **EXP-02**: Vertical timeline with the 6 real roles (pt-BR + en), tags, and the ABDOU sub-role
- [x] **EXP-03**: Scroll-linked rail fill (scrubbed) plus node states (active green / past cream) and entry reveals

### Contact

- [x] **CONTACT-01**: Green section — eyebrow (05), "vamos conversar?" with serif italic
- [x] **CONTACT-02**: Large email link (3px underline) plus 3 actions (GitHub, LinkedIn, Baixar CV)
- [x] **CONTACT-03**: Footer with copyright, domain, and back-to-top scrolling via Lenis

### Internationalization

- [x] **I18N-01**: Every new string lives in `messages/en.json` and `messages/pt-BR.json` — no hardcoded copy
- [x] **I18N-02**: Nav labels, cursor labels, and dock labels are localized
- [x] **I18N-03**: The language toggle switches locale client-side with the Flip pill animation

### Engineering standards

- [x] **QUALITY-01**: New primitives follow the shadcn convention (`src/components/ui/`, cva + `cn` + `asChild` + `data-slot`) and `components.json` stays valid for the CLI
- [x] **QUALITY-02**: Single responsibility — one component per file; section components compose and never fetch
- [x] **QUALITY-03**: Strict TypeScript, no `any`, no magic numbers; `next lint` and `tsc --noEmit` are green on every commit
- [ ] **QUALITY-04**: Accessibility — semantic headings per section, decorative layers `aria-hidden`, 44px targets, keyboard-reachable nav and cards, visible focus
- [ ] **QUALITY-05**: Responsive — no horizontal overflow at 320px and headings never collide with the timeline rail
- [ ] **QUALITY-06**: Performance — LCP < 2.0s, CLS < 0.05, INP < 200ms; physics holds ≥45fps under 4× CPU throttle

### SEO

- [x] **SEO-01**: Per-locale metadata (title, description, OG image) refreshed to the AI Full-Stack positioning

## v2 Requirements

Deferred to a future release. Tracked but not in the current roadmap.

### Deferred sections

- **EDUC-01**: Education, languages and volunteering section (not covered by the mockup — needs its own design pass)
- **GHMT-01**: GitHub metrics section (contribution heatmap, top languages) — also depends on the backend `github_metrics` cache

### Live data

- **LIVE-01**: Switch `NEXT_PUBLIC_USE_MOCK=false` against the live `portfolio-api` once the backend ships

### Optional polish (approved as ideas, deferred)

- **POLISH-01**: Marquee band — thin scrolling mono strip between two sections
- **POLISH-02**: Footer motion toggle — force/disable the whole motion layer, persisted in localStorage
- **POLISH-03**: Footer live clock (America/São_Paulo, tabular numerals)
- **POLISH-04**: Email copy-to-clipboard with a "copiado ✓" toast
- **POLISH-05**: Image parallax — portrait and project images drift against the scroll

## Out of Scope

| Feature | Reason |
|---------|--------|
| Backend implementation (`portfolio-api` NestJS service) | Separate sibling repo; this milestone is frontend-only |
| Real GitHub API integration | Mocked until the backend caches it via the `github_metrics` table |
| Admin UI | Backend uses API-key auth; data is managed through the API directly |
| Light mode | The design language is dark-only; the light CSS stays but is unreachable |
| New colour variables | Must use the existing OkLCh tokens; mockup-only values are derived from them |
| Paid GSAP licensing concerns | Retired — GSAP is 100% free, so SplitText/Draggable/Inertia/Flip are all permitted |
| Infinite marquee strip for skills | Superseded by the physics pile in the approved spec |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| FOUND-01 | Phase 1 | Complete |
| FOUND-02 | Phase 1 | Complete |
| FOUND-03 | Phase 1 | Complete |
| FOUND-04 | Phase 1 | Complete |
| FOUND-05 | Phase 1 | Complete |
| DATA-01 | Phase 2 | Complete |
| DATA-02 | Phase 2 | Complete |
| DATA-03 | Phase 2 | Complete |
| DATA-04 | Phase 2 | Complete |
| DATA-05 | Phase 2 | Complete |
| MOTION-01 | Phase 3 | Complete |
| MOTION-02 | Phase 8 | Complete (08-02) |
| MOTION-03 | Phase 4 | Complete |
| MOTION-04 | Phase 3 | Complete |
| MOTION-05 | Phase 8 | Complete |
| MOTION-06 | Phase 8 | Complete |
| MOTION-07 | Phase 3 | Complete |
| CURSOR-01 | Phase 8 | Pending |
| CURSOR-02 | Phase 8 | Pending |
| CURSOR-03 | Phase 8 | Pending |
| HEADER-01 | Phase 7 | Complete |
| HEADER-02 | Phase 7 | Complete |
| HEADER-03 | Phase 7 | Complete |
| HEADER-04 | Phase 7 | Complete |
| HERO-01 | Phase 4 | Complete |
| HERO-02 | Phase 4 | Complete |
| HERO-03 | Phase 4 | Complete |
| HERO-04 | Phase 4 | Complete |
| ABOUT-01 | Phase 4 | Complete |
| ABOUT-02 | Phase 4 | Complete |
| ABOUT-03 | Phase 4 | Complete |
| ABOUT-04 | Phase 4 | Complete |
| SKILLS-01 | Phase 5 | Complete |
| SKILLS-02 | Phase 5 | Complete |
| SKILLS-03 | Phase 5 | Complete |
| SKILLS-04 | Phase 5 | Complete |
| SKILLS-05 | Phase 5 | Complete |
| SKILLS-06 | Phase 5 | Complete |
| SKILLS-07 | Phase 5 | Complete |
| PROJ-01 | Phase 6 | Complete |
| PROJ-02 | Phase 6 | Complete |
| PROJ-03 | Phase 6 | Complete |
| PROJ-04 | Phase 6 | Complete |
| EXP-01 | Phase 6 | Complete |
| EXP-02 | Phase 6 | Complete |
| EXP-03 | Phase 6 | Complete |
| CONTACT-01 | Phase 6 | Complete |
| CONTACT-02 | Phase 6 | Complete |
| CONTACT-03 | Phase 6 | Complete |
| I18N-01 | Phase 7 | Complete |
| I18N-02 | Phase 7 | Complete |
| I18N-03 | Phase 7 | Complete |
| QUALITY-01 | Phase 1 | Complete |
| QUALITY-02 | Phase 2 | Complete |
| QUALITY-03 | Phase 1 | Complete |
| QUALITY-04 | Phase 8 | Pending |
| QUALITY-05 | Phase 8 | Pending |
| QUALITY-06 | Phase 8 | Pending |
| SEO-01 | Phase 7 | Complete |

**Coverage:**

- v1 requirements: 59 total
- Mapped to phases: 59
- Unmapped: 0 ✓

---
*Requirements defined: 2026-10-15*
*Last updated: 2026-10-16 after Phase 1 plan 01-05 gap closure (FOUND-01, FOUND-03, FOUND-04, QUALITY-03)*
