# Phase 6: Projetos, Experiência & Contato - Context

**Gathered:** 2026-10-18
**Status:** Ready for planning
**Mode:** Smart discuss (autonomous) — all four grey areas accepted as recommended.
The user was unavailable for the acceptance pause; the orchestrator accepted every
recommended answer on the user's behalf and recorded that acceptance here.

<domain>
## Purpose

The dark project stack, the cream timeline with its scroll-linked rail, and the green
closing section plus footer complete the page's editorial arc — the full seven-section
document scrolls end to end.

These three sections are structurally simpler than the physics pile but carry the actual
career payload (4 projects, 6 roles) and the conversion surface (email + 3 actions).
Building them together finishes the content spine, which is the last thing the global
chrome in Phase 7 needs before it can read the page.

In scope: new `src/components/sections/projects.tsx` (4 stacked sticky card variants),
`src/components/sections/experience.tsx` (vertical timeline + rail fill + node states),
`src/components/sections/contact.tsx` and `src/components/sections/footer.tsx`, all
composed from shadcn primitives and fed by the Phase 2 data layer as props.

Out of scope: the remaining handoffs and `use-section-handoff.ts` (Phase 8 / MOTION-02),
the global custom cursor (Phase 8), the nav/dock rework and the Lenis `anchors`
reconciliation (Phase 7), and the 16 micro-interactions sweep (Phase 8 / MOTION-05).
</domain>

<decisions>
## Implementation Decisions

### Budget, File Layout & the Charged-Path Boundary
- **D-01:** The four new sections are **server components** at
  `src/components/sections/{projects,experience,contact,footer}.tsx`, with their client
  leaves in new **uncharged** directories (`src/components/projects/`,
  `src/components/experience/`) and their constants in section-local `*-constants.ts`
  modules. `scripts/probe/phase-03-budget.ts:65-69` charges only `src/lib/motion`,
  `src/components/motion` and `src/providers/motion-provider.tsx`, and headroom is
  **85 B** — this is the Phase 4 D-05/D-06 and Phase 5 D-01 routing.
- **D-02:** The timeline rail fill animates with **`scaleY` on a fixed-height rail**.
  `animations[experience.timelineFill].implementation` says "animate height", but `height`
  is not on `ANIMATED_PROPERTY_ALLOWLIST` (`phase-03-props.ts:65-103`), while `scaleY` is
  (`:84-85`) — and `performanceBudget.rules` requires transform/opacity/filter only and
  forbids width. If a raw `height` write is needed anywhere, it is a `style.*` write inside
  `onUpdate` with its keys held in a section-local constant (the `hero-seam.tsx`
  `style.setProperty` and Phase 5 D-06 `BOX_DRAW_ATTR_KEY` precedents), never a tween-config
  key.
- **D-03:** **No new GSAP plugin.** The card stack is CSS `position: sticky` per card plus
  one scrubbed ScrollTrigger
  (`projects.cardStack.params.implementation`); the provider's registered set stays exactly
  `{ScrollTrigger, SplitText}` (asserted by set equality in `phase-03-raf.ts`). Phase 4 D-08
  refused a 9690 B plugin for the same reason.
- **D-04:** Each section ships its **own next-intl chrome block** now
  (`projetos`/`experiencia`/`contato`/`footer` in `messages/{en,pt-BR}.json`).
  `messages/` currently holds only `hero/about/skills/header/common/navigation/navbar`, and
  Phase 4 (`about.*`) and Phase 5 (`skills.*`) each shipped their own chrome keys under
  D-06's content-vs-chrome split. Deferring all copy to Phase 7 would leave placeholder
  strings for a whole phase, and hardcoding the spec's pt-BR in components would break
  I18N-01.

### The Data Path — Props from the Server Page, No Sixth Accessor
- **D-05:** The 4 cards, 6 roles, profile and social links arrive as **props** from
  `page.tsx`'s one `await getResume()`. `src/lib/api/accessors.ts:17-51` is five
  `cache()`-wrapped, server-only projections and that surface is a frozen Phase 2 contract
  (02-CONTEXT D-16/D-21; Phase 4 D-01; `skills.tsx:17-19`). No sixth accessor, no client-side
  fetch.
- **D-06:** The Contato email comes from **`Profile.email`** — Phase 2 D-09 seeded the CV's
  real address, and `sections[contato].content.email` is the spec's `"TODO"` placeholder the
  data layer already replaced.
- **D-07:** The 3 actions' destinations come from
  `visibleSocialLinks(ResumeResponse.socialLinks)` (the filtered, `displayOrder`-sorted,
  `https:`/`mailto:`-guarded helper at `src/lib/presentation/social-links.ts:19-24`) and the
  existing `useCvDownload()` for locale→PDF. Never the spec's bare `https://github.com` /
  `https://linkedin.com` literals.
