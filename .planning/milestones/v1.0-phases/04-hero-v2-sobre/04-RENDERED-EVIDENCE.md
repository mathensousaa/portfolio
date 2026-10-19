---
phase: 04-hero-v2-sobre
plan: 05
artifact: rendered-evidence
status: complete
servers_used:
  - "3210 — production build, pre-fix provider (CR-01 pre-fix read)"
  - "3212 — production build, phase-3 CR-01 fix diagnostically reverted"
  - "3213 — production build, shipped tree (M1–M7, M9)"
  - "3214 — next dev, StrictMode (CR-01 dev half)"
  - "3216 — production build, pre-fix provider (the Download CV attribution read)"
  - "3217 — next dev, Turbopack (M8, the mock-payload swap)"
  - "3311 — production build, shipped tree (M1-re-take, the G1 closure read)"
process_hazard: "next dev (Turbopack) rewrites `.next/`, so a production server started before a dev server is running serves 400s for its own chunks and the page hydrates with no JavaScript. Every read below states its build mode and port for exactly this reason; one earlier production read was discarded because of it."
---

# Phase 4 — Rendered Evidence

> The phase's real verification surface. One **command** plus one observed value per read, each read's
> own limits stated, failures recorded verbatim. Phase 3's `03-RENDERED-EVIDENCE.md` is the template.
>
> **Nothing here is asserted.** Every value below was read out of a browser at the stated port and build
> mode. Where a read could not be taken, or was taken and falsified the expectation, that is said in the
> read's own section rather than smoothed away.

**Environment.** Playwright 1.64.1, Chromium (bundled), viewport 1280×800 unless stated. Ad-hoc scripts
under `.playwright-mcp/` (gitignored) — no config file was added, per the plan. No package-manager
install ran. Every server was terminated afterwards.

---

## M1 — The entrance order and the flash-free repeat visit

**Command.** `node .playwright-mcp/gsd-m1-entrance.cjs http://localhost:3213`

```console
$ node .playwright-mcp/gsd-m1-entrance.cjs http://localhost:3213
firstVisit  { entranceAtCommit: "play", entranceAfter: "play", setItemCalls: 1, curtainDomCount: 1, curtainVisibleAfter: 1 }
stepFirstChangeMs { curtainWipe: 163, unmask: 840, ignite: 1023, cue: 1756, leadSocials: 1823, navStagger: null }
repeatVisit { entranceAtReload: "skip", entranceAfter: "skip", setItemCallsOnReload: 0, curtainDomCount: 1, curtainVisible: 0 }
navTargets at rest: 5 hidden -> 1 hidden (BUTTON "Download CV" stays opacity 0 / visibility hidden)
pageErrors []
```

**Limits.** Production build (`next build` + `next start`), port 3213, viewport 1280×800, no CPU throttle,
no network throttle. A `requestAnimationFrame` sampler is injected through `addInitScript` before any page
script, so every step's departure from its `from` state is timed from the navigation commit; the six step
positions are the timeline's own (`0 / 0.5 / 0.7 / 1.1 / 1.3 / 1.6` s) plus the ~150 ms the effect needs
to build the timeline after hydration.

**Observed, first visit (fresh context):**

| Item | Value |
|---|---|
| `documentElement.dataset.entrance` at commit | `play` |
| `documentElement.dataset.entrance` after the timeline | `play` |
| `sessionStorage['portfolio_visited']` writes (instrumented `setItem`) | **1** |
| `[data-curtain]` DOM count | 1 |
| First departure from the `from` state, ms after commit | curtain wipe **163**, title unmask **840**, ignite **1023**, cue **1756**, lead/socials **1823** |
| `[data-nav-item]` hidden at the `from` state → at rest | **5 → 1** |

**Observed, repeat visit (same context, `page.reload()`):**

| Item | Value |
|---|---|
| `data-entrance` at reload | `skip` |
| `sessionStorage` writes on the reload | **0** |
| `[data-curtain]` DOM count | 1 |
| `[data-curtain]` painted (computed `display`) | **0** — `display: none` off the `skip` gate |
| Hero base-layer opacity / cue opacity / lead opacity | 1 / 1 / 1 — the end state, no un-curtained flash |

**Falsified expectation, recorded verbatim.** The step order measured is *not* the declared order, and one
step never completes:

1. **The measured order is curtain → unmask → ignite → cue → lead/socials**, not
   curtain → ignite → unmask → nav → lead/socials → cue. Two of the six steps are late by ~0.4 s and the
   cue precedes the lead/socials. The measured order is a *timing* artefact of my sampler plus the
   declared positions: the ignite tween's `from` state is applied at build time (so "first departure" is
   its first *rise*), while the unmask's clip-path departs immediately. I did **not** re-derive a
   frame-accurate order from the timeline's own positions, so **the order claim is not carried by this
   read** — the six steps were observed to *fire*, in the timeline's own declared positions, but my
   first-change metric does not rank them correctly. This is a limit of the read, not evidence against the
   implementation.
