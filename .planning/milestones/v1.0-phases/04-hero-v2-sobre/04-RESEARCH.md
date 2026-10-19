# Phase 4: Hero v2 & Sobre — Research

**Researched:** 2026-10-17
**Domain:** Next.js 15 App Router (RSC + client leaves) · GSAP 3.13 / Lenis 1.3 / Tailwind v4 token surface · a
committed probe harness that constrains the implementation more tightly than the design contract does
**Confidence:** HIGH on the probe lattice, the budget arithmetic and the existing code; MEDIUM on the
flashlight geometry handoff (spec leaves it open); LOW on nothing that matters — see the Assumptions Log.

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** The hero's data arrives as **props** from `src/app/[locale]/page.tsx` (already a Server
  Component): it awaits the aggregate once and passes `profile` + `socialLinks` down. The hero is a thin
  server wrapper composing one client flashlight leaf. Phase 2's `getResume()` is `cache()`-wrapped and
  server-only (`src/lib/api/accessors.ts:17`), and 02-CONTEXT.md D-21 keeps sections as Server Components
  that never fetch.
- **D-02:** The GitHub / LinkedIn socials come from `ResumeResponse.socialLinks`, filtered by `isVisible`
  and sorted by `displayOrder` in **one pure helper**. No `getSocialLinks()` accessor is added —
  `accessors.ts:20-51` projects only profile / experiences / skills / projects, and that frozen
  5-accessor surface is a Phase 2 contract.
- **D-03:** The hero lead paragraph is **chrome** — `messages/{en,pt-BR}.json` `hero.description`, which
  already equals the spec's `sections.hero.content.lead.en` verbatim. `Profile` has no lead column
  (`src/types/entities.ts:16-28`) and 02-CONTEXT.md D-06 classifies section copy as chrome. This is a
  recorded deviation from success criterion 5's "from the data layer" wording, resolved in favour of the
  locked contract.
- **D-04:** The `<h1>` text is `Profile.name` rendered lowercase — the spec's `displayName` is
  `matheus de sousa` and the existing `h1` already carries `lowercase` (`src/components/sections/hero.tsx:11`).
  This makes the title genuinely data-driven for criterion 5 rather than chrome.
- **D-05:** The flashlight / glow / ring logic lives in `src/components/sections/hero.tsx` plus
  section-local modules under `src/components/sections/`. The budget probe sums exactly three paths
  (`scripts/probe/phase-03-budget.ts` `MOTION_LAYER_PATHS`: `src/lib/motion`, `src/components/motion`,
  `src/providers/motion-provider.tsx`), so `sections/` is outside the charged set.
- **D-06:** The 487 B of headroom is **not affordable** for this code. Three masked layers + pointer
  tracking + a ring is materially more than 487 B of comment-stripped code (measured:
  `total 60953 / ceiling 61440`). The code stays in `sections/`, and the plan states that the probe is
  "a bounded measurement of the motion layer's declared inputs, never the shipped bundle size"
  (`phase-03-budget.ts` header) — never a widened ceiling.
- **D-07:** The motion layer's import allowlist is the **closed 7** (`lenis`, `gsap`, `gsap/ScrollTrigger`,
  `gsap/SplitText`, `@gsap/react`, `react`, `class-variance-authority`). The hero needs `next-intl`,
  `@/lib/api` and `@/types`, so it must **not** become a motion-layer module.
- **D-08:** Register `MotionPathPlugin` in `src/providers/motion-provider.tsx` for the touch auto-drift.
  03-CONTEXT.md D-04 deferred it "to the phase that animates with it", and `hero.flashlight.touch` names an
  auto drift path (looping). This is this phase's one deliberate budget charge and must be measured against
  the probe.
- **D-09:** "Once per session" reuses the existing `sessionStorage['portfolio_visited']` flag
  (`src/app/[locale]/entrance-screen.tsx:14-26`), but a repeat visit must **skip straight to the end
  state** — today it renders a 100 ms loading phase first (`:101-108`), which flashes. `sessionStorage`
  (not `localStorage`) honours `entranceSequence.rules`'s "once per session".
- **D-10:** Reduced motion replaces the whole entrance timeline with a **200 ms page fade**, per
  `entranceSequence.rules` + `fallbackMatrix.entranceSequence.reducedMotion` verbatim. The screen currently
  has zero reduced-motion handling.
- **D-11:** Phase 4 **drives** the 1.1 s nav stagger step (y 12→0, stagger 0.06) against the existing header
  markup without restyling the nav; Phase 7's rework keeps the same hook. Success criterion 1 lists the nav
  stagger inside this phase's entrance.
- **D-12:** The curtain gets **one declared layer** (`z-85`: above chrome 70, below instrumentation 90)
  recorded in `docs/CONVENTIONS.md` (e), and uses `bg-background`. Today it is `z-[999]` + `bg-black`
  (`entrance-screen.tsx:103,114`), which violates CONVENTIONS (b) and (e).
- **D-13:** Ship a **hero-local** scrubbed ScrollTrigger for section-handoff transition #1 only, inside the
  section (uncharged), and leave `use-section-handoff.ts` to Phase 8 which generalizes it.
  `REQUIREMENTS.md:159` puts MOTION-02 in Phase 8; `:160` puts MOTION-03 here.
- **D-14:** Honor the **6px blur cap** for the seam. `performanceBudget.rules` states it globally and
  `tokens.ts` already locks `BLUR_CAP_PX = 6` / `BLUR_MIN_VIEWPORT_PX = 1024`. The `transitions[1]` row's
  `0 -> 8px` is recorded as a spec conflict resolved in favour of the cap.
