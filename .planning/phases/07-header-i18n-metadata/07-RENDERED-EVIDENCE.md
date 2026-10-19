---
phase: 07-header-i18n-metadata
plan: 01
artifact: rendered-evidence
status: complete
servers_used:
  - "3411 — production build (`npm run build` + `npx next start -p 3411`), the shipped tree (R-1, R-1b, R-1c, R-4, R-4/reduce)"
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
