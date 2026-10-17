# Phase 2 — UI Review

**Audited:** 2026-10-17 *(refreshed in place — supersedes the 2026-10-16 pass)*
**Baseline:** **Design contract owned by Phase 1** — no `02-*-UI-SPEC.md` exists, and the Phase 2 ROADMAP entry now carries `**UI hint**: no`. The binding contract for this phase's surface is `01-UI-SPEC.md` **plus its Phase-2 addendum** (`01-UI-SPEC.md:510-538`), which plan 02-07 added specifically to specify the error surface. Abstract 6-pillar standards apply where the contract is silent. `docs/CONVENTIONS.md` binds throughout.
**Screenshots:** **not captured — code-only audit.** No dev server answered on `localhost:3000`, `5173` or `8080` (`curl -sL --max-time 5` → `000` on all three), so no viewport or component capture exists for this pass. **No live visual pass is claimed anywhere in this review.** See *Verification method* for what replaces it.
**Interaction captures:** off (`workflow.ui_interaction_capture` is absent from `.planning/config.json` — the file contains only `workflow.use_worktrees`, `workflow.test_command` and `_auto_chain_active`). No interaction-state captures were stored; no interaction finding below is claimed as observed in a browser.

---

## Verification method (stated so no finding is read as a live measurement)

Three evidence sources, each labelled where it is used:

| Source | What it can and cannot see |
|---|---|
| **Source read** of `src/app/[locale]/error.tsx` (70 lines) at HEAD `5cb7785`, plus `git show 880cb68` for the exact delta | Class lists, element tree, copy strings, comment rules. Cannot see computed style. |
| **Compiled stylesheet** — `node_modules`-free read of the built bundle on disk: `.next/static/css/d5a5f4e579bd9ba2.css` and `.next/static/chunks/src_globals_b52d8e88.css` | The authoritative resolution of the ring-offset mechanism: both bundles emit `.ring-offset-background{--tw-ring-offset-color:var(--background)}`. **This is a stronger read than a single computed-style sample**, because it is the artefact every browser receives. |
| **Probe execution** — `npm run probe` run by this auditor on the current tree | `boundary-ok`, `✓ all 7 probes passed`, exit 0. All six rendered-markup assertions hold on HEAD. Static render only — it observes markup and class attributes, **not** computed styles or paint. |

Contrast ratios below were **computed by this auditor** from the token literals in `src/globals.css` (OkLCh → OKLab → linear sRGB → WCAG 2.1 relative luminance), not read from a live sample. The previous pass's live measurements (7.642:1, 4.127:1) reproduce here as 7.628:1 and 4.109:1 — agreement within 0.02, which cross-validates both methods.

**Browser-only questions left open, explicitly:** whether the focus band *paints* correctly on a real device, and how the surface looks at 320/768/1440. The boundary is unreachable from shipped routes (D-18/D-19 — Phases 4–6 wire the data layer), so neither can be observed this pass. The prior pass's A/B crops remain the only rendered evidence of the pre-fix halo, and 02-07 records the in-situ re-read as **not performed**.

---

## Workflow deviations (recorded, per the orchestrator's override)

1. **`--auto` / "Existing UI Review" prompt — overridden.** The workflow's Step 1 offers *Re-audit / View* when a UI-REVIEW.md exists. This run was dispatched as a post-verification refresh with an explicit instruction to update in place; the refresh branch was taken without prompting.
2. **`UI hint: no` short-circuit — overridden.** The ROADMAP entry's `**UI hint**: no` (commit `f94fcee`) governs **UI-SPEC ownership**, not whether the phase shipped UI code. The phase did: `src/app/[locale]/error.tsx` is a user-facing surface, and the annotation was made so the wave-level ui-safety gate would not demand a phase-local UI-SPEC. The audit therefore ran in full.

---

## What changed since the previous pass (2026-10-16, 15/24)

All three priority fixes from the previous review were closed by plan 02-07 (`880cb68` code, `8d4e789` contract, `d615d38` docs). Re-verified by this auditor against HEAD:

