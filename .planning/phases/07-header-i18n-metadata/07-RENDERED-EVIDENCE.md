---
phase: 07-header-i18n-metadata
plan: 01
artifact: rendered-evidence
status: complete
servers_used:
  - "3411 — production build (`npm run build` + `npx next start -p 3411`), the shipped tree (R-1, R-1b, R-1c, R-4, R-4/reduce) — plan 07-01"
  - "3801 — production build (`rm -rf .next && npm run build` + `npx next start -p 3801`), the final tree at 96d5491 (R-2, R-3, R-5, R-6, R-7, R-8 and the R-1/R-4 re-confirmation) — plan 07-05"
reads_at_plan_05: "R-2, R-3, R-5, R-6, R-7, R-8 taken; R-1 and R-4 re-taken and recorded beside 07-01's values"
process_hazard: "A production server started before a `next build` keeps its own in-memory route/CSS manifest: after a rebuild the prerendered document it serves references the *previous* stylesheet hash, the stylesheet 404s, and every computed value collapses to its CSS initial value (`width: 1424px`, `border-radius: 0px`, `transition-duration: 0s`). That exact false read was taken once and discarded here (see R-1's `### Falsified expectation`). Every read below names its port and build mode, and each read was taken against a server started **after** its build."
---

# Phase 7 Plan 01 — Rendered Evidence

> The tracer's real verification surface. One **command** plus one observed value per read, each
> read's own limits stated, falsified expectations recorded verbatim.
> `03/04/05/06-RENDERED-EVIDENCE.md` are the templates.
>
> **Nothing here is asserted.** Every value was read out of a browser at the stated port and build
> mode. Where a read could not show what it was written to show, that is said in the read's own
> section rather than smoothed away.

**Environment.** Playwright 1.64.1, Chromium (bundled), viewport 1440×900 unless the read states its
own. Ad-hoc scripts under `.playwright-mcp/` (gitignored) — **no config file was added** and no
package-manager install ran. One production server on port 3411, terminated afterwards (PID read from
the `netstat` entry for 3411). `next dev` was **never** started.

## The reads

