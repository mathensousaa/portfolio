# Phase 6: Projetos, Experiência & Contato - Pattern Map

**Mapped:** 2026-10-18
**Files analyzed:** 27 (16 new source, 4 new probes, 7 modified/amended)
**Analogs found:** 27 / 27 — but **five of them are composite or partial**, and four surfaces have **no structural analog at all** (see `## No Analog Found`).

> **Architecture note (this phase adds no tier — it is the third composition phase).**
> Phase 1 built the 7 shells + tokens + type scale; Phase 2 the typed data layer; Phase 3 the motion
> layer (one Lenis engine on one `gsap.ticker`, the 5-name ease registry, the two reveal primitives);
> Phase 4 the first composition (server section → client leaf → section-local constants); Phase 5 the
> first engine host. **Phase 6 adds no shape that Phases 4 and 5 did not already establish** — it is
> the same server-section / client-leaf / section-local-constants triad, applied four more times, plus
> two new *mechanics* (CSS `position: sticky` and a `scaleY` scrub) that have no in-repo precedent.
>
> | Tier | Files | Marker | Analog family |
> |------|-------|--------|---------------|
> | **Server section** | `sections/{projects,experience,contact,footer}.tsx` (new ×4) | none | `about.tsx`, `skills.tsx`, `hero.tsx`, `section.tsx`, `page.tsx` |
> | **Client leaf, section-local** | `projects/project-stack.tsx`, `experience/timeline.tsx`, `sections/{contact-cv-action,back-to-top}.tsx`, `projects/project-image-slot.tsx` (new ×5) | `'use client'` | `gravity-box.tsx`, `hero-seam.tsx`, `hero-flashlight.tsx`, `about-cta.tsx`, `about-portrait.tsx`, `debug-overlay.tsx` |
> | **`cva` leaf components** | `projects/{project-card,card-pill}.tsx`, `experience/timeline-node.tsx` (new ×3) | none (directive-free) | `skill-tile.tsx` (cva), `split-reveal.tsx` (closed set), `badge.tsx`, `button.tsx`, `category-pills.tsx` |
> | **Directive-free presentational leaf** | `projects/card-arrow.tsx`, `experience/timeline-entry.tsx` (new ×2) | none | `skill-tile.tsx`, `hero.tsx:70-84` |
> | **Section-local constants** | `projects/projects-constants.ts`, `experience/experience-constants.ts`, `sections/{contact,footer}-constants.ts` (new ×4) | none | `skills-constants.ts`, `hero-constants.ts` |
> | **Build / tooling** | `scripts/probe/phase-06-{projects,timeline,contact,a11y}.ts`, `run.cjs`, `tsconfig.probe.json`, the two amended pins | `run()` export | `phase-05-pile.ts`, `phase-04-about.ts`, `phase-03-primitives.ts` |
>
> **Three directory facts.** `src/components/projects/` and `src/components/experience/` **do not
> exist yet** (verified: `git ls-files` returns nothing for any path under either). Both are new
> siblings of `sections/` and, like `sections/`, sit **outside** the budget probe's three charged
> paths (`phase-03-budget.ts:65-69`) — which is exactly why D-01 routes the leaves and the constants
> there. `src/components/sections/` already holds the four new server sections' siblings.
>
> **The deliberate anti-analogs** are two, and both are named in the repo's own source:
> (1) `entrance-screen.tsx`'s raw `useEffect` + `gsap.to` with no autorevert — `reveal.tsx:33-39`
> says verbatim *"That is the shape this phase replaces, not one to copy forward"*;
> (2) `ScrollTrigger` `pin: true` for a stacked deck — `hero-seam.tsx:25-26` and
> `mechanics.implementationChoice` both record that a pin fights the −56px CSS overlap, which is why
> D-03 chooses CSS `position: sticky`. **Never wrap `<ProjectStack>` in `Reveal`** (Pitfall 2).
>
> **Verified absences (the `## No Analog Found` evidence), each re-measured this session:**
> `position: sticky` → **0 real usages** across `src/` (the single grep hit is the *prose* at
> `hero-seam.tsx:27`, "it would break the sticky containing block" — no CSS rule, no class);
> `scaleY` → **0** matches across `src/`; `<ol` / `<dl` / `<dt` / `<dd` → **0** matches across
> `src/**/*.tsx`; `@/components/ui/card` imported from outside `src/components/ui/` → **0**;
> `text-email-link` consumed by a component → **0** (only its `@utility` declaration at
> `globals.css:440` and its safelist entry at `:492`); `IntersectionObserver` → 1
> (`number-ticker.tsx:33`); `scrub` → 1 real config site (`hero-seam.tsx:90` via `SEAM.scrubS`,
> declared at `tokens.ts:163`); `lenis.scrollTo` → 1 (`about-cta.tsx:36`);
> `ScrollTrigger.create(` → 1 (`gravity-box.tsx:865`); `startsWith('https:')` → 1
> (`social-links.ts:22`, the only scheme guard in the tree).

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/components/sections/projects.tsx` **(new)** | component (server section) | request-response (props in) | `src/components/sections/about.tsx:35-98` + `skills.tsx:67-91` + `page.tsx:34-40` | **exact** |
| `src/components/sections/experience.tsx` **(new)** | component (server section) | request-response | `about.tsx:35-98` + `skills.tsx:67-91` + `page.tsx:41-47` | **exact** |
| `src/components/sections/contact.tsx` **(new)** | component (server section) | request-response | `about.tsx:46-96` (eyebrow→heading→leaves) + `hero.tsx:68-87` (data-map render) | **exact** |
| `src/components/sections/footer.tsx` **(new)** | component (server section) | request-response (no data) | `page.tsx:55-63` (the current `<footer>`) + `about.tsx:46-56` | **exact** |
| `src/components/projects/project-stack.tsx` **(new)** | component (client leaf) | event-driven (one `ScrollTrigger`, DOM queries) | `gravity-box.tsx:826-889` + `hero-flashlight.tsx:291-299` (children verbatim) | **role-match (composite)** |
| `src/components/projects/project-card.tsx` **(new)** | component (`cva` leaf, directive-free) | transform (static render) | `skill-tile.tsx:22-81` (closed fill map) + `split-reveal.tsx:75-86` | **role-match** |
| `src/components/projects/card-arrow.tsx` **(new)** | component (directive-free leaf) | request-response (anchor) | `about-cta.tsx:43-52` (the outline anchor) + `hero.tsx:70-84` (conditional element) | **role-match** |
| `src/components/projects/card-pill.tsx` **(new)** | component (directive-free leaf) | transform | `category-pills.tsx:67-84` (**exact** `badgeVariants` composition) | **exact** |
| `src/components/projects/project-image-slot.tsx` **(new)** | component (client leaf) | file-I/O (image load/error) | `src/components/sections/about-portrait.tsx:32-96` | **exact** |
| `src/components/projects/projects-constants.ts` **(new)** | config (constants) | transform (static) | `src/components/skills/skills-constants.ts:1-175` + `sections/hero-constants.ts:1-102` | **exact** |
| `src/components/experience/timeline.tsx` **(new)** | component (client leaf) | event-driven (one scrubbed `ScrollTrigger` → fill + nodes + entries) | `hero-seam.tsx:62-152` (the scrubbed timeline) + `gravity-box.tsx:826-889` | **role-match (composite)** |
| `src/components/experience/timeline-node.tsx` **(new)** | component (`cva` leaf, directive-free) | transform | `skill-tile.tsx:22-34` (a small closed `cva` set) | **exact** |
| `src/components/experience/timeline-entry.tsx` **(new)** | component (directive-free leaf) | transform (props → markup) | `skill-tile.tsx:40-79` + `hero.tsx:70-84` | **partial — see `## No Analog Found`** |
| `src/components/experience/experience-constants.ts` **(new)** | config (constants) | transform | `skills-constants.ts:1-175` | **exact** |
| `src/components/sections/contact-cv-action.tsx` **(new)** | component (client leaf) | event-driven (click) | `download-cv-button.tsx:1-22` | **exact (with a named divergence)** |
| `src/components/sections/back-to-top.tsx` **(new)** | component (client leaf) | event-driven (click → engine scroll) | `src/components/sections/about-cta.tsx:29-52` | **exact** |
| `src/components/sections/contact-constants.ts` **(new)** | config (constants) | transform | `hero-constants.ts:1-102` | **exact** |
| `src/components/sections/footer-constants.ts` **(new)** | config (constants) | transform | `hero-constants.ts:1-102` | **exact** |
| `src/app/[locale]/page.tsx` **(modify)** | route / page | request-response | itself `:1-66` | exact |
| `src/globals.css` **(modify)** | config (stylesheet) | — | itself `:255-326` + `:440-447` | exact |
| `messages/en.json` / `messages/pt-BR.json` **(modify)** | config (i18n) | transform | itself `:14-31` | exact |
| `scripts/probe/phase-06-projects.ts` **(new)** | test (probe) | file-I/O | `scripts/probe/phase-05-pile.ts:1-379` | **exact** |
| `scripts/probe/phase-06-timeline.ts` **(new)** | test (probe) | file-I/O | `phase-05-pile.ts:1-379` + `phase-04-about.ts:370-405` | **exact** |
| `scripts/probe/phase-06-contact.ts` **(new)** | test (probe) | file-I/O | `phase-04-about.ts:1-50, 480-506` | **exact** |
| `scripts/probe/phase-06-a11y.ts` **(new)** | test (probe) | file-I/O | `scripts/probe/phase-05-a11y.ts` (whole) | **exact** |
| `scripts/probe/run.cjs` **(modify — append)** | test (harness) | file-I/O | itself `:50-88` | exact |
| `tsconfig.probe.json` **(modify)** | config (compile) | — | itself `:20-25` | exact |
| `scripts/probe/phase-03-primitives.ts` **(amend A1)** | test (probe) | file-I/O | itself `:542-566` + `:581-583` | exact |
| `scripts/probe/phase-04-about.ts` **(amend A2)** | test (probe) | file-I/O | itself `:25-28`, `:382-394`, `:500-505` | exact |

### Corrections to the known-target-files list

| Claim in the handoff | Correction | Source |
|---|---|---|
| `src/components/projects/project-card.tsx` + `projects-constants.ts` | **Confirmed new**, but incomplete: the UI-SPEC's file table names **six** modules under `src/components/projects/` — `project-stack.tsx`, `project-card.tsx`, `card-arrow.tsx`, `card-pill.tsx`, `project-image-slot.tsx`, `projects-constants.ts`. There is **no** `project-stack-constants.ts` (the constants are one module) | `06-UI-SPEC.md:124-129`; `git ls-files -- src/components/projects` → empty |
| `src/components/experience/timeline.tsx` + `timeline-node.tsx` + `experience-constants.ts` | **Confirmed new**, but incomplete: the UI-SPEC names a **fourth** file — `timeline-entry.tsx` (one role + the ABDOU sub-role). Missing from the handoff list | `06-UI-SPEC.md:130-133`; `git ls-files -- src/components/experience` → empty |
| `src/components/sections/contact-constants.ts`, `footer-constants.ts` | **Confirmed new**, but incomplete: the UI-SPEC also names two **client leaves** under `sections/` — `contact-cv-action.tsx` and `back-to-top.tsx`. Both are missing from the handoff list | `06-UI-SPEC.md:134-137`; `git ls-files` empty for all four |
| `src/components/sections/{projects,experience,contact,footer}.tsx` | **Confirmed NEW FILES.** None exists today (verified: `git ls-files -- <path>` → empty for all four). The `[ projetos ]` / `[ experiencia ]` / `[ contato ]` placeholders are inline at `src/app/[locale]/page.tsx:34-54` and the footer block at `:55-63` | `git ls-files` empty; `page.tsx:34-63`; `06-UI-SPEC.md:120-123` |
| `src/components/sections/projects.tsx` etc. as "server sections" | **Confirmed directive-free.** `phase-04-data.ts:140-144` asserts `page.tsx` carries no client directive; the four sections are Server Components and none may carry `'use client'` (the client leaves are their grandchildren) | `06-RESEARCH.md:840-843`; `skills.tsx:1` / `about.tsx:1` carry no directive |
| `messages/{en,pt-BR}.json` (edit) | **Confirmed**, with one reading to record: D-04 names `projetos`/`experiencia`/`contato`; the UI-SPEC and the tree convention both say **English** (`projects`/`experience`/`contact`/`footer`). RESEARCH Open Question 1 resolves it to English; the plan must record the reading | `06-RESEARCH.md:1194-1197`; `messages/en.json:7-31` (all English namespaces) |
| `src/globals.css` (edit) | **Confirmed**, and it is an **uncharged** edit — every §3a value lands here, no `--shadow-*` and no new palette colour | `06-UI-SPEC.md:169-215`; `globals.css:255-326` |
| `scripts/probe/phase-06-*.ts` + `run.cjs`, `tsconfig.probe.json` | **Confirmed.** The four labels are `projects`, `timeline`, `contact`, `a11y`; `run.cjs`'s `PROBES` array goes 20 → 24 (**append, never replace**); `tsconfig.probe.json`'s `include` gains the **four** constants modules | `06-RESEARCH.md:1208-1210`; `run.cjs:82-87`; `tsconfig.probe.json:20-25` |
| `scripts/probe/phase-03-primitives.ts` and `phase-04-about.ts` (the two amended pins) | **Confirmed** — and they are **mutually constraining**: A2 asserts A1's own literals by regex, so both must move in the **same commit** as the `page.tsx` move (D-09) | `phase-03-primitives.ts:557-566`; `phase-04-about.ts:384-394`; `06-RESEARCH.md:240` |
| — | **Missing from the handoff list:** `.planning/phases/06-projetos-experi-ncia-contato/06-budget-baseline.txt` (the phase-start byte line, the `05-budget-baseline.txt` precedent) and `06-RENDERED-EVIDENCE.md` (R-1…R-8) | `06-VALIDATION.md:272-276` |

