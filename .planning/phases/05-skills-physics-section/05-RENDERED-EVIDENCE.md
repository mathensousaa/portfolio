---
phase: 05-skills-physics-section
plan: 05
artifact: rendered-evidence
status: complete
servers_used:
  - "3511 — production build (`next build` + `next start --port 3511`), the shipped tree (M-1, M-2, M-3, M-3b, M-4, M-4c, M-5, M-6, M-7, M-8, M-9)"
process_hazard: "`next dev` (Turbopack) rewrites `.next/`, so a production server started before a dev server is running serves 400s for its own chunks and the page hydrates with **no JavaScript at all** — it then looks 'clean' for the wrong reason. Every read below names its port and build mode for exactly this reason, and **no read was taken with both servers running**: the phase used one production server on port 3511 and never started `next dev`. The `04-05` discarded read is the precedent this rule exists for."
---

# Phase 5 — Rendered Evidence

> The phase's real verification surface. One **command** plus one observed value per read, each read's
> own limits stated, failures recorded verbatim. `03-RENDERED-EVIDENCE.md` and `04-RENDERED-EVIDENCE.md`
> are the templates.
>
> **Nothing here is asserted.** Every value below was read out of a browser at the stated port and build
> mode. Where a read could not be taken, or was taken and falsified the expectation, that is said in the
> read's own section rather than smoothed away.

**Environment.** Playwright 1.64.1, Chromium (bundled), viewport 1440×900 unless the read states its own.
Ad-hoc scripts under `.playwright-mcp/` (gitignored) — **no config file was added**, per the plan. No
package-manager install ran. The one production server was terminated afterwards (PID read from the
`netstat` entry for port 3511).

## The harness rules (binding on every read below)

1. **Port convention.** Every read states the port it ran against, and the port is always passed
   explicitly (`npm start -- --port 3511`). Port 3000 was already occupied on this machine (PID 50628),
   which is why the phase used 3511 — earlier waves used 3001 / 3111 / 3311 / 3411.
2. **Build mode.** Every read ran against a **production build**: `npm run build && npm start -- --port 3511`.
   `next dev` was **never** started for any read, so no dev-only fact is under test here and no
   Turbopack rewrite of `.next/` can have corrupted a production read.
3. **The `.next` process hazard.** `next dev` (Turbopack) rewrites `.next/`; a production server started
   before a dev server then serves 400s for its own chunks and the page hydrates with no JavaScript. No
   read was taken with both servers running, and each read names its port and mode.
4. **The hydration-signal rule.** No value is trusted until a hydration signal is read first — the
   `?debug=1` overlay being present (`[data-slot="debug-overlay"]` exists only after the client effect
   has run) and/or `sessionStorage['portfolio_visited']` being written by the entrance. A page can
   hydrate with **no JavaScript at all** and look clean for the wrong reason, which is exactly what the
   `04-05` discarded read recorded. **The no-JS axis is the one place no hydration signal is possible** —
   there is no JavaScript to hydrate — and every read on that axis says so instead of inventing one.
5. **The engine chunk is identified by content, not by a recorded hash.** A rebuild changes the chunk's
   hash, and a hash-pinned negative would silently match nothing. The chunk is found by two matter-js
   markers that survive minification — `_baseDelta` (a matter-js internal) **and** `enableSleeping` —
   because `enableSleeping` alone also appears in the section's own config chunk, which is part of the
   route's initial bundle:

   ```console
   $ node -e "const fs=require('fs'),p=require('path');const d='.next/static/chunks';console.log(fs.readdirSync(d).filter(f=>f.endsWith('.js')&&['_baseDelta','enableSleeping'].every(m=>fs.readFileSync(p.join(d,f),'utf8').includes(m))))"
   [ '32dee7a6.5a1c0ead2a7e1718.js' ]
   ```
   `32dee7a6.5a1c0ead2a7e1718.js` (83,145 B) is the engine chunk — the same 83,145 B async chunk
   05-04 recorded. The reads below count requests whose URL contains that basename.

## The reads