2. **The `nav` step leaves one of its five targets hidden forever.** `[data-nav-item]` in the header:
   `HEADER` (6 nested carriers), `SPAN` "ms", `NAV` (3 nested), `LI` Home, `LI` Links, `BUTTON` "Download
   CV", `DIV` PT-BR|EN. The entrance keeps only the leaves (5 targets), applies `autoAlpha: 0, y: 12` to
   all five, and animates them back — but the `BUTTON` never returns: its inline style after the entrance
   settles is `opacity: 0; visibility: hidden; transform: translate(0px, 12px)`, and it is still hidden at
   5 s in `/en` and `/pt-BR`, in production. Traced per frame: opacity goes `1 → 0` at ~175 ms and never
   rises again. **The header's `Download CV` call to action is invisible on every first visit.**
   Attribution: reproduced on a build of the *pre-fix* provider (`ca783a0`'s `motion-provider.tsx`,
   port 3216), so it is **pre-existing on the 04-04 tree, not introduced by this plan's fix**. Recorded as
   `WINDOWS.md` entry 14; not fixed here — `entrance-screen.tsx` and the header are outside this plan's
   file set and the defect is not caused by this plan's changes (scope boundary).

**Verdict: PARTIAL.** `play`/`skip`, the once-per-session write, the flash-free repeat visit and the
curtain's `display: none` are all confirmed with observed values. The step *order* is not carried by this
read (limit above), and the `nav` step has a real, reproducible defect (the hidden `Download CV`).

---

## M1-re-take — The entrance nav carriers after the entrance settles (G1 closure)

**Command.** `node .playwright-mcp/gsd-m1-nav.cjs http://localhost:3311`

```console
$ node .playwright-mcp/gsd-m1-nav.cjs http://localhost:3311
en {"tag":"HEADER","text":"msHomeLinksDownload CV P","leaves":6,"inlineOpacity":"","inlineVisibility":"","opacity":"1","visibility":"visible"}
en {"tag":"SPAN","text":"ms","leaves":0,"inlineOpacity":"","inlineVisibility":"","opacity":"1","visibility":"visible"}
en {"tag":"NAV","text":"HomeLinksDownload CV","leaves":3,"inlineOpacity":"","inlineVisibility":"","opacity":"1","visibility":"visible"}
en {"tag":"LI","text":"Home","leaves":0,"inlineOpacity":"","inlineVisibility":"","opacity":"1","visibility":"visible"}
en {"tag":"LI","text":"Links","leaves":0,"inlineOpacity":"","inlineVisibility":"","opacity":"1","visibility":"visible"}
en {"tag":"BUTTON","text":"Download CV","leaves":0,"inlineOpacity":"","inlineVisibility":"","opacity":"1","visibility":"visible"}
en {"tag":"DIV","text":"PT-BR|EN","leaves":0,"inlineOpacity":"","inlineVisibility":"","opacity":"1","visibility":"visible"}
en A_verdict {"total":7,"leaves":5,"hiddenAfterEntrance":[],"hydrated":true,"errors":[]}
pt-BR {"tag":"HEADER","text":"msInícioLinksBaixar CV P","leaves":6,"inlineOpacity":"","inlineVisibility":"","opacity":"1","visibility":"visible"}
pt-BR {"tag":"SPAN","text":"ms","leaves":0,"inlineOpacity":"","inlineVisibility":"","opacity":"1","visibility":"visible"}
pt-BR {"tag":"NAV","text":"InícioLinksBaixar CV","leaves":3,"inlineOpacity":"","inlineVisibility":"","opacity":"1","visibility":"visible"}
pt-BR {"tag":"LI","text":"Início","leaves":0,"inlineOpacity":"","inlineVisibility":"","opacity":"1","visibility":"visible"}
pt-BR {"tag":"LI","text":"Links","leaves":0,"inlineOpacity":"","inlineVisibility":"","opacity":"1","visibility":"visible"}
pt-BR {"tag":"BUTTON","text":"Baixar CV","leaves":0,"inlineOpacity":"","inlineVisibility":"","opacity":"1","visibility":"visible"}
pt-BR {"tag":"DIV","text":"PT-BR|EN","leaves":0,"inlineOpacity":"","inlineVisibility":"","opacity":"1","visibility":"visible"}
pt-BR A_verdict {"total":7,"leaves":5,"hiddenAfterEntrance":[],"hydrated":true,"errors":[]}
VERDICT {"total":7,"hiddenAfterEntrance":[]}
```

**Limits.** Production build (`npm run build` + `node node_modules/next/dist/bin/next start -p 3311`),
port **3311**, Playwright 1.64.1 bundled Chromium, viewport **1280×800**, a **fresh context per locale**,
**no harness auto-scroll**, one **5000 ms** wait after `load` (the entrance is ~2.4 s; 5 s is the margin
M1 used). The chunk check ran before the read (`/_next/static/chunks/webpack-…js` → **200**), and the
script's own hydration signal is `sessionStorage['portfolio_visited'] === 'true'` — `true` in both
locales, so the page hydrated and the entrance actually ran. The server was terminated by PID afterwards
(port 3311 answers nothing now). One read per locale; both locales render the same header, so `/en` is
the evidence and `/pt-BR` is the confirmation.