| Read | Port / build mode | Command | Observed value | Limits |
|---|---|---|---|---|
| **R-1** | 3411 — production build, 1440px | `node .playwright-mcp/gsd-07-r1-morph.cjs` (`READ_BASE=http://127.0.0.1:3411`) | at `scrollY` 40 / 80 / 120 and back at 40: `data-dock-state` **`top`** at every sample, `data-bg` **`dark`**, `data-dock-theme` **`dark`**, `[data-dock-nav]` computed `width` **563.016px**, `border-radius` **999px**, `transition-duration` **`0.38s, 0.38s, 0.38s`**; `[data-dock-items]` computed `opacity` **1**, `visibility` **`visible`**; `[data-dock-contents]` computed `opacity` **0**; a CV affordance present at **every** sample (`topCvPresent: true`); `pageErrors: []` | **The morph does not fire in this task.** The `data-dock-state` writer is plan 07-02's (`use-scroll-progress.ts`), so the attribute stays at its static server value and all four samples read `top`. This read therefore measures the *declaration* (the 380ms transition, the pill's radius, the hidden dock contents) and not the crossing — R-1b measures the crossing's CSS directly |
| **R-1b** | 3411 — production build, 1440px | `node .playwright-mcp/gsd-07-r1-morph.cjs` (`forcedDocked` / `forcedBack`) | with `data-dock-state` set to `docked` **from the page**: `[data-dock-nav]` computed `width` **320px** (= `--dock-width`), `border-radius` **999px**, `transition-duration` **`0.38s, 0.38s, 0.38s`**; `[data-dock-items]` `opacity` **0**, `visibility` **`hidden`**; `[data-dock-contents]` `opacity` **1**; set back to `top`: `width` **563.016px**, items `opacity` **1** / `visible`, contents `opacity` **0** | The attribute is written by the harness, not by the app, because the writer lands in 07-02. It measures the **stylesheet half** of D-01 — that one node, at one attribute, morphs to the dock width and swaps the items for the contents — and nothing about how the attribute is produced |
| **R-1c** | 3411 — production build, 1440px | `node .playwright-mcp/gsd-07-r1-dock.cjs` | in the docked state: dock contents computed `background-color` **`oklch(0.86 0.03 102)`** (the pill surface) and `color` **`oklch(0.11492 0.00001 271.152)`** (ink) — the 13.36:1 pair §3c declares; the inline style GSAP wrote is `color: var(--dock-pill-color); background-color: var(--dock-pill-background);`; the badge is the **inversion** (ink background, pill-surface glyph); label `textContent` **`Home`** (the hero's null-index branch: the section name alone, **no** `·`); the docked CV icon's `href` **`cv/Full Stack Resume - Matheus de Sousa.pdf`** with `download` set and `aria-label` **`Download CV`**; the progress wrapper `role` **`progressbar`**, `aria-valuenow` **`0`**, `aria-label` **`Section progress`**; the fill computed `transform` **`matrix(0, 0, 0, 1, 0, 0)`** (= `scaleX(0)`); the badge `aria-hidden` **`true`**; `pageErrors: []` | Read at `scrollY` 0 with the state attribute written by the harness. It proves the `var()`-valued colour tween resolves rather than blanking the pill (GSAP 3.13 resolves a `var(--x)` end value through `_getComputedProperty`) and that the null-index branch renders. It does **not** exercise the theme's green/cream variants — the active-section detector is 07-02's |
| **R-4** | 3411 — production build, 1440px, the click dispatched **from the page itself** | `node .playwright-mcp/gsd-07-r1-morph.cjs` (`r4`) | after `page.click('nav a[href="#skills"]')`: final `scrollY` **2073**; `#skills-heading` `getBoundingClientRect().top` **115.4** (**not 0** — the −56px landing survived); `document.activeElement.id` **`skills-heading`**; `window.location.hash` **`""`**; elapsed settle **1459 ms**; the heading's `tabindex` attribute **`-1`** | The hash is empty because the React handler calls `preventDefault()` and Lenis's own document-level handler does not write one — the same `hash: ""` `WINDOWS.md` entry 16 measured. The settle time is measured as "the scroll position stopped changing", sampled every 50ms, so it carries up to one sample of slack; it is ≈ the spec's 1.2s and **not** the `lerp: 0.09` asymptote. Only the `Skills` item was clicked |
| **R-4/reduce** | 3411 — production build, 1440px + `reducedMotion: 'reduce'` | `node .playwright-mcp/gsd-07-r1-morph.cjs` (`navTransitionReduce` / `reduceRead`) | `[data-dock-nav]` computed `transition-duration` **`0s`**; after the click `scrollY` **2074**, `window.location.hash` **`#skills`** (the native jump fired), `#skills-heading` rect top **114.4**, `document.activeElement.id` **`""`** | The focus move runs **synchronously** in the `!lenis` branch exactly as D-12 mandates, and the native fragment navigation that follows clears `document.activeElement` back to `<body>` before the read — so the read records the *hash* (A7's criterion, satisfied) and not the focus (A6's criterion, which the R-4 read above satisfies on the engine path). Recorded as an observed limit of the mandated branch, not as a defect |

## Falsified expectation

**R-1, first attempt (discarded, not repaired).** The first read reported
`navWidth: "1424px"`, `navRadius: "0px"`, `navTransition: "0s"`, `dockContentsOpacity: "1"`,
`r4.activeElementId: ""` and `r4.scrollY: 1047`. Every one of those is the CSS **initial** value, which
is the signature of a stylesheet that never loaded: the server on port 3411 had been started before
the `!important` belt fix was built, so its prerendered document referenced the previous stylesheet
hash and the new build had replaced that file. `npx next start` on the same port then failed with
`EADDRINUSE`, so the stale server kept answering. The read was discarded, the process was terminated
by PID, and every read in the table above was re-taken against a server started after its build. This
is the `04-05`/`06-RENDERED-EVIDENCE` process hazard in a new guise, and it is why the port, the build
mode and the "server started after the build" order are stated per read.

**R-1b, recorded rather than smoothed.** The natural samples cannot show the crossing, because the
attribute's writer is plan 07-02's. Rather than reporting a green-looking "transition declared" and
implying the morph was observed, the read was split: R-1 records the declaration and the static state,
R-1b writes the attribute itself and measures what the stylesheet does with it.

## Hand-off notes for the later plans

1. **`data-dock-state` has no writer yet.** Plan 07-02's `use-scroll-progress.ts` is what turns the
   static `top` into a real crossing at 80px. Until it lands, the dock never appears on a scroll.
2. **The pill measures 563.016px at `md+`, not the spec's 438px.** `<DownloadCvButton />` is still
   mounted inside `<nav>` in this plan (07-01's own instruction), and plan 07-04 records the planner
   resolution that moves that mount up one level to a sibling of `<NavBar />` with a
   `[data-dock-state='docked'] [data-cv-top]` hide rule. The 438px rendered read is 07-05's and is
   expected to hold only after 07-04's move.
3. **The theme tween targets the dock's own root, not the header root.** The `DOCK_THEMES` variant
   class — and therefore the two custom properties — lives on the node `dock.tsx` renders; tweening the
   header root instead would paint a full-width bar across the chrome. Plan 07-02's wiring must keep
   the tween on the node that carries the variant.

---

# Phase 7 Plan 05 — Rendered Evidence: the six remaining reads, and R-1/R-4 re-taken

> The plan-05 half of the phase's verification surface. Same format as the plan-01 reads above: one
> **command** plus one observed value per read, each read's own **limits** stated, and every value that
> moved or failed to hold recorded verbatim rather than smoothed.
>
> `03/04/05/06-RENDERED-EVIDENCE.md` are the templates.

**Environment.** Playwright 1.64.1, Chromium (bundled). One production server on **port 3801**, started
**after** a clean `rm -rf .next && npm run build` of the final tree at commit **`96d5491`**, terminated
afterwards by PID (read from the `netstat` entry for 3801 — no `pkill`). `next dev` was **never**
started. Two ad-hoc scripts under `.playwright-mcp/` (gitignored): `gsd-07-r2r8.cjs` (the six reads plus
R-1) and `gsd-07-r2r8b.cjs` (the pt-BR label read, R-4, the focus instrumentation, the 320px truncation
read and the scoped toggle/CV reads). **No config file was added and no package-manager install ran.**

## R-2 — the indicator slides, returns to item 0, and does not exist below `md`

**Command.** Port **3801**, production build, 1440px then 320px, JavaScript on:

```bash
node .playwright-mcp/gsd-07-r2r8.cjs          # READ_BASE=http://127.0.0.1:3801 — the `R2` block
```

**Observed value.** At rest `[data-nav-indicator]` carries inline `translateX(0px)` / `width: 92px`,
computes to `matrix(1, 0, 0, 1, 0, 0)` / `92px`, `transition-property: transform, width`,
`transition-duration: 0.35s`, `transition-timing-function: cubic-bezier(0.2, 0.8, 0.2, 1)`,
`height: 44px`, `background-color: oklch(0.11492 0.00001 271.152)`. `page.hover()` on each item:

| Item | Hovered item | Indicator `translateX` | Indicator `width` | Computed `transform` |
|---|---|---|---|---|
| 0 | `Home` | `0px` | `92px` | `matrix(1, 0, 0, 1, 0, 0)` |
| 1 | `Skills` | `92px` | `88px` | `matrix(1, 0, 0, 1, 92, 0)` |
| 2 | `Projects` | `180px` | `108px` | `matrix(1, 0, 0, 1, 180, 0)` |
| 3 | `Experience` | `288px` | `138px` | `matrix(1, 0, 0, 1, 288, 0)` |

Moving the pointer off the pill (`page.mouse.move(20, 700)`) returns it to **item 0** —
`translateX(0px)` / `92px`, byte-identical to the rest read (`returnedMatchesRest: true`). The four
items are real `<a>` elements (`tag: "A"`) at `#top` / `#skills` / `#projetos` / `#experiencia`, with
non-empty accessible names `Home` / `Skills` / `Projects` / `Experience`, box widths **92 / 88 / 108 /
138** × height **44**, and `scrollWidth === clientWidth` on every one. The nav's accessible name reads
**`Main menu`**. The `md+` pill measures **438px**. At **320px**: `[data-nav-indicator]` count **0**
(a DOM count, not a hidden element) and `[data-nav-link]` count **4**. `pageErrors: []`.

**Limits.** At `md+` each item's computed **`min-height` is `0px`** — the `md:min-h-0` branch — while
its box height is exactly `44px` through `md:h-[var(--nav-item-height)]`. The ≥ 44px contract is
therefore carried by `min-height` **below** `md` (R-6 measures `44px`) and by `height` at `md+`; the
read records both numbers rather than asserting the one form that does not hold. The hover read samples
the **settled** value after 600 ms, not the transition's in-flight frames. The 320px absence is a DOM
count; no claim is made about computed visibility there.

## R-3 — the dock's theme, label and progress across all three surfaces

**Command.** Port **3801**, production build, 1440px, `/en` and `/pt-BR`:

```bash
node .playwright-mcp/gsd-07-r2r8.cjs          # the `R3` block — the three surfaces and the second Skills sample
node .playwright-mcp/gsd-07-r2r8b.cjs         # the `R3pt` block — the pt-BR label strings
```

**Observed value.** Each sample is taken with the section's centre at the viewport's centre.

| Surface | `scrollY` | `data-dock-theme` | Label `textContent` | Pill computed `background-color` | `[data-active="true"]` | `aria-valuenow` | Fill computed `scaleX` |
|---|---|---|---|---|---|---|---|
| Skills (`/en`) | 2126 | **`green`** | `02 · Skills` | `oklch(0.11492 0.00001 271.152)` | **1** of 6 | `0.5` | `0.5` |
| Projetos (`/en`) | 3942 | **`dark`** | `03 · Projects` | `oklch(0.86 0.03 102)` | **1** of 6 | `0.5` | `0.5` |
| Experiência (`/en`) | 6342 | **`cream`** | `04 · Experience` | `oklch(0.11492 0.00001 271.152)` | **1** of 6 | `0.5` | `0.5` |
| Skills, second sample | 2386 | `green` | `02 · Skills` | — | 1 of 6 | **`0.759`** | **`0.759`** |
| Skills (`/pt-BR`) | 2126 | `green` | `02 · Skills` | — | 1 of 6 | — | — |
| Projetos (`/pt-BR`) | 4006 | `dark` | `03 · Projetos` | — | 1 of 6 | — | — |
| Experiência (`/pt-BR`) | 6470 | `cream` | **`04 · Experiência`** | — | 1 of 6 | — | — |

`aria-valuenow` **changes between two sampled positions inside the same section** (`0.5` → `0.759`) and
**equals** the fill's computed `scaleX` at every sample. `data-active="true"` is on exactly **one**
section of the six the detector observes, at every sample. `pageErrors: []`.

**Limits.** The 3px track is measured through the **fill's computed `transform`** (`matrix(a, …)` → `a`),
not by eye — the bar is a fixed-width `scaleX` write, so there is no width to read. The theme is read
twice over: the header root's `data-dock-theme` attribute *and* the surface's computed
`background-color`. The two are not independent evidence for the green/cream pair: the `DOCK_THEMES`
`green` and `cream` rows are **identical class strings** (C11's premise), so both resolve the pill to
the same ink pair and only the attribute distinguishes them — the read says so rather than implying two
palettes were observed.

## R-5 — the focus move under reduced motion, with the asymmetry respected

**Command.** Port **3801**, production build, 1440px, `reducedMotion: 'reduce'` as a **top-level context
option** (never the `emulateMedia` form — the 05-05 deviation 2):

```bash
node .playwright-mcp/gsd-07-r2r8.cjs          # the `R5` block
node .playwright-mcp/gsd-07-r2r8b.cjs         # the `R5b` block — the focus instrumentation and the top-state A14 read
```

**Observed value.** `matchMedia('(prefers-reduced-motion: reduce)').matches` reads **`true`** in the
same run. The nav node's computed `transition-duration` is **`0s`**. Clicking `Skills` gives
`location.hash` **`#skills`** and an `<html>` class of **`dark`** — **no `lenis` class**. The heading's
own `focus` event **did fire** (`focusLog: ["skills-heading", "focusin:skills-heading"]`), so the
synchronous move D-12 mandates ran; `document.activeElement` nonetheless reads **`BODY`** both
immediately after the click and after the 900 ms settle, because the native fragment navigation that
follows resets it. The heading's rect top is **`114.4`** at `scrollY` **`2074`** — the landing survives.
The magnet wrapper is **present** and carries `data-cv-top`, with computed `transform: none`; the
**dock's** CV icon is **not** inside it (`dockIconInsideWrapper: false`). `data-dock-theme` read twice
50 ms apart is **equal** at both sampled positions (Skills `green`/`green`, Projetos `dark`/`dark`). At
the top state under reduce the four nav items are `visibility: visible` ×4 at `opacity: 1` ×4.
`pageErrors: []`.

**Limits.** The focus move's **end state** is not observable under reduce: the mandated branch runs, and
the native jump then clears focus to `<body>`. That is recorded as the branch's own observed limitation
(and reproduces 07-01's R-4/reduce exactly), not as a defect — A7's criterion, the hash, holds. **The
asymmetry is respected rather than asserted away:** the header's magnet wrapper is **always mounted**
and **does** carry `data-cv-top` under reduce, so this read must not and does not assert the attribute's
absence — only that its behaviour is inert (no pointer listener, `transform: none`). The two
`data-dock-theme` pairs prove the attribute is **stable** at a position, not that the GSAP tween was
skipped frame by frame; the tween's own suppression is asserted by the source clause
(`if (!surface || reducedMotion) return`).

## R-6 — the 320px contract, with the dock mounted

**Command.** Port **3801**, production build, 320px viewport, `/en` and `/pt-BR`, dock mounted
(`scrollY = 200` for the contract read; the Experiência offset for the truncation read):

```bash
node .playwright-mcp/gsd-07-r2r8.cjs          # the `R6` block
node .playwright-mcp/gsd-07-r2r8b.cjs         # the `R6b` block — the truncation, toggle and per-target min-heights
```

**Observed value.** `document.documentElement.scrollWidth` is **`320`** ≤ 320. The computed
`overflow-x` is **`visible`** on `html` **and** on `body` — `hidden` is nowhere used as the fix. The nav
renders **4** real `<a>` at `#top` / `#skills` / `#projetos` / `#experiencia`, with **0** indicators, and
the header's links occupy **2** rows. The dock label's truncation, at 320px with the dock docked:

| Surface | Label `textContent` | Length | `scrollWidth` | `clientWidth` | Truncated |
|---|---|---|---|---|---|
| Skills (`/pt-BR`) | `02 · Skills` | 11 | **97** | **76** | **yes** |
| Experiência (`/pt-BR`) | `04 · Experiência` | **16** | **141** | **76** | **yes** |

So the box truncates while `textContent` is the **full** `{index} · {section}` string (A4). The label
computes `flex: 1 1 auto`, `min-width: 0px`, `overflow: hidden`, `text-overflow: ellipsis`,
`white-space: nowrap`. Touch targets: the four nav links compute `min-height: 44px`; the toggle's own
group (`aria-label: Idioma`) holds **2** buttons at `min-height: 44px` each with
`aria-pressed: ["true","false"]`; the CV affordance computes `min-height: 44px` in a `44 × 116.45` box;
the dock's CV icon is a `44 × 44` box. `pageErrors: []`.

**Limits.** The dock's CV icon computes **`min-height: auto`** — its 44px is the
`size-[var(--dock-icon-size)]` **box**, not a `min-height` declaration, so "every interactive element
keeps `min-height: 44px`" is literally true of the four nav links, the two toggle buttons and the CV
affordance and is carried by box size for the dock icon. Both numbers are recorded. The truncation read
is taken at the **longest** shipped label (Experiência) because the hero's `Home` label fits the 76px
box exactly (`scrollWidth === clientWidth === 76`) — reading the truncation at the top state would have
shown no truncation and proved nothing.

## R-7 — the no-JS axis, with the documented limitation stated

**Command.** Port **3801**, production build, `javaScriptEnabled: false`:

```bash
node .playwright-mcp/gsd-07-r2r8.cjs          # the `R7` block
node .playwright-mcp/gsd-07-r2r8b.cjs         # the `R7b` block — the toggle and the CV affordance, scoped
```

**Observed value.** The nav renders **4** real `<a data-nav-link>` with `#` hrefs
(`#top`/`#skills`/`#projetos`/`#experiencia`); `[data-nav-indicator]` count **0**. The CV affordance is
inside the `[data-cv-top]` wrapper and its `href` resolves over HTTP to
`http://127.0.0.1:3801/cv/Full Stack Resume - Matheus de Sousa.pdf` → **`200`**,
`content-type: application/pdf`, **104663** bytes, magic bytes **`%PDF-`**, and the file exists under
`public/cv/`. The language toggle renders as a `role="group"` named **`Language`** with **2** real
buttons (`PT-BR`, `EN`) carrying `aria-pressed` — and it does nothing, because `router.push` needs JS.
`<html lang>` reads **`en`**; no `lenis` class is present. `[data-dock-state]` count **1**, value
**`top`**; the dock's seven elements (`data-dock-nav`, `data-dock-items`, `data-dock-contents`,
`data-dock-badge`, `data-dock-label`, `data-dock-progress`, `data-dock-icon`) are each present **once**,
with `[data-dock-contents]` computing `visibility: hidden` / `opacity: 0`.

**Limits.** **No hydration signal is possible on this axis** — there is no JavaScript to hydrate, so
this read is the server's markup and nothing else; that is stated rather than invented. Two of the
plan's expected values are falsified by the shipped design and are recorded in
`## Falsified expectations` below rather than adjusted here: the `data-dock-state` attribute **is**
present (a static server value) and the dock's elements **are** mounted (the always-mounted invariant),
so the claim that actually holds on this axis is the one §Reduced-Motion makes — the state stays `top`
and the dock's contents are hidden.

## R-8 — the share preview of both locales

**Command.** Port **3801**, production build, both locales — the documents and the OG routes:

```bash
node .playwright-mcp/gsd-07-r2r8.cjs          # the `R8` block — artefacts, the two OG routes, both documents, `/`
```

**Observed value.** **The 1200 × 630 read could not be taken on this host.** The build output carries no
`opengraph-image.png` for either locale (the emitted artefact is
`.next/server/app/[locale]/opengraph-image/route.js`, 4422 bytes — Next 15.2's static metadata route
handler), and both routes answer **HTTP 500**:

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3801/en/opengraph-image      # 500
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3801/pt-BR/opengraph-image   # 500
```

That is `WINDOWS.md` **entry 19** (`next@15.2.4`'s compiled `@vercel/og` builds the bundled-font path
with `path.join(import.meta.url, …)`, producing an invalid `file:` URL at module load). **The dimensions
are not measured here and no claim is made about them.**

The document half of the read holds:

| Locale | `<html lang>` | `<title>` | `<link rel="canonical">` | `hreflang` set | `og:locale` |
|---|---|---|---|---|---|
| `/en` | **`en`** | `Matheus de Sousa — AI Full-Stack Engineer` | `https://matheusousa.dev/en` | `pt-BR`, `en`, **`x-default`** → `https://matheusousa.dev/pt-BR` | `en` |
| `/pt-BR` | **`pt-BR`** | `Matheus de Sousa — AI Full-Stack Engineer` | `https://matheusousa.dev/pt-BR` | `pt-BR`, `en`, **`x-default`** → `https://matheusousa.dev/pt-BR` | `pt-BR` |

`GET /` answers **`307`** with `location: /pt-BR` (C15's rendered half). A rendered read of `/en`'s
chrome finds **no pt-BR string**: `Início`, `Projetos`, `Experiência`, `Baixar CV`, `Mudar para`,
`Idioma`, `Progresso da seção` and `Engenheiro AI Full-Stack` are all **absent** from the served
document (UI-Consideration row 26's rendered half).

**Limits.** The PNG read is **blocked**, not passed: the route 500s on Windows, the exact command is
recorded above, and the reason is named. The document read proves each locale's head facts and the
absence of the other locale's strings; it does **not** prove the OG composition renders, because it
cannot on this host.

## R-1 — re-taken on the final tree, beside 07-01's values

**Command.** Port **3801**, production build, 1440px:

```bash
node .playwright-mcp/gsd-07-r2r8.cjs          # the `R1` block — the four scroll samples
```

**R-1, re-taken.** At `scrollY` 40 / 80 / 120 / back to 40:

| `scrollY` | `data-dock-state` | `data-bg` | `data-dock-theme` | `--p` | Nav computed `width` | Items | Contents `opacity` | CV present |
|---|---|---|---|---|---|---|---|---|
| 40 | `top` | `dark` | `dark` | `0.427` | **438px** | `opacity 1` / `visible` | `0` | `true` |
| 80 | `top` | `dark` | `dark` | `0.462` | **438px** | `opacity 1` / `visible` | `0` | `true` |
| 120 | **`docked`** | `dark` | `dark` | `0.497` | **320px** | `opacity 0` / **`hidden`** | **`1`** | `true` |
| 40 | `top` | `dark` | `dark` | `0.427` | **438px** | `opacity 1` / `visible` | `0` | `true` |

`border-radius` is `999px` and `transition-duration` is `0.38s, 0.38s, 0.38s` at every sample;
`pageErrors: []`. **The crossing now actually fires** — 07-01's natural samples all read `top` because
`use-scroll-progress.ts` (the writer) had not landed, and 07-01 recorded that as the read's limit. The
state flips at `scrollY` **> 80** (80 itself still reads `top`), which is `DOCK_TRIGGER_PX` verbatim.

**Limits.** The samples are taken 700 ms apart at four requested offsets, so the transition's in-flight
frames are not sampled — the read measures the **settled** computed values on both sides of the
crossing. `--p` is read from the header root's inline custom property, not recomputed. Only the
`dark`-surface top state is exercised here; the three surfaces' themes are R-3's read.

## R-4 — the anchor landing and the focus move, re-taken

**R-4, re-taken.** Clicking `Skills` from the page on the engine path: `location.hash` **`""`** (the
React handler called `preventDefault()`), settle **1311 ms** (sampled every 50 ms until the position
stopped changing), final `scrollY` **2018**, `#skills-heading` rect top **`170.4`**, `document.activeElement.id`
**`skills-heading`**, the heading's `tabindex` attribute **`-1`**, `<html>` class **`dark lenis`**.

**Command.** Port **3801**, production build, 1440px, the click dispatched from the page itself:

```bash
node .playwright-mcp/gsd-07-r2r8b.cjs         # the `R4` block — the click, the settle and the focus log
```

**Limits.** The settle time is measured as "the scroll position stopped changing", sampled every 50 ms,
so it carries up to one sample of slack; it is ≈ the spec's 1.2 s and **not** the `lerp: 0.09`
asymptote. Only the `Skills` item was clicked. The `hash: ""` is what `WINDOWS.md` entry 16 measured and
what the `preventDefault()`-on-the-engine-path contract implies — the React handler consumes the click
and Lenis's own document-level handler does not write a hash. The ease curve is **not** distinguished by
this read (see `## Deferred — the anchor easing substitution`).

**The values that moved, recorded verbatim with their cause.**

| Value | 07-01 (`3411`, its tree) | 07-05 (`3801`, the final tree) | Cause |
|---|---|---|---|
| `md+` pill width | **563.016px** | **438px** | 07-04 moved the CV mount out of `<nav>` to a sibling of `<NavBar />`; 07-01 recorded this as the expected move and handed it to this plan |
| R-4 final `scrollY` | **2073** | **2018** | 07-01 Task 2's `LENIS_CONFIG.anchors` amendment — entry 16's reconciliation. 07-01 measured effective offset **0**; the final tree measures **−55/56**, i.e. the offset now applies |
| R-4 heading rect top | **115.4** | **170.4** | the same cause, seen from the other side: the heading's **absolute** document position is unchanged at **2188.4** (`2073 + 115.4` = `2018 + 170.4`), so only the landing moved |
| R-4 settle | **1459 ms** | **1311 ms** | both are ≈ the spec's 1.2 s plus up to one 50 ms sample of slack; the sampling grid, not a behaviour change |

## Falsified expectations

Five of the plan's expected values did **not** hold. Each is recorded with its cause rather than
smoothed, and in three cases the claim that *does* hold is named beside it.

1. **R-7: "zero dock elements exist" and "no `[data-dock-state]` attribute anywhere" — falsified.** The
   `data-dock-state` attribute is a **static server value** (`DOCK_STATE_TOP`) that 07-01 ships
   deliberately, and the dock's four contents are **always mounted** and never conditional on the state
   attribute (D-01's invariant — the morph is a CSS transition on one node, so nothing unmounts). Both
   are present in the no-JS document: `[data-dock-state]` count **1** (value `top`), and each of the
   dock's seven elements present **once**. The claim that holds, and the one §Reduced-Motion actually
   makes, is: the state **stays `top`** and the dock's contents compute `visibility: hidden` /
   `opacity: 0`. The alternative reading — unmounting the dock without JS — would break the
   always-mounted invariant the phase exists to hold.
2. **R-5: `document.activeElement.id === 'skills-heading'` under reduce — falsified as an end-state
   claim.** The mandated synchronous focus move **runs** (the heading's own `focus` event is in the
   log), but the native fragment navigation that follows resets focus to `<body>`, so the end state is
   `BODY`. This reproduces 07-01's R-4/reduce reading exactly. `location.hash === '#skills'` (A7) holds.
3. **R-2: "each item ≥ 44px with `min-height` 44px" at `md+` — partially falsified.** At `md+` the
   computed `min-height` is **`0px`** (the `md:min-h-0` branch) and the 44px is the box **`height`** via
   `md:h-[var(--nav-item-height)]`. Below `md` the `min-height` form is the carrier and reads `44px`
   (R-6). Both numbers are recorded.
4. **R-6: "every interactive element keeps `min-height: 44px`" — partially falsified.** True of the four
   nav links, the two toggle buttons and the CV affordance (all `44px`); the **dock's CV icon** computes
   `min-height: auto` and carries its 44px as a `size-[…]` **box**.
5. **R-3: the plan's expected label strings `02 · skills` / `04 · experiência` — falsified.** The nav
   labels are bilingual **content** resolved per locale (D-05), so the shipped strings are `02 · Skills`
   / `04 · Experience` in `/en` and `02 · Skills` / `04 · Experiência` in `/pt-BR`.

**And one read that could not be taken at all:** R-8's 1200 × 630 measurement is **blocked** by
`WINDOWS.md` entry 19 (the `@vercel/og` Windows font-path bug); its exact command and its 500s are
recorded in R-8 above. A blocked read is stated as blocked — never as a pass.

## Deferred — the anchor easing substitution

R-4's measured landing confirms the **offset** (−56) and the **settle time** (≈1.2 s), and it does
**not** distinguish the ease curve's identity. `handoff` is applied by **React's handler** through
`gsap.parseEase(EASES[ANCHOR_NAV.ease].gsap)` on the intercepted path, while Lenis's own
document-level handler runs **second**, does not honour `defaultPrevented`, and replaces the in-flight
closure with its own default exponential ease — so the frames the read sampled may have been shaped by
either. The parsed `handoff` ease deliberately does not travel in `LENIS_CONFIG.anchors` (that object is
import-free by D-02 and injecting the ease would edit the charged provider). Recorded here as the
read's **limit** — UI-SPEC conflict #9 and `WINDOWS.md` entry 16's reason — rather than left as a hidden
gap.