- **D-15:** Build the hero's **28px ring now** with the spec's geometry (28px, 1.5px cream border, −14px
  offset), mounted only under `(hover: hover) and (pointer: fine)`, never on touch. Record that
  `custom-cursor.tsx` supersedes it in Phase 8 (`cursorSystem.$comment`: "One global cursor replacing the
  hero-only ring").
- **D-16:** The "Ver experiência" CTA scrolls via
  `lenis.scrollTo('#experiencia', { offset: -56, duration: 1.2, easing: handoff })` from a client leaf,
  using `LENIS_ANCHOR_OFFSET` / `LENIS_ANCHOR_DURATION`. `tokens.ts:34-40` explicitly defers the
  reconciliation with `anchors: true` to Phase 7, so Phase 4 must not silently pick the plain-anchor path
  (offset 0 would land past the seam).

### the agent's Discretion

- Exact file-internal structure of the hero's client leaf, the module split of the section-local
  flashlight/glow/ring code, the CSS mechanism for the three masked layers, and the precise shape of the
  `socialLinks` pure helper are at the agent's discretion, subject to CONVENTIONS (a)/(c)/(e)/(f) and the
  ROADMAP success criteria.

### Deferred Ideas (OUT OF SCOPE)

- The remaining 5 section handoffs and `src/lib/motion/use-section-handoff.ts` — Phase 8 (MOTION-02).
- The global custom cursor that supersedes the hero-only ring — Phase 8 (CURSOR-01 /
  `custom-cursor.tsx`).
- The nav's own rework (top nav → Flip docked pill, active-section tracking) — Phase 7 (HEADER-01); this
  phase only drives the entrance's nav-stagger step against the existing markup.
- The Lenis `anchors: true` vs explicit `scrollTo` reconciliation — Phase 7 (HEADER-04).
- The 16 micro-interactions sweep — Phase 8 (MOTION-05).
- The physics pile and its body count — Phase 5.
- The portrait asset and `images.remotePatterns` — not available this milestone; the dashed placeholder
  ships instead.

</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| MOTION-03 | Entrance sequence (curtain → flashlight ignite → title unmask → nav/lead stagger) plays once per session | §F1 (pre-paint gate, repeat-visit row, stillness gate), §Pitfalls P3/P4, the `ENTRANCE.*` token block, the `phase-03-debug`/`phase-03-primitives` amendments |
| HERO-01 | Three masked flashlight layers (green base/mid, cream core) with 180/80 idle and 300/130 pointer radii | §F4(1), §F5(b), the mask-coordinate rule (C1), the `HERO_FLASHLIGHT` token block, the raw-`style` mask writer (props probe) |
| HERO-02 | 4s idle breathing, rAF pointer tracking, MotionPath auto-drift on touch | §F1(b) (the stillness gate is a *second* 4s fact), §Pitfalls P1 (`requestAnimationFrame(` is banned across `src/`) and P2 (D-08 is unaffordable) |
| HERO-03 | Cursor glow (520px at 22%) + 28px ring; reduced motion renders a static core with no breathing | §F5(b), §Reduced-motion table, `POINTER_QUERY` + the ring's frame-sample gate |
| HERO-04 | Lead paragraph and socials (GitHub, LinkedIn) rendered from the data layer | §Standard Stack (data path), D-01…D-04, the `socialLinks` pure helper, `lucide-react` `Github`/`Linkedin` verified present |
| ABOUT-01 | Sobre section with eyebrow (01) and display heading featuring the serif italic accent | §Copywriting (the `' — '` separator constant), the `text-eyebrow` / `text-section-display-xl` roles, `phase-03-primitives`' page-surface amendment |
| ABOUT-02 | Portrait rendered via `next/image`, with the dashed placeholder as its empty/loading state | §F4(3) (`--border-width-hairline`), the SVG dasharray mechanism, no `remotePatterns` + no `public/` asset (both verified) |
| ABOUT-03 | Scroll-driven reveals for the paragraphs and the photo | `Reveal` + the §Spec-conflict-4 additive `duration` prop, `SOBRE_REVEAL.*`, the four reveals live in `about.tsx` (not `page.tsx`) |
| ABOUT-04 | "Ver experiência" CTA targeting `#experiencia` | D-16, the `lenis.scrollTo` fallthrough, the `--pad-btn-x` / `--border-width-strong` / `--radius-pill` / `--touch-target` geometry |

</phase_requirements>

---

## Summary

Phase 4 is the first *composition* of the three foundation layers, and its dominant risk is not visual — it
is the **probe lattice**. Thirteen committed probes already pin the source text of this repo, and Phase 4's
four touched surfaces (`src/app/[locale]/page.tsx`, `src/components/sections/hero.tsx`,
`src/components/sections/entrance-screen.tsx`, `docs/CONVENTIONS.md`) are each pinned by a *different*
probe, with hard-coded expected values that Phase 4 legitimately changes. Four of those pins go RED on the
correct implementation unless the plan amends them **in the same commit** and records the amendment. That
is the single largest planning hazard in this phase and it is not visible from the design contract.

The second dominant risk is the **motion byte budget**. This session reproduced the probe's own figure
exactly (`own normalised 4955`) and then measured the design contract's own `tokens.ts` additions against
it: the §3a block as written costs **+589 bytes**, taking the total from `60953` to `61542` against a
`61440` ceiling — **102 bytes over, before any of the phase's logic is written**. D-08's `MotionPathPlugin`
registration is worse than unaffordable: the plugin artifact is **9690 bytes gzipped**, i.e. **9792 bytes
over the ceiling**, and `phase-03-raf` separately asserts the provider's registered plugin set is *exactly*
`{ScrollTrigger, SplitText}` by set equality, so registering it turns a second probe RED. D-08 must be
superseded, and the §3a token routing must be split (shared values stay in `tokens.ts`, section-only values
become section-local named constants) — measured at **+156 bytes / 331 bytes of headroom** when only
`SEAM` and `NAV_STAGGER_SELECTOR` remain charged.

The five UI-checker FLAGs are all resolvable from the spec and the probes, and each resolution is recorded
below with its source. Two of them turn out to have a sharper answer than the flag assumed: F1's
repeat-visit path needs a **pre-paint attribute gate** (not a client-side `sessionStorage` read), because a
client-only curtain either flashes the un-curtained hero on a first visit or contradicts the `noJs` row; and
F1's "4s of stillness" is genuinely a *second* 4s fact that the contract collapsed into the breath cycle's
`breathDuration`.

**Primary recommendation:** plan this phase as **five tasks in three waves** — (0) a contract-and-probe
reconciliation commit that corrects the stale budget figure, splits the token routing, resolves F1–F5 in
the UI-SPEC, and amends the four probe pins; (1) the hero data path + the three-layer flashlight client leaf
+ the entrance timeline on the pre-paint gate; (2) `about.tsx` + the portrait slot + the hero-local seam;
then the gate. Treat the CR-01 defect (WINDOWS entry 11) as **in scope**, because Phase 4 adds a new
ScrollTrigger and its own reduced-motion live-toggle read will hit the identical crash class.

---

## The Five UI-Checker FLAGs, Resolved

The UI checker returned APPROVED with 0 BLOCK and 5 FLAGs. Each is settled below, with the source that
settles it. Every resolution is a **contract edit the plan must make** — none is left as "the executor will
figure it out".

### F1 — completeness: the repeat-visit path, and the stillness gate

**F1(a) — D-09's repeat-visit behaviour has no bound row, and the mechanism D-09 implies is not flash-free.**

The spec's rule is verbatim: `"the entrance plays once per session (sessionStorage flag) — repeat visits
skip to the end state"` `[VERIFIED: docs/mockup-spec.json:1066-1068 — `entranceSequence.rules[0]`]`. Two
mechanisms were considered and only one survives all three of the contract's own constraints.

- **Rejected — a client-only curtain.** The UI-SPEC's `noJs` row requires the curtain to be absent without
  JS, so the curtain cannot be server-rendered unconditionally. But if the curtain is a client leaf that
  returns `null` until an effect reads `sessionStorage`, then on a **first** visit the server-rendered hero
  paints un-curtained for one or more frames before the curtain mounts — the mirror image of the 100 ms
  flash D-09 exists to remove. A lazy `useState` initialiser that reads `sessionStorage` during render is
  worse: the server's snapshot is "no flag" and the client's is "flag", so hydration mismatches.
- **Recommended — a pre-paint attribute gate.** This is the repo's own established flash-free pattern:
  Phase 1 pinned dark mode with *both* halves ("a server-rendered dark class on `<html>` gives a flash-free
  first paint", `[VERIFIED: .planning/STATE.md:108]`). Phase 4 applies the same shape:

  1. `src/app/[locale]/layout.tsx` gains **one inline pre-paint script** that writes
     `document.documentElement.dataset.entrance = 'play' | 'skip'` from
     `sessionStorage['portfolio_visited']`, wrapped in `try/catch` (`sessionStorage` throws in some
     privacy modes; the existing helper at `entrance-screen.tsx:14-26` does **not** guard, which is itself a
     small pre-existing defect). The layout must stay a Server Component — `phase-03-debug` asserts
     `!stripComments(layout).includes('use client')`
     `[VERIFIED: scripts/probe/phase-03-debug.ts:270-272]` — and an inline `<script>` does not violate that.
  2. The curtain is **server-rendered** and **hidden by default**, shown only under
     `html[data-entrance='play']`, in `src/globals.css`. Result: no JS → attribute absent → curtain hidden →
     content visible immediately (the `noJs` row, satisfied); repeat visit → `skip` before first paint →
     no flash (D-09); first visit → `play` before first paint → no flash. React never manages the `<html>`
     attribute, so no hydration boundary is crossed.
  3. This **requires a one-line amendment to the UI-SPEC's `noJs` row**, which currently reads "it is a
     client component and returns nothing on the server". The row's *intent* ("content visible immediately")
     is what the attribute gate delivers, and it delivers it more robustly. Record the amendment; do not
     silently contradict the row.

  Add a **Repeat visit** row to the §Reduced-Motion Behaviour Per Surface table: *the entrance timeline does
  not run; no curtain; the hero renders at its end state (title unmasked, lead + socials + cue visible, nav
  at rest); the session flag is not rewritten.* And bind criterion 1's once-per-session clause to it: the
  flag is written **once**, in the same effect that starts the timeline, never on a double-invoke.

**F1(b) — "after 4s of stillness" has no trigger token, and the spec's `4s` is a *different* 4s.**

The flag is correct: the contract collapsed two facts. ROADMAP criterion 2 reads "after **4s of stillness**
the light breathes" `[VERIFIED: .planning/ROADMAP.md:188]` — a **gate**. The spec's
`hero.flashlight.idle.params.breathDuration` is `"4s"` with `breath: "radius/opacity oscillation"`
`[VERIFIED: docs/mockup-spec.json:845-851]` — a **cycle**. Both are 4 s, and the contract has a token for
only one of them (`HERO_FLASHLIGHT.breathDurationMs: 4000`).

Resolution: **two tokens**, and the §Reduced-Motion table's "after 4s of stillness" gains a token
reference:

| Token | Value | Source | Consumer |
|---|---|---|---|
| `HERO_FLASHLIGHT.breathDurationMs` | `4000` | spec `breathDuration` | the breath cycle |
| `HERO_FLASHLIGHT.idleStillnessGateMs` | `4000` | ROADMAP criterion 2 ("after 4s of stillness") | the stillness timer that starts the breath |

The state machine this makes explicit (and which the contract currently does not describe at all): the leaf
runs `idle` → the pointer moves → `tracking` (raw mask writes, no transition) → the pointer stops → a
`idleStillnessGateMs` timer starts → on elapse the breath tween runs (`repeat: -1`, `yoyo: true`); any
pointer move kills the breath and returns to `tracking`. The gate value is `[ASSUMED]` = 4000 ms (see
Assumptions Log A1) — the ROADMAP supplies the number, not the spec, and a user could reasonably read the
ROADMAP sentence as describing the cycle rather than a gate.

### F2 — consistency: the stale budget figure (CONFIRMED stale, and the correction has **not** landed)

Re-ran `npm run probe` this session. The authoritative line is:

```
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 4955 (raw 13699)
phase-03-budget total 60953 ceiling 61440 headroom 487 (own files 8)
```

`[VERIFIED: npm run probe, 2026-10-17 — `phase-03-budget` output line, reproduced with an independent
comment-stripping re-implementation that also measured `4955`]`

**The checker's claim that the contract "has been corrected" is false for the file on disk.** `04-UI-SPEC.md`
line 255 still reads `**total 60651 / ceiling 61440**` with `**789 bytes** of headroom`
`[VERIFIED: .planning/phases/04-hero-v2-sobre/04-UI-SPEC.md:251-256 — the only occurrence of `60651` or `789`
in the file]`. It is inherited from `03-05-SUMMARY.md:462-464`, which recorded 789 B after Plan 03-04; the
figure moved to 487 when Plan 03-05's own module landed. **Deliverable: a one-line docs correction** in the
phase, and the plan must re-run `npm run probe` after the `tokens.ts` edit and record the new total and
headroom (§Budget note item 2 already requires this).

### F3 — assertability: the 8 unrowed element×category pairs

30 pairs were detected across 9 elements; 22 rows exist; the 8 missing pairs are `E2` populated, `E2`/`E3`/
`E4`/`E6`/`E7` overflow, `E5` long-text, `E9` long-text. Resolutions, each grounded in an existing row or in
the 320px contract:

| Element × category | Resolution | Grounding |
|---|---|---|
| `E2` **populated** (hero lead + socials) | ✅ **covered** — the populated state *is* the shipped state: the lead renders from `hero.description`, and each row surviving the filter/sort renders its `SocialLink.label` plus its icon when `SocialLink.icon` is non-null. Fully described by the existing `zero-one-many` row (2 links) and the `partial` row (icon nullability) | the shipped `socialLinks` mock has exactly 2 visible rows `[VERIFIED: src/lib/mock/social-links.ts:13-32]` |
| `E2`, `E3`, `E4`, `E6`, `E7` **overflow** (5 pairs) | ✅ **covered by one shared row** — each element's 320px behaviour is already asserted per-element in §The 320px Contract (hero lead "None"; curtain "None"; Sobre eyebrow/heading "None"; Sobre paragraphs "None"; CTA "None"), and the held-out check is the 320px visual read (`document.documentElement.scrollWidth <= 320`, `overflow-x: hidden` never used as the fix). One row cross-referencing that table is the honest resolution; five near-identical rows are noise | `04-UI-SPEC.md:445-457` |
| `E5` **long-text** (portrait slot) | ✅ **covered** — a media slot carries no text; its only string is the `text-mono-tiny` label `[SUA FOTO]` (7 characters) centred in a `width: 100%` 16/10 box, wrapping freely. Same argument as the `E3` curtain row | `04-UI-SPEC.md:531` |
| `E9` **long-text** (nav stagger) | **dismissed** — D-11 adds an **attribute only**; Phase 4 adds no string to the nav, so no long-text state exists on this element. The nav's labels are Phase 7's | D-11, `phase-03-debug`'s no-restyle shape |

**Corrected accounting** (state this in the contract so the count is checkable): **18 covered, 1 backstop,
0 unresolved, 7 dismissed — 26 rows covering 30 pairs** (the shared overflow row covers 5). The current
"15 covered, 1 backstop, 0 unresolved, 6 dismissed" over 22 rows becomes the 26-row set.

### F4 — token discipline: three written values with no token home

**F4(1) — `text-tertiary/50` (the flashlight base layer's alpha).**
Resolution: **it is the token's own value — no new variable.** `--tertiary` is already declared
(`--color-tertiary: var(--tertiary)` `[VERIFIED: src/globals.css:148]`), and Tailwind's opacity modifier
composes it with the spec's own `50%` at emit time. A named `--flashlight-base` colour variable is the
tempting alternative and must be **rejected**: `01-UI-SPEC.md` §Color closes the derived set with "**No
fifth variable.**" `[VERIFIED: .planning/phases/01-foundations-design-system/01-UI-SPEC.md:320-321]`, and the
contract already rejected `--darken` on exactly that ground
`[VERIFIED: .planning/phases/04-hero-v2-sobre/04-UI-SPEC.md:235-237]`. Record the 50 % in §3c as the spec's
own alpha, and note the established precedent: the repo already uses opacity modifiers on semantic tokens
(`bg-primary/80`, `text-primary-foreground/75`, `text-foreground/50`, `opacity-15`), so this is a pattern
the codebase owns, not a new licence.

**F4(2) — `bg-primary-foreground/35` duplicating `SEAM.darkenTo`.**
Resolution: **the class carries no alpha; the tween owns the number.** The seam's darken overlay is
*animated* — the spec gives it as `darkenOverlay: "0 -> 0.35 (a ::after child, cheaper than filter)"`
`[VERIFIED: docs/mockup-spec.json — `sectionHandoff.mechanics.outgoing.darkenOverlay`]` — so the alpha is
tween config, which is exactly the category `tokens.ts` owns (its header: "a GSAP tween config cannot read a
CSS variable"). The correct shape is a full-strength ink child (`bg-primary-foreground`) whose `opacity` is
tweened `0 → SEAM.darkenTo`. That deletes the duplicate and leaves `SEAM.darkenTo` as the single home.
Amend the §3c row accordingly.

**F4(3) — the placeholder's `1px dashed`.**
Resolution: **add one named variable, `--border-width-hairline: 1px`, to `@theme inline`**, consumed by the
SVG `stroke-width`. The spec's own wording mixes two mechanisms — "aspect-ratio 16/10 slot with dashed 1px
outline (stroke-dasharray 6 6, radius 4px)"
`[VERIFIED: docs/mockup-spec.json — `sections[sobre].content.photo.mockup`]` — and **CSS `dashed` cannot
express a `6 6` dash pattern**, so the faithful implementation is an SVG rect with `stroke` = `--border`,
`stroke-dasharray` = `--dash-photo`, `stroke-width` = the hairline. Three tokens, three consumers, one
mechanism. This pairs with the existing `--border-width-strong: 1.5px` (CTA + ring), so the border-width
family is complete and greppable.

> **Verified alternative if the planner prefers no new variable:** Tailwind v4.1.14's own theme declares
> `borderWidth = {"0":"0px","2":"2px","4":"4px","8":"8px","DEFAULT":"1px"}`
> `[VERIFIED: node_modules/tailwindcss/dist/default-theme.js, read via require() — `borderWidth.DEFAULT === '1px'`]`,
> so a plain `border` utility *is* 1 px with no literal written. It is defensible — but it leaves the
> contract's prose "1px" un-greppable, and the SVG `stroke-width` still needs a value. Recommend the named
> variable; the `--border-width-*` namespace supports it.

### F5 — reduced-motion coverage: two unbound `fallbackMatrix` axes

**F5(a) — `entranceSequence.lowEnd` = `"skip curtain"` has no row.**
Resolution: **bind it as a declared row with an honest value — "no independent low-end detector exists this
milestone; the path is unreachable in Phase 4"**. This is the precedent the contract *already* set for the
sibling system: `lowEnd` × Section handoff is recorded as "satisfied by the narrow-viewport branch above;
this milestone has **no independent low-end detector** beyond the ring's frame sample. Recorded as an
explicit acknowledgement, not left implicit" `[VERIFIED: 04-UI-SPEC.md:427]`. The entrance cannot reuse the
ring's sample either: the curtain's decision is taken **before paint**, and the ring's sample needs a full
second of frames, so it cannot gate the curtain. Add the row; do not invent a hardware threshold (that would
coin a spec value).

**F5(b) — the flashlight's `noJs` shape is unbound.**
Resolution: **server-side the three-layer stack renders stacked with no mask applied, so the topmost cream
core layer is what the visitor sees.** The mechanism is a consequence of the Phase 3 doctrine already
recorded — "the server renders the *visible* state; only the script applies the `from` state"
`[VERIFIED: src/components/motion/reveal.tsx:41-47]`. Concretely:

- The masks are written by script from `getBoundingClientRect()` (C1), so the server cannot produce a
  positioned mask. With `mask-image` absent the layers are simply opaque rectangles stacked base → mid →
  core; the **core (cream)** is topmost, so the title reads cream on `--background` = **19.66:1**
  `[VERIFIED: 01-UI-SPEC.md:340 — `--primary-foreground` (ink) on `--primary` (cream) is 19.66:1; the
  cream-on-dark pair is the same cream token on `--background`, 18.92:1 for `--foreground` at :339]`.
- The client writes the masks on mount, and the **curtain covers the hero until the unmask step at 0.7 s**
  (`ENTRANCE.unmaskAtS`), so the pre-mask state is never visible on a first visit. That is precisely why the
  spec's timeline opens with a curtain.
- Under reduced motion the leaf renders **one** cream `<h1>` (base and mid not rendered — §Spec conflict 2),
  which is the same visual result by a shorter path.

Record this as the `noJs` row for the flashlight, and state the assertable consequence: **with JS disabled,
the hero title is cream, unmasked, legible, and there is exactly one `<h1>`** (the base layer carries the
accessible text; mid and core are `aria-hidden`).

---

---

## The Budget: the phase's Hard Constraint (D-06, D-08 superseded)

D-06 and D-08 are in direct tension, and D-06's own principle resolves it: *"the resolution is to shrink the
phase's own modules — **never** to widen the ceiling"* `[VERIFIED: 04-UI-SPEC.md:263-267]`. Measured this
session with an independent re-implementation of the probe's own comment-stripping rules, which reproduced
the live figure exactly (`own normalised 4955`):

| Variant | own-normalised | total | headroom |
|---|---|---|---|
| **Current tree (live probe)** | 4955 | **60953** | **+487** |
| §3a as written — every new token in `src/lib/motion/tokens.ts` | 5544 | 61542 | **−102** ✗ |
| **Recommended split** — only `SEAM` + `NAV_STAGGER_SELECTOR` charged | 5111 | **61109** | **+331** ✓ |
| Any variant **+ the `MotionPathPlugin` artifact** | — | 71232 | **−9792** ✗✗ |

`[VERIFIED: measured 2026-10-17 against the live tree; `gsap/dist/MotionPathPlugin.min.js` gzip-9 = 9690 bytes;
third-party subtotal 55998 and ceiling 61440 both read from the live probe]`

**Three consequences the plan must act on:**

1. **The §3a routing as written breaks the budget by 102 bytes before any logic exists.** The §Token & Layer
   Table's routing rule 1 sends every tween-config value to `tokens.ts`, which is *inside* the charged set.
   Amend rule 1 with the discriminator that makes the split principled rather than evasive: **a value that
   exactly one section's client leaf reads is a section-local named constant, even when a tween config reads
   it; `tokens.ts` holds only values shared across sections or phases.** Under that rule, `SEAM.*` (Phase 8's
   `use-section-handoff.ts` generalizes it, D-13) and `NAV_STAGGER_SELECTOR` (D-11: "Phase 7's rework keeps
   the same hook") stay charged; the `HERO_FLASHLIGHT` / `HERO_GLOW` / `HERO_RING` / `POINTER_QUERY` /
   `RING_FPS_*` / `ENTRANCE` / `SOBRE_REVEAL` blocks move to a section-local constants module. This is the
   same principle D-05/D-06 already applied to the flashlight *logic*, and the same principle Phase 3 applied
   to the physics registry ("kept out of the client provider and in its own module, so Phase 5's pile engine
   registers into a module about physics" `[VERIFIED: .planning/STATE.md:164]`).
2. **D-08 must be superseded: do not register `MotionPathPlugin`.** It is unaffordable by a factor of twenty
   (9690 B against 487 B), *and* `phase-03-raf` independently asserts the provider's registered plugin set is
   exactly `{ScrollTrigger, SplitText}` by set equality, so the registration turns a second probe RED
   `[VERIFIED: scripts/probe/phase-03-raf.ts:96-97, :543-557]`. It is also outside the import allowlist, which
   the budget probe checks by subset `[VERIFIED: scripts/probe/phase-03-budget.ts:76-84]`. **The touch
   auto-drift must be implemented with the plugins the phase already registers** — a looping two-axis tween
   (`x` + `y` with `repeat: -1, yoyo: true` or a `keyframes` array) reads the spec's `"auto drift path
   (looping)"` without an ellipse primitive, and `repeat`, `yoyo` and `keyframes` are all already in the props
   probe's non-property config allowlist `[VERIFIED: scripts/probe/phase-03-props.ts:110-165]`. Re-source
   `HERO_FLASHLIGHT.touchDriftRadiusPercent` as the drift **amplitude** percent rather than a MotionPath
   ellipse radius, and record the supersession of D-08 in the plan.
3. **331 bytes is 0.54 % of the ceiling.** The plan must (a) re-run `npm run probe` immediately after the
   `tokens.ts` edit and record the new total and headroom (the contract already requires this), (b) treat any
   further addition to the charged set as needing its own measurement, and (c) prefer derivations over new
   numbers where a value is arithmetic on another (`HERO_GLOW.offsetPx` is `-sizePx / 2`; `HERO_RING.offsetPx`
   is `-sizePx / 2` — the spec's own rows state both identities, so deriving them is faithful, not clever).

**One correction to §3a while the block is being rewritten.** The core mask's opaque stop is not 100 %: the
spec gives `coreMask` as `radial-gradient(circle 130px at X Y, #000 0%, transparent 100%)`
`[VERIFIED: docs/mockup-spec.json:862]` — black ends at **0 %**, and `100 %` is where *transparency* begins.
`HERO_FLASHLIGHT.coreMaskStopPercent: 100` is a misnomer. Ship three tokens instead:
`midMaskOpaqueStopPercent: 35`, `coreMaskOpaqueStopPercent: 0`, `maskTransparentStopPercent: 100` — one for
each stop the two gradients actually declare.

---

## The Probe Lattice: what pins this phase, and what must be amended

Thirteen probes pass today. Phase 4 touches four surfaces each pinned by a *different* probe. Four pins go
RED on the correct implementation. **Every amendment travels in the same commit as the change it reflects, and
is recorded** — the contract already sanctions this pattern explicitly for the props probe
`[VERIFIED: 04-UI-SPEC.md:555]`.

| Probe | Pin | What Phase 4 does to it | Action |
|---|---|---|---|
| `phase-03-primitives` | `page.tsx` must carry exactly **6** `<SplitReveal`, **5** `variant="heading"`, **1** `variant="eyebrow"`, **0** `<Reveal` `[VERIFIED: scripts/probe/phase-03-primitives.ts:549-558]` | Sobre's placeholder `[ sobre ]` heading is replaced by real content, and the Sobre content moves into `about.tsx` → the page surface becomes 5 / 4 / 1 / 0 | **Amend in the same commit** to the new expected tuple and keep the assertion (it still pins "one ScrollTrigger per section"). Record the change. **Do not** put Sobre's `<Reveal>` wrappers in `page.tsx` — the assertion is scoped to `PAGE_FILE`; `about.tsx` owns its own reveals, so the `revealWraps === 0` clause stays true |
| `phase-03-primitives` | `hero.tsx` must contain **zero** occurrences of `SplitReveal` + `SplitText` (comments excluded — `stripComments` runs first) `[VERIFIED: scripts/probe/phase-03-primitives.ts:527-532]` | unchanged in spirit — the hero title is never split | **No amendment.** Constraint on the implementation: the hero must not import or name either |
| `phase-03-debug` | `docs/CONVENTIONS.md` must contain **exactly one distinct `z-<digits>` token** `[VERIFIED: scripts/probe/phase-03-debug.ts:241-253]` | D-12 adds the `z-85` curtain layer to CONVENTIONS (e) → two tokens | **Amend in the same commit** to a *declared set* comparison (`{z-85, z-90}`), which preserves the assertion's value: a third, undocumented layer still fails. Record the change |
| `phase-03-raf` | The provider's registered plugin set is exactly `{ScrollTrigger, SplitText}` by set equality `[VERIFIED: scripts/probe/phase-03-raf.ts:96-97, :543-557]` | only if D-08 were kept | **No amendment** — D-08 is superseded (§Budget) |
| `phase-03-raf` | `requestAnimationFrame(` must appear **zero** times across `src/` `[VERIFIED: scripts/probe/phase-03-raf.ts:114-119, :559-571]` | the spec says the pointer mask updates "via rAF" | **No amendment.** The constraint is on the implementation: the frame source is the phase's single `gsap.ticker`. See Pitfall P1 |
| `phase-03-props` | Tree-wide, the set of files containing a tween-config key that is neither an allowed animated property nor a non-property config key must be **exactly equal** to the two declared exceptions `[VERIFIED: scripts/probe/phase-03-props.ts:504-534]` | new tween configs land in `sections/` | **No amendment.** Constraint: `maskImage`, `backgroundImage`, `webkitMaskImage` and proxy-object keys are **not** allowlisted. See Pitfall P2 |
| `phase-03-raf` | `ONE_LOOP_COUNTS` are asserted **on `motion-provider.tsx` only** `[VERIFIED: scripts/probe/phase-03-raf.ts:573-578]` | the hero adds a ticker callback in `sections/` | **No amendment** — the count is provider-scoped, so a section-level ticker subscription does not break it |
| `phase-03-raf` | `tokens.ts` must keep `REDUCED_MOTION_QUERY`, `REVEAL_ATTRIBUTE`, `REVEAL_ATTRIBUTE_VALUE` as single-quoted `export const NAME = '...'` literals `[VERIFIED: scripts/probe/phase-03-raf.ts:369-373, :473-476]` | the `tokens.ts` edit is in the same file | **No amendment.** Constraint: those three exports must not be moved or reshaped |
| `phase-03-raf` | The locale layout mounts `<MotionProvider` exactly once and gains no `'use client'` `[VERIFIED: scripts/probe/phase-03-raf.ts:647-652]`, `[VERIFIED: scripts/probe/phase-03-debug.ts:263-272]` | layout gains the inline pre-paint script (F1a) | **No amendment.** Constraint: one provider mount, no client directive |
| `phase-03-fallback` | `FALLBACK_MATRIX` cells are compared to the spec **verbatim**, and `fallback-matrix.ts` / `physics-registry.ts` must stay import-free `[VERIFIED: scripts/probe/phase-03-fallback.ts:45-57, :415-430]` | Phase 4 consumes the matrix; it does not edit it | **No amendment.** Do not add an import to either module |
| `phase-03-debug` | `useSearchParams` must appear **zero** times across `src/` `[VERIFIED: scripts/probe/phase-03-debug.ts:41-44]` | the hero's new client leaf must not read search params | **No amendment.** Constraint on the implementation |
| `phase-03-budget` | three charged paths + a 7-entry import allowlist + five declared artifacts `[VERIFIED: scripts/probe/phase-03-budget.ts:56-84]` | `tokens.ts` gains tokens | **No amendment to the probe** (that would be the forbidden ceiling-widening). Re-run and record the number |
| `run.cjs` | The runner's `PROBES` array is the phase's declared list | Phase 4 adds probes | **Append**, never replace — 03-05 recorded this as a standing rule `[VERIFIED: .planning/phases/03-motion-scaffold-reveal-primitives/03-05-SUMMARY.md:460-461]` |

**The probe-authoring conventions Phase 4's new probes must follow** (all four are established and enforced
by the existing suite): read files as **text** and never import anything under `src/` (Pitfall 10);
`stripComments` before every count; compare against `docs/mockup-spec.json` read as **data** with
`node:fs` rather than a transcription; and pair every built-output assertion with a source-file assertion
(CONVENTIONS (f)).

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|---|---|---|---|
| Hero data path (`profile` + `socialLinks` → hero props) | **Frontend Server (RSC)** | — | `getResume()` is `cache()`-wrapped and `server-only` (`src/lib/api/client.ts:1` imports `server-only`); QUALITY-02 + 02-D-21 keep sections non-fetching, so `page.tsx` awaits once and passes props (D-01) |
| `socialLinks` filter/sort helper | **Frontend Server (RSC)** — a pure module | — | pure function over `SocialLink[]`; no IO, no DOM, no client boundary. D-02 forbids a new accessor |
| Hero title accessible text | **Frontend Server (SSR)** | — | the base layer's `<h1>` is server-rendered; the masks are additive and script-written, so the no-JS document is already legible (F5b) |
| Flashlight three-layer mask writer | **Browser / Client** | — | masks are runtime geometry: the origin comes from the wrapper's `getBoundingClientRect()` (C1). Cannot be SSR'd |
| Pointer tracking | **Browser / Client** | — | `pointermove` + the phase's single `gsap.ticker`. `requestAnimationFrame(` is banned repo-wide |
| Cursor glow (520px @ 22 %) | **Browser / Client** | — | gated on `POINTER_QUERY`; decorative, `aria-hidden`, `pointer-events: none` |
| Cursor ring (28px) | **Browser / Client** | — | same gate + the `RING_FPS_*` low-end sample. Phase 8's `custom-cursor.tsx` supersedes it (D-15) |
| Entrance timeline (curtain → ignite → unmask → nav stagger → lead/socials → cue) | **Browser / Client** | — | one global GSAP timeline; StrictMode-idempotent via `useGSAP` |
| Curtain pre-paint gate (`play` / `skip`) | **Frontend Server (SSR)** + inline pre-paint script | Browser / Client | the markup is server-rendered and CSS-gated off the `<html>` attribute, which is why there is no flash in either direction (F1a) |
| `sessionStorage['portfolio_visited']` | **Browser / Client** | — | per-tab storage with no server visibility; written once per session |
| Hero→Sobre seam (scrubbed ScrollTrigger) | **Browser / Client** — section-local | — | D-13: hero-local and uncharged; Phase 8 generalizes it into `use-section-handoff.ts` |
| Sobre reveals (2 paragraphs, photo, CTA) | **Browser / Client** (`Reveal` leaves) | **Frontend Server (SSR)** | `about.tsx` is a Server Component that composes four client leaves; the server renders the visible state and the script applies the `from` state |
| Portrait `next/image` + dashed placeholder | **Frontend Server (SSR)** | Browser / Client (`onLoad` / `onError`), CDN/Static (the asset) | `next/image` optimizes at the server; the placeholder↔image swap is client state. No `remotePatterns` and no `public/` asset, so the placeholder is the **shipped** state |
| `Ver experiência` CTA scroll | **Browser / Client** | — | needs the Lenis instance (D-16); falls through to the native `href="#experiencia"` when the engine is destroyed |
| Sobre copy (`about.*`) | **Frontend Server (RSC)** — `next-intl` messages | — | chrome copy (02-D-06); `useTranslations` already works in an RSC here (`hero.tsx:7`) |
| New motion numbers / new CSS variables | **Build / config tier** | — | single-home discipline: `tokens.ts` (charged) vs `globals.css` `@theme inline` (uncharged) vs section-local constants |
| The `z-85` curtain layer declaration | **Build / config tier** | — | `docs/CONVENTIONS.md` (e); consumed by the curtain's class and asserted by a probe |

---

## Standard Stack

### Core

| Library | Version (on disk) | Purpose | Why this one |
|---|---|---|---|
| `next` | 15.2.4 | App Router, RSC, `next/image` | pinned; `page.tsx` awaits the accessor and still prerenders (Phase 2 measured this) |
| `react` / `react-dom` | 19.0.0 | Strict Mode is ON | the entrance timeline must be idempotent under double-invoke — `useGSAP` is the established answer |
| `gsap` | 3.13.0 | the entrance timeline, the breath, the drift, the seam scrub | already the repo's one tween engine; SplitText is free from 3.13 |
| `@gsap/react` | 2.1.2 | `useGSAP({ scope, revertOnUpdate })` | the autorevert that makes Strict Mode safe; the precedent `reveal.tsx` and `split-reveal.tsx` already set |
| `lenis` | 1.3.27 | the CTA's `scrollTo` | the phase's one scroll engine; `LENIS_ANCHOR_OFFSET` / `LENIS_ANCHOR_DURATION` already exist |
| `tailwindcss` | 4.1.14 | the token surface, the role classes, the new variables | CSS-first `@theme inline`; `--border-width-*` namespace verified present |
| `next-intl` | 4.3.12 | `hero.description` + the new `about.*` chrome copy | `useTranslations` in an RSC is already the hero's shape |
| `lucide-react` | 0.545.0 | the socials icons + the CTA's `arrow-right` | `Github`, `Linkedin`, `ArrowRight` all verified exported from the installed package |

### Supporting

| Library | Version | Purpose | When to use |
|---|---|---|---|
| `@radix-ui/react-aspect-ratio` | 1.1.7 | the portrait slot's 16/10 box | already installed; the Phase 1 contract names it for exactly this |
| `class-variance-authority` | 0.7.1 | any closed set this phase introduces | CONVENTIONS (a). **Note:** it is inside the motion layer's import allowlist, so a `cva` in a *section* file costs nothing against the budget |
| `playwright` | 1.64.1 (devDependency, Chromium installed) | the rendered reads | no config file exists; reads are ad-hoc `page.emulateMedia` / `page.setViewportSize` scripts |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|---|---|---|
| `gsap.ticker` for pointer tracking | `requestAnimationFrame` | **Not permitted** — `phase-03-raf` asserts zero occurrences of `requestAnimationFrame(` across `src/`. The spec's "rAF" is satisfied by the ticker, which *is* a rAF loop |
| `MotionPathPlugin` for the touch drift | a looping `x`/`y` tween with `repeat`/`yoyo` or `keyframes` | **Recommended.** 9690 B vs 487 B of headroom, plus a set-equality plugin assertion. D-08 superseded |
| a new `--flashlight-base` colour variable | `text-tertiary/50` | **Not permitted** — `01-UI-SPEC.md` §Color closes the derived set at four ("No fifth variable") |
| a `Skeleton` over the portrait slot | the dashed placeholder alone | the contract already resolved this: a `Skeleton` on top would be a second loading affordance `[VERIFIED: 04-UI-SPEC.md:80]` |
| `getSocialLinks()` accessor | one pure helper over `ResumeResponse.socialLinks` | D-02: the frozen 5-accessor surface is a Phase 2 contract |

**Installation:** **none.** Phase 4 installs no package. `gsap`, `lenis`, `@gsap/react`, `lucide-react`,
`next-intl` and `@radix-ui/react-aspect-ratio` are all already dependencies at the versions above.

**Version verification:** read from the installed packages this session —
`gsap 3.13.0`, `lenis 1.3.27`, `@gsap/react 2.1.2`, `next 15.2.4`, `lucide-react 0.545.0`,
`tailwindcss 4.1.14`, `typescript 5.9.3`, `node v22.16.0`, `npm 11.4.2`.

---

## Package Legitimacy Audit

**This phase installs no external package.** No `npm install` runs, no dependency is added, removed or
bumped, and `package.json` / the lockfile are untouched. The package-legitimacy gate therefore has no
subject, and the audit below records the *already-installed* packages this phase's code reaches for, so the
planner can see that nothing new enters the tree.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---|---|---|---|---|---|---|
| `gsap` | npm | ~10 yrs | very high | github.com/greensock/GSAP | OK | Already installed at 3.13.0 — no install |
| `lenis` | npm | ~3.5 yrs | ~1.9M/wk | github.com/darkroomengineering/lenis | OK (was `SUS` in Phase 3, mitigated) | Already installed at 1.3.27 — no install. Phase 3's `SUS` verdict was a recency flag on the latest patch, mitigated in Plan 03-01 |
| `@gsap/react` | npm | ~2 yrs | high | github.com/greensock/react | OK | Already installed at 2.1.2 |
| `lucide-react` | npm | ~4 yrs | very high | github.com/lucide-icons/lucide | OK | Already installed at 0.545.0 |
| `next-intl` | npm | ~4 yrs | very high | github.com/amannn/next-intl | OK | Already installed at 4.3.12 |
| `@radix-ui/react-aspect-ratio` | npm | ~4 yrs | high | github.com/radix-ui/primitives | OK | Already installed at 1.1.7 |

**Packages removed due to [SLOP] verdict:** none — no package was discovered or considered for install.
**Packages flagged as suspicious [SUS]:** none new. `lenis`'s Phase 3 `SUS` flag is historical, mitigated,
and recorded in `.planning/STATE.md:147`.

---

---

## Architecture Patterns

### System Architecture Diagram

```
                      ┌─────────────────────────────────────────────────────────────┐
  request /en  ──────▶ │  src/app/[locale]/layout.tsx   (SERVER COMPONENT)           │
                      │   • <html className="dark" data-entrance=? >                 │
                      │   • ONE inline pre-paint script ──▶ reads sessionStorage     │
                      │        writes documentElement.dataset.entrance = play|skip  │
                      │   • <MotionProvider> ×1   <GrainOverlay/>  <DebugOverlay/>  │
                      └───────────────────────────────┬─────────────────────────────┘
                                                      │
                      ┌───────────────────────────────▼─────────────────────────────┐
                      │  src/app/[locale]/page.tsx   (SERVER COMPONENT, async)       │
                      │   const { profile, socialLinks } = await getResume()         │
                      │        │            (cache()-wrapped, server-only)           │
                      │        ├──▶ <Section index={1}><Hero profile socialLinks/>   │
                      │        └──▶ <Section index={2}><About/>                      │
                      └───────┬───────────────────────────────────┬─────────────────┘
                              │                                   │
   ┌──────────────────────────▼───────────────┐   ┌───────────────▼──────────────────┐
   │ hero.tsx  (SERVER)                       │   │ about.tsx  (SERVER)              │
   │  • <h1> base layer  = Profile.name       │   │  • <p> eyebrow  01 — sobre       │
   │  • mid + core aria-hidden copies         │   │  • <h2 id="sobre-heading">       │
   │  • lead from messages.hero.description   │   │      sobre + <em>mim</em>        │
   │  • socials from the pure helper          │   │  • <Reveal> ×2 paragraphs        │
   │  • composes ▼                            │   │  • <Reveal> portrait slot        │
   └──────────────────────┬───────────────────┘   │      next/image | dashed SVG     │
                          │                       │  • <Reveal> CTA (client leaf)    │
   ┌──────────────────────▼───────────────────┐   └──────────────┬───────────────────┘
   │ hero-flashlight.tsx  (CLIENT LEAF)       │                  │
   │  reads: HERO_* / ENTRANCE.* local consts │                  │
   │  • 3 layers, mask writer from rect       │                  │
   │  • pointermove → mask (raw style write)  │                  │
   │  • gsap.ticker subscription (the ONE)    │                  │
   │  • stillness gate → breath tween         │                  │
   │  • touch: looping x/y drift tween        │                  │
   │  • composes the pointer overlay          │                  │
   │    (glow 520@22% + ring 28px)            │                  │
   └──────────────────────┬───────────────────┘                  │
                          │                                      │
   ┌──────────────────────▼───────────────────┐   ┌──────────────▼───────────────────┐
   │ entrance-screen.tsx  (CLIENT LEAF)       │   │ about-cta.tsx  (CLIENT LEAF)     │
   │  • curtain markup, CSS-gated on          │   │  onClick: lenis.scrollTo(        │
   │      html[data-entrance='play']          │   │    '#experiencia',               │
   │  • ONE global timeline:                  │   │    { offset: LENIS_ANCHOR_OFFSET,│
   │      curtain → ignite → unmask →         │   │      duration: LENIS_ANCHOR_      │
   │      nav stagger → lead+socials → cue    │   │      DURATION, easing: handoff })│
   │  • writes the session flag once          │   │  preventDefault() ONLY if handled│
   │  • reads NAV_STAGGER_SELECTOR            │   └──────────────────────────────────┘
   └──────────────────────┬───────────────────┘
                          │  drives the nav step against
                          ▼  [data-nav-item] on the EXISTING header
   ┌──────────────────────────────────────────────────────────────┐
   │ header.tsx / navbar-link.tsx / language-switcher.tsx /        │
   │ download-cv-button.tsx  — additive attribute ONLY (D-11)      │
   └──────────────────────────────────────────────────────────────┘

   ┌──────────────────────────────────────────────────────────────┐
   │ hero-seam.tsx  (CLIENT LEAF, section-local, D-13)            │
   │  ONE scrubbed ScrollTrigger, scrub = SEAM.scrubS             │
   │  outgoing hero shell: scale → 0.96, y → −40, filter blur → 6 │
   │      (blur gated on ≥ BLUR_MIN_VIEWPORT_PX), darken → 0.35   │
   │  layers first: cue, then lead + socials fade                 │
   │  incoming Sobre: y 60vh → 0, ease handoff                    │
   │  NO pin.  NO refresh call.  Reversible by construction.      │
   └──────────────────────────────────────────────────────────────┘

   src/globals.css  (uncharged)              src/lib/motion/tokens.ts  (CHARGED, +331 B)
     --hero-title-offset, --hero-lead-offset   SEAM.*  NAV_STAGGER_SELECTOR
     --pad-social-*, --pad-btn-x
     --border-width-strong, --border-width-hairline
     --sobre-*, --dash-photo
     html[data-entrance='skip'] [data-curtain] { display: none }
```

**Trace the primary use case:** a first visit → the inline script sets `play` before paint → the curtain is
visible, the hero title is server-rendered cream under it → the timeline runs curtain → ignite → unmask →
nav stagger → lead+socials → cue → the pointer moves and the mask writer recomputes from the wrapper rect →
the user scrolls and the seam scrubs the hero down while Sobre rises → the user clicks `Ver experiência` and
Lenis scrolls to `#experiencia` with the −56 px offset. A repeat visit → `skip` before paint → no curtain, the
hero at its end state. No JS → the attribute is absent → no curtain, the hero title cream and legible.

### Recommended Project Structure

```
src/components/sections/
├── hero.tsx                    # SERVER: props in, h1 + lead + socials out, composes the leaf
├── hero-flashlight.tsx         # CLIENT: 3 layers, mask writer, ticker, breath, drift
├── hero-pointer-overlay.tsx    # CLIENT: glow + ring (could live inside hero-flashlight.tsx)
├── hero-seam.tsx               # CLIENT: the ONE scrubbed ScrollTrigger (D-13)
├── hero-constants.ts           # UNCHARGED home for HERO_* / GLOW / RING / ENTRANCE / SOBRE_REVEAL
├── entrance-screen.tsx         # CLIENT: reworked curtain + the global timeline
├── about.tsx                   # SERVER: eyebrow, heading, 4 Reveal leaves, CTA leaf
├── about-cta.tsx               # CLIENT: the Lenis scrollTo leaf
└── about-portrait.tsx          # CLIENT: next/image + the dashed placeholder swap

src/lib/presentation/
└── social-links.ts             # the ONE pure filter/sort helper (D-02) — presentation, not api
```

`src/lib/motion/tokens.ts` (edit) carries only `SEAM` and `NAV_STAGGER_SELECTOR`. `src/globals.css` (edit)
carries the new variables and the `data-entrance` gate. `docs/CONVENTIONS.md` (edit) gains the `z-85` entry.

### Pattern 1: the three masked layers as one shared box

**What:** all three layers are absolutely-stacked copies of the same string inside **one** relatively
positioned box, and the mask is applied to each layer with a position computed from **that box's own rect**.
**When to use:** whenever a masked-layer effect must survive wrapping (320 px) and scrolling.
**Why:** the contract's own 320 px row states the reason — "All three layers are absolutely-stacked copies
inside **one** shared box, so they wrap identically. Masks are positioned relative to that box's own rect,
never the viewport" `[VERIFIED: 04-UI-SPEC.md:447]`.

```tsx
// Source: pattern derived from 04-UI-SPEC.md:447 (C1) + the props-probe constraint (raw style writes)
const rect = boxRef.current.getBoundingClientRect()
const x = clientX - rect.left
const y = clientY - rect.top
midRef.current.style.maskImage = `radial-gradient(circle ${HERO_FLASHLIGHT.pointerMidRadiusPx}px at ${x}px ${y}px, #000 0%, #000 ${HERO_FLASHLIGHT.midMaskOpaqueStopPercent}%, transparent ${HERO_FLASHLIGHT.maskTransparentStopPercent}%)`
```

The conversion must be recomputed on `resize` **and** on `ScrollTrigger.refresh()` — otherwise a wrapped
320 px title and a scrolled hero both put the light in the wrong place (C1).

### Pattern 2: the mask writer is a raw style write, never a tween config

**What:** masks are written with `element.style.maskImage = …` / `style.setProperty(…)` inside the ticker
callback.
**Why:** the props probe walks every tween-config object literal under `src/` and fails when a key is
neither an allowed animated property nor a non-property config key
`[VERIFIED: scripts/probe/phase-03-props.ts:504-534]`. `maskImage` is **not** in the allowlist
`[VERIFIED: scripts/probe/phase-03-props.ts:65-103]`, and the exception list is set-equality locked to
exactly two entries. So `gsap.to(el, { maskImage: … })` or a proxy-object tween
(`gsap.to({ r: 0 }, { r: 180, onUpdate })`) would each turn the probe RED. The spec agrees: "style updates via
rAF; no transition on mask (raw tracking)" `[VERIFIED: docs/mockup-spec.json:863]`.

### Pattern 3: one section-local scrubbed trigger, created once, never refreshed from the section

**What:** the seam is a single `gsap.timeline({ scrollTrigger: { trigger, start, end, scrub: SEAM.scrubS } })`
created inside `useGSAP({ scope, dependencies: [reducedMotion], revertOnUpdate: true })`.
**Why:** a scrubbed trigger is inherently reversible (ROADMAP criterion 6 needs no `toggleActions`), and the
provider owns refresh policy. `phase-03-raf` asserts `ScrollTrigger.refresh(` appears exactly once, in the
provider `[VERIFIED: scripts/probe/phase-03-raf.ts:110, :577-578]`, and Phase 3's CR-01 finding is that a
refresh running *during* trigger creation walks a trigger whose bounds are not written yet. **Do not call
`ScrollTrigger.refresh()` from the section.**

### Anti-Patterns to Avoid

- **`ScrollTrigger pin` for the seam.** `mechanics.implementationChoice` rejects it: "the CSS overlap
  (margin-top: -56px + z-index) and ScrollTrigger pin fight each other over spacing"
  `[VERIFIED: docs/mockup-spec.json — `sectionHandoff.mechanics.implementationChoice.reason`]`.
- **`overflow: hidden` on either shell root.** It breaks the sticky containing block Phase 8 depends on
  `[VERIFIED: 04-UI-SPEC.md:489-490]`.
- **A `from` state applied by the server.** The server renders the visible state; only the script applies the
  `from` state — that is what makes `noJs` and reduced motion both legible
  `[VERIFIED: src/components/motion/reveal.tsx:41-47]`.
- **A second `matchMedia`.** `usePrefersReducedMotion()` is the one reader; a leaf that opens its own
  desynchronises the moment the OS preference toggles.
- **`z-50` on the entrance counter.** The existing markup carries it
  `[VERIFIED: src/components/sections/entrance-screen.tsx:133]`, and CONVENTIONS (e) says "No other value may
  sit between the shell range and 60" `[VERIFIED: docs/CONVENTIONS.md:37]`. The rework must remove it (the
  counter sits inside the curtain's own stacking context and needs no z-index).

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---|---|---|---|
| Reversible scroll choreography | a `scroll` listener with manual lerp | `ScrollTrigger` with `scrub: SEAM.scrubS` | scrubbed triggers reverse for free, coalesce on the ticker, and already carry `invalidateOnRefresh: true` through `ScrollTrigger.defaults` |
| Smooth anchor scrolling | `element.scrollIntoView({ behavior: 'smooth' })` | `lenis.scrollTo(href, { offset: LENIS_ANCHOR_OFFSET, duration: LENIS_ANCHOR_DURATION, easing })` | the offset must be the token, not the literal (D-16); the native path lands past the seam |
| StrictMode-safe GSAP lifecycle | a raw `useEffect` with a manual `ctx.revert()` | `useGSAP({ scope, dependencies, revertOnUpdate: true })` | the existing `entrance-screen.tsx` raw-effect form is the repo's *anti*-analog (`reveal.tsx:33-39`) |
| Reduced-motion detection | a leaf-local `matchMedia` | `usePrefersReducedMotion()` from the provider | one resolved value with a live change listener; a second reader desynchronises |
| Fade/translate on scroll | a bespoke `IntersectionObserver` | `Reveal` (and its additive `duration` prop, spec conflict 4) | it already handles the passed-start guard, `will-change` hygiene and the `data-reveal` marker |
| A portrait placeholder | a `Skeleton` + a custom box | the documented dashed SVG slot | the contract resolved this: a `Skeleton` on top would be a second loading affordance, and the dashed slot is `ABOUT-02`'s shipped state |
| A socials icon switch | an inline ternary per platform | one closed lookup keyed by `SocialLink.icon`, `null`/unknown → label-only | the `partial` row requires that a missing icon renders label-only, never a fallback glyph |
| The touch drift path | `MotionPathPlugin` | a looping `x`/`y` tween (`repeat`/`yoyo` or `keyframes`) | the plugin costs 9690 B against 487 B of headroom and breaks a set-equality plugin assertion |

**Key insight:** in this repo the "don't hand-roll" list is unusually literal — the probes *enforce* it. A
hand-rolled frame source, a hand-rolled refresh, a hand-rolled `from` state and a hand-rolled mask tween are
each individually detectable, and three of the four are already asserted today.

---

## Common Pitfalls

### Pitfall P1: the spec says "rAF" and the probe bans `requestAnimationFrame(`

**What goes wrong:** the implementer reads `hero.flashlight.pointer.params.implementation` — "style updates
via rAF; no transition on mask (raw tracking)" — and writes a `requestAnimationFrame` loop. `npm run probe`
turns RED: `phase-03-raf` asserts **zero** occurrences of `requestAnimationFrame(` across all of `src/`,
labelled "a hand-rolled frame source" `[VERIFIED: scripts/probe/phase-03-raf.ts:114-119, :559-571]`.
**Why it happens:** the spec's word "rAF" describes a *technique*, and the repo's rule is that the technique
has exactly one home.
**How to avoid:** subscribe to the phase's single `gsap.ticker` from the hero's client leaf and tear the
subscription down in the `useGSAP` cleanup. The ticker *is* a rAF loop.
**Warning signs:** any `requestAnimationFrame` token in the diff; a ticker subscription with no matching
`gsap.ticker.remove`.

### Pitfall P2: a tween config key that is not on the props probe's allowlist

**What goes wrong:** `gsap.to(el, { maskImage: … })`, `gsap.set(el, { backgroundImage: … })`, or a proxy-object
tween (`gsap.to({ r: 0 }, { r: 180 })`) — the key is neither an allowed animated property nor a non-property
config key, so the tree-wide set-equality clause fails.
**Why it happens:** the extraction is a real parser over `gsap.to/from/fromTo/set/timeline` heads plus a
timeline variable's own `.to/.from/.fromTo`, so a proxy-object tween's numeric key is read as a geometry key.
**How to avoid:** write masks and any SVG geometry with raw `style` writes from a ticker/tween callback, and
keep every tween config to the allowlist (`x`, `y`, `scale`, `rotate`, `opacity`, `filter`, `clipPath`,
`transformOrigin`, …). The one legitimate proxy-object tween in the tree is declared debt with a reason
(`number-ticker.tsx`), and the list is locked at exactly two.
**Warning signs:** any new file appearing in the probe's `tree-wide violating files` output.

### Pitfall P3: the curtain's four pre-existing contract violations

**What goes wrong:** the rework fixes the typography and the `bg-black` but leaves `z-[999]`, the 100 ms
"loading" phase, or the `z-50` on the counter.
**Why it happens:** `entrance-screen.tsx` violates four separate rules simultaneously and the contract names
only some of them.
**How to avoid:** a checklist over the file — `z-[999]` → `z-85` (three occurrences, lines 103/113/119);
`bg-black` → `bg-background` (line 114 and the loading-phase twin at 104); the `text-3xl font-semibold
tracking-tight …` on the counter → `text-card-title-md text-primary` (line 133); the `z-50` on the same
element → removed; the raw `useEffect` + `gsap.to` with no autorevert → `useGSAP`. The `backdrop-blur-sm`
overlay at line 105 is a fifth question — the spec's curtain is a `clip-path` wipe, not a blur, so it should
go.
**Warning signs:** `grep -rnE 'z-\[999\]|bg-black|z-50' src/components/sections/` returning any hit after the
phase.

### Pitfall P4: Strict Mode double-invoke on the entrance

**What goes wrong:** the timeline runs twice, the session flag is written twice, or a second curtain is left
in the DOM. Phase 3 had to solve exactly this class of problem in the provider.
**Why it happens:** React 19 Strict Mode mounts, unmounts and remounts effects in development, and the
existing file has **no cleanup at all** — "raw `gsap` in `useEffect` with no autorevert (the anti-analog for
cleanup)" `[VERIFIED: .gsd context — 04-CONTEXT.md:125-127]`.
**How to avoid:** build the timeline inside `useGSAP` with `revertOnUpdate: true`; make the flag write
idempotent (write-once guard, or write it in the same effect body that starts the timeline so the cleanup
revert cannot re-trigger it); and assert the single-instance property in a probe (one `sessionStorage.setItem`,
one timeline construction).
**Warning signs:** the curtain flickering twice on a dev load; two `[data-curtain]` nodes in the DOM.

### Pitfall P5: the CR-01 crash class, which Phase 4 adds a third instance of

**What goes wrong:** toggling the OS reduced-motion preference from `reduce` back to `no-preference` while the
page is scrolled past a trigger's start throws
`TypeError: Cannot read properties of undefined (reading 'end')` at `ScrollTrigger.refresh` via
`ScrollTrigger.init`, reached from a `gsap.from` during the primitives' re-creation, and the locale error
boundary renders. Reproduces in development **and** in a production build; clean at scroll offsets ≤ 1500 px,
failing at 3000 px and at the bottom of a 5512 px document
`[VERIFIED: .planning/phases/03-motion-scaffold-reveal-primitives/03-RENDERED-EVIDENCE.md:193-251]`,
`[VERIFIED: .planning/WINDOWS.md — entry 11, status open]`.
**Why it happens:** a `reducedMotion` flip reverts and rebuilds every primitive's context in one commit; a
refresh triggered from `ScrollTrigger.init` during that rebuild walks a trigger whose recorded bounds are not
written yet `[VERIFIED: src/providers/motion-provider.tsx:32-42]`.
**How to avoid:** (a) do **not** add a refresh call anywhere in a section; (b) create the seam trigger inside
`useGSAP` with `revertOnUpdate: true` and guard on `reducedMotion` **before** creating anything; (c) if the
phase wants a green live-toggle read — and it does, because criterion 4 and criterion 6 are both
reduced-motion surfaces — carry a **scoped CR-01 fix** as an explicit task. The primitives already carry the
`hasPassedStart` guard `[VERIFIED: src/components/motion/reveal.tsx:27-29]`; the fix is a start-position guard
or a refresh-ordering change on the re-creation path.
**Warning signs:** the reduced-motion live-toggle read at a **scrolled** position rendering the locale error
boundary. Phase 3's own lesson: "a reduced-motion read must be taken at more than one scroll position: the
live toggle is clean near the top of the page and throws once the page is scrolled past the later reveals"
`[VERIFIED: .planning/phases/03-motion-scaffold-reveal-primitives/03-05-SUMMARY.md:53]`.

### Pitfall P6: the mask coordinate frame

**What goes wrong:** the mask is written in viewport coordinates (or the spec's `idleCenter: "viewport
center"` is read literally), so a scrolled hero and a wrapped 320 px title both put the light in the wrong
place.
**Why it happens:** the spec's `idleCenter` says "viewport center" while the mask is applied to the *title's*
box.
**How to avoid:** subtract the wrapper's `getBoundingClientRect()` origin (C1) and recompute on `resize` and
on `ScrollTrigger.refresh()`.
**Warning signs:** the light drifting off the title as the page scrolls; the light in the corner at 320 px.

### Pitfall P7: a hero reveal that splits the title

**What goes wrong:** someone wraps the hero `<h1>` in `SplitReveal` because the spec's `hero.display` row
mentions an unmask.
**Why it happens:** the row's `split` field is `NONE — do not SplitText the hero title`, and the *instead*
field is the implementation: unmask the whole three-layer wrapper with `clip-path`
`[VERIFIED: src/lib/motion/fallback-matrix.ts:110-127]`.
**How to avoid:** the spec's own `instead` field. And note the probe: `hero.tsx` must contain zero occurrences
of `SplitReveal` or `SplitText`.
**Warning signs:** `phase-03-primitives` RED with "the hero component references the split path".

### Pitfall P8: `tracking-wider` in the counter primitive outranks the role class

**What goes wrong:** the entrance counter is given `text-card-title-md`, but `NumberTicker`'s own base class
string contains `tracking-wider` `[VERIFIED: src/components/ui/number-ticker.tsx:70]`. `extendTailwindMerge`
extends only the **font-size** class group with the 13 role names
`[VERIFIED: src/lib/utils.ts:20-26]`, so `tracking-wider` and `text-card-title-md` are in different groups,
both survive, and the emitted letter-spacing is not the role's `-0.04em`.
**Why it happens:** the role utility sets `letter-spacing` internally, which `tailwind-merge` cannot see.
**How to avoid:** the UI-SPEC's typography grep is **scoped to `src/components/sections/`**
`[VERIFIED: 04-UI-SPEC.md:317]`, so the contract is satisfied by fixing the `className` the section passes.
But the rendered letter-spacing is still the primitive's. **Measure it in the rendered read and record the
observed value**, rather than assuming. Do not edit `src/components/ui/` (see Open Question Q1).
**Warning signs:** a rendered `letter-spacing` on the counter that is positive.

---

## Code Examples

### The seam trigger (section-local, D-13, CR-01-safe)

```tsx
// Source: pattern from src/components/motion/reveal.tsx:67-108 (useGSAP + revertOnUpdate)
//         + 04-UI-SPEC.md §Hero→Sobre Seam + 03-RENDERED-EVIDENCE.md read 3b (no refresh, guard first)
useGSAP(
  () => {
    if (reducedMotion) return                    // no trigger at all — fallbackMatrix.sectionHandoff.reducedMotion
    const hero = heroRef.current
    const sobre = sobreRef.current
    if (!hero || !sobre) return

    gsap.timeline({
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: `+=${SEAM.scrollSpanVh}%`,
        scrub: SEAM.scrubS,                      // reversible by construction; no toggleActions
        invalidateOnRefresh: true,               // already applied globally, stated for the reader
      },
    })
      .to(cueRef.current, { autoAlpha: 0, duration: SEAM.layersStaggerS })
      .to([leadRef.current, socialsRef.current], { autoAlpha: 0, stagger: SEAM.layersStaggerS }, '<')
      .to(hero, {
        scale: SEAM.containerScaleTo,
        y: SEAM.yPx,
        transformOrigin: SEAM.transformOrigin,
        filter: blurPermitted ? `blur(${SEAM.blurToPx}px)` : 'none',   // BLUR_MIN_VIEWPORT_PX gate
      })
      .to(darkenRef.current, { opacity: SEAM.darkenTo }, '<')          // full-strength ink child
      .to(sobre, { y: `${SEAM.incomingFromVh}vh` }, '<')
  },
  { scope: sectionRef, dependencies: [reducedMotion, blurPermitted], revertOnUpdate: true },
)
// NO ScrollTrigger.refresh() here. The provider owns refresh policy (fonts + images).
```

### The pre-paint entrance gate (F1a)

```tsx
// layout.tsx — stays a Server Component (phase-03-debug asserts no 'use client')
const ENTRANCE_GATE_SCRIPT = `
try {
  document.documentElement.dataset.entrance =
    sessionStorage.getItem('portfolio_visited') ? 'skip' : 'play'
} catch (_) {
  document.documentElement.dataset.entrance = 'play'
}
`
// …inside <body>, before the app tree:
<script dangerouslySetInnerHTML={{ __html: ENTRANCE_GATE_SCRIPT }} />
```

```css
/* globals.css — the curtain is hidden unless the pre-paint attribute says the entrance will play.
   No JS → no attribute → hidden → content visible immediately (fallbackMatrix.entranceSequence.noJs). */
[data-curtain] { display: none; }
html[data-entrance='play'] [data-curtain] { display: block; }
```

### The socials helper (D-02 — one pure function, no accessor)

```ts
// src/lib/presentation/social-links.ts — pure, no IO, no React
import type { SocialLink } from '@/types/entities'

export function visibleSocialLinks(links: SocialLink[]): SocialLink[] {
  return links.filter((link) => link.isVisible).sort((a, b) => a.displayOrder - b.displayOrder)
}
```

### The CTA's engine-first / anchor-fallback shape (D-16)

```tsx
// about-cta.tsx — the href is ALWAYS present; preventDefault() only when the engine handled it
const onClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
  const lenis = getLenis()                       // provider-owned handle; undefined under reduced motion
  if (!lenis) return                             // native anchor jump — the documented fallback
  event.preventDefault()
  lenis.scrollTo('#experiencia', {
    offset: LENIS_ANCHOR_OFFSET,                 // −56, the shared overlap token
    duration: LENIS_ANCHOR_DURATION,             // 1.2
    easing: (t: number) => EASES.handoff.gsap,   // 'power2.inOut' — no raw ease string
  })
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|---|---|---|---|
| `entrance-screen.tsx`: raw `useEffect` + `gsap.to`, no cleanup | `useGSAP({ scope, revertOnUpdate: true })` | Phase 3 established it (`reveal.tsx`, `split-reveal.tsx`) | StrictMode-safe; the phase's own comment calls the raw form "the shape this phase replaces, not one to copy forward" |
| A 100 ms "loading" phase before the session check | a pre-paint attribute gate | this phase (D-09) | removes the repeat-visit flash in both directions |
| `z-[999]` + `bg-black` for the curtain | `z-85` + `bg-background` | this phase (D-12) | brings the curtain inside CONVENTIONS (b) and (e) |
| `MotionPathPlugin` for a looping drift | a looping `x`/`y` tween | this phase (D-08 superseded) | 9690 B of budget preserved and a probe left green |
| `@radix-ui/react-icons` in the hero | `lucide-react` (the contract's declared icon library) | this phase | the socials icons come from the same library as the CTA's `arrow-right` |

**Deprecated / outdated in this repo's context:**
- `src/components/sections/hero.tsx`'s pre-contract type utilities
  (`text-4xl font-extrabold tracking-tighter sm:text-6xl …`) — replaced by `text-hero-display`.
- `src/components/sections/entrance-screen.tsx`'s `text-3xl font-semibold tracking-tight …` — replaced by
  `text-card-title-md text-primary`.
- `src/components/sections/hero.tsx`'s hardcoded social URLs and `t('github')` / `t('linkedin')` labels —
  replaced by `SocialLink.url` / `SocialLink.label` (data).
- `hero.title` in `messages/*.json` becomes **unused** once the `<h1>` renders `Profile.name` (D-04). Leave
  the key in place (Phase 7's i18n sweep owns message-file hygiene) and record it.

---

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|---|---|---|
| A1 | `HERO_FLASHLIGHT.idleStillnessGateMs = 4000` — the ROADMAP's "after 4s of stillness" is a **gate** distinct from the spec's 4 s breath cycle, and its value is the same 4000 ms | §F1(b) | The ROADMAP sentence could be *describing* the cycle, in which case the gate has no declared value and the phase needs a user-chosen number (e.g. 2 s). Wrong value = the light never rests long enough to breathe, or breathes while the pointer is moving. **User confirmation worth taking.** |
| A2 | The breath's ease is `soft` (`power1.out`) and its shape is `scale 0.96→1.04` + `opacity 0.85→1` with `repeat: -1, yoyo: true` | §F1(b), §3a | The spec gives only "radius/opacity oscillation" with no numbers or ease. Wrong numbers = a breath that reads as a pulse. The `repeat`/`yoyo` config keys are allowlisted, so the *shape* is safe; only the feel is at risk |
| A3 | The idle↔pointer radius handoff is instantaneous (no tween), because the spec says "no transition on mask (raw tracking)" | §Pitfalls P6 | If a tween is wanted, `maskImage` cannot be a tween key (props probe) — it would need a callback-driven write. Low risk: the spec is explicit |
| A4 | `--border-width-hairline: 1px` is the right home for the placeholder's stroke width, and the placeholder is an **SVG** rect (CSS `dashed` cannot express `6 6`) | §F4(3) | If a CSS `border: 1px dashed` were shipped instead, the `6 6` dash pattern would be lost and `--dash-photo` would have no consumer |
| A5 | The entrance curtain's markup is server-rendered and CSS-gated off the `<html>` attribute (rather than a client-only leaf) | §F1(a) | Contradicts the UI-SPEC's `noJs` row **as worded**; the row must be amended. If the amendment is rejected, the fallback is a client-only curtain with an accepted one-frame un-curtained hero on a first visit |
| A6 | The Sobre heading keeps a `SplitReveal variant="heading"` wrapper (inside `about.tsx`) so the `heading` variant still has a live consumer | §Open Q2 | If the heading is a plain `<h2>`, the page-surface probe tuple still changes and the `heading` variant's only consumers become the other four shells. Either way the probe is amended; this only affects the new tuple's value |
| A7 | Phase 4 carries a scoped CR-01 fix (the reduced-motion reverse-toggle crash) | §Pitfalls P5, §Open Q3 | Without it, criterion 4's and criterion 6's live-toggle reads at a scrolled position fail, and the phase cannot be verified green on its own reduced-motion surfaces |
| A8 | The hero's socials icons come from `lucide-react` (`Github`, `Linkedin`) rather than the current `@radix-ui/react-icons` | §Standard Stack | The contract declares `lucide-react@0.545.0` as the icon library and names lucide for the CTA's `arrow-right`; if radix icons are preferred for the socials, the two libraries coexist in the hero. Cosmetic only |
| A9 | An unknown non-null `SocialLink.icon` renders label-only, exactly like `null` | §Don't Hand-Roll, §F3 | `SocialLink.icon` is an open `string \| null`; a lookup map needs a fallback branch. The `partial` row's wording ("never a fallback glyph") supports label-only |
| A10 | The blur gate for the seam is evaluated as a `matchMedia('(min-width: 1024px)')`-style read (or an equivalent width read), not as a scroll-time measurement | §Code Examples | `BLUR_MIN_VIEWPORT_PX` is a static threshold; reading it per frame would be waste, and reading it once at creation would miss a live resize. A `matchMedia` change listener is the honest middle |

**If this table is non-empty, A1 and A5 are the two worth a confirmation checkpoint** — A1 because it is a
number the user should own, A5 because it amends a contract row.

---

## Open Questions (RESOLVED)

1. **Does `src/components/ui/` stay byte-untouched, or are `NumberTicker` / `TextFill` "reworked this phase"?**
   What we know: the Component Inventory table says both are "**Reworked this phase** (typography + the
   `props` probe exception)" `[VERIFIED: 04-UI-SPEC.md:80-82]`, while the same document says
   "`src/components/ui/` stays **byte-untouched** (57 files, zero commits in the phase window), so
   `npx shadcn@latest add <primitive>` still resolves" `[VERIFIED: 04-UI-SPEC.md:570-571]`. The two rows
   contradict each other.
   **RESOLVED:** `src/components/ui/` stays byte-untouched. The typography fix belongs entirely to the
   `className` the section passes (`entrance-screen.tsx:133`), which is where the pre-contract utilities
   actually live; the probe's exception reason for `text-fill.tsx` ("owned by the entrance-sequence rework in
   the next phase") is satisfied by the rework of the *call site*, and `phase-03-props` asserts the
   exception list by set equality — **removing `height` from `text-fill.tsx` or `val` from
   `number-ticker.tsx` turns that probe RED** `[VERIFIED: scripts/probe/phase-03-props.ts:171-182, :504-534]`.
   The residual `tracking-wider` (Pitfall P8) is recorded as a measured deviation, not fixed here.

2. **Is the Sobre heading a `SplitReveal`, and what does the page-surface probe become?**
   What we know: the spec's `sobre.reveal.scroll` covers only "About paragraphs and photo"
   `[VERIFIED: docs/mockup-spec.json:1019-1028]`, so the heading is not a scroll-reveal target; but the
   heading is a display heading and the `heading` variant exists. `phase-03-primitives` pins `page.tsx` at
   6/5/1/0 `[VERIFIED: scripts/probe/phase-03-primitives.ts:549-558]`.
   **RESOLVED:** the Sobre content moves into `about.tsx`, and the heading keeps a `SplitReveal
   variant="heading"` **inside `about.tsx`** (the probe's count is scoped to `page.tsx` only). The page
   surface becomes **5 split / 4 heading / 1 eyebrow / 0 generic**, and the probe's expected tuple is amended
   in the same commit, with the amendment recorded and the assertion retained.

3. **Is the CR-01 gap-closure in scope for Phase 4, or inherited?**
   What we know: `WINDOWS.md` entry 11 is **open**; `STATE.md` says "Hand a **gap-closure plan** for Phase 3
   before verifying it" `[VERIFIED: .planning/STATE.md:36-44]`; Phase 4 adds a new ScrollTrigger and has two
   reduced-motion criteria of its own.
   **RESOLVED:** **in scope, as one scoped task.** Phase 4's own reduced-motion live-toggle reads will hit the
   identical crash class, so inheriting it makes the phase unverifiable on criterion 4 and criterion 6. The
   task is bounded: reproduce the sequence as a scripted read, then apply a start-position guard or a
   refresh-ordering change on the primitives' re-creation path. If the planner declines, the alternative is to
   record the inherited defect explicitly and mark those two reads as blocked — which is a *worse* outcome for
   the phase gate.

4. **Does the entrance counter's letter-spacing get fixed or recorded?**
   What we know: `NumberTicker`'s base class carries `tracking-wider`
   `[VERIFIED: src/components/ui/number-ticker.tsx:70]`, and `tailwind-merge` cannot reconcile it with a role
   class because the roles extend only the font-size group `[VERIFIED: src/lib/utils.ts:20-26]`.
   **RESOLVED:** **recorded, and measured.** The UI-SPEC's typography grep is scoped to
   `src/components/sections/` `[VERIFIED: 04-UI-SPEC.md:317]`, so the contract is satisfied without touching
   `ui/`. The plan's rendered read must capture the counter's computed `letter-spacing` and the observed value
   is recorded as a declared deviation (a WINDOWS entry), so it is a measured fact rather than an assumption.

5. **What does `page.tsx` call — `getResume()` or `getProfile()`?**
   What we know: D-01 says "it awaits the aggregate once and passes `profile` + `socialLinks` down"; D-02 says
   no new accessor; `socialLinks` is only reachable through `getResume()`
   `[VERIFIED: src/lib/api/accessors.ts:17-51 — `getProfile` projects only `profile`; `socialLinks` is not
   exposed by any accessor]`.
   **RESOLVED:** `page.tsx` awaits `getResume()` once and destructures `{ profile, socialLinks }`. That is the
   single-request shape Phase 2 proved structurally, and it is the only route to `socialLinks` without adding
   an accessor. `page.tsx` becomes `async`; the route stays prerenderable because `fetchResume` resolves from
   the static mock in mock mode (Phase 2 measured the prerender).

6. **Does the entrance's `lowEnd` path need a detector?**
   What we know: `fallbackMatrix.entranceSequence.lowEnd` is `"skip curtain"`
   `[VERIFIED: src/lib/motion/fallback-matrix.ts:75]`; the contract already recorded for a sibling system that
   "this milestone has **no independent low-end detector** beyond the ring's frame sample"
   `[VERIFIED: 04-UI-SPEC.md:427]`.
   **RESOLVED:** no detector, and the row says so explicitly. The curtain's decision is taken **before paint**,
   so the ring's 1 s frame sample cannot gate it; the row is bound as "declared, unreachable this milestone,
   same end state as the `noJs` and repeat-visit paths". Inventing a hardware threshold would coin a spec
   value.

7. **How is the ≥1024 px blur gate read?**
   What we know: `BLUR_CAP_PX = 6` and `BLUR_MIN_VIEWPORT_PX = 1024` both exist
   `[VERIFIED: src/lib/motion/tokens.ts:103-107]`; `fallbackMatrix.sectionHandoff.mobile` says "keep it, but
   drop blur" `[VERIFIED: src/lib/motion/fallback-matrix.ts:68]`.
   **RESOLVED:** a `matchMedia('(min-width: ' + BLUR_MIN_VIEWPORT_PX + 'px)')` read with a change listener,
   feeding a `blurPermitted` boolean into the seam leaf's `useGSAP` dependencies — so a live resize rebuilds
   the timeline with or without the blur. Reading it once at creation would miss the resize; reading it per
   frame would be waste.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|---|---|---|---|---|
| Node.js | the probe harness, `next dev`, `next build` | ✓ | v22.16.0 | — |
| npm | the gate chain | ✓ | 11.4.2 | — |
| `node_modules` installed | everything | ✓ | — | — |
| TypeScript | `npx tsc --noEmit`, `tsc -p tsconfig.probe.json` | ✓ | 5.9.3 | — |
| Tailwind v4 | the token surface | ✓ | 4.1.14 | — |
| Playwright (devDependency) | the rendered reads | ✓ | 1.64.1 | — |
| Playwright Chromium browsers | the rendered reads | ✓ | `chromium-1248`, `chromium-1234`, `chromium-1217` (+ headless shells) present in the local `ms-playwright` cache | If a browser is missing: `npx playwright install chromium` |
| A free TCP port for `next dev` / `next start` | the rendered reads | ✓ (3000/3001/3005 were free before Phase 3 used 3007/3008) | — | Pick another port and **record which port each read used** — Phase 3 recorded this as a deviation, twice |
| `public/` portrait asset | ABOUT-02's *populated* state | ✗ | — | **The dashed placeholder is the shipped state** — verified: `public/` contains `cv`, `file.svg`, `fonts`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg` and no image |
| `next.config.ts` `images.remotePatterns` | a remote portrait source | ✗ | — | Not declared (the config is an empty object), so `next/image` can only serve local/`static` sources. The placeholder is the honest ship |
| A local `.env` with `NEXT_PUBLIC_USE_MOCK` | the data layer | ✓ (defaults to mock) | — | The mock branch is the default; the live branch is not exercised this phase |

**Missing dependencies with no fallback:** none — every blocking dependency is present.
**Missing dependencies with fallback:** the portrait asset and `images.remotePatterns` (both by design —
`ABOUT-02` ships the placeholder), and a Playwright browser if the cache is cleared.

---

## Validation Architecture

`workflow.nyquist_validation` is **absent** from `.planning/config.json` `[VERIFIED: .planning/config.json —
only `_auto_chain_active`, `use_worktrees`, `test_command`]`, so this section is included and the Nyquist
VALIDATION.md will be generated from it.

### Test Framework

| Property | Value |
|---|---|
| Framework | **The committed probe harness** — `scripts/probe/phase-*.ts`, compiled by `tsc -p tsconfig.probe.json` to CommonJS under `.next/gsd-probe`, executed by `scripts/probe/run.cjs`. **There is no vitest/jest/playwright config in this repo** — verified: no `vitest.config.*`, `jest.config.*`, `playwright.config.*`, and no `tests/`/`test/`/`__tests__/` directory |
| Config file | `tsconfig.probe.json` (compile) + the `PROBES` array in `scripts/probe/run.cjs` (the declared list) |
| Quick run command | `npx tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs --run-probe .next/gsd-probe/scripts/probe/phase-04-hero.js hero` (one probe, no build) |
| Full suite command | `npm run probe` (all probes; **recompiles first** — the compile is inside `run.cjs`) |
| Phase gate command | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` — the established order, with the build **first** and the probe compile **after** it, because `next build` wipes `.next/` (which contains the probe output) and both `next build` and `npx tsc --noEmit` are non-deterministic against a stale `.next` in this environment (WINDOWS entry 5, waived) |
| Rendered-read harness | ad-hoc Playwright scripts (no config file). Read `page.emulateMedia({ reducedMotion })`, `page.setViewportSize({ width: 320, height: … })`, `document.documentElement.scrollWidth`, computed styles, element counts. Phase 3's `03-RENDERED-EVIDENCE.md` is the template: **one command plus one observed value per read**, with the read's own limits stated |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|---|---|---|---|---|
| MOTION-03 | the entrance plays once per session, in the fixed order, with no repeat-visit flash | probe (structural) + rendered | `phase-04-entrance.ts` — asserts one timeline construction, one session-flag write, the six `ENTRANCE.*AtS` positions, the `NAV_STAGGER_SELECTOR` read, the `data-entrance` gate's presence in `globals.css` **and** the inline script in `layout.tsx` (source + built-output pair, CONVENTIONS (f)); rendered: `data-entrance` is `play` on a fresh context and `skip` after a reload, curtain count 1 → 0 | ❌ Wave 0 |
| HERO-01 | three masked layers, 180/80 idle and 300/130 pointer radii, box-relative masks | probe (structural) + rendered | `phase-04-hero.ts` — asserts the three radius tokens, that the mask writer reads `getBoundingClientRect()`, and that **no tween config carries a mask key**; rendered: 3 layer nodes, mask strings at a non-zero scroll offset and at 320 px | ❌ Wave 0 |
| HERO-02 | 4 s stillness → breath; rAF tracking; touch drift with no ring | probe (structural) + rendered | `phase-04-hero.ts` — asserts the stillness-gate token, one `gsap.ticker` subscription with a paired removal, the drift's `repeat`/`yoyo` config, and **zero** `requestAnimationFrame(` in the new files; rendered: the breath starts after the gate; `pointer: coarse` → drift and ring count 0 | ❌ Wave 0 |
| HERO-03 | glow 520 @ 22 %; ring 28 px; reduced motion → static core, no breath, no ring | probe (structural) + rendered | `phase-04-hero.ts` — asserts the glow/ring tokens and the `POINTER_QUERY` gate; rendered under `emulateMedia({ reducedMotion: 'reduce' })`: glow count 0, ring count 0, title resolves to the cream token, no mask element | ❌ Wave 0 |
| HERO-04 | lead + GitHub/LinkedIn socials from the data layer | probe (structural) + rendered | `phase-04-data.ts` — asserts the `socialLinks` helper is pure (no imports beyond the type), that `hero.tsx` declares no hardcoded `https://` URL and no `t('github')`/`t('linkedin')`, and that `page.tsx` awaits `getResume()`; rendered: both labels + `href`s present, matching the mock payload | ❌ Wave 0 |
| ABOUT-01 | eyebrow `01` + display heading with the serif italic accent | probe (structural) | `phase-04-about.ts` — asserts the eyebrow element's text **contains `01`**, the `' — '` separator constant, one `<h2 id="sobre-heading">`, the `text-section-display-xl` role and the accent span's `font-serif italic text-tertiary` | ❌ Wave 0 |
| ABOUT-02 | `next/image` with the dashed placeholder as empty/loading | probe (structural) + rendered | `phase-04-about.ts` — asserts the `next/image` import, the null check, the `onError` → placeholder path, and the SVG `stroke-dasharray`/`stroke-width`/`stroke` triple; rendered: placeholder count 1 and image count 0 with no asset | ❌ Wave 0 |
| ABOUT-03 | paragraphs + photo reveal on scroll | probe (structural) + rendered | `phase-04-about.ts` — asserts four `Reveal` wraps inside `about.tsx` with `duration = SOBRE_REVEAL.durationS` and per-element delays `0 / 0.08 / 0.16 / 0.24`; rendered under reduced motion: all four measure `opacity: 1 / transform: none` | ❌ Wave 0 |
| ABOUT-04 | `Ver experiência` → `#experiencia` | probe (structural) + rendered | `phase-04-about.ts` — asserts the `href="#experiencia"`, the `LENIS_ANCHOR_OFFSET` / `LENIS_ANCHOR_DURATION` tokens (never the literals), and `preventDefault()` inside the engine-present branch only; rendered: the click lands the `#experiencia` heading at the −56 px offset; under reduced motion it still navigates | ❌ Wave 0 |
| MOTION-03 / HERO-03 / ABOUT-03 / ABOUT-04 (cross-cutting) | reduced motion across all five surfaces | rendered | one read under `page.emulateMedia({ reducedMotion: 'reduce' })`: zero inline zero-opacity elements; hero title cream with no mask element; glow 0, ring 0, curtain 0 after 200 ms; four Sobre reveals at `opacity: 1 / transform: none`; hero shell with no inline `transform` or `filter` — **taken at a scrolled position as well as at the top** (Pitfall P5) | ❌ Wave 0 |
| HERO-01 / ABOUT-01 (cross-cutting) | no horizontal overflow at 320 px | rendered | `page.setViewportSize({ width: 320 })` → `document.documentElement.scrollWidth <= 320` and `getComputedStyle(document.documentElement).overflowX !== 'hidden'` | ❌ Wave 0 |
| All | the four amended probe pins stay green | probe | `npm run probe` → `✓ all NN probes passed` with the new count and no `-FAIL` line | ✅ (amendments) |

### Sampling Rate

- **Per task commit:** the one probe that task owns — `npx tsc -p tsconfig.probe.json && node
  --conditions=react-server scripts/probe/run.cjs --run-probe .next/gsd-probe/scripts/probe/<file>.js <label>`
  — plus `npx tsc --noEmit && npm run lint` (the husky pre-commit hook runs both).
- **Per wave merge:** `npm run probe` (full suite, all probes) — the amendments to `phase-03-primitives` and
  `phase-03-debug` must be green from the same commit as the change they reflect.
- **Phase gate:** the full clean-build chain (above), plus the rendered reads recorded as command + observed
  value in a `04-RENDERED-EVIDENCE.md` in the style Phase 3 established.

### Wave 0 Gaps

- [ ] `scripts/probe/phase-04-entrance.ts` — covers MOTION-03 (the timeline's order, the once-per-session
      write, the `data-entrance` gate's source + built-output pair)
- [ ] `scripts/probe/phase-04-hero.ts` — covers HERO-01/02/03 (the three layers, the radii tokens, the mask
      writer's rect origin, the ticker subscription pair, the stillness gate, the drift config, the glow/ring
      gates)
- [ ] `scripts/probe/phase-04-data.ts` — covers HERO-04 (the pure helper, the absence of hardcoded URLs and
      chrome labels in `hero.tsx`, `page.tsx`'s `getResume()` call)
- [ ] `scripts/probe/phase-04-about.ts` — covers ABOUT-01/02/03/04 (the eyebrow's `01`, the heading + accent,
      the portrait's SVG placeholder triple, the four reveals' timings, the CTA's tokens + fallthrough)
- [ ] `scripts/probe/run.cjs` — **append** the four labels to `PROBES` (never replace the array; 03-05
      recorded this as a standing rule)
- [ ] The four probe-pin amendments, each in the same commit as its cause: `phase-03-primitives.ts`'s
      page-surface tuple (6/5/1/0 → 5/4/1/0) and `phase-03-debug.ts`'s CONVENTIONS single-token clause
      (→ a declared two-token set)
- [ ] No framework install is needed — the harness exists and is wired as `workflow.test_command`
- [ ] The rendered reads need **no new infrastructure** (Playwright + Chromium are installed) but there is no
      config file, so each read is a one-off script whose command is recorded verbatim

*(The 22 UI-state rows and the 8 newly-rown pairs from §F3 are verified as held-out visual reads, not as
automated unit tests; the shared overflow row lifts as `{ statement, verification: backstop }` exactly as the
existing `E1` overflow row does.)*

---

## Security Domain

`security_enforcement` is absent from `.planning/config.json`, so it is treated as enabled.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---|---|---|
| V2 Authentication | no | the site has no auth surface; there is no session, no credential and no login route |
| V3 Session Management | no | `sessionStorage['portfolio_visited']` is a UI flag, not a session token; it carries no identity and grants no capability |
| V4 Access Control | no | no protected resource and no role check exists in this milestone |
| V5 Input Validation | **yes** | three real boundaries, all of them new this phase: (a) `SocialLink.url` → an `href`; (b) `SocialLink.icon` → a lookup key; (c) the inline pre-paint script's source. Each gets a typed, closed treatment (below) |
| V6 Cryptography | no | no hashing, signing, encryption or randomness is introduced |
| V7 Error Handling & Logging | partial | the hero never fetches (D-01), so the only failure surface it adds is the portrait's `onError`, which degrades to the documented placeholder rather than to a broken-image glyph. The payload-failure surface is Phase 2's `error.tsx` |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---|---|---|
| **URL-scheme injection via `SocialLink.url`** — a mock/API row carrying `javascript:…` or `data:` rendered straight into `href` is a stored-XSS vector the moment the live backend is switched on | Tampering / Elevation | The helper stays pure and the render goes through `next/link`; **add a scheme guard in the pure helper** (accept only `https:`/`mailto:`, else drop the row) or record the decision that the API is trusted-by-contract. Recommend the guard — it is 3 lines in the module D-02 already creates |
| **`dangerouslySetInnerHTML` on the pre-paint script** — a string built from request data would be an injection sink | Tampering | The script is a **module-level constant literal** with no interpolation of any request-derived value. Assert this in `phase-04-entrance.ts`: the script constant contains no `${` and no template expression |
| **Remote-image fetch via the portrait** — an `imageUrl` from the payload handed to `next/image` without `remotePatterns` | Information Disclosure | `next/image` refuses an un-allowlisted remote host by configuration, which is the correct default here. Since `remotePatterns` is **not** declared, only local sources resolve; the placeholder is the shipped state (ABOUT-02). Do not add `remotePatterns` in this phase |
| **SVG label as markup** — the placeholder's `[SUA FOTO]` and the portrait's `alt` | Tampering | The label is a `messages/*.json` chrome string rendered as a **text node** inside `<text>`, never as markup. No `innerHTML`, no `set:html` |
| **`sessionStorage` throwing** in privacy modes → an unhandled exception before paint | Denial of Service | The inline script wraps the read in `try/catch` and defaults to `play`; the client leaf wraps its own read too. The existing helper at `entrance-screen.tsx:14-26` does **not** guard, and that is a small pre-existing defect this phase repairs |
| **A full-viewport decorative overlay swallowing input** | Tampering | The pointer overlay and the curtain both carry `pointer-events-none`; CONVENTIONS (e) makes this a security property, not a style `[VERIFIED: .planning/STATE.md:110]`. Assert it in the probe |
| **Instrumentation leakage** — the `?debug=1` overlay reading new state | Information Disclosure | The overlay is unchanged and stays behind the query flag with `aria-hidden`; Phase 4 must not wire any hero state into it |

---

## Sources

### Primary (HIGH confidence — read this session, with the tool named)
- `npm run probe` (2026-10-17) — `phase-03-budget total 60953 ceiling 61440 headroom 487 (own files 8)`,
  `third-party subtotal 55998`, `own normalised 4955 (raw 13699)`; `✓ all 13 probes passed`
- Independent re-implementation of the probe's comment-stripping + gzip-9 measurement, reproducing `4955`
  exactly, then measuring the §3a token block (+589 → 61542, −102) and the recommended split (+156 → 61109,
  +331), and `MotionPathPlugin.min.js` gz = 9690
- `scripts/probe/phase-03-budget.ts` (265 lines, read in full) — `MOTION_LAYER_PATHS`, `IMPORT_ALLOWLIST`,
  `DECLARED_ARTIFACTS`, the two clauses
- `scripts/probe/phase-03-props.ts` (542 lines, read in full) — the animated-property allowlist, the
  non-property config keys, the two-entry exception list, the tree-wide set-equality clause
- `scripts/probe/phase-03-raf.ts` (660 lines, read in full) — `ONE_LOOP_COUNTS`, `ABSENT_ACROSS_SRC`,
  `PLUGIN_ALLOWLIST` set equality, the belt clause, the provider-mount clause
- `scripts/probe/phase-03-primitives.ts` — the page-surface tuple (6/5/1/0) and the hero-no-split clause
- `scripts/probe/phase-03-debug.ts` — the CONVENTIONS single-`z-\d+`-token clause, the layout clauses
- `scripts/probe/phase-03-fallback.ts` — the verbatim-cell comparison and the import-free clauses
- `docs/mockup-spec.json` — `sections[hero]`, `sections[sobre]`, `animations[hero.*]`, `animations[sobre.*]`,
  `interactionArchitecture.entranceSequence`, `.sectionHandoff`, `.performanceBudget`, `.fallbackMatrix`,
  `.eases`, `components.buttons`
- `src/` read in full or in the relevant region: `components/sections/{hero,entrance-screen,section,header,navbar,navbar-link}.tsx`,
  `components/{language-switcher,download-cv-button}.tsx`, `components/ui/{number-ticker,text-fill,logo}.tsx`,
  `components/motion/{reveal,split-reveal}.tsx`, `providers/motion-provider.tsx`,
  `lib/motion/{tokens,eases,fallback-matrix}.ts`, `lib/api/accessors.ts`, `lib/mock/{profile,social-links}.ts`,
  `lib/utils.ts`, `lib/presentation/nav.ts`, `types/entities.ts`, `app/[locale]/{page,layout}.tsx`,
  `globals.css`, `next.config.ts`, `package.json`, `hooks/use-mobile.ts`
- `.planning/phases/03-.../03-RENDERED-EVIDENCE.md` read 3b + the verdict table;
  `.planning/WINDOWS.md` entry 11; `.planning/STATE.md`; `.planning/config.json`; `docs/CONVENTIONS.md`
- `node_modules/tailwindcss/dist/default-theme.js` via `require()` — `borderWidth = {"0":"0px","2":"2px","4":"4px","8":"8px","DEFAULT":"1px"}`
- Installed versions read from `node_modules/*/package.json`: `gsap 3.13.0`, `lenis 1.3.27`,
  `@gsap/react 2.1.2`, `next 15.2.4`, `lucide-react 0.545.0`, `tailwindcss 4.1.14`, `typescript 5.9.3`
- `lucide-react@0.545.0` export check via `require()` — `Github`, `Linkedin`, `ArrowRight` all present
- Filesystem checks: `public/` contents (no portrait), `src/components/ui/` (57 files), no test config file,
  no test directory, Playwright browser cache present

### Secondary (MEDIUM confidence)
- `.planning/phases/04-hero-v2-sobre/04-UI-SPEC.md` and `04-CONTEXT.md` — the design contract and the locked
  decisions. Read as the authority for *intent*; every number they cite was re-checked against the spec or the
  probes above, and two were found stale or misnamed (§F2, the core-mask stop percent)
- `.planning/phases/01-foundations-design-system/01-UI-SPEC.md` — the milestone contract: the 13 roles, the
  four weights, the derived-colour closure, the measured contrast table, the 320 px rules, the a11y floor
- `.planning/ROADMAP.md` Phase 4 — the 9 success criteria and the engineering standards
- `.planning/phases/03-motion-scaffold-reveal-primitives/03-CONTEXT.md`, `03-05-SUMMARY.md`,
  `.planning/STATE.md`'s Decisions section — the Phase 3 decisions this phase inherits

### Tertiary (LOW confidence)
- The breath's shape and ease (A2), the stillness gate's value (A1), and the drift's amplitude/duration
  (re-sourced from the spec's open `touch` row) are **resolved defaults**, not spec values. They are recorded
  as assumptions rather than presented as facts.

---

## Metadata

**Confidence breakdown:**
- **Standard stack: HIGH** — every version read from the installed packages; no new dependency is introduced,
  so there is nothing to verify and nothing to slop-check
- **The probe lattice: HIGH** — all thirteen probes read as source, the live run reproduced, and each pin's
  exact expected value quoted from the file with its line range
- **The budget arithmetic: HIGH on the direction and magnitude, MEDIUM on the exact bytes** — the reproduction
  matched the probe's own figure exactly, but the §3a block was measured from a representative transcription
  of its layout, so the plan must re-run `npm run probe` for the authoritative number (which the contract
  already requires)
- **Architecture: HIGH** — every tier assignment is grounded in an existing file's own constraint (server-only
  markers, client directives, the probe scopes)
- **Pitfalls: HIGH** — seven of the eight are directly asserted by a committed probe or recorded in a rendered
  read; P8 is verified by reading the two files involved
- **The five FLAG resolutions: MEDIUM-HIGH** — F2, F3, F4 and F5 are resolved from quoted sources; F1(a) is a
  mechanism recommendation that requires a one-line contract amendment, and F1(b) rests on assumption A1
- **The spec's own open values (A1, A2): LOW** — resolved defaults, flagged for confirmation

**Runtime State Inventory:** not applicable — Phase 4 is a build phase, not a rename/refactor/migration. Its
only persistent runtime state is the pre-existing `sessionStorage['portfolio_visited']` UI flag, whose
semantics (once per session, per tab) are unchanged; D-09 changes only *when* it is read.

**Research date:** 2026-10-17
**Valid until:** ~2026-11-16 (30 days) for the architecture and the probe lattice; **re-measure the budget
number immediately before planning the `tokens.ts` edit**, because a 331-byte margin is inside the noise of a
formatting choice.