| Previous finding | State now | Evidence |
|---|---|---|
| Raw `error.message` rendered to the visitor (named the internal request URL) | **CLOSED** | `error.tsx:29-32` states the rule; the property name occurs **zero** times in the file; the message paragraph is deleted, replaced by a presence-gated digest (`:51-53`) |
| `digest` typed but never rendered | **CLOSED** | `error.tsx:51-53`; independently proven by the probe's two-render differential, which passed in this auditor's own `npm run probe` run |
| No heading — the error document rendered zero headings | **CLOSED** | `error.tsx:50` — exactly one `<h1>`, wearing `text-card-title-md`; the probe's `assertHeading` enforces it |
| `focus:ring-offset-2` without `ring-offset-background` → 2px `#fff` halo at 19.756:1 | **CLOSED** | `error.tsx:59` carries the pair; the compiled bundle resolves the colour to `var(--background)` (see Pillar 3) |
| `rounded-sm` (6px) contradicting the radii table's `--radius-pill` for buttons | **CLOSED** | `error.tsx:59` → `rounded-full`; matches `01-UI-SPEC.md:477` |
| Error state a dead end (no chrome survives) | **CLOSED in part** | `error.tsx:64-66` adds a plain `<a href="/">` — but see Pillar 6 for the locale consequence, which the previous review got backwards |
| No type role anywhere in the phase (vacuous zero-hit pass) | **CLOSED** | Two roles now consumed: `text-card-title-md` (heading), `text-mono-tiny` (digest, home link) |
| No design contract for the surface | **CLOSED** | `01-UI-SPEC.md:507` row now points at `:510-538`, the dated Phase-2 addendum |

**Regressions: none found.** No file outside the phase's own set changed (`git diff --name-status 72d4445 HEAD -- src/ scripts/` → `src/app/[locale]/error.tsx`, `scripts/probe/phase-02-boundary.ts` only), and `src/app/[locale]/layout.tsx` remains byte-identical (D-21).

**Correction to the previous review.** It stated this is "an app whose default locale routing is `/pt-BR`" (`src/i18n/locales.ts:13` — `DEFAULT_LOCALE: Locale = 'en'`). It is not. The home affordance therefore sends a `/pt-BR` visitor to the **English** site, not the reverse. See Pillar 6.

---

## Applicability & Scope

| Workflow precondition | State | Consequence |
|---|---|---|
| Phase executed (SUMMARY files present) | **MET** — `02-01…02-07-SUMMARY.md` | The workflow may proceed |
| Phase-owned UI-SPEC | **UNMET** — no `02-*-UI-SPEC.md` | Baseline = `01-UI-SPEC.md` + its Phase-2 addendum + abstract standards |
| Changed frontend files with a render surface | **MET, narrowly: 1 of 20** | Audit scoped to that one file |

**Scope census (re-verified on HEAD).** `git diff --name-only 2198585 HEAD -- src/` yields **20** files (the previous pass's "21" folded `.env.example` — which lives outside `src/` — into the count). Exactly one carries JSX or a `className`:

```
$ git diff --name-only 2198585 HEAD -- src/ | xargs grep -ln "className\|<h1\|<div\|<main"
src/app/[locale]/error.tsx
```

The other 19 (`src/types/*`, `src/lib/mock/*`, `src/lib/api/*`, `src/lib/presentation/*`, `src/lib/i18n/localized.ts`, `src/config/environment.ts`) are types, data tables and pure functions with no render surface, and are **not scored**.

**Why the one file is in scope.** `01-UI-SPEC.md:507` — the contract's own error-state row — delegates the failure path to this phase, and the Phase-2 addendum (`:512-514`) now names `src/app/[locale]/error.tsx` as its owner. That is a contracted, user-facing surface, and it is the phase's only one.

**What this grade covers.** `19/24` summarises one 70-line component plus its contract. It is **not** comparable to Phase 1's `15/24`, which scored a whole rendered page. Pillar 3's `4/4` is **phase-scoped**: the identical ring-offset defect still ships in a Phase-1 file (see the cross-phase WARNING in Pillar 3).

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | The leak is closed and the copy is now contracted — but the digest is surfaced **unlabelled** (an opaque string a visitor cannot interpret) and `Try again` remains a literal hit on the generic-label blocklist, one of three English-only strings on a `/pt-BR`-capable app |
| 2. Visuals | 3/4 | The `<h1>` gives the error document a real focal point and a size/weight step — but the control's only edge is `--border` at a computed **1.254:1** and its hover fill is **1.300:1**, so the button reads as floating text and its hover feedback is imperceptible |
| 3. Color | 4/4 | The 19.756:1 white halo is closed **and independently verified in the compiled stylesheet** (`.ring-offset-background{--tw-ring-offset-color:var(--background)}`); zero literals, zero `dark:` overrides, all four token pairs computed (19.050 / 18.922 / 7.628 / 4.109 : 1) |
| 4. Typography | 3/4 | The vacuous zero-hit is closed — two locked roles are now consumed (`text-card-title-md`, `text-mono-tiny`) with no size/weight utilities — but the annotation role (10–12px) carries the surface's only interactive link, and **no gate asserts either new role class** |
| 5. Spacing | 3/4 | `rounded-full` now matches the contract's `--radius-pill`; every value is on the 8-point scale with zero bracketed literals — but `py-24` and `max-w-prose` remain unnamed, and `py-24` is measurably **inert** at the reference viewport |
| 6. Experience Design | 3/4 | `role="alert"`, `reset`, `<main>`, the digest and a home affordance are all present and probe-proven — but the home link **switches the visitor's language** (`DEFAULT_LOCALE = 'en'`), focus is still not moved on error, and the state remains unreachable so its rendered quality ships unexercised |

**Overall: 19/24** (previous pass: 15/24). Scoped to one component; see *Applicability & Scope*.

---

## Top 3 Priority Fixes

1. **The same white halo still ships — in `src/components/language-switcher.tsx:46`.** That control carries `rounded-sm px-1 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none` with the offset width and **no** offset colour, so `--tw-ring-offset-color` still falls back to Tailwind's `@property` initial `#fff` and paints the 2px band at 19.756:1 — measured live in the previous pass, unchanged here. This phase proved both the defect and the remedy (`error.tsx:59`) but the shipped page's only interactive chrome control was left alone as "a pre-existing Phase-1 file outside this phase's file set".
   *Impact:* every keyboard Tab on the live page still produces an off-brand white flash; the phase's own fix now demonstrates the defect is systemic rather than local.
   *Fix:* add `ring-offset-background` to `language-switcher.tsx:46` — one class, the same one, and add a Phase-1 (or Phase 7, whichever owns that file next) carry-over so it cannot be re-deferred.
   *Classification:* **WARNING for this phase's score** (the file is not in Phase 2's file set), **BLOCKER for the milestone's colour identity.**

