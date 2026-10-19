---
phase: 07-header-i18n-metadata
fixed_at: 2026-10-19T03:40:35Z
review_path: .planning/phases/07-header-i18n-metadata/REVIEW.md
iteration: 1
findings_in_scope: 12
fixed: 9
skipped: 3
status: partial
gates_ran_in: main checkout
worktrees: false
---

# Phase 7: Code Review Fix Report

**Fixed at:** 2026-10-19T03:40:35Z
**Source review:** `.planning/phases/07-header-i18n-metadata/REVIEW.md`
**Iteration:** 1
**Scope:** CR-01 and all five warnings, plus the Info items whose change is local and safe.

**Summary:**

- Findings in scope: **12** (1 critical · 5 warning · 6 info)
- Fixed: **9**
- Not changed: **3** (WR-05 — premise corrected by re-measurement, code left as the fix scope instructs; IN-03 and IN-06 — documented below)

**Isolation.** `workflow.use_worktrees` is `false` in `.planning/config.json`, so every edit and commit
landed in the **main checkout** (the #2825 opt-out path — no worktree, no temp branch, no sentinel).
**The gate numbers below were therefore measured in the main checkout and are reproducible from the tree
you are looking at.**

**Gate.** `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe`,
run after **every** fix and once more on the settled committed tree. Exit `0`, final line
`✓ all 28 probes passed`. Byte line **unchanged at `total 61378 ceiling 61440 headroom 62`** (baseline
61355; the +23 B remains the charged `anchors` amendment) — every fix landed in uncharged paths.
No probe was weakened, no artifact deleted, no HOLD probe touched, `docs/CONVENTIONS.md` unmodified,
and both page-surface pins (`phase-03-primitives.ts`, `phase-04-about.ts`) byte-unamended.

## Fixed Issues

### CR-01: The nav item hover transitions `transform` while Tailwind v4 writes `scale`/`translate`

**Files modified:** `src/components/sections/navbar-link.tsx`, `src/globals.css`
**Commit:** `f28e292`
**Applied fix:** the label's transition property became `translate` and the underline's `scale`, so the
utilities the installed build actually emits are the ones transitioned; the reduced-motion belt now nulls
`translate` and `scale` instead of an inert `transform`. Confirmed against the installed Tailwind
(`node_modules/tailwindcss/dist/lib.js`, v4.1.14 emits `translate: var(--tw-translate-x) var(--tw-translate-y)`
and `scale: var(--tw-scale-x) var(--tw-scale-y)`) and against the built stylesheet
(`transition:translate …` and `transition:scale …` present in `.next/static/css/*.css`).
The belt comment was corrected too: the underline has **no colour change of its own** — it is
`bg-[currentColor]`, so it follows the item's colour; the old comment claimed a colour change survived at
the reduced duration.

### WR-01: `buttonVariants` defeats `text-body-compact` and the `before:` radius was dropped

**Files modified:** `src/components/download-cv-button.tsx`, `src/globals.css`
**Commit:** `565936f`
**Applied fix:** the review's suggested patch could not be applied as written — `font-normal` and
`text-[length:…]` are **banned typography utilities** in a `COMPONENT_FILES` member
(`scripts/probe/phase-07-header.ts:162-163,814-821`), so the role could not be re-asserted with a class.
The role and the spec's `text-primary` were moved onto the label's own `<span>` instead, where a
declaration on the element beats any inherited base utility. The pseudo radius was re-asserted by a
stylesheet rule (`[data-cv-top] [data-nav-item]::before`) rather than by a class: the built stylesheet
emits the base's named `before:rounded-md` **after** any arbitrary `before:rounded-[…]` candidate
(measured at byte offsets 67319 vs 67211), so a class on the element cannot win by source order.

### WR-02: The `Home` nav item's focus move was a silent no-op

**Files modified:** `src/components/sections/section.tsx`, `src/components/sections/header-constants.ts`, `scripts/probe/phase-07-header.ts`
**Commit:** `1a739a1`
**Applied fix:** the hero shell carries D-11's `tabIndex={ANCHOR_FOCUS_TABINDEX}` (`isFirst` only), so
`#top` — a `<section>`, and therefore not focusable — now accepts `focus()`. The probe gained a sixth
focus-target clause asserted against `section.tsx` separately (the shared shell primitive carries
`{children}` and no `<h2>`, so the heading clause does not apply to it).

### WR-03: `openGraph.siteName` was the page title

**File modified:** `src/app/[locale]/layout.tsx`
**Commit:** `3cac978`
**Applied fix:** `siteName: SITE_NAME`, the module constant the OG composition already uses. Verified in
the built output: `.next/server/app/en.html` now carries `og:site_name" content="Matheus de Sousa"`
(it carried the page title before).

### WR-04: `measureProgress` divided by `rect.height` unguarded

**File modified:** `src/hooks/use-active-section.ts`
**Commit:** `10024ad`
**Applied fix:** `if (!rect.height) return PROGRESS_MIN` before the divide, so `NaN` can no longer reach
`--p` or `aria-valuenow`. (`Math.min(1, Math.max(0, NaN))` is `NaN`, so the clamp never sanitised it.)

### IN-01: Four CSS custom properties were declared and never consumed

**Files modified:** `src/globals.css`, `src/components/sections/header-constants.ts`
**Commit:** `2ba4d90`
**Applied fix:** `--dock-trigger-px`, `--dock-label-tracking`, `--dock-theme-duration` and
`--page-surface-duration` deleted, and the two comments that named them as live CSS twins updated
(`header-constants.ts`'s `DOCK_TRIGGER_PX` now states it is the one home). No probe reads any of the four.

### IN-02: Two writers owned `data-dock-theme`

**Files modified:** `src/components/sections/dock.tsx`, `src/components/sections/header.tsx`
**Commit:** `eb8edc9`
**Applied fix:** the dock's duplicate `setAttribute('data-dock-theme', bg)` was removed (and the now-unused
`rootRef` prop with it), leaving `use-active-section.ts` as the single writer — which is the owner
`dock-constants.ts`'s own `DOCK_THEME_OUTPUT` doc names, and the one that writes on the first section
change as well as every later one.

### IN-04: The magnet wrapper diverged from the UI-SPEC's own wording

**File modified:** `.planning/phases/07-header-i18n-metadata/07-UI-SPEC.md`
**Commit:** `add29ba`
**Applied fix:** the two rows that claimed "the wrapper is not mounted" now state the shipped contract —
"no pointer listener is added and no transform is ever written", wrapper **mounted** — as the recorded
amendment it already is (R-5 in `07-RENDERED-EVIDENCE.md`). No probe reads the UI-SPEC, and no shipped
artefact changed.

### IN-05: A bare `100` timer that was never cleared

**Files modified:** `src/components/language-switcher.tsx`, `src/components/sections/header-constants.ts`
**Commit:** `098eb48`
**Applied fix:** the literal became the named `LANG_TOGGLE_RESET_MS`, the handle is held in a ref, and an
effect's cleanup cancels it — so the timer cannot fire into a tree that has already re-rendered under the
new locale.

## Not changed

### WR-05: The theme tween — **premise corrected by re-measurement; code left as the fix scope instructs**

**File:** `src/components/sections/dock.tsx:122-133`
**Reason:** re-measured before changing anything, as required. **The tween genuinely animates**, so the
finding's premise ("start equals end; the tween runs and writes nothing") is **falsified** — the fix scope
says to correct the premise and leave the code, and that is what was done. The re-measurement also shows
the animation does **not** interpolate between the two theme pairs, which is recorded below as a new
residual rather than silently absorbed.
**Original issue:** "the theme tween samples its start value **after** the variant class has flipped, so
D-08's 0.3 s cross-fade is a provable no-op."

### IN-03: The two `Record<string, T>` lookups — one half is a false premise, the other is not local-and-safe

**File:** `src/components/sections/dock.tsx:72,113-117`
**Reason:** `DOCK_ICONS` is **keyed by the same constant it is looked up with**
(`{ [DOCK_ICON_GLYPH]: Download }`), so the lookup cannot be `undefined` when the glyph name changes —
the reviewer's stated hazard does not exist. `SECTION_LABELS[entry.id]` is a real latent hazard, but
narrowing it to `Partial<Record<…>>` makes the call site a `tsc` error that can only be satisfied by an
**invented fallback label** (forbidden: `resolveLocalized` deliberately has no fallback and no copy may be
invented) or by a non-null assertion, so it is recorded rather than changed.

### IN-06: The OG surface's two residuals — no code change implied

**File:** `src/app/[locale]/opengraph-image.tsx:51-101`
**Reason:** the reviewer's own disposition. (a) The route 500s on Windows (`WINDOWS.md` entry 19,
`@vercel/og`'s bundled-font `file:` URL) — a toolchain defect with no in-repo fix; (b) both locales'
images are byte-identical because the composition reads module constants only, while each locale's
`<head>` points at its own URL, which is `hreflang`-correct. Both remain honest residuals; no local change
exists that would not either patch `node_modules` or invent per-locale OG copy.

## Rendered re-takes (both required reads)

**Environment.** Production build of the final tree, `npx next start -p 3911`, server started **after**
the build and terminated by PID afterwards. Playwright 1.64.1 (bundled Chromium), viewport 1440×900.
Ad-hoc scripts under `.playwright-mcp/` (gitignored): `gsd-07-review.cjs`, `gsd-07-wr05.cjs`.

### CR-01 — the hover now transitions, over the spec's 220 ms

`node .playwright-mcp/gsd-07-review.cjs` (`READ_BASE=http://127.0.0.1:3911`), nav item 1 (`Skills`):

```text
at rest   [data-nav-label]     transition-property: translate  0.22s  cubic-bezier(0.33, 1, 0.68, 1)   translate: none
          [data-nav-underline] transition-property: scale      0.22s  cubic-bezier(0.33, 1, 0.68, 1)   scale: 0 1
hover     t=6   translate "none"            scale "0 1"
          t=58  translate "0px"             scale "0 1"
          t=72  translate "0px -0.210525px" scale "0.210525 1"
          t=256 translate "0px -0.999169px" scale "0.999169 1"
          t=289 translate "0px -1px"        scale "1"
mouseleave translate "none"  scale "0 1"   (byte-identical to the rest read)
```

16 distinct frames over ~289 ms — the −1 px lift and the `scaleX` reveal both interpolate through
`--ease-ui` instead of snapping at 0 ms, and both return to rest. `pageErrors: []`.

### WR-05 — the theme tween's intermediate frames, in both directions

`node .playwright-mcp/gsd-07-wr05.cjs`, the same port. Each sample is the dock surface's computed
`background-color`, read frame by frame across the change:

```text
initial (hero, dark)        theme dark   bg oklch(0.86 0.03 102)          inline style: null
first change  dark -> green t=12  bg oklch(0.86 0.03 102)                 (theme still dark)
                            t=24  bg oklch(0.010069 0 271.152)  theme green
                            t=39  bg oklch(0.021395 0 271.152)
                            ...   20 distinct frames ...
                            t=325 bg oklch(0.11492 0.00001 271.152)      (green's resolved pair)
second change green -> dark t=18  bg oklch(0.11492 0.00001 271.152)       (theme still green)
                            t=31  bg oklch(0.072918 0.0025 8.6485)  theme dark
                            ...   20 distinct frames ...
                            t=332 bg oklch(0.86 0.03 102)                (dark's resolved pair)
pageErrors: []
```

**Disposition.** The tween **is** animated — 20 distinct frames over ~325 ms in each direction, written
per frame by GSAP (the inline style during the tween carries numeric `oklch(…)`, and returns to the
authored `var(--dock-pill-background)` at completion). The verifier's falsification of the "no-op"
premise **reproduces**. The code is therefore left unchanged, as the fix scope directs.

**New residual (WR-05b), recorded not fixed.** Both directions start from an unresolved near-black value,
not from the outgoing theme's pair: the dark→green change starts at `oklch(0.010069 …)` when the correct
cross-fade would start at `oklch(0.86 0.03 102)` and fall; the green→dark change starts at
`oklch(0.072918 …)` when it should start at `oklch(0.11492 …)`. This is the first change as well as the
second, and the first change's inline style was `null` beforehand — so the cause is GSAP resolving the
authored `var(--dock-pill-background)` end value while reading a start value it cannot parse as a colour,
not a leftover inline style. D-08's two properties do animate at 0.3 s with `soft`, but the cross-fade
between the two theme pairs is **not** delivered: the pill fades in from black. A fix would have to pin
the outgoing theme's resolved pair inline before `gsap.to` and re-capture it on completion (a ref plus
`onComplete`, both allowlisted) — a behavioural change to a component the verifier already adjudicated, so
it is recorded here for the developer rather than committed under a warning whose premise was falsified.

## Probe expectation corrected

`scripts/probe/phase-07-header.ts` clause 6 asserted **five** focus targets (`tabindex 5` in its log line)
and could not see the hero, which is exactly why WR-02 survived the phase. The clause now asserts **six**
(`tabindex 6`) — the five `-heading` ids as before, plus `section.tsx`'s hero shell carrying
`tabIndex={isFirst ? ANCHOR_FOCUS_TABINDEX : undefined}` — and the probe's header docstring was updated to
match. No existing assertion was loosened; the two new ones fail on the pre-fix tree.

---

_Fixed: 2026-10-19T03:40:35Z_
_Fixer: the agent (gsd-code-fixer)_
_Iteration: 1_