- **D-08:** The cards render the spec's tinted `imageSlot` placeholder (variant 0
  `dark@10%`, 1 `dark@18%`, 2 `white@8%`) and keep card 04's bracketed sentinel
  (`metadata.stub`, Phase 2 D-10) — `public/` has no asset and `next.config.ts` declares no
  `remotePatterns`. `next/image` is wired behind the null check **and** a same-origin
  `startsWith('/')` guard (the `about-portrait.tsx` WR-03 fix).

### The Pinned Probe Surfaces & the Page Move
- **D-09:** The three headings and the footer leave `page.tsx` into the four section
  components, amending **both** pins in the SAME commit:
  `scripts/probe/phase-03-primitives.ts:557-566`'s tuple `4/3/1/0` → `0/0/0/0` **and**
  `scripts/probe/phase-04-about.ts:384-394`'s four meta-regexes. Phase 5 amended both
  together for the `[ skills ]` move (`phase-04-about.ts:25-28` records it); amending one
  alone leaves the suite RED on a correct tree. Never loosen either.
- **D-10:** `page.tsx` invariants hold: exactly **one** `await getResume()`, the
  `<Hero … profile={profile} … socialLinks={socialLinks}>` shape
  (`phase-04-data.ts:128-137`), and the page stays a directive-free Server Component.
- **D-11:** Each section composes the existing `SplitReveal` (the **one**
  `SplitText.create` site under `src/`, pinned by `phase-03-primitives.ts:485-498`) and
  `Reveal`; the rail fill is one scrubbed ScrollTrigger. No second split site, and no more
  than the UI-SPEC's per-section trigger carve-out (the Phase 5 shell-3 precedent).
- **D-12:** The eyebrow separator `' — '` is declared once **per section file** (the
  `about.tsx:33` / `skills.tsx:32` precedent) — `phase-04-about.ts:211-217` pins
  `count(about, 'EYEBROW_SEPARATOR =') === 1` and the exact literal, so lifting it to a
  shared module would make that probe RED.

### Section Content, Choreography & Colour
- **D-13:** The card stack is CSS `position: sticky` per card inside a 960px container
  (`projects.cardStack.containerHeight`), 560px cards (`projectCard.height`,
  `--radius-project-card: 32px`), offsets `0/130/260/390px`, z-index 1-4,
  `--shadow-project-card`; reduced motion renders the spec's "simple vertical stack". The
  shell root stays **unclipped** (no `overflow-hidden`) so the sticky containing block
  survives.
- **D-14:** The timeline's scroll-derived "fill when passed" is the **runtime truth**; the
  payload's static split (first 4 `active`, last 2 `past`) is the reduced-motion/static
  fallback (`timelineFill.fallback`: "rail fully filled").
- **D-15:** The company name on cream reuses the **declared `--green-deep`**
  (`globals.css:77`) — 10.13:1 on cream, and `01-UI-SPEC.md:347` explicitly blesses it as
  "Phase 6's company-name colour". No fifth derived variable.
- **D-16:** Only the micro-interactions the phase's own criteria name land now:
  `card.hover` (y −6px, arrow fills ink, icon +4px, image 1→1.04, `pills.stagger` 0.05),
  `timeline.node.focus` (1→1.35), `email.hover` (3px→5px, 150ms), and `backToTop`
  (`lenis.scrollTo(0, 1.6s)`). `magnetic.button`, `email.copy` and the dock/language items
  stay Phase 7/8 — the full 16-row sweep is MOTION-05 / Phase 8.

### the agent's Discretion
- The module split under `src/components/projects/` and `src/components/experience/`, the
  sticky container's internal structure, the timeline node component's API, and the footer's
  layout are at the agent's discretion, subject to CONVENTIONS (a)/(c)/(e)/(f) and the
  ROADMAP success criteria.