2. **The home affordance switches the visitor's language.** `error.tsx:64` is a plain `<a href="/">`; `src/i18n/locales.ts:13` sets `DEFAULT_LOCALE = 'en'` and `src/middleware.ts` routes `/` accordingly. A `/pt-BR` visitor who hits a data failure, clicks `home`, and lands on the **English** site has been silently translated by an error-recovery control. The label is also English (`home`) on the same surface, and `Try again` (`:61`) is a third English string.
   *Impact:* the recovery path changes the user's language; on a bilingual product that is a functional defect, not a polish item.
   *Fix:* the zero-import constraint genuinely blocks `next-intl`'s `Link` (the probe loads this module without the `react-server` condition — `error.tsx:15-21`), so there is no in-file fix. Bind it explicitly instead of leaving it implicit: add a **named Phase-7 acceptance criterion** (locale-preserving home affordance + the three strings) to the `I18N-01` scope and reference it in `.planning/WINDOWS.md` entry #4, so the deferral is carried by a criterion rather than by prose in one plan.
   *Classification:* **WARNING.**

3. **The digest is rendered as an unattributed value.** `error.tsx:52` prints `error.digest` alone — a visitor sees, for example, `a1b2c3d4e5f6` in 10–12px muted mono with nothing saying what it is, whether it matters, or what to do with it. The previous review's own recommended shape (`Código: {digest}`) was not applied, and the addendum (`:531-535`) specifies only *that* the digest is surfaced, not *how*.
   *Impact:* the one production-safe diagnostic the fix restored is unusable to the person it was restored for; support gets a string the visitor cannot identify.
   *Fix:* prefix it — `código: {error.digest}` or `code: {error.digest}` — markup-only, no import, inside the existing `text-mono-tiny text-muted-foreground` paragraph; then add the class+label to the probe's `assertDigestPresence` so it cannot regress (see `+GATE` in the findings).

**Further findings (WARNING):** no gate observes the two role classes this fix introduced, so a future edit can drop `<p className="text-mono-tiny">` or the anchor's styling and every gate stays green (Pillar 4); the type role on the digest/anchor also means the smallest role carries an interactive target (Pillar 4); `py-24` and `max-w-prose` unnamed where `CONVENTIONS.md` (c) requires names, and `py-24` is inert at 900px (Pillar 5); the control's 1.254:1 edge / 1.300:1 hover (Pillar 2); the home anchor's hit area is roughly its own text box, far under `--touch-target` (Pillar 5, forward-looking); focus is not moved to the boundary on error (Pillar 6); the state remains unreachable and the in-situ re-read is recorded as **not performed** (Pillar 6); `02-UAT.md` still records `G-02-3` as `status: failed` with a truth string (*"localised… brand-consistent"*) the shipped surface does not satisfy **by recorded decision** (see *Formal open item*).

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

**Scored against:** `01-UI-SPEC.md:502-538` — the Copywriting Contract's error row (`:507`) plus the Phase-2 addendum's copy rule (`:531-535`). The abstract pillar check (generic labels, empty/error strings) runs where the contract is silent.

**What the contract now says, and what ships.** The addendum requires: the raw error text is never rendered; the `digest` is the only diagnostic and only when present; the surface's strings are English source pending `I18N-01`. All three hold in source: `error.tsx` contains **zero** occurrences of the raw-message property name (a zero count is the file's own gate — `:29-32`), the digest is inside a `{error.digest ? … : null}` guard (`:51-53`), and the strings are `the content could not load` (`:50`), `Try again` (`:61`), `home` (`:65`).