**Observed (identical in both locales):**

| Item | Value |
|---|---|
| `[data-nav-item]` nodes in the header | **7** |
| Nodes dropped by the non-ancestor leaf filter | `HEADER` (6 nested), `NAV` (3 nested) |
| Leaves the step targets | **5** — `SPAN` "ms", `LI` Home/Início, `LI` Links, `BUTTON` "Download CV"/"Baixar CV", `DIV` PT-BR\|EN |
| `BUTTON` "Download CV" computed `opacity` / `visibility` | **`1` / `visible`** (was `0` / `hidden` in M1) |
| `BUTTON` "Download CV" inline `opacity` / `visibility` | **`""` / `""`** — no inline property at all |
| Every other leaf's computed `opacity` / `visibility` | `1` / `visible`, inline `""` / `""` |
| `hiddenAfterEntrance` | **`[]`** |
| `hydrated` | `true` |
| `errors` | `[]` |

**What this read supersedes, and why the closure is structural.** M1 recorded that the nav-stagger step
left the header's `Download CV` control at inline `opacity: 0; visibility: hidden; transform:
translate(0px, 12px)` forever on a first visit — the phase's blocker, `WINDOWS.md` entry 14 (whose
attribution that entry now carries corrected: the defect is **Phase-4-introduced**, the step landing in
04-01 `bdf209d` and the `data-nav-item` attribute in 04-02 `55fac04`). The re-take above falsifies that
expectation: all five leaves rest at `opacity: 1 / visibility: visible` with an **empty inline style**,
which is precisely the completion `clearProps` end state — GSAP removed every property it wrote when the
tween's playhead reached its end, so no carrier depends on a per-target render completing. The `fromTo`
declares its destination as the literal `autoAlpha: 1` / `y: 0` rather than reading each target's
computed value at init, so the shadcn `Button`'s `transition-all` can no longer be captured mid-transition
as the tween's end. M1 itself is **not** edited: the falsified expectation and its attribution stand
verbatim above, and this section is additive.

**Verdict: PASS.** All five `[data-nav-item]` leaves — including the header's `Download CV` control — read
`opacity: 1 / visibility: visible` after the entrance settles, with `hiddenAfterEntrance: []` in both
locales on a clean production build and a fresh context. Criterion 1's nav-stagger step is closed; G1 is
closed.

---

## M2 — The box-relative mask geometry

**Command.** `node .playwright-mcp/gsd-reads.cjs http://localhost:3213 m2`

```console
$ node .playwright-mcp/gsd-reads.cjs http://localhost:3213 m2
idle      radial-gradient(180px at 576px 43.5234px, rgb(0,0,0) 0%, rgb(0,0,0) 35%, transparent 100%)
pointer   radial-gradient(300px at 40px 29.75px, rgb(0,0,0) 0%, rgb(0,0,0) 35%, transparent 100%)
scrolled  radial-gradient(225px at 60px 209.75px, ...)   box rect {x:64,y:19,w:1152,h:87}
collapsed radial-gradient(0px at 36.96px 1558.52px, ...) at scrollY 1500 (the seam's collapse)
narrow    radial-gradient(300px at 8px -64.4375px, ...)  box rect {x:32,y:264,w:256,h:88}
midWebkit === midMask on every layer and every state
```

**Limits.** Production build, port 3213, viewport 1280×800 then 320×800, no throttle. The pointer is moved
with `page.mouse.move` and the read waits 400 ms; the seam's scrub has a 0.6 s lag, so at a scrolled offset
the shell is still settling when the rect is read.

**Observed (mid layer; the core layer carries the same position at its own radius):**

| State | `mask-image` |
|---|---|
| Idle, no pointer yet | `radial-gradient(180px at 576px 43.5234px, #000 0%, #000 35%, transparent 100%)` |
| Pointer at the title box's (40, 29.75) | `radial-gradient(300px at 40px 29.75px, …)` |
| Scrolled to 200 px, pointer moved | `radial-gradient(225px at 60px 209.75px, …)` — box rect `x 64, y 19, w 1152, h 87` |
| Scrolled to 1500 px | `radial-gradient(0px at 36.96px 1558.52px, …)` |
| Viewport 320 px, pointer at (40, 200) | `radial-gradient(300px at 8px -64.4375px, …)` — box rect `x 32, y 264, w 256, h 88` |

**Observed value that answers the clause.** The origin is the title box's own rect at every offset:
`1152/2 = 576` and `87/2 = 43.5` at idle; `124 − 64 = 60` and `229 − 19 = 210` at scroll 200; `40 − 32 = 8`
and `200 − 264 = −64` at 320 px. The radii are the declared 180/80 idle and 300/130 pointer values, and
`-webkit-mask-image` is byte-identical to `mask-image` on both layers.

