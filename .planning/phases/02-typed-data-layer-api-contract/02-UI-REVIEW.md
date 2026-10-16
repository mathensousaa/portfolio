# Phase 2 — UI Review

**Audited:** 2026-10-16
**Baseline:** **No phase-owned UI-SPEC exists** (`02-*-UI-SPEC.md` absent). Screened against abstract 6-pillar standards, constrained by the inherited Phase-1 contract (`01-UI-SPEC.md`) and `docs/CONVENTIONS.md`. `01-UI-SPEC.md` is *not* the baseline for this phase — it scopes Phase 1's shells — but its design system, spacing scale, typography roles, radii table and accessibility floor bind every later phase that renders.
**Screenshots:** captured — 3/3 (`en-desktop-1440x900`, `en-tablet-768x1024`, `en-mobile-375x812`) in `.planning/ui-reviews/02-20261016-175150/`, plus two defect-evidence crops (`crop-errorboundary-focus-ring.png`, `crop-errorboundary-focus-ring-CONTROL.png`) and one boundary-context shot (`crop-errorboundary-probe-1440.png`). Served from `localhost:3000`. The three viewport captures show the **Phase-1 surface**, which this phase did not modify — they are a regression check, not phase-2 output. The circular "N" badge is the Next.js dev-tools indicator, not app UI.
**Interaction captures:** off (`workflow.ui_interaction_capture` is false — the key is absent from `.planning/config.json`) — no interaction-state captures were stored. Live runtime checks (focus state, ring-offset A/B, computed-style and contrast measurement) were taken via the Playwright MCP over the running dev server; the method is disclosed per finding.

---

## Applicability & Scope — read this before the scores

This phase is a **data layer**, and the workflow's precondition set is only partly met. Recorded plainly rather than papered over:

| Workflow precondition | State | Consequence |
|---|---|---|
| Phase executed (SUMMARY files present) | **MET** — `02-01…02-06-SUMMARY.md` | The workflow may proceed |
| Phase-owned UI-SPEC | **UNMET** — no `02-*-UI-SPEC.md` | Baseline falls back to abstract standards + inherited Phase-1 contract |
| Changed frontend files with a render surface | **MET, but narrowly: 1 of 21** | Audit is scoped to that one file |

**Scope census, machine-verified.** `git diff --name-status 2198585 HEAD -- src/` yields 21 files. Exactly one contains JSX or a `className`:

```
$ git diff --name-only 2198585 HEAD -- src/ | xargs grep -ln "className"
src/app/[locale]/error.tsx
$ git diff --name-only 2198585 HEAD -- src/ | xargs grep -ln "<div|<main|<p |<button|<span|<h1|<h2"
src/app/[locale]/error.tsx
```

The other 20 (`src/types/*`, `src/lib/mock/*`, `src/lib/api/*`, `src/lib/presentation/*`, `src/lib/i18n/localized.ts`, `src/config/environment.ts`) are types, data tables and pure functions. **They have no UI surface and are not scored.** `src/app/[locale]/layout.tsx` is byte-identical to HEAD (D-21 held) and `.env.example` is documentation. The temporary `/scratch` route is gone (`/en/scratch` → 404, zero `scratch` references under `src/`).

**Why the one file is nonetheless in scope.** `01-UI-SPEC.md:507` — the Phase-1 contract's own error-state row — reads: *"**None in this phase.** No shell performs IO, so there is no failure path to design. **Error presentation is the Phase 2 API client's responsibility.**"* The same hand-off appears at `01-UI-SPEC.md:584`. Phase 2 accepted that delegation and shipped it as `src/app/[locale]/error.tsx` — the locale segment's error boundary, deliberately retained when the scratch route was deleted (`02-05-SUMMARY.md:90`). So this is a **delegated, in-scope, user-facing surface**, and the phase's only one.

**The honest caveat that governs every score below.** The contract delegated the surface and then specified **nothing** about it — no error copy row, no layout, no type role, no radius. Phase 2 therefore invented the surface in-line, under a hard engineering constraint (zero imports, so `scripts/probe/phase-02-boundary.ts` can render it in a CommonJS process — `error.tsx:15-21`). Several findings below are **contract gaps that shipped**, not implementation failures. The scores judge the rendered result, as the Phase-1 precedent does ("the rendered page is what this audit scores"), but the root cause is named with each one.