</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/api/accessors.ts` — the five server-only, `cache()`-wrapped accessors.
- `src/lib/presentation/social-links.ts` — `visibleSocialLinks` (filtered, ordered,
  scheme-guarded).
- `src/hooks/use-cv-download.ts` — locale→PDF.
- `src/lib/mock/{projects,experiences}.ts` — the 4 cards (`metadata.variant`,
  `metadata.stub`) and the 6 roles (4 `active`, 2 `past`, the ABDOU sub-role at index 3).
- `src/components/motion/{reveal,split-reveal}.tsx` — the reveal primitives.
- `src/lib/motion/tokens.ts` — the charged constant module; `src/lib/motion/eases.ts` — the
  5-name registry.
- `src/components/sections/{section,hero,about,skills}.tsx` and
  `src/components/sections/hero-constants.ts` — the established section-local patterns.
- `src/components/skills/{skill-tile,category-pills,gravity-box}.tsx` — the most recent
  client-leaf + constants pattern.
- `src/globals.css:262-271` — already declares `--radius-project-card` 32px,
  `--radius-project-image` 16px, `--shadow-project-card`, `--radius-pill` 999px.
- `src/components/sections/section.tsx:46-62` — `relative`, **unclipped** shells with
  `min-h-svh` and inline z-index 1-7.
- `scripts/probe/` — 20 probes via `npm run probe`.

### Established Patterns
- Strict TypeScript, no `any`, no magic numbers (QUALITY-03).
- One component/concern per file; sections compose and never fetch (QUALITY-02).
- `cva` for every closed set (CONVENTIONS (a)); the z-index set is closed (CONVENTIONS (e)).
- Decorative layers `aria-hidden`; one real heading per section (QUALITY-04).
- A built-output assertion must travel with a source assertion (CONVENTIONS (f)).
- 320px is a binding width (QUALITY-05); 44px touch targets.
- Section code stays in uncharged directories rather than widening the motion ceiling.
- Content lives in the data layer; chrome lives in `messages/*` (Phase 2 D-06).

### Integration Points
- `src/app/[locale]/page.tsx` — the Server Component that awaits the aggregate once.
- `messages/{en,pt-BR}.json` — gains `projetos`/`experiencia`/`contato`/`footer` blocks.
- `docs/mockup-spec.json` — `sections[projetos|experiencia|contato|footer]`,
  `components.projectCard|timelineNode|buttons`, `data.projectCards|experiences|contact`,
  `interactionArchitecture.sectionHandoff.transitions[3]|[4]|[5]`.
- `scripts/probe/phase-03-primitives.ts` and `phase-04-about.ts` — the two pins D-09 amends.
- `src/globals.css` — the new section CSS variables (uncharged).
</code_context>

<specifics>
## Specific Ideas

- Card spec: height `560px`, radius `32px`, padding `36px clamp(20px, 3vw, 48px)`, gap
  `28px`, header = number + title + a 48px circle arrow (1.5px border), image area radius
  `16px`, 4 variants (cream/ink; green/ink title primary; card/foreground title primary;
  cream/ink title tertiary). `projects.cardStack`: containerHeight `960px`, offsets
  `0/130/260/390px`, z-index 1-4, fallback "cards in a simple vertical stack".
- Timeline spec: `timelineNode` 16px, radius 999px, `2px solid tertiary`, fillActive
  tertiary, fillPast cream; rail `2px` at `left 19px`; `timelineFill` fills tertiary
  `0% → 100%`, mockupSample `62%`, "nodes fill when passed", fallback "rail fully filled";
  6 roles, 4 `active`, 2 `past`.
- Contact/footer: `buttons` outline `1.5px currentColor` / `999px` / `min-height 44px` /
  `padding 0 22px`; solid = ink on green with primary text; text = a 3px bottom border;
  `emailHover` `3px → 5px` / `150ms`; actions = Github + Linkedin (outline) + Baixar CV
  (solid); footer = copyright, domain, `voltar ao topo ↑`, mono 13px muted.
- Handoffs in scope: `transitions[3]` (n4, projetos→experiencia) = darken 0.6 + `clip-path
  inset` unmask + last card pinned `+15%`; `[4]` (n5) = rail `62% → 100%` + last node pulse
  `1 → 1.3 → 1` (600ms); `[5]` (n6) = footer lines stagger `0.06`.
- Colour: `01-UI-SPEC.md:283` permits `--tertiary` for the timeline active node + rail fill
  and the contact solid button; `:288-289` bars it from body copy, eyebrows and hairlines.
  CONVENTIONS (b) prohibits `--muted-foreground` on cream/green and names
  `text-muted-on-cream` (8.91:1) / `text-tertiary-foreground` (5.03:1).
</specifics>

<deferred>
## Deferred Ideas

- The remaining handoffs and `src/lib/motion/use-section-handoff.ts` — Phase 8 (MOTION-02).
- The global custom cursor — Phase 8 (CURSOR-01).
- The nav/dock rework and the Lenis `anchors` reconciliation — Phase 7 (HEADER-01/HEADER-04;
  the latter is `WINDOWS.md` entry 16).
- The 16 micro-interactions sweep (`magnetic.button`, `email.copy`, dock/language) —
  Phase 8 (MOTION-05).
- The `ScrollToPlugin` for back-to-top — refused here (Phase 4 D-08 precedent); the
  `backToTop` action uses `lenis.scrollTo` instead.
</deferred>