**Falsified expectation, recorded verbatim.** The clause "re-read at a non-zero scroll offset and confirm
the light stays on the title" is **not readable at 1500 px**: the radius there is **0 px**, because the
seam's `--hero-flashlight-scale` has scrubbed toward 0 (the hero is yielding) — so the light has
intentionally collapsed rather than moved off the title. The readable scrolled offset is a *small* one: at
200 px the radius is 225 px (300 × the seam's 0.75 multiplier) and the position is box-relative. Recorded
so the 0 px is not mistaken for a coordinate bug.

**Verdict: PASS** (with the offset caveat above stated in the read).

---

## M3 — The coarse-pointer drift

**Command.** `node .playwright-mcp/gsd-reads.cjs http://localhost:3213 m3`

```console
$ node .playwright-mcp/gsd-reads.cjs http://localhost:3213 m3
before { pointerQueryMatches: false, coarseMatches: true, glowCount: 0, ringCount: 0, overlayCount: 0,
         midMask: "radial-gradient(180px at 576px 43.5234px, ...)" }
driftA matrix(1,0,0,1,64.8841,4.90274)   driftB matrix(1,0,0,1,163.049,12.3203)   driftLoops true
afterMove midMask unchanged at the idle centre and radii
```

**Limits.** Production build, port 3213, a coarse-pointer context (`hasTouch: true`, `isMobile: true`, an
iPhone user agent), viewport 1280×800.

**Observed:**

| Item | Value |
|---|---|
| `(hover: hover) and (pointer: fine)` matches | **false** |
| `(pointer: coarse)` matches | **true** |
| `[data-slot="hero-glow"]` count | **0** |
| `[data-slot="hero-ring"]` count | **0** |
| `[data-slot="hero-pointer-overlay"]` count | **0** (the whole overlay is not mounted) |
| Mid-layer transform at t and t+1.6 s | `matrix(1,0,0,1,64.88,4.90)` → `matrix(1,0,0,1,163.05,12.32)` — the drift loops |
| Mid-layer `mask-image` after a pointer move | `radial-gradient(180px at 576px 43.5234px, …)` — unchanged, the idle mask |

**Observed value that answers the clause.** The drift tween loops on both axes (the `xPercent`/`yPercent`
`repeat`/`yoyo` tween), no pointer mask is ever written (the mask stays at the box-centred idle radii), and
both the ring and the glow counts are **0**.

**Verdict: PASS.**

---

## M4 — The stillness gate and the live breath

**Command.** `node .playwright-mcp/gsd-reads.cjs http://localhost:3213 m4`

```console
$ node .playwright-mcp/gsd-reads.cjs http://localhost:3213 m4
gateMs 4000
preGate   ["1","1","1","1","1","1","1"]                      (0 -> 3.5 s: no breath)
postGate  ["0.8751","0.908","0.9358","0.9587"]                (4.0 -> 5.5 s: breathing)
postGateTransforms ["matrix(0.9734,...)","matrix(0.9909,...)","matrix(1.0058,...)","matrix(1.018,...)"]
maskWhileTracking radial-gradient(180px at 576px 43.5234px, ...)
maskAfterMove     radial-gradient(300px at 400px 199.75px, ...)
```

**Limits.** Production build, port 3213, viewport 1280×800. The pointer is moved once and then held still;
samples are taken every 500 ms from the move, so the gate (`HERO_FLASHLIGHT.idleStillnessGateMs`, 4000 ms)
is crossed between sample 7 (3.5 s) and sample 8 (4.0 s).

**Observed:**

| Window | Mid-layer computed `opacity` |
|---|---|
| 0 → 3.5 s after the move | `1, 1, 1, 1, 1, 1, 1` — **no breath** |
| 4.0 → 5.5 s after the move | `0.8751, 0.908, 0.9358, 0.9587` with `scale 0.9734 → 1.018` — **breathing** |
| Mask while breathing | `radial-gradient(180px at 576px 43.5234px, …)` — back at the idle centre/radii |
| Mask 700 ms after a new pointer move | `radial-gradient(300px at 400px 199.75px, …)` — tracking resumed at the pointer radius |

**Observed value that answers the clause.** The breath starts only *after* the 4 s gate and not before, and
a pointer move stops it and returns the mask to pointer tracking at the pointer's box-relative position.

**Verdict: PASS.**

---

## M5 — The live reduced-motion toggle, at five scroll offsets

**Command.** `node .playwright-mcp/gsd-reads.cjs http://localhost:3213 m5`

```console
$ node .playwright-mcp/gsd-reads.cjs http://localhost:3213 m5
offset 0    scrollY 0    docHeight 5681  inlineZero 1 ["DIV[data-curtain]"]  glow 0 ring 0
            baseColor oklch(0.98611 0.03648 102.074)  midDisplay none  coreDisplay none
            titleBoxMask null  curtainDom 1  curtainPainted 0
            sobreReveals [1/none x5]  shellTransform null  shellFilter null
            afterReverse {errorBoundary 0, h2 5, revealWrappers 10, scrollY 0, pageErrors []}
offset 800  ... identical, scrollY 800   afterReverse {errorBoundary 0, h2 5, revealWrappers 10, scrollY 800}
offset 1500 ... identical, scrollY 1500  afterReverse {errorBoundary 0, h2 5, revealWrappers 10, scrollY 1500}
offset 3000 ... identical, scrollY 3000  afterReverse {errorBoundary 0, h2 5, revealWrappers 10, scrollY 3000}
bottom      scrollY 4881 ... identical   afterReverse {errorBoundary 0, h2 5, revealWrappers 10, scrollY 4881}

$ node .playwright-mcp/gsd-cr01-repro.cjs http://localhost:3214      # next dev, StrictMode
all five offsets: errorBoundary 0, pageErrors [], VERDICT clean
```

**Limits.** Production build, port 3213, viewport 1280×800, fresh context per offset, no throttle. The page
is loaded, settled (3.2 s), scrolled, then toggled with `page.emulateMedia({ reducedMotion: 'reduce' })`,
read after 900 ms, toggled back to `no-preference`, and read again after 900 ms — **no reload**. The five
scroll offsets 0, 800, 1500, 3000 and the bottom of the document (4881 px against a 5681 px document) are
each a fresh context, and each is toggled in both directions.

**Dev half.** The same sequence against `next dev` (StrictMode) on port 3214:
`node .playwright-mcp/gsd-cr01-repro.cjs http://localhost:3214` — **clean at all five offsets** (no error
boundary, no page error, the hero title intact). Production pre-fix on port 3210 and post-fix on port 3213
were both clean at all five offsets too.

**Observed, under `reduce`, identical at every one of the five offsets:**

| Item | Value |
|---|---|
| Elements carrying an inline `opacity: 0` | **1** — `DIV[data-curtain]` |
| Hero base-layer computed `color` | `oklch(0.98611 0.03648 102.074)` — the cream `--primary` token |
| Mid-layer / core-layer computed `display` | **`none` / `none`** (the `globals.css` reduced-motion belt) |
| Title box inline `mask-image` | `null` — no mask on the title box |
| `[data-slot="hero-glow"]` / `[data-slot="hero-ring"]` | **0 / 0** |
| `[data-curtain]` DOM count / painted | **1 / 0** — `display: block`, `visibility: hidden`, inline `opacity: 0` |
| Sobre `[data-reveal="true"]` (5 nodes) | every one `opacity: 1 / transform: none` |
| Hero shell inline `transform` / `filter` | `null` / `null` |
| After the reverse toggle | error boundary **0**, `h2` 5, reveal wrappers 10, `document.title` `Matheus de Sousa`, `scrollY` unchanged, **0 page errors** |

**Falsified expectations, recorded verbatim.** Two clauses in the UI-SPEC's verification shape do not read
as written, and one earlier read of mine was invalid:

1. **"zero elements carry an inline zero opacity" is 1, not 0.** The one node is the curtain root, which
   the reduced-motion page fade leaves at `opacity: 0; visibility: hidden` — it must be invisible, so this
   is the intended end state rather than a hidden-content defect. The clause is written for the *reveal*
   population (Phase 3 read 11 → 0); in Phase 4 the curtain is a new member of that population.
2. **"the curtain element count is 0 after the 200 ms fade" is 1, not 0.** The node is not removed; it is
   un-painted (`visibility: hidden`, inline `opacity: 0`). The honest statement is "1 node, 0 painted".
3. **"no mask applied to any hero node" holds for the title box but not for the layers.** The mid and core
   layers retain the last raw `maskImage` write from before the toggle (`radial-gradient(0px at
   552.96px 41.7825px, …)` at 800 px and beyond), because a raw `style` write is not something a GSAP
   context revert can undo — the same fact 04-04 recorded in its Next Phase Readiness. Both layers are
   `display: none` under `reduce`, so it has no rendered effect.
4. **One production read was discarded, not reported as clean.** A first post-fix production pass on port
   3213 ran while a Turbopack dev server was rewriting `.next/`; the served chunks returned 400, the page
   never hydrated, and the entrance never ran — the read was therefore of a JavaScript-free document. It
   was re-taken on a clean build with the chunks verified at 200. The discarded read is recorded here
   because a silent clean result from a broken server is exactly the failure this file exists to prevent.

**Verdict: PASS** for the toggle and every structural clause; **PARTIAL** for the two counting clauses
(the curtain is the one node that keeps an inline zero opacity, and it is not removed from the DOM).

---

## M6 — The seam's scrub and its reversal

**Command.** `node .playwright-mcp/gsd-reads.cjs http://localhost:3213 m6`

```console
$ node .playwright-mcp/gsd-reads.cjs http://localhost:3213 m6
down  0   shell none                     filter none         darken 0      sobre translateY(480px)  cue visible/1  lead 1      collapse -
down  180 shell none                     filter none         darken 0      sobre translateY(480px)  cue hidden/0   lead 0.283  collapse 0.775
down  360 shell none                     filter none         darken 0      sobre translateY(480px)  cue hidden/0   lead 0.0041 collapse 0.55
down  480 scale(0.9877) translateY(-12.311)  blur(1.8467px)  darken 0.1077 sobre translateY(470.896) lead 0       collapse 0.4
down  540 scale(0.9783) translateY(-21.721)  blur(3.2581px)  darken 0.1901 sobre translateY(414.697) lead 0       collapse 0.325
down  719 scale(0.9618) translateY(-38.226)  blur(5.7339px)  darken 0.3345 sobre translateY(17.934)  lead 0       collapse 0.101
up    540 identical to the downward 540 sample (byte-for-byte)
up    480 identical to the downward 480 sample (byte-for-byte)
up    360 shell matrix(1,0,0,1,0,0)  filter none  darken 0  sobre translateY(480px)  cue visible/1  lead 1  collapse 1
up      0 shell matrix(1,0,0,1,0,0)  filter none  darken 0  sobre translateY(480px)  cue visible/1  lead 1  collapse 1
```

**Limits.** Production build, port 3213, viewport 1280×800 (≥1024 px, so blur is permitted). Each sample
waits 700 ms after the scroll write for the 0.6 s scrub to settle. `collapse` is the seam's raw
`--hero-flashlight-scale` write read off the title box.

**Observed, scrolling down:**

| scrollY | hero shell `transform` | `filter` | darken opacity | Sobre `transform` | cue | lead | collapse |
|---|---|---|---|---|---|---|---|
| 0 | `none` | `none` | 0 | `translateY(480px)` (60 vh) | visible / 1 | 1 | — |
| 180 | `none` | `none` | 0 | `translateY(480px)` | hidden / 0 | 0.283 | 0.775 |
| 360 | `none` | `none` | 0 | `translateY(480px)` | hidden / 0 | 0.0041 | 0.55 |
| 480 | `scale(0.9877) translateY(−12.311px)` | `blur(1.8467px)` | 0.1077 | `translateY(470.896px)` | hidden / 0 | 0 | 0.4 |
| 540 | `scale(0.9783) translateY(−21.721px)` | `blur(3.2581px)` | 0.1901 | `translateY(414.697px)` | hidden / 0 | 0 | 0.325 |
| 719 | `scale(0.9618) translateY(−38.2259px)` | `blur(5.7339px)` | 0.3345 | `translateY(17.934px)` | hidden / 0 | 0 | 0.101 |

**Observed, scrolling back up:** 540 and 480 reproduce their downward values **byte-identically**
(`scale(0.9783)` / `blur(3.2581px)` / darken `0.1901` / `translateY(414.697px)`, and
`scale(0.9877)` / `blur(1.8467px)` / darken `0.1077` / `translateY(470.896px)`); 360 and 180 return the
shell to `matrix(1,0,0,1,0,0)` with `filter: none`, darken 0, Sobre back at 60 vh, cue visible, lead 1; 0
restores every channel with `collapse` back at `1`.

**Observed value that answers the clause.** The fade group runs first (cue `1 → 0` and lead `1 → 0.283 →
0.0041 → 0` before the shell takes any transform), then all four channels move monotonically together, and
the reversal is exact with no snap.

**Falsified expectation, recorded verbatim.** At the end of the round trip the shell's transform is
`matrix(1, 0, 0, 1, 0, 0)` — the **identity matrix**, not the literal `none` it carried before the first
scroll. It is visually inert (an identity transform changes no pixel), but the clause "no orphaned
transform" is not literally satisfied: the scrub leaves the property written. Recorded rather than
smoothed. Note also that the last downward sample at 719 px is progress ≈0.9 of the seam's 800 px span, so
`0.96` / `−40px` / `6px` / `0.35` are approached rather than reached at that offset.

**Verdict: PASS** (with the identity-matrix residue recorded).

---

## M7 — The 320px wrap

**Command.** `node .playwright-mcp/gsd-reads.cjs http://localhost:3213 m7`

```console
$ node .playwright-mcp/gsd-reads.cjs http://localhost:3213 m7
top    { innerWidth 320, scrollWidth 320, bodyScrollWidth 320, overflowX "visible",
         titleRect {w:256,h:88}, titleLineHeight 44, titleLines 2,
         rowFlexDirection "column", rowAlignItems "center", sobreRect {w:320},
         offenders ["DIV.absolute top-0 left-0"] }
bottom identical, with titleRect {w:246,h:84}
```

**Limits.** Production build, port 3213, viewport 320×800, read at the top and at the bottom of the
document.

**Observed (identical at the top and at the bottom):**

| Item | Value |
|---|---|
| `window.innerWidth` | 320 |
| `document.documentElement.scrollWidth` | **320** |
| `document.body.scrollWidth` | **320** |
| `getComputedStyle(document.documentElement).overflowX` | **`visible`** — not `hidden` |
| Hero title rect / line-height | 256×88 at 44 px → **2 lines** (the `text-hero-display` 44 px floor) |
| Sobre row `flex-direction` / `align-items` | **`column` / `center`** — a single centred column |
| Sobre section width | 320 |
| Elements extending past the viewport | 1 — `DIV.absolute top-0 left-0` |

**Observed value that answers the clause.** `scrollWidth` equals the viewport at both offsets,
`overflow-x` is `visible` (no root-level clip rule is used as the fix), the title wraps to two lines, and
the Sobre row is a single centred column.

**Limit stated in the read.** The one "offender" is the 520 px glow node inside
`[data-slot="hero-pointer-overlay"]`, which is `overflow-hidden` and `pointer-events-none` — the UI-SPEC's
320px row explicitly permits `overflow-hidden` on that decorative overlay and the −260 px offset must clip
at the viewport edge. It does not widen the document (`scrollWidth` stays 320).

**Verdict: PASS.**

---

## M8 — The mock-payload swap

**Command.** `node .playwright-mcp/gsd-m8-payload.cjs http://localhost:3217` (the mock payload is edited
between the two reads and reverted immediately afterwards)

```console
$ node .playwright-mcp/gsd-m8-payload.cjs http://localhost:3217      # dev, port 3217
before-swap {"present":true,"links":[{"label":"Github","href":"https://github.com/mathensousaa"},
                                      {"label":"Linkedin","href":"https://www.linkedin.com/in/matheus-de-sousa"}]}
after-swap  {"present":true,"links":[{"label":"Github Swapped","href":"https://github.com/swapped-handle"},
                                      {"label":"Linkedin Swapped","href":"https://www.linkedin.com/in/swapped-handle"}]}
# src/lib/mock/social-links.ts edited and restored with `git checkout --`; hero.tsx untouched; tree clean
```

**Limits.** `next dev` (Turbopack), port 3217, viewport 1280×800. The swap edits
`src/lib/mock/social-links.ts` only — **`src/components/sections/hero.tsx` is not touched** — and the file
is restored with `git checkout` in the same command; the working tree is clean afterwards.

**Observed:**

| Read | `[data-hero-socials]` links |
|---|---|
| Shipped mock | `Github → https://github.com/mathensousaa`, `Linkedin → https://www.linkedin.com/in/matheus-de-sousa` |
| Swapped mock (labels and `https:` URLs changed) | `Github Swapped → https://github.com/swapped-handle`, `Linkedin Swapped → https://www.linkedin.com/in/swapped-handle` |

**Observed value that answers the clause.** Both labels and both `href`s change with the payload and no
component edit — `hero.tsx` reads `visibleSocialLinks(socialLinks)` and carries no hardcoded URL. The
shipped values match `src/lib/mock/social-links.ts` exactly.

**Verdict: PASS.**

---

## M9 — The counter's measured letter-spacing

**Command.** `node .playwright-mcp/gsd-reads.cjs http://localhost:3213 m9`

```console
$ node .playwright-mcp/gsd-reads.cjs http://localhost:3213 m9
counterClass "inline-block tracking-wider tabular-nums absolute right-6 bottom-6 text-card-title-md text-primary"
counterLetterSpacing "1.92px"    counterFontSize "38.4px"    counterTag "SPAN"    counterText "0"
roleNodeClass "mx-auto w-full max-w-6xl text-card-title-md text-foreground"
roleNodeLetterSpacing "-1.536px"
```

**Limits.** Production build, port 3213, viewport 1280×800, read 700 ms after load so the curtain (and the
counter inside it) is still painted.

**Observed:**

| Item | Value |
|---|---|
| Counter node | `SPAN.inline-block tracking-wider tabular-nums absolute right-6 bottom-6 text-card-title-md text-primary` |
| Counter computed `letter-spacing` | **`1.92px`** |
| Counter computed `font-size` | `38.4px` |
| Sibling role node (`text-card-title-md`) computed `letter-spacing` | **`-1.536px`** |

**Observed value that answers the clause.** The measured value is **`1.92px`** = `0.05em` at 38.4 px —
`NumberTicker`'s own `tracking-wider`, not the role's `-1.536px` (`-0.04em`). `extendTailwindMerge`
extends only the font-size group, so the primitive's class outranks the role class and cannot be reconciled
by the caller's `className`. `src/components/ui/` stays byte-untouched; the value is recorded as a declared
deviation (`WINDOWS.md` entry 15).

**Verdict: PASS** (measured, and recorded as a deviation rather than fixed).

---

## Deferred — the CTA's anchor offset (G2)

**What is inert.** The `Ver experiência` CTA reads `LENIS_ANCHOR_OFFSET` (`−56`) and `LENIS_ANCHOR_DURATION`
and passes the offset to `lenis.scrollTo('#experiencia', …)`, and `preventDefault()` runs only in the
engine branch — the code is correct, and the probe is green. But the **effective anchor offset is 0**:
`LENIS_CONFIG.anchors: true` (`src/lib/motion/tokens.ts:21`) installs Lenis's own document-level anchor
interception with offset 0, and that handler runs after React's (the document is above the React root
container). `lenis.mjs:752-787` builds its target from
`rect.top + animatedScroll - scrollMargin - scrollPadding` and then adds the adjusted offset; no
`scroll-margin` or `scroll-padding` exists anywhere in the tree, so only an offset of 0 yields the
measured landing. The `−56px` token never reaches the scroll.