**This is not a phase-wide UI grade.** `15/24` summarizes one 52-line component. It is not comparable to Phase 1's `15/24`, which scored the whole rendered page.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 2/4 | The phase's only user-facing copy is an English-only generic `Try again` plus a raw `error.message` dump — developer diagnostics shown as the visitor's error state, with the production-safe `digest` typed but never rendered |
| 2. Visuals | 2/4 | The boundary renders an out-of-identity fallback with no heading element at all and no brand signal — a coherent focal column, but differentiation is colour-only and the error document has zero headings |
| 3. Color | 3/4 | Token discipline is clean and the muted/background pair measures 7.642:1 (contract 7.63:1) — but `focus:ring-offset-2` without `ring-offset-background` resolves the offset band to Tailwind's `#fff` literal, drawing a 2px white halo at 19.756:1 on the near-black page |
| 4. Typography | 2/4 | **Zero role classes in any of the 21 phase files** — the boundary's copy renders at inherited defaults (16px/400/24px) instead of `text-body`, so the UI-SPEC's zero-hit test passes *vacuously*: nothing was violated, nothing was assigned either |
| 5. Spacing | 3/4 | Every spacing value is on the locked 8-point scale with zero bracketed literals — but the control's `rounded-sm` (measured 6px) contradicts the contract's own radii table, which assigns `--radius-pill` (999px) to "Pills, buttons, nav indicator, dock", and `py-24`/`max-w-prose` are unnamed magic values |
| 6. Experience Design | 3/4 | Error state, `role="alert"`, working `reset` and a new `<main>` landmark all present and probe-proven — but the state is a dead end (no nav survives) and is **unreachable in the shipped app** (verified across 5 routes), so it ships unexercised where a visitor would meet it |

**Overall: 15/24** — scoped to one component; see *Applicability & Scope*.

---

## Top 3 Priority Fixes

1. **The phase ships user-facing error copy that no design contract covers, and what it ships is developer diagnostics.**
   `error.tsx:39` renders `<p className="text-muted-foreground">{error.message}</p>`. In dev — and for any client-thrown error in production — that is the raw `DataLayerError` text, which by construction names the internal request URL: `client.ts:17-25` builds the message as `` `${detail} (${url})` ``, e.g. *"the resume request could not reach the API (http://localhost:3001/api/v1/resume)"*. In production, Next.js redacts a server-thrown message to a generic framework string plus a digest — the phase's own security review documents exactly this at `02-SECURITY.md:101-103` — so the visitor gets a verbose framework notice instead. Either way the visitor never sees a designed error state. Meanwhile `error.tsx:26` types `digest?: string` and **never renders it** — the one production-safe diagnostic handle is discarded while the unsafe message is displayed. And `error.tsx:47`'s `Try again` is English-only on a first-class `/pt-BR` app.
   *Impact:* the one failure path a visitor can hit speaks English, shows infrastructure in dev / framework boilerplate in prod, and gives support nothing to match on.
   *Fix:* render `digest` (e.g. `Código: {digest}`) instead of `error.message`; add a heading and a locale-aware line home; and close the contract hole — add an **Error state** row to the copywriting contract with heading/body/CTA strings for both locales, since `01-UI-SPEC.md:507` delegated the surface and left the copy undefined.

2. **The focus ring draws a hard white halo on the dark page.** `error.tsx:45` carries `focus:ring-2 focus:ring-ring focus:ring-offset-2` **without** `ring-offset-background`. `error.tsx` is the only focusable-ringed element in the phase; the two shadcn siblings in the repo both include the class (`dialog.tsx:64`, `sheet.tsx:69`). Measured live on the injected boundary markup: `--tw-ring-offset-color` = `#fff`, `box-shadow` = `rgb(255, 255, 255) 0px 0px 0px 2px, oklch(0.553 0.013 58.071) 0px 0px 0px 4px` — **19.756 : 1** against `--background` (`oklch(0.147 0.004 49.25)`). A ≤46px-region A/B capture (`crop-errorboundary-focus-ring.png` vs `-CONTROL.png`) shows the band vanishing when only `focus:ring-offset-2` is removed, so the offset is the sole cause. `globals.css` declares no `--tw-ring-offset-color`, and Tailwind's `@property` sets `initial-value: #fff` with `inherits: false` — so the literal reaches the UI through an *omitted* token class, which is precisely what `docs/CONVENTIONS.md:14-15` and the accessibility floor's "focus ring from the existing `--ring` token" (`01-UI-SPEC.md:645-646`) exist to prevent.
   *Impact:* keyboard and click focus on the error control reads as an off-brand white flash; visually the loudest state the boundary has.
   *Fix:* add `ring-offset-background` to `error.tsx:45` — one class. (`language-switcher.tsx:46` omits it too; pre-existing, outside this phase, worth the same one-word fix.)