---

## Pattern Assignments

### `src/components/sections/projects.tsx` / `experience.tsx` / `contact.tsx` / `footer.tsx` (server sections, request-response) — NEW ×4

**Analog (composite):** `src/components/sections/about.tsx:1-56` — the repo's canonical
directive-free section that owns its own eyebrow, `<h2>` and reveals — plus `skills.tsx:67-114` (the
"server section composed from server props into a client leaf" shape) and the exact markup being moved
out of `page.tsx:34-63`.

**The section skeleton — directive-free, owns the eyebrow + `<h2>`, composes a client leaf**
(`about.tsx:1-56`, abridged):
```tsx
import { useTranslations } from 'next-intl'

import { Reveal } from '@/components/motion/reveal'
import { SplitReveal } from '@/components/motion/split-reveal'
import { AboutCta } from '@/components/sections/about-cta'
import { SOBRE_REVEAL } from '@/components/sections/hero-constants'

/**
 * The Sobre section's content — a directive-free Server Component that owns its own reveals.
 *
 * It renders the shell's *content*, not the shell: `src/app/[locale]/page.tsx` still wraps it in
 * `<Section index={2}>`, which is the single source of the `-56px` overlap, the 56px top radius and
 * the shell's z-index (do not re-implement that primitive here).
 */

/**
 * The locked eyebrow separator: space, em dash, space.
 *
 * Declared once, never inline — the UI-SPEC §Copywriting Contract fixes the literal, and a second
 * copy would be the drift this constant exists to prevent.
 */
export const EYEBROW_SEPARATOR = ' — '

export function About({ avatarUrl }: { avatarUrl: string | null }) {
  const t = useTranslations('about')

  return (
    <>
      {/* The spec's `sections[sobre].index` literal, the locked separator, then the localized word.
          The eyebrow is a `<p>`, never a heading, so Sobre carries exactly one heading (ABOUT-01). */}
      <p className="text-eyebrow text-muted-foreground">{`01${EYEBROW_SEPARATOR}${t('eyebrow')}`}</p>
      <SplitReveal variant="heading">
        <h2 id="sobre-heading" className="text-section-display-xl text-foreground">
          {t('heading')}{' '}
          <span className="font-serif text-tertiary italic">{t('headingAccent')}</span>
        </h2>
      </SplitReveal>
      {/* …the section's own content… */}
    </>
  )
}
```
> **The five facts to carry over verbatim.**
> (1) **Directive-free.** No `'use client'` — `phase-04-data.ts:140-144` asserts the page gains none,
> and the client leaves are grandchildren, never the section itself.
> (2) **The section renders the shell's *content*, not the shell.** `page.tsx` still wraps it in
> `<Section index={4..7}>`; `section.tsx:46-62` remains the single source of the −56px overlap
> (`mt-[var(--section-overlap)]`, **a margin — never a transform**, which is what preserves the sticky
> containing block D-13 depends on), the 56px top radius and the inline `zIndex`. **Do not
> re-implement that primitive.**
> (3) **The eyebrow is a `<p>`, never a heading** — each section carries exactly one `<h2>`, and
> `phase-06-a11y` asserts it (A2/A1).
> (4) **`EYEBROW_SEPARATOR = ' — '` is declared once *per section file*, never lifted to a shared
> module.** `phase-04-about.ts:211-217` pins `count(about, 'EYEBROW_SEPARATOR =') === 1` **and** the
> exact literal in `about.tsx`; a shared module does not make that RED, but D-12's per-file rule is
> what the new probes mirror. Each of the four sections declares **its own** copy.
> (5) **`useTranslations('<namespace>')`** — the namespace is the English section name
> (`projects` / `experience` / `contact` / `footer`), per RESEARCH Open Question 1.

**The "props in, data mapped, one client leaf out" shape** (`skills.tsx:34-45, 67-91`, abridged):
```tsx
export function Skills({ skillCategories }: { skillCategories: SkillCategory[] }) {
  const t = useTranslations('skills')
  const skills = skillCategories.flatMap((c) => c.skills).sort((a, b) => a.displayOrder - b.displayOrder)

  return (
    <>
      <p className="text-eyebrow text-tertiary-foreground">{`02${EYEBROW_SEPARATOR}${t('eyebrow')}`}</p>
      <SplitReveal variant="heading">
        <h2 id="skills-heading" className="text-section-display-xl text-tertiary-foreground">
          {t('heading')}{' '}
          {/* Skills has no `accent` key in the spec, so the serif italic accent takes no colour change. */}
          <span className="font-serif italic">{t('headingAccent')}</span>
        </h2>
      </SplitReveal>

      <GravityBox tiles={tiles} categories={categoryGroups} />

      {/* The `data-hint` attribute is the **one** hook the client island needs to reach this node:
          the hint is a sibling of the leaf's root, so `gravity-box.tsx` resolves it with
          `document.querySelector`. The attribute is unique in the tree. */}
      <p className="text-serif-lead text-tertiary-foreground" data-hint>
        {t('hint')}
      </p>
    </>
  )
}
```
> **Apply:** `Projects` takes `projects: SideProject[]`; `Experience` takes
> `experiences: Experience[]`; `Contact` takes `{ email, socialLinks }`; `Footer` takes nothing.
> Each renders its eyebrow `<p>` → `SplitReveal variant="heading"` → `<h2 id="<section>-heading">` →
> its meta/hint line → its client leaf. **The `heading` + `headingAccent` split** is the exact
> composition: the accent `<span className="font-serif italic">` (plus `text-tertiary` where the
> spec's `heading.accent` is `tertiary` — Projetos and Experiência only, **not** Contato, whose
> `sections[5].heading` carries no `accent` key).
>
> **The eyebrow index literal is not chrome:** the `03` / `04` / `05` prefix is the spec's
> `sections[].index`, interpolated with the separator and the localized word — the same
> `{`01${EYEBROW_SEPARATOR}${t('eyebrow')}`}` template `about.tsx:50` uses.

**The exact markup that moves out of `page.tsx`** (`page.tsx:34-63`):
```tsx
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
```
> **Apply:** each `<h2 id="…-heading">` element is **kept** — the string and the class change
> **together** (`01-UI-SPEC.md:572-574`), and the element is never deleted. `page.tsx` becomes
> `<Section index={4}><Projects projects={projects} /></Section>` etc., and **`footer.tsx` owns the
> `<footer>` element** (RESEARCH Open Question 5: it matches `about.tsx`/`skills.tsx`, which own their
> own content). `SplitReveal` then becomes an **unused import** in `page.tsx` — remove it.
> **This is the A1/A2 amendment trigger.**

---

### `src/components/projects/project-stack.tsx` (client leaf, event-driven) — NEW

**Analog (composite):** `src/components/skills/gravity-box.tsx:826-889` — the repo's one
`ScrollTrigger.create` call site, with its `onEnter` and its symmetric teardown — plus
`hero-flashlight.tsx:291-299` (the leaf that renders `children` verbatim) and `skills.tsx:89-91`
(the `data-*` DOM-query hook that crosses the server/client boundary).