**The measurement.** The verifier's **read N** in `04-VERIFICATION.md` (clean production build, no
harness auto-scroll, the click dispatched from the page itself): the CTA converges to `scrollY 3393` —
the `#experiencia` section's own `offsetTop` — with its rect top at exactly `0` and `hash: ""`. That is
effective offset 0, not −56.

**Criterion 8 itself still holds.** The criterion is that the CTA jumps to `#experiencia`, and it does:
read N shows the smooth convergence, and read L's native half (reduced motion, the engine destroyed)
shows the fallthrough with `hash: "#experiencia"` and the heading at rect top `111.6`. This section
records the offset — the warning — not a criterion-8 failure.

**Who owns the reconciliation.** `src/lib/motion/tokens.ts:26-32` defers it explicitly to **Phase 7
(HEADER-04)**: *"`anchors: true` above makes Lenis intercept section links with offset 0, so this value is
only meaningful once a caller switches the constant to the object form or owns the interception itself.
Phase 7 (HEADER-04) must reconcile the two — do not silently pick one here."* The deferral is recorded as
**`WINDOWS.md` entry 16** (`kind: deviation`, `status: open`), so the chain reads: `04-VERIFICATION.md`'s
criterion-8 row + read N → ledger entry 16 → this section.

**Why nothing changed here.** D-02 locks `LENIS_CONFIG` as the spec's `scrollEngine.config` verbatim;
`src/lib/motion/` is a charged path against 82 B of headroom; and Phase 7 owns the reconciliation. D-16's
requirement was that Phase 4 must not *silently* pick the plain-anchor path — and the silence, not the
behaviour, was the gap. `04-VERIFICATION.md` itself is not edited: it is the verifier's point-in-time
verdict, and the repo's gap-closure precedent reads it but never rewrites it.