**Finding (WARNING) — an unattributed diagnostic.** See priority fix 3. The whole rendered output for a server-thrown failure is: heading → opaque string → button → `home`. Nothing tells the visitor what the middle line is. `text-mono-tiny` is the annotation role and annotations of this kind normally carry a label in this system (the shell placeholders are bracket-wrapped exactly to make their nature explicit — `01-UI-SPEC.md:544-552`).

**Finding (WARNING) — the generic-label pattern still fires.** `error.tsx:61`'s `Try again` is a literal hit on the pillar's `…try again…` blocklist and is the surface's primary action. This is a **disclosed** deferral (`02-07-SUMMARY.md:239-244`, `.planning/WINDOWS.md` entry #4, `I18N-01`) and the addendum now writes English-source strings into the contract, so it is no longer a contract breach — which is why the pillar rose from 2 to 3 — but it remains an English-only CTA on an app with a first-class `/pt-BR` locale.

**Finding (minor) — casing is not consistent across one surface.** `the content could not load` (all lowercase), `Try again` (sentence case), `home` (lowercase). The addendum locks neither casing nor voice, so nothing is violated; it is recorded because three plausible fixes now exist and a later phase should not pick a fourth.

**Not applicable, correctly:** no destructive action, so no confirmation copy — `01-UI-SPEC.md:508` holds and `--destructive` remains unused. No empty-state copy (no phase-2 surface renders a collection).

**Ceiling note.** This pillar does not reach 4 because two of the three strings a visitor reads are generic/unattributed *as rendered*, even though both are now contract-sanctioned mechanisms. The contract's existence is a real and measurable improvement over the previous pass, where no copy contract existed at all.

### Pillar 2: Visuals (3/4)

**What is right, and it is a genuine step up.** The error document now has a focal point: a 40px/800 cream `text-primary` heading at the top of a centred column, measured at **19.050:1** against `--background`. Hierarchy is no longer colour-only — there is a size and weight step between the heading (clamp 26–40px / 800) and the annotation lines (10–12px / 500), plus a bordered control. `role="alert"` (`:47`) and the `data-error-boundary` marker (`:46`) remain correct and machine-checkable, and `<main>` (`:44`) keeps the landmark the previous review credited.

**Finding (WARNING) — the control's affordance is close to invisible, measured.** Computed from the token literals (dark set, `globals.css:82-111`):

| Surface pair | Computed | Reading |
|---|---|---|
| `--border` (`oklch(1 0 0 / 10%)`) composited over `--background`, vs `--background` | **1.254 : 1** | The button's resting edge — a hairline barely above the page |
| `hover:bg-muted` (`--muted` dark) vs `--background` | **1.300 : 1** | The button's only hover feedback — effectively no visible change |
| `text-foreground` on `--background` | 18.922 : 1 | The label — this is what actually identifies the control |

The label carries identification, so this is not a WCAG 1.4.11 failure of the control's existence; it is a **state-feedback** defect: `hover:bg-muted` is a near no-op, and the button's shape depends on a 1.25:1 hairline. On a surface where the only other affordance is a 10–12px underlined word, the primary action reads as the weakest element in the composition. (The token choice itself is contractual — `01-UI-SPEC.md:523-526` prescribes `border-border` — so this is a contract-quality observation that the addendum carried forward unchanged, not an implementation deviation.)

**Finding (minor) — still no brand signal.** No logo, wordmark, eyebrow or site name on the error document. The addendum (`:525-526`) is explicit that the surface takes no accent and that "the brand signal is the home affordance", and the accent refusal is contractually correct (`:277-289` closes the `--tertiary` permit list; `:288-289` bars it from borders and focus rings). So this is **not** a deviation — but the honest description of the result is that the "brand signal" is the word `home` at 10–12px in muted mono, which is a very thin signal for a page that replaces the whole site.

**Credit:** the plainness is engineering-forced and documented (`error.tsx:15-21`: the probe loads this module without the `react-server` condition, so every added module is another dependency that must resolve there). A heading, a type role and a token-styled anchor are all markup-only, and all three were added.

**No icon-only controls**, so no missing `aria-label` — the button's accessible name is its text; the anchor's is `home`.

### Pillar 3: Color (4/4)

**The defect this pillar was docked for is closed, and closed in the artefact that matters.** `error.tsx:59` now carries both the offset **width** and the offset **colour**:

```
focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background focus:outline-none
```

Independently verified by reading the built stylesheet on disk — not a source grep, not the probe:

```
$ find .next -name "*.css" -exec grep -o "ring-offset-background[^}]*}" {} \;
ring-offset-background{--tw-ring-offset-color:var(--background)}
```

and the theme entry it resolves through exists at `globals.css:138`: `--color-background: var(--background);`. So the 2px band now composites to the page's own colour — a band-vs-page contrast of **1 : 1**, down from the measured **19.756 : 1** of the `#fff` literal — and the outer 2px `--ring` band (**4.109 : 1**) remains the visible focus indicator, above the 3:1 non-text guideline.