| Read | Port / build mode | Command | Observed value | Limits |
|---|---|---|---|---|
| **M-1** | 3511 — production build | `node .playwright-mcp/gsd-m1-draw.cjs http://localhost:3511` | box **1280px** at a 1440px viewport; reveal rect `stroke-dashoffset` max **3600** (the full perimeter) → **`0`** at t≈1475ms, draw span ≈**1197ms**; reveal rect opacity `1` → `0` and dash rect opacity `""` → `1` in the same frame | production build, one-shot `once: true` trigger; the mutation observer is installed after hydration and before the scroll, so the first observed offset is the `onEnter` write; the 1197ms is `onEnter`-to-complete, not the tween's own duration |
| **M-3** | 3511 — production build | `node .playwright-mcp/gsd-m3-axes.cjs http://localhost:3511` | **positive control** (1440px, JS, no reduce): **1** engine request. **axis A** 767px: **0**. **axis B** `reducedMotion: 'reduce'`: **0** (`matchMedia` reads `true`). **axis C** `javaScriptEnabled: false`: **0** | axis C is structural by construction (no JS, no request); axis B's negative is only meaningful because the emulation is proven active (`matchMediaReduce: true`); the control is what stops a URL-pattern false negative from making the read vacuous |
| **M-3b** | 3511 — production build | `node .playwright-mcp/gsd-m3b-dim.cjs http://localhost:3511` | press pill 1: **22** tiles at `opacity: 0.4` (categories 2–6), **5** at `opacity: 1` (category 1); `aria-pressed` flips to `true`; overlay `bodies` **27 before and after**; **27** tiles still present; second press → every tile `opacity: 1`, `aria-pressed` `false` | the dim is a DOM-opacity write on `aria-hidden` decorative tiles, so it carries no contrast obligation; the read presses the first pill only (the toggle is proven reversible, not proven for all six) |
| **M-4** | 3511 — production build | `node .playwright-mcp/gsd-m4-static.cjs http://localhost:3511` | **767px**: 27 tiles at **27 distinct seeded** `left`/`bottom`/`rotate`, `LLMs` at `left 330px / bottom 372px / rotate(-14deg)`, 6 pills operable (min height **44px**), **0** pointer listeners on a tile, the world layer **and** the box, engine requests **0**, hint `transform` = `matrix(1, 0, 0, 1, 0, 1.0788)` (non-`none`). **1440px**: **22** logos, **27** labels, **0** overflowing tiles, engine live (box carries the 4 pointer listeners; `bodies 27`), hint `transform` = `matrix(1, 0, 0, 1, 0, 1.094)` (non-`none`) | at 1440px the engine has taken the static offsets over, so the *seeded-position* half of this read is carried by the 767px axis; the listener counts come from CDP `DOMDebugger.getEventListeners` (depth 0, pierce) on one tile, the world layer and the box |
| **M-4c** | 3511 — production build | `node .playwright-mcp/gsd-m4c-nojs.cjs http://localhost:3511` | with `javaScriptEnabled: false`: **27** `<li>` inside the hidden list, **6** group headings, the box drawn (reveal rect computed opacity **0**, dash rect **1**), 27 tile slots, **0** engine requests, no `?debug=1` overlay | **no hydration signal is possible on this axis** — there is no JavaScript to hydrate, so the read is the server's markup and nothing else; stated rather than invented |
| **M-5** | 3511 — production build | `node .playwright-mcp/gsd-m5-tap.cjs http://localhost:3511` | at 767px with `hasTouch`, a pill **tap** writes the same DOM opacity as a desktop press — **22** tiles at `0.4`, **5** at `1`, `aria-pressed` `true`; a second tap restores every tile to `1`; **0** pointer listeners on any tile, the world layer or the box | below 768px the tiles are non-interactive by contract (conflict #8), so the tap-to-highlight control **is** the pill row — this read confirms that and not a per-tile tap target |
| **M-7** | 3511 — production build | `node .playwright-mcp/gsd-m7-reduce.cjs http://localhost:3511` | under `reducedMotion: 'reduce'` (`matchMedia` reads `true`): engine requests **0**; tile count **27** with every inline `opacity` `1`; **no** element carries a non-zero inline `stroke-dashoffset`; the overlay's `bodies` reads **0**; the hint's `transform` is **`none`**; the `sessionStorage` impulse flag is **absent** | the hint clause is only meaningful **paired with M-4**, which records a non-`none` matrix at 1440px and 767px — alone, a `none` here would be satisfied vacuously by a hint with no tween at all. `getPhysicsBodyCount()` is read through the `?debug=1` overlay's `bodies` readout, which is that function's only rendered reader |
| **M-8** | 3511 — production build | `node .playwright-mcp/gsd-m8-320.cjs http://localhost:3511` | at 320px: `documentElement.scrollWidth` **320** ≤ 320; computed `overflow-x` **`visible`** (not `hidden`) on both `html` and `body`; the box measures **280px** (114px tall); the world layer's transform is `matrix(0.21875, …)` = `280/1280`; the pill row wraps to **3** rows (tops 204 / 260 / 316); eyebrow, `<h2>` and hint each measure **280px** with `scrollWidth === clientWidth`; **0** engine requests | `scrollWidth === clientWidth` is the fit signal for the three text surfaces; the row count is derived from distinct rounded `offsetTop` values, which is exact at this width because the row never wraps mid-pill |

### M-3 — the three zero-request axes, paired with the structural clause

Each axis's **0** is paired with `phase-05-pile` clause 13, so a URL-pattern false negative cannot make
the read vacuous. The structural clause is: **exactly one** `import('@/lib/physics/pile-engine')` call
site in the whole tree, **zero** occurrences of that literal in every other file under `src/`, and the
call site sits by **character offset** between the braces of the single
`if (shouldLoadEngine({ reducedMotion, viewportPx }))` guard — with
`shouldLoadEngine = !reducedMotion && viewportPx >= PHYSICS_MIN_VIEWPORT_PX` (768) reading the
provider's `usePrefersReducedMotion()` and no leaf-owned `matchMedia`.

| Axis | Why the network read is **0** | What the structural clause adds |
|---|---|---|
| **767px** | the predicate's width clause fails, so the guarded import is never evaluated | the guard is the only path to the literal — no second call site exists |
| **`reducedMotion: 'reduce'`** | the effect returns **before** the observer is created: no observer, no callback, no request | same single call site; the leaf opens no `matchMedia` of its own, so the provider's read is the only preference source |
| **`javaScriptEnabled: false`** | **structural by construction** — no script runs, so no request can be made | the server output is the static pile; the read above confirms 27 tiles and the drawn box |

The **positive control** in the same run (1440px, JS enabled, no reduced motion → **1** engine request,
`http://localhost:3511/_next/static/chunks/32dee7a6.5a1c0ead2a7e1718.js`) is what proves the URL pattern
matches when it should — a negative on a pattern that never matches anything would be worthless.

---

## M-1 — the box draws in and the dash pattern takes over

**Command.** `node .playwright-mcp/gsd-m1-draw.cjs http://localhost:3511`

```console
$ node .playwright-mcp/gsd-m1-draw.cjs http://localhost:3511
engineChunks ["32dee7a6.5a1c0ead2a7e1718.js"]
hydration {"debugOverlay":true,"visitedFlag":"true"}
boxWidth 1280
boxTopAfterScroll 450
revealDashoffsetTrace {"samples":77,"first":{"t":0,"value":null},"max":3600,"last":{"t":1475,"value":"0"},"reachedZero":true,"perimeterExpected":3600}
opacityTrace {"revealFirst":{"t":278,"value":"1"},"revealLast":{"t":1475,"value":"0"},"dashFirst":{"t":1,"value":""},"dashLast":{"t":1475,"value":"1"}}
finalRectState {"revealInlineOpacity":"0","revealComputedOpacity":"0","dashInlineOpacity":"1","dashComputedOpacity":"1","dashDasharray":"6px, 6px"}
engineRequests ["http://localhost:3511/_next/static/chunks/32dee7a6.5a1c0ead2a7e1718.js"]
pageErrors []
```

**Hydration signal.** `debugOverlay: true` and `visitedFlag: "true"` — the client has hydrated, so the
tween below is a real tween and not a no-JS page that merely looks drawn.

**Observed.**

| Item | Value |
|---|---|
| Box width at a 1440px viewport | **1280** px — the mockup, byte-for-byte (`k = 1`) |
| Reveal rect `stroke-dashoffset`, first observation (t=0, before `onEnter`) | `null` — no attribute, i.e. the `from` state is **not** shipped in markup |
| Reveal rect `stroke-dashoffset`, maximum observed | **3600** = `2 × (1280 + 520)`, the full perimeter |
| Reveal rect `stroke-dashoffset`, last observation | **`0`** at t≈**1475 ms** |
| Draw span (`onEnter` at t≈278 ms → complete at t≈1475 ms) | ≈ **1197 ms** (the tween's own `BOX_DRAW_DURATION_S` is 1.2 s) |
| Reveal rect opacity | `1` at t≈278 ms (visible while it draws) → `0` at t≈1475 ms |
| Dash rect opacity | `""` (class-driven, `opacity-100`) → **`1`** at t≈1475 ms — the swap is in the **same frame** as the reveal rect's fade-out |
| Dash rect `stroke-dasharray` at rest | **`6px, 6px`** (`--dash-box`) |
| `pageErrors` | **[]** |

**Limits.** Production build, port 3511, one-shot `once: true` trigger at `start: 'top 82%'`. The
mutation observer is installed after hydration and before the scroll, so the first recorded offset is
the `onEnter` write rather than the tween's first frame; the 1197 ms figure is therefore
`onEnter`-to-completion (one observer callback of latency), not the tween's declared duration. The read
observes the two rects' *attributes and inline styles*; it does not sample the visual stroke.

**Verdict: CONFIRMED.**

---

## M-3 — the engine chunk is requested zero times on three axes

**Command.** `node .playwright-mcp/gsd-m3-axes.cjs http://localhost:3511`

```console
$ node .playwright-mcp/gsd-m3-axes.cjs http://localhost:3511
engineChunks ["32dee7a6.5a1c0ead2a7e1718.js"]
control-1440-js  {"axis":"control-1440-js","viewport":{"width":1440,"height":900},"jsEnabled":true,"reducedMotion":null,"hydration":{"debugOverlay":true,"visitedFlag":"true"},"boxTopAfterScroll":450,"totalRequests":23,"engineRequests":1,"engineRequestUrls":["http://localhost:3511/_next/static/chunks/32dee7a6.5a1c0ead2a7e1718.js"],"tileSlots":27,"matchMediaReduce":false,"hiddenListItems":27,"pageErrors":[]}
axisA-767px      {"axis":"axisA-767px","viewport":{"width":767,"height":900},"jsEnabled":true,"reducedMotion":null,"hydration":{"debugOverlay":true,"visitedFlag":"true"},"boxTopAfterScroll":450,"totalRequests":21,"engineRequests":0,"engineRequestUrls":[],"tileSlots":27,"matchMediaReduce":false,"hiddenListItems":27,"pageErrors":[]}
axisB-reduce     {"axis":"axisB-reduce","viewport":{"width":1440,"height":900},"jsEnabled":true,"reducedMotion":"reduce","hydration":{"debugOverlay":true,"visitedFlag":"true"},"boxTopAfterScroll":450,"totalRequests":21,"engineRequests":0,"engineRequestUrls":[],"tileSlots":27,"matchMediaReduce":true,"hiddenListItems":27,"pageErrors":[]}
axisC-nojs       {"axis":"axisC-nojs","viewport":{"width":1440,"height":900},"jsEnabled":false,"reducedMotion":null,"hydration":{"debugOverlay":false,"visitedFlag":null},"boxTopAfterScroll":450,"totalRequests":8,"engineRequests":0,"engineRequestUrls":[],"tileSlots":27,"matchMediaReduce":false,"hiddenListItems":27,"pageErrors":[]}
```

**Hydration signals.** Control, axis A and axis B: `debugOverlay: true` + `visitedFlag: "true"`. Axis C:
**none is possible** — `debugOverlay: false` and `visitedFlag: null` are themselves the proof that no
JavaScript ran; the read is structural by construction and says so.

**Observed.** Each axis is scrolled so the box sits at the middle of the viewport (`boxTopAfterScroll:
450`), which is what gives the load a chance to fire — a negative read taken with the box off-screen
would prove nothing.

| Axis | Engine requests | Total requests | Static pile | `matchMedia` reduce |
|---|---|---|---|---|
| **control** — 1440px, JS on, no reduce | **1** | 23 | 27 tiles | false |
| **A** — 767px, JS on | **0** | 21 | 27 tiles | false |
| **B** — 1440px, `reducedMotion: 'reduce'` | **0** | 21 | 27 tiles | **true** |
| **C** — 1440px, `javaScriptEnabled: false` | **0** | 8 | 27 tiles | false |

**Limits.** Production build, port 3511. The engine chunk is matched by **content** (see the harness
rules), not by a recorded hash, because a rebuild changes the hash and a hash-pinned negative would
match nothing. Axis C's `0` is structural by construction. Axis B's `0` is only meaningful because
`matchMediaReduce` reads `true` in the same run — the emulation is proven to have reached the page. The
hidden list carries 27 items on every axis, which is a second, independent confirmation that the
server's markup is what each axis rendered.

**Verdict: CONFIRMED** on all three axes, with a positive control that proves the instrument.

---

## M-3b — a pressed pill dims the non-matching tiles to 40 % and removes no body

**Command.** `node .playwright-mcp/gsd-m3b-dim.cjs http://localhost:3511`

```console
$ node .playwright-mcp/gsd-m3b-dim.cjs http://localhost:3511
hydration {"debugOverlay":true,"visitedFlag":"true"}
bodiesBefore 27
pillCount 6
pillsMeta [{"text":"AI & LLMs","pressed":"false","controls":"skills-list-1","height":44,"width":103},{"text":"Languages","pressed":"false","controls":"skills-list-2","height":44,"width":103},{"text":"Backend & Data","pressed":"false","controls":"skills-list-3","height":44,"width":144},{"text":"Databases","pressed":"false","controls":"skills-list-4","height":44,"width":103},{"text":"Cloud & Infra","pressed":"false","controls":"skills-list-5","height":44,"width":136},{"text":"Frontend","pressed":"false","controls":"skills-list-6","height":44,"width":95}]
tilesBefore {"count":27,"distinctOpacity":["1"]}
afterFirstPress {"tilesPresent":27,"dimmed":22,"kept":5,"dimmedCategories":["2","4","6","3","5"],"keptCategories":["1"],"ariaPressedAfterPress":["true","false","false","false","false","false"],"bodiesAfterPress":27,"bodyCountRegistrySame":true,"pressedPillControls":"skills-list-1"}
afterSecondPress {"tilesPresent":27,"distinctOpacity":["1"],"ariaPressedAfterSecondPress":["false","false","false","false","false","false"],"bodiesAfterSecondPress":27}
pageErrors []
```

**Hydration signal.** `debugOverlay: true` + `visitedFlag: "true"`.

**Observed.**

| Item | Value |
|---|---|
| Overlay `bodies` with the box in view, before the press | **27** |
| Tiles present before the press | **27**, every one at inline `opacity: 1` |
| Tiles at `opacity: 0.4` after pressing pill 1 (`AI & LLMs`, `aria-controls="skills-list-1"`) | **22** (categories 2, 3, 4, 5, 6) |
| Tiles at `opacity: 1` after the press | **5** (category 1 — the matching set) |
| `aria-pressed` after the press | `["true","false","false","false","false","false"]` |
| Overlay `bodies` after the press | **27** — unchanged |
| Tiles present after the press | **27** — unchanged |
| Second press | every tile back to `opacity: 1`; all six `aria-pressed` `false` |
| `pageErrors` | **[]** |

**Limits.** Production build, port 3511, engine live (`bodies 27`). The body count is read through the
`?debug=1` overlay, which is `getPhysicsBodyCount()`'s only rendered reader; the plan's other named
instrument (`Composite.allBodies`) is not reachable from the page because the leaf names no composite
(that absence is itself asserted by `phase-05-a11y` clause 10). The read presses the **first** pill only,
so reversibility is proven for one pill rather than for all six. The dim is a DOM-opacity write on
`aria-hidden` decorative tiles, so it carries no text-contrast obligation.

**Verdict: CONFIRMED.**

---

## M-4 — the static pile at 767px, and the hint bounce that still runs there

**Command.** `node .playwright-mcp/gsd-m4-static.cjs http://localhost:3511`

```console
$ node .playwright-mcp/gsd-m4-static.cjs http://localhost:3511
at1440 {"viewport":{"width":1440,"height":900},"hydration":{"debugOverlay":true,"visitedFlag":"true"},"boxTopAfterScroll":450,"engineRequests":1,"tileSlots":27,"tilesWithSeededPosition":27,"distinctPositions":1,"labels":27,"logos":22,"overflowingTiles":[],"llms":{"left":"0px","bottom":"0px","transform":"translate3d(396.613px, 141.987px, 0px) rotate(0.705631rad)"},"pointerListeners":{"tile":{"total":0,"pointer":[],"pointerCount":0},"world":{"total":0,"pointer":[],"pointerCount":0},"box":{"total":4,"pointer":["pointerdown","pointermove","pointerup","pointercancel"],"pointerCount":4}},"hintTransform":"matrix(1, 0, 0, 1, 0, 1.094)","pills":{"count":6,"minHeight":44},"bodiesReadout":27,"pageErrors":[]}
at767  {"viewport":{"width":767,"height":900},"hydration":{"debugOverlay":true,"visitedFlag":"true"},"boxTopAfterScroll":450,"engineRequests":0,"tileSlots":27,"tilesWithSeededPosition":27,"distinctPositions":27,"labels":27,"logos":22,"overflowingTiles":[],"llms":{"left":"330px","bottom":"372px","transform":"rotate(-14deg)"},"pointerListeners":{"tile":{"total":0,"pointer":[],"pointerCount":0},"world":{"total":0,"pointer":[],"pointerCount":0},"box":{"total":0,"pointer":[],"pointerCount":0}},"hintTransform":"matrix(1, 0, 0, 1, 0, 1.0788)","pills":{"count":6,"minHeight":44},"bodiesReadout":0,"pageErrors":[]}
```

**Hydration signals.** Both widths: `debugOverlay: true` + `visitedFlag: "true"`.

**Observed at 767px — the static fallback.**

| Item | Value |
|---|---|
| Tile slots | **27** |
| Tiles with a seeded inline `left`/`bottom`/`transform` | **27** |
| Distinct seeded positions (`left`\|`bottom`) | **27** — every tile at its own seeded spot |
| `LLMs` (the spec's mid-air tile) | `left: 330px`, `bottom: 372px`, `transform: rotate(-14deg)` |
| Pills | **6**, minimum height **44px**, operable |
| Pointer listeners — a tile / the world layer / the box | **0 / 0 / 0** (CDP `DOMDebugger.getEventListeners`) |
| Engine requests | **0** |
| Overlay `bodies` | **0** |
| Hint computed `transform` | `matrix(1, 0, 0, 1, 0, 1.0788)` — a **non-`none`** matrix, i.e. the `animations[skills.hint.bounce]` loop **is running** at 767px |
| `pageErrors` | **[]** |

**Observed at 1440px — the content read.**

| Item | Value |
|---|---|
| Tile slots | **27** |
| Labels | **27** |
| Logos | **22** (the five `icon: null` concept tiles render label-only) |
| Tiles whose `scrollWidth > clientWidth` | **none** — `overflowingTiles: []` |
| Engine requests | **1** — the engine is live here |
| Overlay `bodies` | **27** |
| Pointer listeners — a tile / the world layer / the box | **0 / 0 / 4** (`pointerdown`, `pointermove`, `pointerup`, `pointercancel` on the box) |
| Hint computed `transform` | `matrix(1, 0, 0, 1, 0, 1.094)` — non-`none` |
| `pageErrors` | **[]** |

**Limits.** Production build, port 3511. At 1440px the engine has already taken the static offsets over
(`left: 0px; bottom: 0px` plus a per-frame `transform`), so the *seeded-position* half of this read is
carried by the **767px** axis, where no engine loads. The listener counts come from CDP
`DOMDebugger.getEventListeners` (depth 0, `pierce: true`) on one tile root, the world layer and the box —
which is the honest instrument for "no handler is attached", since a source assertion can only show that
a call site is unreachable. The hint's `transform` is a computed matrix sampled at one instant; the read
proves the loop is *running* (the value is non-`none` and moves between samples at the two widths), not
its amplitude or period.

**Verdict: CONFIRMED** at both widths, and the hint's **positive** read here is what makes M-7's
`transform: none` mean something.

---

## M-4c — the hidden list with no JS

**Command.** `node .playwright-mcp/gsd-m4c-nojs.cjs http://localhost:3511`

```console
$ node .playwright-mcp/gsd-m4c-nojs.cjs http://localhost:3511
noJs {"hydrationSignal":null,"hiddenListPresent":true,"groupHeadings":6,"innerListItems":27,"totalLi":33,"boxPresent":true,"tileSlots":27,"revealRectOpacity":"0","dashRectOpacity":"1","debugOverlay":false,"engineRequests":0}
```

**Hydration signal.** **None is possible on this axis** — `debugOverlay: false` because there is no
JavaScript to hydrate. The read is the server's markup and nothing else, and that is stated rather than
invented.

**Observed.**

| Item | Value |
|---|---|
| `<ul id="skills-list">` present | **true** |
| Group headings (`#skills-list > li > p`) | **6** |
| Skills (`#skills-list > li > ul > li`) | **27** |
| All `<li>` inside the list (6 group wrappers + 27 skills) | **33** |
| Box present / tile slots | **true** / **27** |
| Reveal rect computed opacity / dash rect computed opacity | **0** / **1** — the box renders **drawn** |
| `?debug=1` overlay | **false** |
| Engine requests | **0** |
| `pageErrors` | not applicable (no JavaScript) |

**Limits.** Production build, port 3511, `browser.newContext({ javaScriptEnabled: false })`. There is no
hydration signal on this axis by construction, which is why the read reports `null` for it rather than
claiming one. The `33` total is recorded alongside the `27` so the two counts cannot be confused: the 27
are the skills, the 6 are the group wrappers.

**Verdict: CONFIRMED.**

---

## M-5 — tap-to-highlight is the pills

**Command.** `node .playwright-mcp/gsd-m5-tap.cjs http://localhost:3511`

```console
$ node .playwright-mcp/gsd-m5-tap.cjs http://localhost:3511
hydration {"debugOverlay":true,"visitedFlag":"true"}
pointerListenersAt767 {"tile":{"total":0,"pointer":[],"pointerCount":0},"world":{"total":0,"pointer":[],"pointerCount":0},"box":{"total":0,"pointer":[],"pointerCount":0}}
pillsAt767 [{"text":"AI & LLMs","height":44,"width":103},{"text":"Languages","height":44,"width":103},{"text":"Backend & Data","height":44,"width":144},{"text":"Databases","height":44,"width":103},{"text":"Cloud & Infra","height":44,"width":136},{"text":"Frontend","height":44,"width":95}]
afterTap {"tilesPresent":27,"dimmed":22,"kept":5,"dimmedCategories":["2","4","6","3","5"],"keptCategories":["1"],"ariaPressed":["true","false","false","false","false","false"],"tileAfterTap":{"transform":"rotate(-0.2deg)","zIndex":"1"}}
afterSecondTap {"distinctOpacity":["1"],"ariaPressed":["false","false","false","false","false","false"]}
pageErrors []
```

**Hydration signal.** `debugOverlay: true` + `visitedFlag: "true"`.

**Observed.**

| Item | Value |
|---|---|
| Viewport | 767×900, `hasTouch: true` |
| Pills | **6**, every one **44px** tall (95–144px wide) |
| A tap on pill 1 | **22** tiles at `opacity: 0.4`, **5** at `opacity: 1`, `aria-pressed` `true` — the same DOM opacity a desktop press writes (M-3b) |
| A second tap | every tile back to `opacity: 1`, `aria-pressed` `false` |
| Pointer listeners — a tile / the world layer / the box | **0 / 0 / 0** |
| A tile's inline `transform` after the tap | `rotate(-0.2deg)` — its seeded rotation, untouched by the tap |
| `pageErrors` | **[]** |

**Limits.** Production build, port 3511, `hasTouch: true` at 767px. Below 768px the tiles are
non-interactive by contract (UI-SPEC conflict #8): a 21px tap target at 320px would breach
`--touch-target: 44px`, so the highlight control below the boundary **is** the 44px pill row. This read
confirms that, and confirms that no tile carries a handler — it does **not** test a per-tile tap target,
because none exists by design.

**Verdict: CONFIRMED.**

---

## M-7 — under reduced motion every surface is correct

**Command.** `node .playwright-mcp/gsd-m7-reduce.cjs http://localhost:3511`

```console
$ node .playwright-mcp/gsd-m7-reduce.cjs http://localhost:3511
hydration {"debugOverlay":true,"visitedFlag":"true"}
reducedMotion {"matchMediaReduce":true,"engineRequests":0,"engineRequestUrls":[],"tiles":{"count":27,"distinctInlineOpacity":["1"]},"inlineNonZeroStrokeDashoffset":[],"bodiesReadout":0,"hintTransform":"none","impulseFlagPresent":false,"impulseFlag":null,"tilesWithNonOneOpacity":0,"pageErrors":[]}
```

**Hydration signal.** `debugOverlay: true` + `visitedFlag: "true"` — the page hydrated, so these are the
hydrated reduced-motion values and not a no-JS page.

**Observed.**

| Clause | Value |
|---|---|
| `matchMedia('(prefers-reduced-motion: reduce)')` | **`true`** — the axis is demonstrably active |
| Engine-chunk requests | **0** |
| Tile count | **27** |
| Distinct inline `opacity` across all 27 tiles | **`["1"]`** — no tile at 0 or 0.4 |
| Elements with a non-zero inline `stroke-dashoffset` | **none** (`[]`) |
| Overlay `bodies` (`getPhysicsBodyCount()`) | **0** |
| Hint computed `transform` | **`none`** |
| `sessionStorage['portfolio_pile_impulsed']` | **absent** (`null`) |
| `pageErrors` | **[]** |

**Limits.** Production build, port 3511, `reducedMotion: 'reduce'` on a fresh context. **The hint clause
is read as a pair with M-4**: a `none` here is only evidence because M-4 records a non-`none` matrix at
1440px (`matrix(1, 0, 0, 1, 0, 1.094)`) and at 767px (`matrix(1, 0, 0, 1, 0, 1.0788)`). Without that
pair, a hint with no tween at all would satisfy this clause vacuously — which is exactly the trap
`05-VALIDATION.md`'s revision note names. `getPhysicsBodyCount()` is read through the `?debug=1`
overlay's `bodies` readout, that function's only rendered reader.

**Verdict: CONFIRMED.**

---

## M-8 — the 320px aggregate backstop

**Command.** `node .playwright-mcp/gsd-m8-320.cjs http://localhost:3511`

```console
$ node .playwright-mcp/gsd-m8-320.cjs http://localhost:3511
hydration {"debugOverlay":true,"visitedFlag":"true"}
at320 {"documentScrollWidth":320,"documentClientWidth":320,"documentOverflowX":"visible","bodyOverflowX":"visible","boxWidth":280,"boxHeight":114,"worldTransform":"matrix(0.21875, 0, 0, 0.21875, 0, 0)","pillCount":6,"pillRowCount":3,"pillRows":[204,260,316],"eyebrow":{"width":280,"scrollWidth":280,"clientWidth":280},"heading":{"width":280,"scrollWidth":280,"clientWidth":280},"hint":{"width":280,"scrollWidth":280,"clientWidth":280},"tileSlots":27,"engineRequests":0,"pageErrors":[]}
```

**Hydration signal.** `debugOverlay: true` + `visitedFlag: "true"`.

**Observed.**

| Item | Value | Expected |
|---|---|---|
| `document.documentElement.scrollWidth` | **320** | ≤ 320 |
| `document.documentElement.clientWidth` | **320** | — |
| `getComputedStyle(document.documentElement).overflowX` | **`visible`** | ≠ `hidden` |
| `getComputedStyle(document.body).overflowX` | **`visible`** | ≠ `hidden` |
| The box's measured width | **280** px (114px tall) | 280 (320 − 2 × 20px `--gutter`) |
| World-layer transform | `matrix(0.21875, …)` | `k = 280 / 1280 = 0.21875` |
| Pill row | **6** pills in **3** rows (tops 204 / 260 / 316) | 3–4 rows |
| Eyebrow / `<h2>` / hint | each **280** px, `scrollWidth === clientWidth` | wrap inside `--gutter` |
| Tile slots | **27** | 27 |
| Engine requests | **0** | 0 |
| `pageErrors` | **[]** | — |

**Limits.** Production build, port 3511, 320×800. The row count is derived from distinct rounded
`offsetTop` values of the six pills; at this width a pill never wraps internally, so the count is exact.
`scrollWidth === clientWidth` is the fit signal for the three text surfaces — it proves they wrap inside
the 280px content box rather than overflowing it. `overflow-x` is read on **both** `html` and `body`,
because the UI-SPEC's prohibition names both.

**Verdict: CONFIRMED.**

<!-- gsd:write-continue -->