**The leaf that renders `children` verbatim** (`hero-flashlight.tsx:291-299`):
```tsx
  return (
    <div
      ref={boxRef}
      data-hero-title-box
      className="relative w-full md:mb-[var(--hero-title-offset)]"
    >
      {children}
    </div>
  )
```
> **This is the shape the UI-SPEC mandates for `project-stack.tsx`** (`06-UI-SPEC.md:124`: *"Renders
> its `children` verbatim so the server-rendered cards never enter the client module graph"*).
> `projects.tsx` renders the four `<ProjectCard>` elements as `children`; the leaf holds only the
> container, the one trigger and the `querySelectorAll('[data-project-card]')` that reaches them.
> `reveal.tsx:41-47` states the doctrine: *"`children` render verbatim, so a Server Component's
> already-rendered heading passes through without entering the client module graph."*

**The one-trigger shape, with `onEnter` and the symmetric teardown** (`gravity-box.tsx:826-889`, abridged):
```tsx
  useGSAP(
    () => {
      // The guard sits before anything is created, so a reduced-motion visitor gets no trigger and
      // no tween: the server's drawn box is the state they keep.
      if (reducedMotion) return
      const box = boxRef.current
      if (!box) return

      const revealRect = box.querySelector<SVGRectElement>('[data-box-reveal]')
      if (!revealRect) return

      const trigger = ScrollTrigger.create({
        trigger: box,
        start: BOX_DRAW_TRIGGER.start,
        once: BOX_DRAW_TRIGGER.once,
        onEnter: () => {
          box.style.willChange = WILL_CHANGE_DURING_TWEEN
          gsap.fromTo(revealRect, fromVars, toVars)
        },
      })

      return () => {
        trigger.kill()
        box.style.willChange = ''
      }
    },
    { scope: rootRef, dependencies: [reducedMotion], revertOnUpdate: true },
  )
```
> **Apply (PROJ-04, `STACK_REVEAL_TRIGGER`):** the trigger is `{ start: 'top 82%', once: true }`
> (`REVEAL_DEFAULTS.threshold` = 82), it targets the stack container, and its `onEnter` builds the
> pill-stagger timeline — **one** `gsap.timeline` over the four cards' three pills each, `stagger`
> 0.05, `y: 10`, `opacity: 0→1`, `ease: EASES[PILL_STAGGER.ease].gsap`. **No `scrub`, no `pin`, and
> the trigger never touches a card's `top` or `transform`** — the pinning is 100% CSS (D-03).
> **The count clause `phase-05-pile.ts:423-427` is the precedent for the probe's own
> `count(leaf, 'ScrollTrigger.create(') === 1`.**
>
> **Two prohibitions, each with a probe behind it.** (1) **No `ScrollTrigger.refresh()`** — the
> provider owns the refresh policy (`hero-seam.tsx:22-24`; `phase-03-raf.ts` asserts the call appears
> exactly once, in the provider). (2) **No `overflow-hidden`** on the container — it would kill the
> sticky containing block (D-13, `CONVENTIONS.md:40`).
>
> **The reduced-motion guard sits *before* anything is created** — that is what makes A13 ("no
> `prefers-reduced-motion` state leaves anything hidden") a property of the file rather than of each
> call site. `usePrefersReducedMotion()` is the **only** reduced-motion reader
> (`motion-provider.tsx:92-94`); the leaf opens no `matchMedia` of its own.
>
> **`WILL_CHANGE_DURING_TWEEN` for the tween's duration only, cleared on complete *and* on interrupt**
> — the `reveal.tsx:94-106` triple, not a bare `onComplete`.

---

### `src/components/experience/timeline.tsx` (client leaf, scrubbed ScrollTrigger) — NEW

**Analog (composite):** `src/components/sections/hero-seam.tsx:62-152` — the repo's one **scrubbed**
`ScrollTrigger` driving more than one thing, including a raw `style.setProperty` write inside
`onUpdate` — plus `gravity-box.tsx:826-889` for the guard/teardown shape and `skills.tsx:89-91` for
the `data-*` hook.

**The scrubbed timeline with an `onUpdate` that drives a second thing** (`hero-seam.tsx:85-146`, abridged):
```tsx
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: `+=${SEAM.scrollSpanVh}%`,
          scrub: SEAM.scrubS,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (!titleBox) return
            // 1 -> SEAM.flashlightCollapseTo as the hero yields. A raw write: the flashlight leaf
            // reads it back off this element's inline style on every ticker frame.
            titleBox.style.setProperty(
              HERO_COLLAPSE_VAR,
              String(1 - self.progress * (1 - SEAM.flashlightCollapseTo)),
            )
          },
        },
      })

      // Layers first: the scroll cue fades, then the lead and socials, before the scale begins.
      if (cue) {
        timeline.to(cue, { autoAlpha: 0, duration: SEAM.layersStaggerS })
      }
      const layers = [lead, socials].filter((element): element is HTMLElement => element !== null)
      if (layers.length > 0) {
        timeline.to(layers, { autoAlpha: 0, stagger: SEAM.layersStaggerS }, '<')
      }

      const blurFilter = blurPermitted ? `blur(${SEAM.blurToPx}px)` : 'none'

      timeline.to(hero, {
        scale: SEAM.containerScaleTo,
        y: SEAM.yPx,
        transformOrigin: SEAM.transformOrigin,
        filter: blurFilter,
      })

      if (darken) {
        timeline.fromTo(darken, { opacity: 0 }, { opacity: SEAM.darkenTo }, '<')
      }
```
> **Four facts to carry over.**
> (1) **`scrub` makes it inherently reversible** — no `toggleActions` play/reverse pair, which is
> exactly ROADMAP criterion 4 ("reversing cleanly on scroll-up").
> (2) **The `onUpdate` drives a second effect from the same trigger** — the seam writes a CSS variable;
> Phase 6 writes each node's `dataset.state` and the in-view focus. **One trigger, many outcomes** —
> this is the shape that satisfies `mechanics.transitionBudget` ("one ScrollTrigger per section").
> (3) **The raw `style.setProperty` write is the precedent for a non-allowlisted key** — a
> `--custom-property` key in a tween config would not be on `phase-03-props.ts`'s allowlist, and its
> tree-wide violating-file set is locked by set equality. **For the rail fill this is not needed**:
> `scaleY` **is** allowlisted (`phase-03-props.ts:86`), so the ordinary
> `tl.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none' }, 0)` form is correct (D-02, M2).
> (4) **The `blurFilter` hoist** — *"a ternary whose true-branch is a template literal"* reads as an
> object key to the props probe; hoisting the computed value out of the config is the fix
> (`hero-seam.tsx:122-126`). Any computed tween value in `timeline.tsx` needs the same treatment.

**The read-`tl.progress()`-not-`self.progress` note (D-14, Pitfall 14).** The seam reads
`self.progress` because it is writing an instantaneous CSS variable. Phase 6 must read
**`tl.progress()` from the scrubbed timeline's own `onUpdate`**, because that is the value the fill is
actually showing — `self.progress` leads the smoothed fill by up to the `scrub` lag and the nodes
would flip *before* the fill reached them. **The one-line note in the code records which was chosen**
(RESEARCH M2, item 2).

---

### `src/components/projects/project-card.tsx` / `experience/timeline-node.tsx` (cva leaves) — NEW ×2

**Analog:** `src/components/skills/skill-tile.tsx:22-34` — a directive-free `cva` leaf whose variant
set is a **closed colour-token map** — plus `split-reveal.tsx:75-86` (the repo's canonical closed
`cva` set with empty class strings) and `badge.tsx:7-24` for the shadcn base+variants+default shape.

**The closed `cva` set driving semantic tokens** (`skill-tile.tsx:22-34`):
```tsx
const skillTileVariants = cva(
  'flex flex-col items-center justify-center gap-[var(--tile-gap)] rounded-[var(--radius-tile)] p-[var(--tile-padding)] shadow-[var(--shadow-tile)]',
  {
    variants: {
      fill: {
        cream: 'bg-primary text-primary-foreground',
        ink: 'bg-primary-foreground text-primary',
        deep: 'bg-green-deep text-primary',
      },
    },
    defaultVariants: { fill: 'cream' },
  },
)
```
**The behaviour-only closed set** (`split-reveal.tsx:75-86`):
```tsx
const splitRevealVariants = cva('', {
  variants: {
    variant: {
      heading: '',
      serifAccent: '',
      paragraph: '',
      eyebrow: '',
      timelineEntry: '',
    },
  },
  defaultVariants: { variant: 'heading' },
})
```
> **Apply (CONVENTIONS (a)):** `PROJECT_CARD_VARIANTS` is the **closed 4-key map** `0 | 1 | 2 | 3` →
> its `{ surface, title, tint }` token triple (from `components.projectCard.variants`, **verbatim**);
> the node's set is the **closed 2-key** `active | past`, which must be compared to
> **`Experience.node: 'active' | 'past'`** (`src/types/entities.ts:120`) — **not** a hand-typed list
> (RESEARCH Pattern 3's note). Both are `cva` variant key sets, and a probe compares the runtime key
> set to the spec row by **set equality**.
>
> **Never write a hex or oklch literal** (`CONVENTIONS.md:15`); every variant resolves to a §3c
> semantic token. **The directive-free leaf carries no `'use client'`** — `skill-tile.tsx:10-11`
> states the rule: *"It carries no hooks, so it needs no `'use client'` … the tile renders identically
> on the server and in the browser."* `project-card.tsx` and `timeline-node.tsx` have no hooks either.
>
> **`data-slot` on the root, `cn(base, className)` merged last** — `CONVENTIONS.md:7`;
> implemented at `badge.tsx:34`, `skill-tile.tsx:54`, `reveal.tsx:129`.

**The `Card` primitive being composed (not forked)** (`card.tsx:5-16`):
```tsx
function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn(
        'flex flex-col gap-6 rounded-xl border bg-card py-6 text-card-foreground shadow-sm',
        className,
      )}
      {...props}
    />
  )
}
```
> **Apply (`01-UI-SPEC.md:108`):** the project card is a **bespoke variant composed on `Card`**; the
> file stays byte-untouched. Note the base carries `rounded-xl border bg-card py-6 shadow-sm` — every
> one of those must be **overridden** by the card's own `className` (radius `var(--radius-project-card)`,
> padding `var(--project-card-padding-y) var(--project-card-padding-x)`, `--shadow-project-card`).

---

### `src/components/projects/card-pill.tsx` (directive-free leaf) — NEW

**Analog:** `src/components/skills/category-pills.tsx:67-84` — the repo's one **exact** example of
composing the **exported** `badgeVariants` through `cn` while leaving `src/components/ui/` untouched.

**The composition, verbatim** (`category-pills.tsx:67-84`):
```tsx
          <Badge asChild key={category.id} variant="outline">
            <button
              type="button"
              aria-pressed={isActive}
              aria-controls={category.controlsId}
              onClick={() => onSelect(isActive ? null : category.id)}
              className={cn(
                'min-h-[var(--touch-target)] rounded-[var(--radius-pill)] px-[var(--pill-padding-x)] py-[var(--pill-padding-y)] text-eyebrow',
                // The spec's `1px solid currentColor` (the width comes from the badge base's
                // `border`): the border follows the text token, so the pressed pill's border
                // follows it to ink.
                '[border-color:currentColor]',
                isActive ? 'bg-primary text-primary-foreground' : 'bg-transparent',
              )}
            >
              {category.label}
            </button>
          </Badge>
```
**The exported `cva` and the `Badge asChild` wrapper** (`badge.tsx:7-24, 26-37`):
```tsx
const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 …',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90',
        outline: 'text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground',
        // …
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

function Badge({ className, variant, asChild = false, ...props }: …) {
  const Comp = asChild ? Slot : 'span'
  return <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
```
> **Apply (PROJ-03, `06-UI-SPEC.md:573`):** the tech pill composes the **exported**
> `badgeVariants({ variant: 'outline' })` through `cn` + `rounded-[var(--radius-pill)]` +
> `padding: var(--pill-padding-y) var(--pill-padding-x)` + `text-eyebrow`. **`badge.tsx` stays
> byte-untouched** — Phase 6 invokes no `shadcn add` and `src/components/ui/` stays byte-untouched
> (57 files, zero commits in the phase window).
>
> **The pill is NOT interactive this phase.** A10 states explicitly: *"The tech pills and tag pills
> are **not** interactive (no filter exists on a card or a timeline entry), so no 44px floor applies to
> them"* — so the pill is a `<span>`, **not** a `<button>`, and carries no `onClick`/`tabindex`.
> That is the one divergence from `category-pills.tsx`, whose pills *are* buttons.
>
> **`variant="tertiary"` is used nowhere this phase** (`06-UI-SPEC.md:108`) — that would be a
> `--tertiary` use with no permit. **Note F1:** a tree-wide `grep -c 'variant="tertiary"' src/`
> returns **1** (`download-cv-button.tsx:14`, Phase 7's nav affordance) — the new assertion must be
> **scoped** to the nine paths this phase owns.

---

### `src/components/projects/project-image-slot.tsx` (client leaf, file-I/O) — NEW

**Analog:** `src/components/sections/about-portrait.tsx:32-96` — **exact**. The WR-03 double guard, the
one-fallback-node shape, and the text-node label are all copied from here.

**The double guard + the two-branch render, verbatim** (`about-portrait.tsx:32-93`, abridged):
```tsx
'use client'

import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { useState } from 'react'

export function AboutPortrait({ avatarUrl }: { avatarUrl: string | null }) {
  const t = useTranslations('about')
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  // A remote host is not allow-listed (`next.config.ts` declares no `images.remotePatterns` —
  // T-4-12), and `next/image` throws `Invalid src prop … hostname not configured` for one *during
  // render*, before any `onError` can fire. So only a same-origin path may reach the `Image` at all;
  // every other source degrades to the dashed placeholder rather than to the locale error boundary.
  const isServable = !avatarUrl ? false : avatarUrl.startsWith('/')
  const showPlaceholder = !isServable || failed || !loaded

  return (
    <div className="relative aspect-[var(--sobre-photo-ratio)] w-full rounded-[var(--radius-photo)] bg-card">
      {showPlaceholder ? (
        <div data-slot="about-portrait-placeholder" className="absolute inset-0 flex items-center justify-center">
          <svg aria-hidden="true" focusable="false" className="…">
            <rect … stroke="var(--border)" className="[stroke-width:var(--border-width-hairline)] [rx:var(--radius-photo)] [stroke-dasharray:var(--dash-photo)]" />
            {/* The label is a **text node inside `<text>`**, never markup and never `innerHTML` (T-4-13). */}
            <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-current text-mono-tiny text-muted-foreground">
              {t('portraitPlaceholder')}
            </text>
          </svg>
        </div>
      ) : null}

      {avatarUrl && !failed && isServable ? (
        <Image
          src={avatarUrl}
          alt={t('portraitPlaceholder')}
          fill
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="rounded-[var(--radius-photo)] object-cover"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
    </div>
  )
}
```
> **Apply (D-08, PROJ-03, T-6-04).** The guard order is **asserted**, so it must be literal:
> ```tsx
> const isServable = !imageUrl ? false : imageUrl.startsWith('/')   // same-origin only
> // placeholder renders when: !isServable || failed || !loaded
> // <Image> mounts only when: imageUrl && !failed && isServable
> ```
> **Five divergences, each deliberate.**
> (1) **No `AspectRatio`, no ratio.** `components.projectCard.body` sizes the area by `flex 2` and
> states **no** aspect ratio, so the slot is flex-sized — `AspectRatio` is available and **not used**
> (`06-UI-SPEC.md:109, 618`). Below `lg` the slot takes `width: 100%` with
> `min-height: var(--project-image-min-height)` (160px).
> (2) **The placeholder is a tinted box, not a dashed SVG outline.** The tint comes from the
> variant's `--project-image-tint-*` value and the radius is `--radius-project-image` (16px).
> (3) **The label is `projects.imagePlaceholder` → `[PRINT DO PROJETO]`** (pt-BR) / the `en` mirror,
> in `text-mono-tiny`, as a **text node** (never `innerHTML` — the T-4-13 precedent; the probe asserts
> `innerHTML` is absent).
> (4) **`alt=""` with the slot `aria-hidden` when it is the placeholder** — the card's own text
> already names the project; a real `alt` when a real image mounts (`06-UI-SPEC.md:621`).
> (5) **The placeholder is *also* the loading state and the error state** — one fallback node, one code
> path. **No `Skeleton`, no spinner, no second affordance** (`06-UI-SPEC.md:619`).
>
> **`'use client'` is required here** (unlike the card and the pill): `next/image`'s `onError` is a
> client handler and `useState` owns the swap. That is why the UI-SPEC routes the guard into the client
> module graph (`06-RESEARCH.md:28`).

---

### `src/components/sections/back-to-top.tsx` (client leaf, engine scroll) — NEW

**Analog:** `src/components/sections/about-cta.tsx:29-52` — **exact**. The three fallback axes, the
`preventDefault()`-only-when-handled rule, and the registry-key ease all come from here.

**The `lenis.scrollTo` call site, verbatim** (`about-cta.tsx:29-52`):
```tsx
'use client'

import gsap from 'gsap'
import { ArrowRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { MouseEvent } from 'react'

import { EASES } from '@/lib/motion/eases'
import { LENIS_ANCHOR_DURATION, LENIS_ANCHOR_OFFSET } from '@/lib/motion/tokens'
import { useLenis } from '@/providers/motion-provider'

export function AboutCta() {
  const t = useTranslations('about')
  const lenis = useLenis()

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!lenis) return
    event.preventDefault()
    lenis.scrollTo('#experiencia', {
      offset: LENIS_ANCHOR_OFFSET,
      duration: LENIS_ANCHOR_DURATION,
      easing: gsap.parseEase(EASES.handoff.gsap),
    })
  }

  return (
    <a
      href="#experiencia"
      onClick={onClick}
      className="inline-flex min-h-[var(--touch-target)] w-fit items-center justify-center gap-2 rounded-[var(--radius-pill)] border-[length:var(--border-width-strong)] border-current px-[var(--pad-btn-x)] text-body-compact text-foreground"
    >
      {t('cta')}
      <ArrowRight aria-hidden="true" className="h-4 w-4" />
    </a>
  )
}
```
> **Apply (CONTACT-03, `microInteractions[backToTop]`).** Phase 6's is the same shape with different
> arguments: `BACK_TO_TOP = { target: 0, durationS: 1.6, ease: 'handoff' }`, and the `href` is
> **always** `#top` (the hero shell renders `id="top"` — `section.tsx:15,47`).
>
> **The three properties that make it correct, and each must be asserted** (`06-RESEARCH.md:749-753`):
> 1. **`href="#top"` is unconditional.** With JS disabled, and before the engine mounts, the browser
>    performs its own anchor jump.
> 2. **`preventDefault()` runs only inside the `if (!lenis) return` continuation** — i.e. only when
>    the engine actually handled the scroll. `about-cta.tsx:15-20` states the reasoning verbatim:
>    *"calling it unconditionally would leave the control dead on every one of those paths."*
> 3. **`BACK_TO_TOP.ease = 'handoff'`** — a **registry key** into `eases.ts`, never a raw ease string;
>    `EASES.handoff = { gsap: 'power2.inOut' }` (`eases.ts:17`).
>
> **Reduced motion:** the provider **destroys** Lenis (`motion-provider.tsx:126-132, 156`), so
> `useLenis()` returns `null` and the handler falls through to the native anchor jump. **The plan must
> not claim a "smooth" jump under reduce** — the honest claim is the native jump, and R-5 asserts
> `window.scrollY → 0` **with no Lenis instance present**.
>
> **One sentence to record (RESEARCH M5's nuance).** `LENIS_CONFIG.anchors: true` (`tokens.ts:21`)
> installs Lenis's own document-level anchor interception at offset 0. For `#top`, offset 0 is exactly
> the right landing, so the pre-existing interception is **harmless here** — unlike the `#experiencia`
> CTA, where the −56px offset is inert. **`#top` needs no offset reconciliation**, so no reader
> mistakes this for a second instance of `WINDOWS.md` entry 16. This is why `BACK_TO_TOP` carries **no
> `offset` member**.

---

### `src/components/sections/contact-cv-action.tsx` (client leaf, click) — NEW

**Analog:** `src/components/download-cv-button.tsx:1-22` — **exact**, with one **named divergence**.

**The whole file, verbatim** (`download-cv-button.tsx:1-22`):
```tsx
'use client'

import { Button } from '@/components/ui/button'
import { useCvDownload } from '@/hooks/use-cv-download'
import { useTranslations } from 'next-intl'

export const DownloadCvButton = () => {
  const t = useTranslations('navbar')
  const { downloadCv } = useCvDownload()

  return (
    <Button
      data-nav-item
      variant="tertiary"
      className="h-full rounded-full before:rounded-full"
      onClick={downloadCv}
      aria-label={t('downloadCV')}
    >
      {t('downloadCV')}
    </Button>
  )
}
```
**The hook being reused, unchanged** (`use-cv-download.ts:20-45`):
```ts
export const useCvDownload = () => {
  const locale = useLocale()

  const downloadCv = useCallback(async () => {
    try {
      const config = cvConfig[locale as keyof typeof cvConfig] || cvConfig.en
      const link = document.createElement('a')
      link.href = config.path
      link.download = config.filename
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error('Erro ao fazer download do CV:', error)
      // Fallback: abre o CV em nova aba
      const config = cvConfig[locale as keyof typeof cvConfig] || cvConfig.en
      window.open(config.path, '_blank')
    }
  }, [locale])

  return { downloadCv, currentLocale: locale, cvConfig }
}
```
> **The divergence, stated in the UI-SPEC itself** (`06-UI-SPEC.md:134`): *"It does **not** reuse
> `src/components/download-cv-button.tsx` — that component is styled and labelled for the nav
> (`variant="tertiary"`, `navbar.downloadCV`) and is Phase 7's."*
> So: a **bespoke `<button type="button">`**, not `<Button variant="tertiary">`; label from
> `contact.downloadCv` (its **own** key — `navbar.downloadCV` belongs to the nav); the solid shape is
> `background: var(--primary-foreground)` (ink) + `color: var(--primary)` (cream), radius
> `var(--radius-pill)`, `min-height: var(--touch-target)`, `padding: 0 var(--pad-btn-x)`.
> **Permit #4 stays unconsumed** — the solid button is **ink on green**, not a `--tertiary` fill.
>
> **The hook is reused unchanged**, and the probe asserts its `catch` → `window.open` call site is
> untouched (`phase-06-contact`'s CONTACT-02 clause). `useCvDownload()` is `'use client'`-only — it
> reads `useLocale()` and touches `document` — which is why the CV action must be a client leaf while
> the two social anchors stay server-rendered.

---

### `src/components/projects/projects-constants.ts` / `experience/experience-constants.ts` / `sections/contact-constants.ts` / `sections/footer-constants.ts` (section-local constants) — NEW ×4

**Analog:** `src/components/skills/skills-constants.ts:1-175` and
`src/components/sections/hero-constants.ts:1-102` — **exact**. The routing rule, the header, the
runtime-import-free constraint and the "registry key, never a raw ease string" rule all come from
these two files.

**The module header + the named-constant-block shape** (`hero-constants.ts:1-36`):
```ts
/**
 * The hero's section-local constants — the uncharged half of the Phase 4 token split (D-05, D-06).
 *
 * A value that exactly one section's client leaf reads is a section-local named constant, even when
 * a GSAP tween config reads it; `src/lib/motion/tokens.ts` holds only values shared across sections
 * or phases. The budget probe sums exactly three motion-layer paths, so `src/components/sections/`
 * is outside the charged set — which is why the flashlight / glow / ring / entrance numbers live
 * here rather than in the motion layer.
 *
 * Directive-free and import-free, exactly like `tokens.ts` and `eases.ts`: it holds plain numbers
 * and strings only, so a Server Component and a CommonJS probe can both read it as text without
 * dragging a runtime in.
 */

/** Milliseconds in one second — the one ms→s conversion shared by every phase-4 leaf (CONVENTIONS (c)). */
export const MS_PER_SECOND = 1000

/** The three masked flashlight layers' geometry, masks and idle timing (`animations[hero.flashlight.*]`). */
export const HERO_FLASHLIGHT = {
  idleMidRadiusPx: 180,
  // …
} as const

/** The glow + ring mount gate (D-15) — a pointer-capable device, never touch. */
export const POINTER_QUERY = '(hover: hover) and (pointer: fine)'
```
**The runtime-import-free constraint, stated in the Phase 5 module** (`skills-constants.ts:1-34`):
```ts
/**
 * Runtime-import-free, exactly like `tokens.ts` and `eases.ts`: it must not import `matter-js`,
 * `gsap` or React. `tsconfig.probe.json`'s `include` gains this file (C4), so its transitive
 * imports enter the probe program — the only module edge below is a re-export from
 * `@/lib/presentation/tiles`, which is itself directive-free and import-light (a type-only import
 * only). A runtime dependency here would break every probe.
 */

import type { BodySeed, EngineConfig } from '@/lib/physics/pile-engine'
import { BOX_WIDTH, TILE_SIZE, TILE_ORDER, TILE_PRESENTATION } from '@/lib/presentation/tiles'

/** …re-exported from their single home — never retyped, so the world constants cannot drift. */
export { BOX_WIDTH, TILE_SIZE }

/**
 * Milliseconds in one second.
 *
 * Declared locally rather than reused from `hero-constants.ts:16`: … importing a hero section's
 * constants into the skills section would couple two unrelated sections.
 */
export const MS_PER_SECOND = 1000
```
**The "registry key, never a raw ease string" + the tween-key home** (`skills-constants.ts:64-92`):
```ts
/** The draw tween's ease — a **registry key** into `eases.ts`, never a raw ease string (D-05). */
export const BOX_DRAW_EASE = 'ui'

/**
 * The draw tween's property-key home (D-06).
 *
 * `attr` / `stroke-dasharray` / `stroke-dashoffset` are in neither
 * `scripts/probe/phase-03-props.ts`'s `ANIMATED_PROPERTY_ALLOWLIST` nor its
 * `NON_PROPERTY_CONFIG_KEYS`, and that probe set-equality-locks the tree-wide violating-file set to
 * exactly two pre-existing entries. The tween config is therefore **assembled** from these
 * identifiers, so no literal key appears inside a `gsap.*(` call's arguments.
 */
export const BOX_DRAW_ATTR_KEY = 'attr'

/**
 * The section's one new `ScrollTrigger` — the locked reveal threshold
 * (`REVEAL_DEFAULTS.threshold` = 82), not the spec's "40 % visible" prose.
 */
export const BOX_DRAW_TRIGGER = {
  start: 'top 82%',
  once: true,
} as const
```
> **Apply (D-01, §3b).** Every §3b value lands in exactly one of the four modules:
> **projects** — `PROJECT_CARD_COUNT`, `PROJECT_CARD_Z`, `PROJECT_CARD_VARIANTS`,
> `PROJECT_NUMBER_PAD`, `PROJECT_NUMBER_STRIDE`, `PROJECT_TECH_PILL_COUNT`, `PILL_STAGGER`,
> `PROJECT_CARD_GROUP_STAGGER_S`, `STACK_REVEAL_TRIGGER`, `EYEBROW_SEPARATOR`;
> **experience** — `TIMELINE_NODE_COUNT`, `TIMELINE_ACTIVE_FALLBACK_COUNT`,
> `TIMELINE_PAST_FALLBACK_COUNT`, `RAIL_FILL`, `RAIL_FILL_SAMPLE_PERCENT`, `NODE_FOCUS`,
> `NODE_FOCUS_COMPANY_SHIFT_PX`, `ENTRY_REVEAL`, `ENTRY_REVEAL_FROM`, `EYEBROW_SEPARATOR`;
> **contact** — `CONTACT_ACTION_COUNT`, `CONTACT_ACTIONS`, `EMAIL_HOVER`, `EYEBROW_SEPARATOR`;
> **footer** — `BACK_TO_TOP`.
>
> **`ENTRY_REVEAL` / `ENTRY_REVEAL_FROM` are RE-EXPORTED, never retyped** — `tokens.ts:75-98` is the
> one home (`TIMELINE_ENTRY_REVEAL = { duration: 0.7, stagger: 0.08 }`,
> `REVEAL_FROM.timelineEntry = { y: 24, opacity: 0 }`). The `skills-constants.ts:34` `export { … }`
> line is the precedent.
>
> **`RAIL_FILL_SAMPLE_PERCENT` (62) is declared and read by a probe ONLY — no component may read it**,
> and no code may stop the fill at 62%. This is the "declared spec value with a probe consumer" shape
> (`06-UI-SPEC.md:255`), the same one `--projects-stack-height` (960px) has.
>
> **`MS_PER_SECOND` is declared locally in each new module that needs it** — `skills-constants.ts:43`
> records why: importing a hero-named module's constant would couple two unrelated sections.
>
> **The hard constraint (Pitfall P10 / C4):** all four modules must stay **runtime-import-free** (no
> `gsap`, no `react`, no `next/*`), because `tsconfig.probe.json`'s `include` gains them and a probe
> `require`s them **in process**. A type-only import and a re-export from an import-light module are
> both fine. **`src/lib/motion/tokens.ts` gains nothing** — headroom is **85 B**.

---

### `src/app/[locale]/page.tsx` (route / page, MODIFY)

**Analog:** itself `:1-66`.

**The current file, verbatim — the part that changes** (`page.tsx:1-33`):
```tsx
import { SplitReveal } from '@/components/motion/split-reveal'
import { About } from '@/components/sections/about'
import { LoadingScreen } from '@/components/sections/entrance-screen'
import { Header } from '@/components/sections/header'
import Hero from '@/components/sections/hero'
import { Section } from '@/components/sections/section'
import { Skills } from '@/components/sections/skills'
import { getResume } from '@/lib/api/accessors'

// A Server Component, and it gains no client directive: the two reveal primitives are the only
// client leaves here, and each of them renders the element below verbatim as `children`, so no
// shell heading enters the client module graph. …
//
// It awaits the aggregate exactly once and passes the two slices the hero needs down as props
// (D-01): `getResume()` is `cache()`-wrapped and server-only, so this is the one route to
// `socialLinks` without adding a sixth accessor to the frozen Phase 2 surface (D-02).
export default async function Home() {
  const { profile, socialLinks, skills } = await getResume()

  return (
    <>
      <LoadingScreen />
      <Header className="max-w-[1920px]" />
      <Section index={1}>
        <Hero profile={profile} socialLinks={socialLinks} />
      </Section>
      <Section index={2}>
        <About avatarUrl={profile.avatarUrl} />
      </Section>
      <Section index={3}>
        <Skills skillCategories={skills} />
      </Section>
```
**The target shape** (`06-RESEARCH.md:814-834`):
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
> **The four invariants, and how each survives** (`06-RESEARCH.md:838-843`):
>
> | Invariant | Pin | Survives because |
> |---|---|---|
> | exactly **one** `await getResume()` | `phase-04-data.ts:130-134` | `projects`/`experiences` are destructured from the **same** call; no accessor is called, no second await added |
> | the `<Hero … profile={profile} … socialLinks={socialLinks}>` shape | `phase-04-data.ts:135-137` | the hero JSX is **byte-unchanged**, including prop order — **the regex is order-sensitive** |
> | `page.tsx` stays directive-free | `phase-04-data.ts:140-144` | the four new sections are Server Components; the client leaves are grandchildren |
> | `SplitReveal` import removal | `phase-03-primitives.ts:558-561` | `page.tsx`'s only remaining import from `@/components/motion/` disappears |
>
> **The one trap:** do not destructure `projects`/`experiences` **before** `profile`/`socialLinks` in a
> way that reorders the `<Hero>` JSX props. The regex requires `profile=` before `socialLinks=`.
> `profile.email` and `socialLinks` are both already destructured — pass them as props rather than
> re-reading anything (RESEARCH M6, item 2).
>
> **A tree-wide count changes:** `variant="eyebrow"` has exactly one consumer today
> (`page.tsx:57`) and goes to **0** after the move. No probe pins that count (the
> `phase-03-primitives.ts` pin is scoped to `PAGE_FILE`), and the variant keeps its declaration and its
> `SPLIT_CONFIG_BY_VARIANT` entry for Phase 7/8's use. **Record it** — it is the same discipline
> conflict #9 applies (`06-RESEARCH.md:850`).

---

### `src/globals.css` (config / stylesheet, MODIFY)

**Analog:** itself — the `@theme inline` token block `:260-326` and the `@utility` roles `:440-465`.

**The token block the new variables join** (`globals.css:260-326`, abridged):
```css
  /* ── spec radii (CC-2: theme values only — an @utility of the same name duplicates the rule) ── */
  --radius-section-top: 56px;
  --radius-project-card: 32px;
  --radius-tile: 16px;
  --radius-project-image: 16px;
  --radius-photo: 4px;
  --radius-pill: 999px;

  /* ── spec shadows (CC-2: theme values only) ── */
  --shadow-tile: 0 2px 0 rgb(0 0 0 / 25%), 0 14px 28px rgb(0 0 0 / 16%);
  --shadow-project-card: 0 -12px 40px oklch(0 0 0 / 35%);

  /* ── layout rhythm (D-15) — the single source of truth the shell primitive reads ── */
  --section-overlap: -56px;
  --gutter: clamp(20px, 5vw, 80px);
  --touch-target: 44px;

  /* ── hero + Sobre geometry (Phase 4, §3b) — theme values only, no duplicate @utility ── */
  --pad-btn-x: 22px;
  --border-width-strong: 1.5px;

  /* ── skills physics section (Phase 5, §3a) — theme values only, no duplicate @utility ──
     `--stroke-box` and `--gradient-floor-shadow` are `--primary-foreground` (ink) at a spec
     alpha, so the derived-colour set stays at four ("No fifth variable") and no new `--shadow-*`
     token is introduced — the floor shadow is a spec-literal decorative gradient. */
  --stroke-box: color-mix(in oklab, var(--primary-foreground) 38%, transparent);
  --pill-padding-y: 8px;
  --pill-padding-x: 14px;
  --pill-row-gap: 12px;
}
```
**The email role, already carrying its 3px underline** (`globals.css:440-447`):
```css
@utility text-email-link {
  font-family: var(--font-sans);
  font-size: var(--type-email-link-size);
  font-weight: var(--type-email-link-weight);
  letter-spacing: var(--type-email-link-tracking);
  line-height: var(--type-email-link-leading);
  border-bottom: 3px solid currentColor;
}
```
> **Apply (§3a, D-15).** Add the 32 new variables in a `/* ── projects / experience / contact /
> footer (Phase 6, §3a) ── */` block **inside `@theme inline`**, following the Phase 5 block's exact
> comment convention.
>
> **The three facts that keep the contract intact:**
> 1. **No new palette colour.** `--project-image-tint-dark-10/18`, `--project-image-tint-white-8` and
>    `--timeline-track` are each `--primary-foreground` (ink) or `--primary` (cream) at a spec alpha
>    via `color-mix(in oklab, …)`, so `01-UI-SPEC.md`'s "**No fifth variable.**" holds and the
>    derived-colour set stays at four. **`--stroke-box` (`:313`) is the precedent** — the
>    `color-mix(in oklab, …)` idiom is copied verbatim.
> 2. **No new `--shadow-*` token.** `01-UI-SPEC.md:490-492` closes the elevation set at three and says
>    *"any fourth shadow is a contract change"*. `card.hover`'s `"shadow": "deepen"` therefore has
>    **no token to deepen into** — the hover state is the −6px translate only (§Spec conflicts #4).
> 3. **`--ease-ui` is a declared mirror, not a second source.** `eases.ts` is the ease registry and
>    D-07 gives a `css` member to `entrance` and `ui` only. A CSS `transition` cannot read a TS object,
>    so the `ui` bezier is declared once here as `--ease-ui: cubic-bezier(0.33, 1, 0.68, 1)` — **the
>    exact string of `EASES.ui.css` (`eases.ts:16`)** — and `phase-06-contact.ts` asserts the two
>    strings are **equal**, so the mirror cannot drift.
>
> **The email's resting 3px underline has ONE home** — it is the role's own `border-bottom: 3px solid
> currentColor` (`:446`). §3a declares only `--email-underline-hover-width` (5px); declaring a
> `--email-underline-width` for the resting state too would be a second home for the same number.

---

### `messages/en.json` / `messages/pt-BR.json` (config / i18n, MODIFY)

**Analog:** itself `:14-31` (the `about` / `skills` blocks).

**The existing chrome blocks, verbatim** (`messages/en.json:14-31`):
```json
  "about": {
    "eyebrow": "about",
    "heading": "about",
    "headingAccent": "me",
    "paragraphs": [
      "[PARAGRAPH ABOUT YOU: who you are, what you do and where you work today.] Currently at [COMPANY].",
      "[SECOND PARAGRAPH OR INVITATION: [FEATURED LINK].]"
    ],
    "cta": "See experience",
    "portraitPlaceholder": "[YOUR PHOTO]"
  },
  "skills": {
    "eyebrow": "skills & stack",
    "heading": "skills",
    "headingAccent": "& stack",
    "hint": "drag, throw and stack ↓",
    "categoriesLabel": "Filter skills by category"
  },
```
> **Apply (D-04, §Copywriting Contract).** Add **four** blocks — `projects`, `experience`,
> `contact`, `footer` (the **English** namespace names; RESEARCH Open Question 1). Chrome keys only:
> the eyebrows' words, the headings + accents, the hint, the year-range sentinel, the image-placeholder
> sentinel, the arrow's `openProject` template, `contact.downloadCv`, and the footer's three lines.
>
> **The `skills.tsx:52-53` "Not chrome — data" rule is binding** (Pitfall 13). **No `messages` key may
> name a tag, a project name, a role, a period or a social label.** The 4 project names, the 6 roles,
> their periods/meta/text, the 9 tags and the 2 social labels are **payload data** — a locale switch
> must never rename a company. **Warning sign:** a `messages` diff containing a project name, a role,
> a period, a tag or a social label.
>
> **The two keys that are declared but not rendered in the shipped state** —
> `experience.timelineLabel` (the `<ol>`'s accessible name) and `experience.presentLabel` — exist so
> Phase 7's sweep has them; the shipped periods are already complete strings from the payload.
> `experience.timelineLabel` **is** consumed by the `<ol aria-label>`. **The `en`/`pt-BR` pair must
> stay in sync.**
>
> **No new empty/error copy.** A payload failure is Phase 2's `error.tsx`; the four sections never
> fetch (D-05).

---

### `scripts/probe/phase-06-{projects,timeline,contact,a11y}.ts` (test / probe, NEW ×4)

**Analog:** `scripts/probe/phase-05-pile.ts:1-379` — **exact** for every convention, including the
helpers, the `run()` contract and the in-process `require` of a constants module.

**The probe module contract — a header, the file constants, the helpers, an exported `run()`**
(`phase-05-pile.ts:1-71`, abridged):
```ts
/**
 * The skills pile's committed evidence — SKILLS-01, SKILLS-02, SKILLS-06, plus the box geometry
 * and the motion-budget routing rule (D-01, D-04, D-05, D-06, D-07).
 *
 * Eight clause groups, each an assertion the phase's own architecture depends on:
 *   1. `src/components/skills/skills-constants.ts` — required **in process** through the alias hook
 *      — exports the §3b values with the §3b values' own types: …
 * …
 * It reads every file as **text** with `node:fs` and never imports a React leaf under `src/`
 * (Pitfall 10): the section files carry `'use client'` and import React and GSAP, so requiring them
 * fails under the CommonJS probe program. The one module it *does* require —
 * `@/components/skills/skills-constants` — is directive-free and runtime-import-light, which is
 * exactly why `tsconfig.probe.json`'s `include` gains it (C4). It runs under
 * `--conditions=react-server` for consistency with the majority of the suite; the condition is
 * inert here because no module it resolves differs between the two resolution modes.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, sep } from 'node:path'

import type { BodySeed, EngineConfig } from '@/lib/physics/pile-engine'

/** The section-local constants module — required in process (C4). */
const CONSTANTS_FILE = 'src/components/skills/skills-constants.ts'
/** The phase's one client leaf: the box, the world layer and the static pile. */
const LEAF_FILE = 'src/components/skills/gravity-box.tsx'
/** The Server Component section: the one merge and the one `<h2>`. */
const SECTION_FILE = 'src/components/sections/skills.tsx'
/** The token surface the §3a variables are declared in. */
const GLOBALS_FILE = 'src/globals.css'
/** The source tree the tree-wide negative checks are scoped to. */
const SRC_DIR = 'src'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'
```
**The five helpers to re-implement in each new probe** (`phase-05-pile.ts:187-308`, abridged):
```ts
/** @throws always — a named assertion failure, so the RED output reads as evidence. */
function fail(message: string): never {
  throw new Error(message)
}

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8')
}

function count(text: string, needle: string): number {
  return text.split(needle).length - 1
}

/** Removes block and line comments while respecting string literals. */
function stripComments(text: string): string { /* … */ }

/** The argument text of every `gsap.*(` tween call in a source text. */
function gsapCallArgs(source: string): string[] {
  const heads: number[] = []
  const call = /\bgsap\s*\.\s*(?:to|from|fromTo|set|timeline)\s*\(/g
  // …
}

/** Every `.ts`/`.tsx` file under a directory, with forward-slash paths, in sorted order. */
function sourceFiles(dir: string): string[] { /* … */ }

function assertAbsent(label: string, files: readonly string[], needle: string): void {
  const offenders = files
    .map((file) => ({ file, count: count(stripComments(read(file)), needle) }))
    .filter((hit) => hit.count > 0)
  if (offenders.length > 0) {
    fail(`${label}: expected zero occurrences of "${needle}", found ${offenders.map((h) => `${h.file}:${h.count}`).join(', ')}`)
  }
}
```
**The `run()` head + the in-process constants require + the spec read** (`phase-05-pile.ts:310-347`):
```ts
export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as { … }

  // ── 1. The constants module, required in process ─────────────────────────────────────────
  const constants = require('@/components/skills/skills-constants') as typeof import('@/components/skills/skills-constants')

  const expected: readonly [string, unknown, unknown][] = [
    ['BOX_HEIGHT', constants.BOX_HEIGHT, 520],
    ['FLOOR_INSET_PX', constants.FLOOR_INSET_PX, 2],
    // …
  ]
  for (const [name, actual, want] of expected) {
    if (actual !== want) {
      fail(`${CONSTANTS_FILE}'s ${name} is ${JSON.stringify(actual)}, expected ${JSON.stringify(want)}`)
    }
  }

  assertDeepEqual(`${CONSTANTS_FILE}'s TILE_Z`, constants.TILE_Z, { rest: 1, dragged: 2 })
  const fillKeys = Object.keys(constants.TILE_FILLS).sort()
  assertDeepEqual(`${CONSTANTS_FILE}'s TILE_FILLS key set`, fillKeys, ['cream', 'deep', 'ink'])
```
**The scoped-count clause to copy** (`phase-05-pile.ts:423-433`):
```ts
  // ── 5. Exactly one ScrollTrigger across the section and the leaf ─────────────────────────
  const triggers = count(section, 'ScrollTrigger.create(') + count(leaf, 'ScrollTrigger.create(')
  if (triggers !== 1) {
    fail(`the section's new-ScrollTrigger budget is exactly one, measured ${triggers} across ${SECTION_FILE} + ${LEAF_FILE}`)
  }

  // ── 6. Exactly one world-layer scale write site ──────────────────────────────────────────
  const scales = count(leaf, 'scale(')
  if (scales !== 1) {
    fail(`${LEAF_FILE} carries ${scales} scale( write site(s), expected exactly 1 (the world layer)`)
  }
```
**The token-co-presence shape — the F2 fix, verbatim** (`phase-04-about.ts:228-233`):
```ts
  const accent = about.match(/className="([^"]*)"/g)?.find((match) => match.includes('font-serif'))
  if (!accent || !accent.includes('italic') || !accent.includes('text-tertiary')) {
    fail(
      `${ABOUT_FILE}'s accent span must carry font-serif, italic and text-tertiary together — measured ${accent}`,
    )
  }
```
**The run-time spec read — the array-of-rows trap, verbatim** (`phase-04-about.ts:33-36`):
```
 * Every expectation about copy and geometry is read out of `docs/mockup-spec.json` at run time. The
 * spec's `sections` and `animations` collections are **arrays of rows keyed by `id`**, so a dotted
 * lookup (`spec.sections.sobre`) is `undefined` and would make this probe RED on correct code;
 * `find(row => row.id === '…')` is the only correct read.
```
> **Apply — the four assertion sets** (`06-UI-SPEC.md:932-940`; `06-VALIDATION.md:244-262`):
> - **`phase-06-projects.ts`** — the four offset variables and the two height variables against the
>   spec read at run time; `PROJECT_CARD_Z`'s **set equality** with `projects.cardStack.params.zIndex`;
>   the closed 4-key variant map; the tint tokens introducing no palette colour; the `next/image`
>   **double guard's order**; **no** `overflow-hidden` and no fixed `min-width`; **exactly one**
>   `ScrollTrigger.create` in `src/components/projects/`; no bare `text-tertiary`/`bg-tertiary` under
>   `src/components/projects/**`; the pill composing `badgeVariants`; the arrow's `<a>`|`<span>` rule
>   (shipped: 3 `<a>` + 1 `<span>`); the `projects.range` key present; the `03` literal.
> - **`phase-06-timeline.ts`** — the rail's geometry variables and their spec sources; the fill's
>   `scaleY` mechanism and the **absence** of any `height` write or tween key; the node `cva`'s closed
>   2-key set; the payload's 4/2 split consumed **only** on the static path; the reveal **re-exports**;
>   exactly one `ScrollTrigger` with `scrub: 0.6` in shell 5; **exactly 3** `bg-tertiary`/
>   `border-tertiary` across the two files; 6 `<li>` + 1 nested.
> - **`phase-06-contact.ts`** — the email from `Profile.email` with no `TODO`/`[seu@email.com]`;
>   `overflow-wrap: anywhere`; the actions mapping `visibleSocialLinks(...)` + the CV button;
>   `CONTACT_ACTION_COUNT` 3; the hook's `catch` → `window.open` call site unchanged; the three footer
>   keys; `BACK_TO_TOP.durationS` 1.6; the `#top` href; **`--ease-ui === EASES.ui.css`**; zero
>   `bg-tertiary` in the contact tree.
> - **`phase-06-a11y.ts`** — the one-`<h2>`-per-shell rule (4/5/6) + zero in shell 7; the eyebrow `<p>`
>   + `EYEBROW_SEPARATOR` **once per file** + the exact literal; the `<ol>` shape; the rail's ancestor
>   chain excluding the `<h2>`; the decorative `aria-hidden` set; no `tabindex` on the node; zero
>   `ring-tertiary`; zero `text-muted-foreground` in the cream/green trees; zero `text-muted-on-cream`
>   in the green tree.
>
> **Four implementation constraints the planner must carry** (`06-RESEARCH.md:854-860`):
> (1) **`stripComments` before every count** — *"a comment that names a call site must not turn a
> correct count red"* (`phase-03-primitives.ts:9-11`).
> (2) **Show every negative assertion RED against a deliberately violating mutant before trusting it.**
> (3) **CONVENTIONS (f): a built-output assertion must travel with a source assertion.** Every probe's
> built-output clause must print its **skip state** rather than pass silently when no build is present
> (the `phase-04-entrance.ts` precedent).
> (4) **Each probe's `ScrollTrigger.create(` count is scoped per-directory, not tree-wide** — a
> tree-wide count would include Phase 3/4/5 triggers and be RED immediately (Assumption A8).

---

### `scripts/probe/run.cjs` (test / harness, MODIFY — append)

**Analog:** itself `:50-88`.

**The `PROBES` array — append, never replace** (`run.cjs:50-88`, abridged):
```js
const PROBES = [
  { file: 'phase-02-tracer.ts', label: 'tracer', conditions: ['react-server'] },
  // …
  // Phase 5 probes read files as text and never load a React leaf, so the `react-server`
  // condition is inert here — recorded for consistency with the majority of the suite. The pile
  // probe additionally requires `src/components/skills/skills-constants.ts` in process, which is
  // directive-free and runtime-import-light, and is therefore in `tsconfig.probe.json`'s `include`.
  { file: 'phase-05-pile.ts', label: 'pile', conditions: ['react-server'] },
  { file: 'phase-05-a11y.ts', label: 'a11y', conditions: ['react-server'] },
  // The fallback probe re-asserts the row `phase-03-fallback` already compares full-text — but for
  // the pile's own axes (SKILLS-04/SKILLS-06): … Appended, never replacing an entry.
  { file: 'phase-05-fallback.ts', label: 'pile-fallback', conditions: ['react-server'] },
]
```
> **Apply:** append **four** `{ file, label, conditions: ['react-server'] }` entries — `projects`,
> `timeline`, `contact`, `a11y` — after `pile-fallback`. **20 → 24 entries.** `run.cjs:159` prints
> `✓ all ${PROBES.length} probes passed`; `run.cjs:154-156` prints the failed labels and sets a
> non-zero exit. **"Append, never replace" is a standing rule** recorded at `run.cjs:86` (03-05).
> The runner **recompiles first** (`run.cjs:108-125`, `tsc -p tsconfig.probe.json` with
> `stdio: 'inherit'`, aborting on a non-zero exit) — which is why the phase gate must run the probe
> compile **after** `next build` (`next build` wipes `.next/`).

---

### `tsconfig.probe.json` (config / compile, MODIFY)

**Analog:** itself `:20-25`.

**The `include` array** (`tsconfig.probe.json:20-25`):
```json
  "include": [
    "scripts/probe/**/*.ts",
    "src/lib/motion/physics-registry.ts",
    "src/components/skills/skills-constants.ts",
    "src/lib/physics/pile-engine.ts"
  ]
```
> **Apply (C4):** append the **four** constants modules —
> `src/components/projects/projects-constants.ts`,
> `src/components/experience/experience-constants.ts`,
> `src/components/sections/contact-constants.ts`,
> `src/components/sections/footer-constants.ts` — **each in the same commit as the module it compiles.**
> **This is an additive compile change, not a pin amendment** — no probe asserts this array's contents,
> so nothing goes red. **Two consequences the plan must own** (`05-RESEARCH.md:187-197`): (1) including
> a module makes the whole suite depend on its types — `run.cjs:108-125` aborts the whole run on a
> `tsc` non-zero exit, so a type error in a constants module fails *every* probe; (2) including a
> constants module transitively compiles its imports — all safe, but **the reason the four modules must
> stay runtime-import-free**.

---

### `scripts/probe/phase-03-primitives.ts` (test / probe, AMEND — A1)

**Analog:** itself `:542-566` + the log at `:581-583`. **The amendment travels in the same commit as
the `page.tsx` move.**

**The clause to amend, verbatim** (`phase-03-primitives.ts:542-566`):
```ts
  // 11. The demo surface: four split wraps (three heading, one eyebrow) and no generic wrap.
  //
  // Sobre's content now lives in `src/components/sections/about.tsx`, which owns its own reveals,
  // so the page carries one fewer `SplitReveal` than it used to while the "one ScrollTrigger per
  // section" property is unchanged. Phase 5's skills section moved the last of the page's own
  // reveals out in the same way: the `[ skills ]` placeholder's `SplitReveal variant="heading"`
  // left `page.tsx` for `src/components/sections/skills.tsx` (which keeps the `<h2
  // id="skills-heading">` element and its heading reveal). The assertion is kept, not loosened:
  // a fifth wrap still fails.
  //
  // Shell 7's footer carries the `SplitReveal` and nothing else, so the section holds exactly one
  // ScrollTrigger — the spec's `performanceBudget.rules` ("one ScrollTrigger per section"). An outer
  // `Reveal` there would put a second trigger on the same section, which is the shape this
  // assertion used to pin (WR-06). `Reveal` keeps its own consumer contract for later phases; the
  // demo surface deliberately no longer exercises it.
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
**The log line that self-updates — no edit needed, but record the observed value** (`:581-583`):
```ts
  console.log(
    `phase-03-primitives split call sites ${JSON.stringify(splitHits)} demo surface ${JSON.stringify({ splitWraps, headingWraps, eyebrowWraps, revealWraps })}`,
  )
```
> **Apply — THREE edits in this one clause, not one** (`06-RESEARCH.md:205-210`):
> 1. the `if` condition's four literals `4/3/1/0` → **`0/0/0/0`**;
> 2. the `fail(...)` message string (it hard-codes "4 split wraps (3 heading, 1 eyebrow)");
> 3. **the comment block at `:542-556`** — it narrates *"Shell 7's footer carries the `SplitReveal`
>    and nothing else"*, which becomes **false** and must be rewritten. **The prose is part of the
>    amendment** (Phase 5 amended "the tuple and its prose").
>
> **Keep the assertion — a fifth wrap still fails.** The tuple is **not** turned into `>= 0` and the
> `eyebrowWraps`/`revealWraps` captures are **not deleted** — a zero literal is the *point*.
> The log line at `:582` prints the live values, so it self-updates; **no edit needed**, but the plan
> should record it as observed `{0,0,0,0}`.

---

### `scripts/probe/phase-04-about.ts` (test / probe, AMEND — A2)

**Analog:** itself `:25-28` (the header record), `:382-394` (the clause) and `:500-505` (the log).
**This is the clause that makes A1 a two-file amendment** — amending `phase-03-primitives.ts` alone
leaves the suite RED on a correct tree.

**The meta-clause that pins A1's four literals, verbatim** (`phase-04-about.ts:382-394`):
```ts
  // ── 6. The page-surface pin is amended, not loosened ──────────────────────────────────────
  const primitives = stripComments(read(PRIMITIVES_FILE))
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
**The header record it must extend** (`phase-04-about.ts:25-28`):
```
 *   6. `phase-03-primitives.ts`'s page-surface clause expects `4 / 3 / 1 / 0` — the assertion is
 *      kept, not loosened, so a fifth wrap still fails. Phase 5 moved the `[ skills ]` heading
 *      reveal out of `page.tsx` into `src/components/sections/skills.tsx`, amending both probes in
 *      one commit.
```
**The cosmetic log string** (`phase-04-about.ts:503-505`):
```ts
  console.log(
    `phase-04-about seam {triggers:${count(seam, 'scrollTrigger:')},scrub:"SEAM.scrubS",refresh:${count(seam, 'ScrollTrigger.refresh(')},pin:${count(seam, 'pin:')}} carriers ${HERO_CARRIERS.length} blurCap ${/blurToPx:\s*BLUR_CAP_PX/.test(tokens)} darken 0.35 pageSurface 4/3/1/0`,
  )
```
> **Apply — FOUR edits in this clause** (`06-RESEARCH.md:234-238`):
> 1. the four `[RegExp, string]` pairs → **`!== 0` for all four** (note `revealWraps !== 0` is already
>    correct and **stays**);
> 2. the clause-6 comment block (`:382`) — the *narrative* is still true but the numbers it implies
>    change;
> 3. **the header comment at `:25-28`**, extended to record **this second amendment** (the Phase 5
>    precedent did exactly this);
> 4. the **cosmetic log string at `:501`** — `pageSurface 4/3/1/0` → `pageSurface 0/0/0/0`.
>
> **Why both, in one commit, and never loosened.** `phase-04-about.ts` clause 6 *asserts the
> primitives file's own literals by regex*. The two probes are **mutually constraining**: amending
> only `phase-03-primitives.ts` leaves `phase-04-about` looking for `!== 4` and failing; amending only
> `phase-04-about.ts` leaves `phase-03-primitives` failing on the page it reads. Run `npm run probe`
> **before** committing and confirm **24/24**. **Warning sign:** `phase-04-about` reports
> `page-surface clause is missing splitWraps !== 4` while the page is correct.

---

## Shared Patterns

### `'use client'` boundary — first directive, per-leaf, never inherited
**Source:** `src/components/sections/hero-seam.tsx:1`, `about-cta.tsx:1`, `about-portrait.tsx:1`,
`src/components/skills/gravity-box.tsx:1`, `category-pills.tsx:1`,
`src/components/motion/{reveal,split-reveal}.tsx:1` (all carry it) vs
`src/components/sections/about.tsx:1`, `skills.tsx:1`, `hero.tsx:1`, `section.tsx:1`,
`src/app/[locale]/page.tsx:1`, `src/components/skills/skill-tile.tsx:1` (directive-free).
**Apply to:** `project-stack.tsx`, `timeline.tsx`, `contact-cv-action.tsx`, `back-to-top.tsx`,
`project-image-slot.tsx` **carry it**; `projects.tsx`, `experience.tsx`, `contact.tsx`, `footer.tsx`,
`project-card.tsx`, `card-arrow.tsx`, `card-pill.tsx`, `timeline-node.tsx`, `timeline-entry.tsx` and
the four constants modules **do not**. **Do not** rely on inheriting a parent's directive.
`skill-tile.tsx:10-11` states the test: *"It carries no hooks, so it needs no `'use client'`."*

### `cn(base, className)` merged LAST, `data-slot` on the root
**Source:** `docs/CONVENTIONS.md:5-10`; implemented `badge.tsx:34`, `button.tsx:55-58`,
`skill-tile.tsx:54`, `reveal.tsx:124-129`, `card.tsx:9-13`.
**Apply to:** `project-card.tsx`, `card-pill.tsx`, `timeline-node.tsx`, `timeline-entry.tsx`,
`card-arrow.tsx`. The four section components **compose** rather than wrap.

### Path alias `@/`
**Source:** `tsconfig.json` (`"@/*": ["./src/*"]`); used by every module (`section.tsx:3`,
`reveal.tsx:7-16`, `page.tsx:1-7`).
**Apply to:** every new module. Probes inherit it via `tsconfig.probe.json` + the
`Module._resolveFilename` shim (`run.cjs:94-105`).

### Kebab filename / camelCase-or-PascalCase export
**Source:** `hero-flashlight.tsx` → `HeroFlashlight`, `gravity-box.tsx` → `GravityBox`,
`skill-tile.tsx` → `SkillTile`, `category-pills.tsx` → `CategoryPills`, `about-cta.tsx` → `AboutCta`,
`section.tsx` → `Section`.
**Apply to:** `project-stack.tsx` → `ProjectStack`, `project-card.tsx` → `ProjectCard`,
`card-arrow.tsx` → `CardArrow`, `card-pill.tsx` → `CardPill`,
`project-image-slot.tsx` → `ProjectImageSlot`, `projects.tsx` → `Projects`,
`timeline.tsx` → `Timeline`, `timeline-node.tsx` → `TimelineNode`,
`timeline-entry.tsx` → `TimelineEntry`, `experience.tsx` → `Experience`, `contact.tsx` → `Contact`,
`footer.tsx` → `Footer`, `contact-cv-action.tsx` → `ContactCvAction`,
`back-to-top.tsx` → `BackToTop`, `*-constants.ts` → named constant exports.
**Note:** `hero.tsx` exports `default function Hero` — the page imports it as a default
(`page.tsx:5`); the other sections are **named** exports (`about.tsx:35`, `skills.tsx:34`).
**Follow the named-export form.**

### No magic numbers (CONVENTIONS (c))
**Source:** `docs/CONVENTIONS.md:21-24`; implemented `hero-constants.ts` (every section number),
`skills-constants.ts` (every value), `gravity-box.tsx` (`BOX_WIDTH` / `BOX_HEIGHT` / `BOX_STROKE_PX`),
`tokens.ts` (every shared motion number).
**Apply to:** every duration, radius, offset, alpha, gate, threshold, tint and stagger → one of the
four new constants modules; every class-readable value → `globals.css`. **The two heights are never
conflated:** `--projects-stack-height` (960px) is the *assembled footprint*; the container's flow
height is `min-height: calc(var(--project-card-height) * PROJECT_CARD_COUNT)` = **2240px**. **Never
`height: var(--projects-stack-height)`** (Pitfall 1 — the phase's one structural trap).
**`BOX_WIDTH` / `TILE_SIZE` re-exports** (`skills-constants.ts:34`) are the precedent for a
re-exported constant; `ENTRY_REVEAL` / `ENTRY_REVEAL_FROM` follow it.

### Reduced motion — one reader, provider-owned, guard before creating anything
**Source:** `src/providers/motion-provider.tsx:92-94` (`usePrefersReducedMotion`), consumed by
`reveal.tsx:79,83`, `split-reveal.tsx:196,213`, `hero-flashlight.tsx:70,77`, `hero-seam.tsx:66`,
`gravity-box.tsx:830,934`.
**Apply to:** `project-stack.tsx`, `timeline.tsx`. **Do not open a second `matchMedia`** for reduced
motion. A `matchMedia` for a *different* query is permitted — `hero-seam.tsx:54-60` is the
paired-listener shape if a width gate is ever needed.

### "The server output IS the visible state" (Pattern 4)
**Source:** `reveal.tsx:41-47` — *"`children` render verbatim, so a Server Component's already-rendered
heading passes through without entering the client module graph. The server output is the *visible*
state; only the script applies the `from` state, so with JavaScript disabled every wrapped element is
legible."*
**Apply to:** the pill stagger, the rail fill, the entry reveals, and the footer's `Reveal`. The rail
fill element ships with **no inline transform** (equivalently `scaleY(1)`) and the script applies
`fromTo(fill, { scaleY: 0 }, { scaleY: 1 })`; the pills and the six entries ship visible. This is what
makes A13 ("no `prefers-reduced-motion` state leaves anything hidden") a property of the code rather
than of each call site.

### Verification integrity — built-output assertion travels with a source assertion (CONVENTIONS (f))
**Source:** `docs/CONVENTIONS.md:42-45`; implemented as a pairing in `phase-03-debug.ts:245-258` and
`phase-03-budget.ts:245-264`.
**Apply to:** the sticky stack's `position: sticky` (source ↔ R-1's computed pinning), the rail's
`scaleY` (source ↔ R-2's computed matrix), the `next/image` double guard (source ↔ R-8's 0 mounts),
the email's `overflow-wrap: anywhere` (source ↔ R-6's `scrollWidth <= clientWidth`), and the hover
values (source ↔ R-3/R-3b). **State the source boundary explicitly** — Tailwind's auto-detected scan
set includes `.planning/**`, so a passing grep against built CSS does not by itself prove the
application source uses a class.

### The budget charge — every new file stays outside the three charged paths (D-01)
**Source:** `scripts/probe/phase-03-budget.ts:56-84` (`DECLARED_ARTIFACTS` 5 paths, the three charged
paths at `:65-69`, `IMPORT_ALLOWLIST` 7 entries at `:76-84`); the live line is
**`total 61355 ceiling 61440 headroom 85 (own files 8)`**.
**Apply to:** **every** task. `src/components/projects/`, `src/components/experience/`,
`src/components/sections/{projects,experience,contact,footer}.tsx` and the four constants modules are
outside all three paths. **`next/image`, `next-intl`, `lucide-react` and `@/lib/presentation/*` are
never added to the import allowlist** — they are reachable only from uncharged directories.
**`src/lib/motion/tokens.ts` gains nothing** (D-01). Re-run `npm run probe` after each task and record
that the byte line is **unchanged** from `06-budget-baseline.txt`. **Cite 85 B** wherever headroom is
cited — `06-UI-SPEC.md:362`'s `61358 / 82` is **stale** (Pitfall 16).

### The one-trigger budget — `mechanics.transitionBudget`
**Source:** `phase-05-pile.ts:423-427` (the scoped count), `06-UI-SPEC.md:603-607` (shell 4),
`:672-674` (shell 5), `:696` (shell 6: zero), `:712` (shell 7: zero).
**Apply to:** shell 4 gets **exactly one** new trigger (the pill stagger, `once: true`, no scrub);
shell 5 gets **exactly one** new trigger (the rail scrub); shells 6 and 7 get **zero** new triggers.
Each section's `<h2>` `SplitReveal` element trigger belongs to the Phase 3 primitive and is unchanged
(the Phase 5 carve-out, `05-UI-SPEC.md:432`).

### The `--tertiary` permit — three sub-surfaces, exactly 3 occurrences across two files
**Source:** `06-UI-SPEC.md:464-518`; `phase-05-a11y.ts:314-321` is the scoped-count precedent.
**Apply to:** `timeline.tsx` (the fill) and `timeline-node.tsx` (the ring + the active fill) write
`bg-tertiary` / `border-tertiary`, and the combined count is **exactly 3**. `projects.tsx` and
`experience.tsx` carry `text-tertiary` **exactly once** each (the accent span); everything else this
phase touches writes **zero**. **Match with a trailing boundary** so `text-tertiary-foreground` cannot
match. **Every focus ring uses `--ring`, never `--tertiary`** (A11).

### The colour-token prohibitions
**Source:** `docs/CONVENTIONS.md:17-19`; `06-UI-SPEC.md:330-335`.
**Apply to:** `text-muted-foreground` → **zero** hits in the Experiência and Contato trees;
`text-muted-on-cream` → **zero** hits in the Contato tree. On cream use `text-muted-on-cream` (8.91:1);
on green use `text-tertiary-foreground` (5.03:1); the company name on cream uses **`--green-deep`**
(10.13:1, D-15).

### Verify-chain ordering
**Source:** `05-VALIDATION.md:45` + `04-PATTERNS.md:941-943`.
**Apply to:** every plan's `<verify>` block —
`rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe`
(clear `.next` first; build **first**, probe compile **after**, because `next build` wipes
`.next/gsd-probe`).

---

## No Analog Found

Surfaces with no reasonable analog in this repo. **The planner must fall back to the named
RESEARCH/UI-SPEC section — do not invent a pattern.**

| Surface | File(s) | Role | Data Flow | Reason | Fall back to |
|---|---|---|---|---|---|
| **The sticky card stack** — CSS `position: sticky` per card + per-card `top` offset + local `z-index` 1-4 + a 2240px flow container | `src/components/projects/project-stack.tsx`, `project-card.tsx` | component | browser layout | **`position: sticky` appears ZERO times across `src/`.** There is no pinned/sticky element anywhere in the tree, no per-card offset ladder, and no local z-index set. The nearest thing — `hero-seam.tsx` — explicitly *refuses* `pin` (`:25-26`: *"The CSS overlap (`margin-top: -56px` + z-index) and a pin fight each other over spacing"*) | **`06-UI-SPEC.md` §The Sticky Stack & the 4 Project Cards (`:522-558`)** + **`06-RESEARCH.md` M1 (`:576-609`)** and **Pitfall 1 (`:883-887`)**. **The two-heights distinction is the load-bearing fact** — `min-height: calc(var(--project-card-height) * PROJECT_CARD_COUNT)`, never `height: var(--projects-stack-height)`. Also **Pitfall 2** (no `transform` on an ancestor) and **Pitfall 3** (no `overflow-hidden`). **R-1 is the only honest detector.** |
| **The `scaleY` rail fill + the scroll-derived node state machine** | `src/components/experience/timeline.tsx`, `timeline-node.tsx` | component (client leaf) | event-driven (scrubbed) | **`scaleY` appears ZERO times across `src/`.** The one scrubbed trigger (`hero-seam.tsx:90`) writes a CSS variable through `style.setProperty`, not a `scaleY` transform, and it drives a **single** carrier group — not a fill plus six derived states plus six entry reveals. No `transform-origin: top` progress element exists | **`06-RESEARCH.md` M2 (`:611-656`)** — the exact mechanism, the `transform-origin: top` reasoning, the `tl.progress()` vs `self.progress` choice, and the one-rect-read-per-node arithmetic — plus **§Code Examples (`:983-1055`)** and **`06-UI-SPEC.md` §The rail / §The node (`:625-655`)**. **Pitfall 14** is the trap. The *trigger* shape is copied from `hero-seam.tsx:85-146`; only the *fill arithmetic* is net-new |
| **The semantic `<ol>` timeline rendered from payload rows, with a nested sub-role** | `src/components/experience/timeline.tsx`, `timeline-entry.tsx` | component | transform (props → markup) | **`<ol`, `<dl`, `<dt`, `<dd` appear ZERO times across `src/**/*.tsx`.** The only project-authored list is `skills.tsx:101-112`'s **visually-hidden `<ul>`** — a different purpose (an `sr-only` accessibility fallback, not the visible content). No component renders a visible ordered list, and no component renders a nested sub-entry | **`06-UI-SPEC.md` §The entries (`:657-674`)** + **A4/A5 (`:845-846`)** for the `<ol>`/nested-`<ul>` shape and the ABDOU sub-role. Copy the **`.map` → `<li key={…}>`** mechanics from `skills.tsx:102-111`; copy the **per-field render** from `timeline-entry.tsx`'s own spec rows. `src/lib/mock/experiences.ts:172-180` shows the `sub` shape verbatim |
| **The four-key card variant map (surface + title + tint triples) on a composed `Card`** | `src/components/projects/project-card.tsx` | component (`cva` leaf) | transform | The `cva` *mechanism* has exact analogs (`skill-tile.tsx:22-34`, `split-reveal.tsx:75-86`), but **no component composes `@/components/ui/card`** (zero imports of it outside `ui/`) and no component carries a variant map whose value is a **token triple** rather than a class string. `skill-tile.tsx`'s is a flat 3-key class map | **`06-UI-SPEC.md` §The card (`:560-576`)** + **§3c (`:281-340`)** for the resolved pairs, and **§Spec conflicts #2/#3 (`:494-495`)** for the two `--green-deep` substitutions. Read the `cva` shape from `skill-tile.tsx` / `split-reveal.tsx`; **do not fork `card.tsx`** |
| **The `--ease-ui` CSS mirror of the TS ease registry, and its equality assertion** | `src/globals.css` + `scripts/probe/phase-06-contact.ts` | config + test | — | **No CSS mirror of any ease exists.** `eases.ts` is the only ease source and no `globals.css` rule reads it; there is no precedent for a cross-language mirror or for a probe asserting two strings across TS and CSS | **`06-UI-SPEC.md` §3a (`:222-226`)** — *"`--ease-ui` is a declared mirror, not a second source"* — plus the assertion requirement at `:923`. The value is `EASES.ui.css` verbatim (`eases.ts:16`) |
| **The arrow `<a>` \| `<span>` chosen by `url` presence (A9)** | `src/components/projects/card-arrow.tsx` | component | request-response | No existing component switches an element **type** on payload presence. The closest is `hero.tsx:71-84`'s conditional **icon** render (`SOCIAL_ICONS[link.icon]` → `Icon ? <Icon …/> : null`) and `skill-tile.tsx:59-72`'s conditional logo slot — both conditionally render a *child*, never the root element | **`06-UI-SPEC.md` A9 (`:850`)** + UI-Consideration row 18. **Never `href=""`** — a card with `url: null` renders the same 48px ring as a `<span>`. Shipped payload: card 04 is `url: null` → **3 `<a>` + 1 `<span>`** (`src/lib/mock/projects.ts:72-73`) |
| **The same-origin-or-`https:` guard on `SideProject.url` (T-6-01)** | `src/components/projects/card-arrow.tsx` (or a helper) | component / utility | request-response | **The only scheme guard in the repo is `social-links.ts:22`** (`link.url.startsWith('https:') \|\| link.url.startsWith('mailto:')`), and it is typed to `SocialLink`, not `SideProject`. `visibleSocialLinks` **does not apply** to a card's `url` — it is read directly. **This is the phase's one genuinely new input-validation decision** | **`06-RESEARCH.md` §Security Domain (`:1336, 1344, 1355`)** — T-6-01. **The plan must either add a same-origin-or-`https:` guard on the arrow's `href`, or record the omission explicitly.** Leaving it silent is the defect (`04-07-SUMMARY.md`'s *"the silence, not the behaviour, was the gap"*) |
| **`06-budget-baseline.txt` / `06-RENDERED-EVIDENCE.md`** | the phase directory | artifact | file-I/O | Not source files; they are phase artifacts whose shape is set by their predecessors, not by code | **`05-budget-baseline.txt`** (one line, the `phase-03-budget total …` output) and **`05-RENDERED-EVIDENCE.md`** (one command plus one observed value per read; port + build mode named; limits stated; failures verbatim; **no `next dev` alongside a production server**) |

---

## Metadata

**Analog search scope:** all of `src/` (walked by `grep`/`glob` over `**/*.{ts,tsx}` and
`src/globals.css`), `scripts/probe/` (20 files: `run.cjs` + 19 probes), `messages/{en,pt-BR}.json`,
`docs/CONVENTIONS.md`, `tsconfig.probe.json`, `next.config.ts`. `docs/mockup-spec.json` values were
read via the phase's own RESEARCH/UI-SPEC extraction, not re-dumped.
**Files scanned:** 24 source files + 5 probe files + 2 message files + 1 doc + 1 tsconfig + 1 config —
read in full or in the relevant region.
**Tracked-source gate:** every existing-file analog named above was verified git-**tracked** via
`git ls-files -- <path>` — all returned non-empty, including `src/components/sections/hero.tsx`,
`src/components/sections/hero-constants.ts`, `src/components/sections/hero-seam.tsx`,
`src/components/sections/about-portrait.tsx`, `src/components/sections/about-cta.tsx`,
`src/components/skills/{gravity-box,skill-tile,category-pills,skills-constants}.ts(x)` and the four
probe files. The **sixteen** genuinely new source paths —
`src/components/sections/{projects,experience,contact,footer,contact-cv-action,back-to-top,contact-constants,footer-constants}.ts(x)`,
`src/components/projects/{project-stack,project-card,card-arrow,card-pill,project-image-slot,projects-constants}.ts(x)`,
`src/components/experience/{timeline,timeline-node,timeline-entry,experience-constants}.ts(x)` — are
**absent** from `git ls-files` (confirmed new files), as are the four `phase-06-*.ts` probes.
**No** `<root>/.gsd/capabilities/**` mirror paths were used; no analog was drawn from a synced mirror.
**Verified absences (the `## No Analog Found` evidence):** `position: sticky` → **0 real usages** (one
comment-only hit at `hero-seam.tsx:27`); `scaleY` → **0**; `<ol` / `<dl` / `<dt` / `<dd` → **0** across
`src/**/*.tsx`; `@/components/ui/card` imported outside `ui/` → **0**; `text-email-link` consumed by a
component → **0**; `IntersectionObserver` → 1 (`number-ticker.tsx:33`); `scrub` → 1 config site
(`hero-seam.tsx:90`); `lenis.scrollTo` → 1 (`about-cta.tsx:36`); `ScrollTrigger.create(` → 1
(`gravity-box.tsx:865`); `startsWith('https:')` → 1 (`social-links.ts:22`); `<SplitReveal`/`<Reveal` in
`page.tsx` → 4 / 0.
**Pattern extraction date:** 2026-10-18