3. **The error state is a dead end, and currently unreachable — so it ships unexercised.** `src/app/[locale]/layout.tsx:79-98` mounts providers, grain and GA but **no chrome**; the header/nav/footer live in the page the boundary replaces. On error the visitor therefore loses every navigation affordance and is left with `reset` and the browser Back button. On top of that, nothing in the shipped app can trigger the boundary today: `src/app/[locale]/page.tsx` does not import the data layer, `/scratch` was deleted in `cc65e87`, and a five-route probe (`/en`, `/pt-BR`, `/en/scratch`, `/en/nonexistent`, `/en/links`) returned **no** `data-error-boundary` markup on any of them. That is honest per D-18 — sections land in Phases 4–6 — but it means criterion 2's *rendered* state is now provable only by `scripts/probe/phase-02-boundary.ts`, never in situ.
   *Impact:* a real visitor who hits a data failure is stranded; the state's rendered quality is unverified where it will actually appear.
   *Fix:* add a locale-aware link home inside the boundary (a plain `<a>` costs no import — the probe constraint is about *modules*), and re-verify the state as soon as Phases 4–6 wire the data layer to a route.

**Further findings (WARNING):** no type role applied to the boundary (Pillar 4); `rounded-sm` contradicts `--radius-pill` (Pillar 5); `py-24` and `max-w-prose` are unnamed magic values where `CONVENTIONS.md:21-24` requires named ones (Pillar 5); `digest` typed but unrendered (Pillars 1, 6); focus is not moved to the boundary on error (Pillar 6); control height measures 42px against `--touch-target`'s 44px — *forward-looking*, since `01-UI-SPEC.md:642-643` scopes that rule from Phase 4 (Pillar 5).

---

## Detailed Findings

### Pillar 1: Copywriting (2/4)

**The surface has no copy contract, and the copy shows it.** `01-UI-SPEC.md:507` handed error presentation to this phase and specified no strings — so there is no declared CTA/empty/error copy to compare against, only the abstract standard. Three concrete defects:

- **Generic label.** `error.tsx:47` renders `Try again` — a literal hit on the generic-label pattern the pillar exists to catch (`Submit|Click Here|No data|No results|went wrong|try again|error occurred`). It is the only rendered string in the entire phase: `grep` for both generic-label and error-phrase patterns across all 21 phase files returns exactly this one line. **Fair credit:** this is a *disclosed* deferral — `WINDOWS.md:21` (Known Stub #4) and `02-06-SUMMARY.md:68,225,307` record it as deliberate, scoped to Phase 7 (`I18N-01`), with the reason (`next-intl` would need a provider the boundary probe does not mount). The deferral is honest; the rendered UX is still English-only on an app whose default locale routing is `/pt-BR`.
- **Developer diagnostics as user copy.** `error.tsx:39` renders `{error.message}` — see priority fix 1. `02-SECURITY.md:101-106` assesses this on the *security* axis and closes it ("No action proposed": the hostname is public by construction). That assessment is sound and is not relitigated here; the **copy** axis is untouched by it, and a raw `DataLayerError` naming `http://localhost:3001/api/v1/resume` is not a sentence a visitor should read.
- **`digest` discarded.** `error.tsx:26` types it, `error.tsx:31-51` never renders it. The production-redaction path documented at `02-SECURITY.md:101-103` makes `digest` the *only* production-safe handle — and it is the one thing dropped.

**No heading in the error document.** The boundary writes no `<h1>`–`<h6>`. Because it replaces the page, the hero's `<h1>` (`01-UI-SPEC.md:633`, accessibility floor rule 1) is not on the page either, so the error state renders a heading-less document with a single `role="alert"` paragraph. Nothing to announce as the error's subject.

**Not applicable, correctly:** no destructive action and so no confirmation copy (`01-UI-SPEC.md:508` holds — `--destructive` remains unused); no empty-state copy (no phase-2 surface renders a collection).

### Pillar 2: Visuals (2/4)

**What is right, and it is not nothing.** The boundary has a real focal structure: a single centred column inside `<main>`, one muted line, one bordered control, generous vertical breathing room, and no competing element. `role="alert"` at `error.tsx:36` and the `data-error-boundary` marker at `:35` are correct and machine-checkable. Adding `<main>` (`error.tsx:33`) **fills a gap the Phase-1 audit logged as a WARNING** (`mainCount: 0` on the rendered page) — the error state is better landmarked than the page it replaces.

**But there is no visual hierarchy to speak of.** Differentiation between the paragraph and the control is colour-only (`text-muted-foreground` vs inherited `text-foreground`); there is no size, weight, or scale step between them because **no type role is applied at all** (Pillar 4). There is no heading — so the error document has no typographic anchor. There is no brand signal of any kind: no logo, no eyebrow, no accent, nothing that says this is `matheus de sousa`'s site. Rendered at 1440 the state is a centred grey sentence and a small outlined box on a large empty field.

**Credit where due:** the plainness is *deliberate and documented*, not neglect. `error.tsx:15-21` records that every additional module is another dependency the boundary probe must resolve in a process that omits the `react-server` condition — so shadcn primitives, icon packages and animation libraries are all correctly refused. That is a legitimate engineering constraint. It does not, however, prevent a heading, a type role, or a locale-aware link, all of which are markup-only.

**No icon-only buttons**, so no missing `aria-label`; the control's accessible name is its text. Nothing to flag there.

### Pillar 3: Color (3/4)

**Token discipline is genuinely clean.** `error.tsx` contains **zero** hex/oklch/rgb/hsl literals (grep) and **zero** `dark:`-prefixed overrides — `docs/CONVENTIONS.md:14-19` satisfied. Every surface/colour class is a semantic token: `bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`, `hover:bg-muted`, `focus:ring-ring`. No accent overuse — the pillar's ">10 unique elements" concern does not arise on a 52-line component. Dark-only identity holds: `--background` resolves to `oklch(0.147 0.004 49.25)`.

**Contrast measured, not assumed** (computed through canvas → sRGB → WCAG 2.1 relative luminance, on the live page):

| Pair | Measured | Contract | Verdict |
|---|---|---|---|
| `--muted-foreground` on `--background` | **7.642 : 1** | 7.63 : 1 (`01-UI-SPEC.md:341`-family table) | ✅ AAA — byte-consistent with the contract row |
| `--ring` on `--background` | 4.127 : 1 | — | ✅ fine for a non-text indicator |
| **`#ffffff` on `--background`** | **19.756 : 1** | *no token* | ⚠️ See below |
| `--tertiary-foreground` on `--tertiary` | *(not rendered by this phase)* | — | n/a |

**Finding (WARNING) — an untokenized white literal reaches the rendered UI on focus.** Detail and evidence in priority fix 2. In brief: `error.tsx:45` uses `focus:ring-offset-2` without `ring-offset-background`; the compiled dev stylesheet resolves `--tw-ring-offset-color` from Tailwind's `@property` initial value `#fff` (`inherits: false`) — the tokenized `var(--background)` is applied **only** by the `.ring-offset-background` class. Measured box-shadow: `rgb(255, 255, 255) 0px 0px 0px 2px` outside the control. This is a contract/identity defect rather than a legibility one — the halo is maximally legible, which is the problem.

### Pillar 4: Typography (2/4)

**Finding (WARNING) — no type role is applied anywhere in the phase, so the phase's only rendered copy sits outside the 13-role system.** Verified across all 21 changed files: `grep -ln "text-body\|text-eyebrow\|text-mono-tiny\|text-serif-lead\|text-hero-display\|text-section-display\|text-card-title\|text-email-link"` over the phase file list returns **nothing**. Measured live on the boundary's `<main>` and `<p>`: `font-size: 16px`, `line-height: 24px`, `font-weight: 400` — the inherited/preflight defaults.

The contract's `body` role (`01-UI-SPEC.md:228`) is **17px / 400 / leading 2** (a 34px line box). The boundary renders 16px / 400 / 24px. So the one paragraph of user-facing prose the phase ships is measurably off the locked body role.

**Why this is a *vacuous* pass, not a violation.** `01-UI-SPEC.md:253-254` defines the compliance check as "searching any section file for `text-[`, `font-size:`, `letter-spacing`, `font-weight:` or `line-height:` must return zero hits". `error.tsx` returns zero hits — but only because it applies *nothing*: no role class, and no raw size/weight/tracking/leading utility. The rule is satisfied by omission, so a document-level audit declares the file compliant while the type contract is unenforced on it. `docs/CONVENTIONS.md:24` states the positive obligation — "The type roles carry all typographic values — a section never declares a size, weight, tracking or leading value itself" — and the boundary declares none while consuming none.

**Root cause, stated fairly:** the 13-role scale (`01-UI-SPEC.md:216-230`) maps roles to *content* — hero, section displays, card titles, eyebrows, body, serif lead, mono tiny. **An error state is not among them.** `01-UI-SPEC.md:507` delegated the surface without adding a role, so no role was available to apply. This is a contract gap that shipped, and it will recur for every out-of-flow surface (404, loading, empty) unless the scale gains a role or the contract names an existing one for system states.

No weight-contract breach (`01-UI-SPEC.md:195-209`): the file declares no `font-*` utility at all, so it cannot override a role's weight.

### Pillar 5: Spacing (3/4)

**The spacing itself is disciplined.** Full census of spacing/radius classes in `error.tsx`:

```
2 gap-6   1 px-4   1 px-6   1 py-2   1 py-24   1 max-w-prose   1 rounded-sm   1 min-h-svh
```

Against the locked scale (`01-UI-SPEC.md:140-148`): `px-6`/`gap-6` = **24px = `lg`** ✅, `px-4` = **16px = `md`** ✅, `py-2` = **8px = `sm`** ✅. Every value is a multiple of 4, the 8-point discipline holds, and there are **zero bracketed literals** — the rule at `01-UI-SPEC.md:174-175` is respected. `min-h-svh` (not `min-h-screen`) is the correct viewport unit, matching the shell primitive's convention.

**Finding (WARNING) — the control's radius contradicts the contract's own radii table.** Measured `border-radius: 6px`, from `rounded-sm` → `--radius-sm` = `calc(var(--radius) - 4px)` (`globals.css:164`). But `01-UI-SPEC.md:477` assigns `--radius-pill` (**999px**) to *"Pills, **buttons**, nav indicator, dock, tile-less circles"* — and `globals.css:266` declares it. The app's real button is pill-shaped, visible in `en-desktop-1440x900.png` (the nav's "Download CV" control). So the phase ships a button that does not wear the system's button radius. Fix is `rounded-full`/`rounded-[var(--radius-pill)]`.