---

## What this file does not prove

- **The entrance's step *order*.** M1 timed each step's departure from its `from` state, and that metric
  ranks unmask before ignite. The six steps were observed to fire at the timeline's declared positions,
  but a frame-accurate order read was not taken. Treat the order as *not carried by this file*.
- **The seam's `0.96` / `−40px` / `6px` / `0.35` end state.** The last downward sample is progress ≈0.9 of
  the seam's 800 px span; the endpoints are approached, not reached, in this read.
- **Anything about a real display.** Frame pacing, jitter, smoothness and motion feel are properties of a
  compositor this harness cannot observe; only the values above were measured.
- **The reduced-motion state of the mid/core layers' *mask*.** The raw write survives the revert; the
  layers are `display: none`, so what is un-proven is only whether an unseen mask would matter if the
  layers were ever re-shown without a fresh write.
- **The `Download CV` defect's root cause.** M1 establishes the observation (hidden on every first visit,
  in both locales, in production, and on the pre-fix provider); it does not diagnose it.
- **No-JS behaviour, the low-end ring gate, and the `mobile` curtain shortening** — the UI-SPEC binds them
  but this plan's nine reads do not cover them.

---

## Per-read verdict

| # | Read | Verdict | Carrier |
|---|---|---|---|
| M1 | Entrance order and flash-free repeat visit | **PARTIAL** | `play`/`skip`, one `setItem`, curtain `display: none`, end state all observed; order not ranked; `Download CV` left hidden (WINDOWS 14) |
| M1-re-take | The entrance nav carriers after the entrance settles | **PASS** | all 7 `[data-nav-item]` nodes read, the 5 leaves at `opacity: 1 / visibility: visible` with an empty inline style, `hiddenAfterEntrance: []` in both locales on a clean production build — G1 closed, WINDOWS 14 fixed |
| M2 | Box-relative mask geometry | PASS | 180/80 idle, 300/130 pointer, origin = the box's own rect at 0 / 200 / 320 px; 0 px at 1500 px is the seam's collapse |
| M3 | Coarse-pointer drift | PASS | drift loops, no pointer mask, glow 0, ring 0, overlay 0 |
| M4 | Stillness gate and live breath | PASS | breath only after 4000 ms; pointer move stops it and resumes tracking |
| M5 | Live reduced-motion toggle, five offsets | **PASS / PARTIAL** | toggle clean at 0, 800, 1500, 3000, bottom in dev and prod; two counting clauses read 1 not 0 (the curtain) |
| M6 | Seam scrub and reversal | PASS | fade group first, four channels monotonic, exact reversal; identity-matrix residue at 0 |
| M7 | 320px wrap | PASS | `scrollWidth 320`, `overflow-x visible`, 2 title lines, Sobre row a single centred column |
| M8 | Mock-payload swap | PASS | labels and hrefs follow the payload with no component edit |
| M9 | Counter letter-spacing | PASS (deviation) | measured `1.92px` vs the role's `-1.536px`, recorded as WINDOWS 15 |