**Contrast computed for every pair the surface uses** (OkLCh → linear sRGB → WCAG 2.1, from the dark token set):

| Pair | Computed | Verdict |
|---|---|---|
| `text-primary` (heading) on `--background` | **19.050 : 1** | ✅ AAA |
| `text-foreground` on `--background` | **18.922 : 1** | ✅ AAA |
| `text-muted-foreground` on `--background` (digest, home link) | **7.628 : 1** | ✅ AAA — the contract's own row is 7.63:1 |
| `--ring` on `--background` | **4.109 : 1** | ✅ fine for a non-text indicator |
| `#ffffff` on `--background` | *(no longer reachable from this file)* | ✅ closed |

**Token discipline holds.** `error.tsx` contains **zero** hex/oklch/rgb/hsl literals, zero `dark:`-prefixed overrides, and zero arbitrary colour values — `docs/CONVENTIONS.md` (b) satisfied. Every colour class is semantic: `bg-background`, `text-foreground`, `text-primary`, `text-muted-foreground`, `border-border`, `hover:bg-muted`, `focus:ring-ring`, `ring-offset-background`. The dark-only identity holds (`layout.tsx:86` `forcedTheme="dark"`; `--background` = `oklch(0.147 0.004 49.25)`).

**Accent usage: none, correctly.** The addendum declines the accent and the file applies none; `--tertiary` remains confined to the six contracted uses. The pillar's ">10 unique elements" overuse concern cannot arise on a 70-line component.