**Finding (minor) — two unnamed magic values, against `CONVENTIONS.md:21-24`.** `py-24` = 96px is a multiple of 4 so the scale holds, but it is a raw utility step, not a named variable — and it collides numerically with `--pad-skills-top` (96px) while being a different concept. `max-w-prose` is an unnamed measure (~65ch). Neither is bracketed, so the phase gate could not see them; `CONVENTIONS.md` requires "every radius, shadow, spacing, duration and threshold" to live as a named variable or constant.

**Finding (minor, forward-looking) — the control measures 42px tall against `--touch-target: 44px`** (live bounding box 104.3 × 42.0; `px-4 py-2` + 24px line box). `01-UI-SPEC.md:642-643` scopes that rule explicitly: "Phase 1 introduces none; the rule binds from Phase 4." So this is **not** a Phase-2 violation — recorded so the control is sized correctly when the rule binds, since bad geometry shipped here becomes the precedent.

**Not applicable:** the 11 published layout-rhythm variables (`--gutter`, `--pad-*`) govern *section* interiors. The boundary is not a section and correctly invents no section padding. (For the record, the Phase-1 WARNING that 8 of 11 were dead is now **resolved** — `section.tsx:28-30` consumes `--gutter`, `--gutter-hero` and all six `--pad-*`, per `da4b207`.)

### Pillar 6: Experience Design (3/4)

**What is right — and it is the phase's core deliverable, honestly scoped.**

- **Error state exists as a rendered state, not a crash.** `error.tsx` implements Next.js's exact `{ error, reset }` contract (`:24-29`), wraps the message in `role="alert"` (`:36`), and wires a working `reset` control (`:44`). `scripts/probe/phase-02-boundary.ts:33-37` asserts the failure reaches the visitor as markup carrying `data-error-boundary` — a rendered assertion, not a log line. `02-05-SUMMARY.md:351` records a browser reproduction with the switch off. D-17/D-19 satisfied.
- **`<main>` landmark added** (`:33`) — closes the Phase-1 `mainCount: 0` WARNING for the error path.
- **Loading and empty states are correctly *not* present.** D-17 is server-first: data resolves before render, so there is deliberately no `isLoading` and no undefined-in-data state. Verified — no `loading`/`isLoading`/`skeleton`/`Spinner` token appears in any of the 21 phase files. This is honest scoping, not an omission, and matches the Phase-1 UI-SPEC's own dismissal rows (`:583-584`).
- **No disabled/confirmation states required** — no destructive action exists in v1 (`--destructive` still unused). `01-UI-SPEC.md:508` holds.

**Finding (WARNING) — the error state is a dead end.** `layout.tsx:79-98` mounts `ThemeProvider`, `NextIntlClientProvider`, `{children}` and `GrainOverlay` — **no chrome**. Header, nav and footer live in `src/app/[locale]/page.tsx`, which the boundary replaces. So a visitor who hits an error loses the nav pill, the locale switcher and every way home; only `reset` and browser Back remain. A locale-aware anchor inside the boundary is markup-only and would not violate the no-import constraint that `error.tsx:15-21` explains.

**Finding (WARNING) — the boundary is unreachable in the shipped app.** Probed five routes against `localhost:3000`; none rendered `data-error-boundary`:

```
/en              -> 200 | no boundary      /en/scratch     -> 404 | no boundary
/pt-BR           -> 200 | no boundary      /en/nonexistent -> 404 | no boundary
/en/links        -> 404 | no boundary
```

`page.tsx` does not import `@/lib/api` (grep: no hits), and `/scratch` was deleted in `cc65e87`. Per D-18 this is intended — the scratch route existed only to prove the criteria before deletion, and `02-05-SUMMARY.md:90` documents retaining `error.tsx` precisely so the proof outlives it. The consequence to record: **criterion 2's rendered half is now provable only by probe, never in situ.** The state should be re-verified when Phases 4–6 wire the data layer into a route — until then its visual quality is unexercised where users will meet it.

**Finding (minor) — focus is not moved on error.** Nothing calls `reset`-adjacent focus management and the boundary does not focus itself. `role="alert"` (`error.tsx:36`) does announce the failure politely-to-assertively, so a screen-reader user is informed; but a keyboard user's focus remains in the tree that was discarded, so the next Tab may resume from an unrelated point.

**Finding (minor) — `digest` typed but never surfaced** (`error.tsx:26`). In production the redacted error's only useful handle is the digest (`02-SECURITY.md:101-103`); discarding it leaves the visitor and support with nothing to correlate.

**Finding (informational) — no `global-error.tsx`.** A failure in the root layout would be uncaught. The root layout is Phase 1's file and out of this phase's scope; noted only so it is not mistaken for phase-2 coverage.

**Console and motion:** no phase-2 code registers listeners, timers or animations — the boundary carries `transition-colors` only, which is a colour transition and out of scope for `prefers-reduced-motion`. No console output was attributable to phase-2 code.

---

## Registry Safety

Registry audit: **0 third-party blocks checked.** `components.json` declares `"registries": {}`, and `01-UI-SPEC.md`'s Registry Safety section declares no third-party registry — so there is nothing to `view` or `diff`. Phase 2 added **no** file under `src/components/ui/` (verified: none of the 21 changed files is in that directory), so `components.json` remains untouched and `npx shadcn@latest add <primitive>` still resolves against a registry-free config. No flags; no Registry Safety section warranted.