**Cross-phase WARNING (not scored — the file is not in this phase's set):** `src/components/language-switcher.tsx:46` still carries `focus:ring-offset-2` without `ring-offset-background`, so **the same 19.756:1 white band still paints on the shipped page**, on the one interactive control in the nav. This phase fixed the instance it owned; the live one remains. One class.

**Why 4/4 and not 3/4.** The pillar's one prior finding is closed with independent artefact-level evidence, and every remaining colour decision is either a computed AAA pair or a contract-prescribed token. The docked cross-phase instance is a different file owned by a different phase, and scoring it here would be scoring Phase 1's surface — which the previous pass explicitly declined to do ("`01-UI-SPEC.md` is *not* the baseline for this phase").

### Pillar 4: Typography (3/4)

**The previous pass's central finding — a *vacuous* pass — is fixed.** The old file declared no role and no raw typographic value, so `01-UI-SPEC.md:253-254`'s zero-hit test passed by omission. Now two locked roles are consumed:

| Element | Role | Resolves to (`globals.css`) |
|---|---|---|
| `<h1>` (`error.tsx:50`) | `text-card-title-md` | `clamp(26px, 3vw, 40px)` / 800 / `-0.04em` / 1.05 — `@utility` at `:353` |
| digest paragraph (`:52`) | `text-mono-tiny` | `clamp(10px, 0.72vw, 12px)` / 500 / `0.04em` / 1.4 — `@utility` at `:404` |
| home anchor (`:64`) | `text-mono-tiny` | same |

Both are registered in the `@source inline(…)` list (`globals.css:413`), so they are emitted rather than tree-shaken — the class applied in source is the class the browser gets. Compliance with the scale's composition rule holds: each role is composed only with a colour utility, and the file declares **zero** `font-*`, `text-{xs…9xl}`, `letter-spacing` or `line-height` utilities (verified by grep across the whole file).

**Finding (WARNING) — the role assignment is not gated.** The probe asserts six *statements* (`scripts/probe/phase-02-boundary.ts:68-157`), and its constants list is closed at ten values (`:44-60`) — `text-mono-tiny` is **not** among them, and neither the probe nor the plan's source gate mentions it:

```
$ grep -n 'text-mono-tiny' scripts/probe/phase-02-boundary.ts   # no output
$ grep -rn 'text-mono-tiny' scripts/                            # no output
```

So `assertDigestPresence` proves the digest *appears*, but nothing observes that it wears the annotation role; and `assertHomeAffordance` proves an `href="/"` exists, but nothing observes the anchor's type role or colour. A future edit that renders `<p>{error.digest}</p>` and a bare `<a href="/">home</a>` — losing both roles — passes every committed gate, which is precisely the vacuity class `T-2-41` was raised to eliminate. **Fix:** add `DIGEST_ROLE`/`HOME_ROLE` constants and two class assertions; four lines.

**Finding (WARNING) — the smallest role carries the only coded flow.** `text-mono-tiny` floors at **10px** (its clamp floor, which the contract states *is* the 320px behaviour — `01-UI-SPEC.md:648-650`). Both the diagnostic and the surface's only navigation affordance wear it. The addendum sanctions the roles (rule 2 — roles are reused, none added), so this is contract-compliant; but the scale's 13 roles contain no system-state role, and the practical result is that the one interactive element on the failure page is set in the annotation role intended for "tile labels, annotations, footer meta" (`:230`).

**No weight-contract breach** (`01-UI-SPEC.md:195-209`): the file declares no `font-*` utility at all.

**Root cause resolved, honestly:** the previous pass named the missing system-state role as a contract gap. `01-UI-SPEC.md:520-522` now closes it explicitly — "no role is added for an error or any out-of-flow system state… A new state composes the roles the 13-role scale already names." The radius of that decision is what the finding above measures.

### Pillar 5: Spacing (3/4)

**The radius contradiction is closed.** `error.tsx:59` now uses `rounded-full`, which is `--radius-pill: 999px` (`globals.css:266`) — the value `01-UI-SPEC.md:477` assigns to *"Pills, **buttons**, nav indicator, dock, tile-less circles"*. The previous pass measured `rounded-sm` → 6px and flagged it; the control now wears the system's button radius.

**Full spacing census of `error.tsx` (re-run on HEAD):**

```
2 gap-6   1 px-6   1 px-4   1 py-2   1 py-24   1 max-w-prose   1 min-h-svh   1 rounded-full
```

Against the locked scale (`01-UI-SPEC.md:140-148`): `gap-6` = 24px = **lg** ✅, `px-6` = 24px = **lg** ✅, `px-4` = 16px = **md** ✅, `py-2` = 8px = **sm** ✅. Every value is a multiple of 4, the 8-point discipline holds, `min-h-svh` is the correct viewport unit, and there are **zero** bracketed literals (`01-UI-SPEC.md:174-175` respected).

**Finding (minor) — two unnamed values remain, against `CONVENTIONS.md` (c):** "Every radius, shadow, spacing, duration and threshold lives as a named CSS variable or a named TypeScript constant." `py-24` = 96px is a raw utility step that collides numerically with `--pad-skills-top` (96px) while meaning something entirely different; `max-w-prose` is an unnamed measure (~65ch). Neither is bracketed, so the phase gate cannot see them.

**Finding (minor, and new) — `py-24` is inert at the reference viewport.** The container is `min-h-svh` with `justify-center`; below the point where content + 192px exceeds the viewport, symmetric padding cannot move the centring. At 1440×900 the boundary's content is ~150px tall, so the 96px is doing nothing — it is only a short-viewport floor. Recorded because it is exactly the kind of value that reads as meaningful in review and is not.

**Finding (minor, forward-looking, and new) — the home anchor has no touch geometry.** `error.tsx:64` applies `text-mono-tiny` with no padding, so its hit area is its own text box — on the order of 12px tall against the control's 42px, and far under `--touch-target: 44px` (`globals.css:284`). `01-UI-SPEC.md:652-653` scopes that rule from Phase 4, so this is **not** a Phase-2 violation — but this anchor was *introduced by this phase*, and it sets a worse precedent than the 42px control the previous pass recorded.

**Finding (minor, forward-looking) — the control still measures 42px** against `--touch-target: 44px` (`px-4 py-2` + a 24px line box; measured 104.3 × 42.0 live in the previous pass, unchanged by `rounded-full`). Also not a Phase-2 violation, recorded so the bad geometry does not become the pattern.

**Not applicable:** the 11 published layout-rhythm variables govern *section* interiors; the boundary is not a section and correctly invents no section padding.

### Pillar 6: Experience Design (3/4)

**What is right — the phase's core deliverable, honestly scoped.**

- **A failure surfaces as a rendered state, not a crash.** `error.tsx` implements Next.js's `{ error, reset }` contract (`:42`), wraps the content in `role="alert"` (`:47`), keeps the `data-error-boundary` marker (`:46`), a `<main>` landmark (`:44`) and a working `reset` control (`:56-62`). `scripts/probe/phase-02-boundary.ts` asserts the marker on **rendered** markup; `npm run probe` (run by this auditor) prints `boundary-ok` / `✓ all 7 probes passed`, exit 0. D-17/D-19 satisfied.
- **The state is no longer a dead end.** `:64-66` adds a home affordance; the previous pass's priority fix 3 is closed in form.
- **`digest` is now surfaced** — the previous pass's "typed but never rendered" finding is closed, proven by a two-render differential.
- **The gate can now see absences.** Six rendered-markup assertions replaced a marker-only check, and 02-07 records the four new ones failing against the unfixed component first (`02-07-SUMMARY.md:142-172`). The structural cause of "it shipped unexercised" is removed.
- **Loading and empty states are correctly absent.** D-17 is server-first: data resolves before render, so there is deliberately no `isLoading` and no undefined-in-data state. Verified — no `loading`/`isLoading`/`skeleton`/`Spinner` token appears in any phase file.
- **No destructive/disabled/confirmation states required** — `01-UI-SPEC.md:508` holds; `--destructive` unused.

**Finding (WARNING) — the recovery path changes the visitor's language.** See priority fix 2. `DEFAULT_LOCALE` is `'en'` (`src/i18n/locales.ts:13`), `src/middleware.ts` routes `/` through `next-intl` with that default, and `error.tsx:64` is a raw `<a href="/">`. So the `/pt-BR` visitor whose data failed is redirected to the English site by the control meant to help them. The plan discloses the mechanism (`02-07-PLAN.md:127`) but frames it as "relies on the existing locale middleware to route the visitor to the default locale" — the direction of that default is what was not checked, and the previous review asserted the opposite. The `home` and `Try again` strings are English on the same surface.

**Finding (WARNING) — focus is still not moved to the boundary on error.** Nothing calls focus management and the boundary does not focus itself. `role="alert"` announces the failure, so a screen-reader user is informed; a keyboard user's focus remains in the tree that was discarded, so the next Tab can resume from an unrelated point. Markup-plus-one-effect, but the zero-import constraint means an effect hook is out — record it as a Phase-7/Phase-4 interaction item rather than leaving it unnamed.

**Finding (WARNING) — the state remains unreachable, so it ships unexercised.** `src/app/[locale]/page.tsx` does not import the data layer, and `/scratch` was deleted (`cc65e87`). The previous pass probed five routes and found no `data-error-boundary` markup on any of them; nothing since has changed that, because the only file that changed is the boundary itself. This is the recorded D-18/D-19 consequence, closed when Phases 4–6 wire the data layer — but the consequence is that **the rendered quality of the surface cannot be verified where users will meet it.** 02-07 records the in-situ re-read as *not performed* (`02-07-SUMMARY.md:87`, `:274-277`, `:312-314`), and this pass likewise performs no browser capture. Re-verify as soon as a route exercises it.

**Finding (minor) — no `global-error.tsx`.** A failure in the root layout is uncaught. Phase 1's file's concern; noted only so it is not mistaken for phase-2 coverage.

**Console and motion:** no phase-2 code registers listeners, timers or animations. The boundary carries `transition-colors` only — a colour transition, out of scope for `prefers-reduced-motion`. No console output is attributable to phase-2 code (the probe's `list_console_messages` equivalent is unavailable this pass: no browser ran).

---

## Formal open item — `G-02-3` is code-closed but still recorded as `failed`, against a truth string it cannot satisfy

`02-UAT.md:70-93` still carries the gap as `status: failed` (the UAT file was deliberately not modified by 02-07). Its recorded truth is:

> *"The locale error boundary renders a **localised**, headed, **brand-consistent** failure state with no white focus halo."*

and its `missing:` list includes *"Add a brand accent class and a plain `<a>` home link"*. Two of those clauses are **not** met by the shipped surface, by recorded and contract-grounded decision:

- **localised** — the surface ships three English strings; `I18N-01` / `WINDOWS.md` #4 / D-06 defer it to Phase 7.
- **brand accent class** — declined on the contract: `01-UI-SPEC.md:277-289` closes the `--tertiary` permit list and `:288-289` bars it from borders and focus rings; the addendum (`:525-526`) restates that the error surface takes no accent.

The code clauses (heading, halo, internals, home link) are closed and gated. But the gap as *written* cannot be closed without either re-running `/gsd-verify-work 02` and restating the truth, or amending the gap's wording — both outside this audit's write scope. Recording it here because a reader of `02-UAT.md` alone would conclude the phase still has an open failure. **Recommendation:** re-run `/gsd-verify-work 02` post-02-07; expect test 3 to need the browser re-read the SUMMARY records as not performed, and expect clauses (b) and the accent to be marked `deferred_not_in_scope` rather than passing.

---

## Registry Safety

Registry audit: **0 third-party blocks checked.** `components.json` declares `"registries": {}`, and `01-UI-SPEC.md`'s Registry Safety section declares no third-party registry — there is nothing to `view` or `diff`. Phase 2 added **no** file under `src/components/ui/`, and plan 02-07 added no dependency of any kind (`02-07-SUMMARY.md:294-296`: no package-manager install ran, preserving D-20). No flags; no Registry Safety section warranted. `npx shadcn@latest add <primitive>` still resolves against the registry-free config.

---

## Inherited state (context, not scored)

- **Phase-1 spacing BLOCKER — FIXED.** `section.tsx:28-30` consumes `--gutter`, `--gutter-hero` and all six `--pad-*` (commit `da4b207`).
- **Phase-1 Pillar-6 stale-theme BLOCKER — FIXED.** `layout.tsx:86` carries `forcedTheme="dark"` (commit `801fbed`). Verified still present.
- **Still open on the Phase-1 surface** (not this phase's to fix): `hero.tsx:11` still bypasses the scale with `text-4xl … xl:text-9xl font-extrabold tracking-tighter text-tertiary`; `entrance-screen.tsx:103,113,119` still use `z-[999]` above the locked band; **`language-switcher.tsx:46` still omits `ring-offset-background`** (the live white-halo instance — priority fix 1).
- **The previous pass's viewport captures** (`.planning/ui-reviews/02-20261016-175150/`) remain the only rendered record of the Phase-1 surface; they are **stale for this pass** — no capture was taken here, and no regression claim about the rendered page is made.

---

## Files Audited

**Phase 2 deliverables with a render surface (1 of 20):**
- `src/app/[locale]/error.tsx` *(created in 02-05/02-06, amended by 02-07 at `880cb68`; 70 lines; audited in full)*

**Phase 2 files confirmed non-visual and therefore not scored (19):**
- `src/types/entities.ts`, `src/types/localized.ts`, `src/types/index.ts`
- `src/lib/mock/{index,profile,social-links,experiences,projects,skills,education,languages,volunteering,github-metrics}.ts`
- `src/lib/api/client.ts`, `src/lib/api/accessors.ts`
- `src/lib/presentation/tiles.ts`, `src/lib/presentation/nav.ts`
- `src/lib/i18n/localized.ts`, `src/config/environment.ts`
- (`.env.example` also changed in the phase range, but lives outside `src/` — documentation, not scored; the previous pass's count of 21 folded it in.)

**Read for contract comparison (not modified):**
- `.planning/phases/01-foundations-design-system/01-UI-SPEC.md` — the copywriting error row (`:507`), the Phase-2 addendum (`:510-538`), the 13-role scale (`:216-230`), the accent permit list (`:277-289`), the spacing scale (`:140-148`), the radii table (`:477`), the accessibility floor (`:625-670`), the locked copywriting rules (`:562-570`)
- `docs/CONVENTIONS.md` — (b) semantic tokens only, (c) no magic numbers
- `src/globals.css` — `@theme inline` colour entries (`:13-111`), `--color-background` (`:138`), the radius and layout variables (`:164`, `:266`, `:284`), `@utility text-card-title-md` (`:353`), `@utility text-mono-tiny` (`:404`), `@source inline(…)` (`:413`)
- `src/app/[locale]/layout.tsx` (forcedTheme, byte-identical across the phase), `src/app/[locale]/page.tsx`, `src/middleware.ts`, `src/i18n/locales.ts`, `src/i18n/routing.ts`
- `src/components/language-switcher.tsx:46` *(the cross-phase ring-offset instance)*, `src/components/ui/dialog.tsx:64`, `src/components/ui/sheet.tsx:69` *(the in-repo precedent for the class)*
- `.planning/config.json` *(no `ui_interaction_capture` key)*, `.planning/WINDOWS.md`, `.planning/phases/02-…/02-UAT.md`, `02-07-PLAN.md`, `02-07-SUMMARY.md`, `02-06-SUMMARY.md`
- `scripts/probe/phase-02-boundary.ts` (read in full; constants `:44-60`, assertions `:62-157`, `run` `:159-184`), `package.json`

**Evidence beyond the source (this pass):**
- **`git show 880cb68 -- src/app/[locale]/error.tsx`** — the exact fix delta (20 insertions, 2 deletions), read directly rather than inferred from the SUMMARY
- **Compiled stylesheets on disk** — `.next/static/css/d5a5f4e579bd9ba2.css`, `.next/static/chunks/src_globals_b52d8e88.css`: `.ring-offset-background{--tw-ring-offset-color:var(--background)}`
- **`npm run probe`** — executed by this auditor on HEAD `5cb7785`: `tracer/career/presentation/content/criteria/failure/boundary-ok`, `✓ all 7 probes passed`, exit 0
- **Contrast computed from token literals** (OkLCh → OKLab → linear sRGB → WCAG 2.1 relative luminance, in-process): 19.050 / 18.922 / 7.628 / 4.109 : 1, plus the composited `--border` (10% white over `--background`) at 1.254:1 and `--muted` at 1.300:1
- **Class census / gate audit** — per-token greps for the spacing, radius, role, `font-*`, bracket-literal and import gates; `grep -n 'text-mono-tiny' scripts/` returning nothing for the un-gated role finding

**Screenshot evidence:** none for this pass. `.planning/ui-reviews/` is git-safe (`.gitignore` present with `*.png`, `*.webp`, `*.jpg`, `*.jpeg`, `*.gif`, `*.bmp`, `*.tiff`, `interaction/`), and the previous pass's captures at `.planning/ui-reviews/02-20261016-175150/` remain on disk, un-reused as evidence here.

**Not performed, and not claimed:** any live browser capture, any computed-style read, any interaction-state capture, and the in-situ UAT re-read of the boundary (`/gsd-verify-work 02`).