---

## Inherited state (context, not scored)

Two of the three Phase-1 UI-REVIEW blockers were closed after that review; the changes are upstream of this phase and are recorded only so the Phase-1 record is not read as still open:

- **Phase-1 spacing BLOCKER — FIXED.** `section.tsx:28-30` now consumes `--gutter`, `--gutter-hero`, `--pad-section-top/bottom`, `--pad-hero-top/bottom` and `--pad-skills-top/bottom` (commit `da4b207`). The dead-variable finding no longer holds.
- **Phase-1 Pillar-6 stale-theme BLOCKER — FIXED.** `layout.tsx:86` now carries `forcedTheme="dark"` (commit `801fbed`).
- **Still open on the Phase-1 surface** (not this phase's to fix): `hero.tsx:11` still bypasses the scale with `text-4xl … xl:text-9xl font-extrabold tracking-tighter text-tertiary`; `entrance-screen.tsx:103,113,119` still use `z-[999]` above the locked band.

The three viewport captures in this review's folder re-confirm the Phase-1 surface renders intact after Phase 2 (dark set holds, grain present, nav and hero correct) — **this phase regressed nothing visual**.

---

## Files Audited

**Phase 2 deliverables with any render surface (1):**
- `src/app/[locale]/error.tsx` *(created — the phase's only rendered component; audited in full)*

**Phase 2 files confirmed non-visual and therefore not scored (20):**
- `src/types/entities.ts`, `src/types/localized.ts`, `src/types/index.ts`
- `src/lib/mock/{index,profile,social-links,experiences,projects,skills,education,languages,volunteering,github-metrics}.ts`
- `src/lib/api/client.ts`, `src/lib/api/accessors.ts`
- `src/lib/presentation/tiles.ts`, `src/lib/presentation/nav.ts`
- `src/lib/i18n/localized.ts`, `src/config/environment.ts`, `.env.example`

**Read for contract comparison (not modified):**
- `src/app/[locale]/layout.tsx` *(byte-identical across the phase — D-21 verified)*
- `src/app/[locale]/page.tsx`, `src/components/sections/section.tsx`, `src/components/sections/hero.tsx`, `src/components/sections/entrance-screen.tsx`
- `src/components/ui/dialog.tsx`, `src/components/ui/sheet.tsx`, `src/components/language-switcher.tsx` *(the `ring-offset-background` precedent)*
- `src/globals.css`, `components.json`, `docs/CONVENTIONS.md`
- Built stylesheet served from `localhost:3000` (`[root of the server]__d44bcfe8._.css`) — `--tw-ring-offset-color` resolution
- `scripts/probe/phase-02-boundary.ts`, `scripts/probe/phase-02-failure.ts`

**Screenshot evidence** (`.planning/ui-reviews/02-20261016-175150/`, git-ignored):
- `en-desktop-1440x900.png`, `en-tablet-768x1024.png`, `en-mobile-375x812.png` *(the inherited Phase-1 surface — regression check; shows what this phase did **not** change)*
- `crop-errorboundary-focus-ring.png` vs `crop-errorboundary-focus-ring-CONTROL.png` *(A/B proof of the white ring-offset band — Pillar 3)*
- `crop-errorboundary-probe-1440.png` *(boundary context)*

**Live runtime evidence (Playwright MCP against the running dev server on `localhost:3000`; the probe was a runtime DOM injection of `error.tsx`'s own markup and classes, exercising the already-compiled stylesheet, and was removed afterwards — no source file was modified):** `data-error-boundary` reachability across 5 routes; computed `--tw-ring-offset-color`/`--tw-ring-color`/`box-shadow`; token contrast ratios (7.642:1, 4.127:1, 19.756:1) resolved oklch→sRGB via canvas; boundary `<main>`/`<p>`/button computed typography and geometry (16px/24px/400; radius 6px; 104.3×42.0).

**Phase artifacts read:** `01-UI-SPEC.md`, `01-UI-REVIEW.md` (format precedent), `02-CONTEXT.md`, `02-PATTERNS.md`, `02-01…02-06-SUMMARY.md`, `02-SECURITY.md`, `deferred-items.md`, `.planning/WINDOWS.md`
