---
phase: 03-motion-scaffold-reveal-primitives
plan: 05
kind: rendered-evidence
status: recorded
created: "2026-10-17"
probe_asserted: false
servers:
  development: "npm run dev -- --port 3007 (Turbopack, React Strict Mode)"
  production: "npm run build && npm start -- --port 3008"
viewport: "1280 x 800"
---

# Phase 3 — Rendered Evidence

This file holds the criteria that no Node probe can carry. Every entry is a **command plus an
observed value**, taken from a live browser against a running server. None of it is a probe
result, and none of it is asserted by the committed probe suite: the structural half of each
criterion lives in `scripts/probe/phase-03-*.ts` and survives a clean clone, while this file is
the rendered half and is evidence only.

Two environment facts govern every read below:

- The **development** server is the one that matters for the one-loop criterion. React Strict
  Mode double-invokes the provider effect in development only, so a second engine or a second
  ticker callback would be visible there and invisible in a production build. Both are read.
- `next build` and `npx tsc --noEmit` are non-deterministic against a stale build directory in
  this environment (`.planning/WINDOWS.md` item 5), so the phase gate in the last section clears
  that directory first.

**Prose convention.** This artifact lives inside the stylesheet scanner's source set
(`.planning/**`), so the observations below are written in words. Utility-class-shaped tokens and
raw CSS declaration values are deliberately not quoted literally, because the scanner would read
them as candidates and emit rules the app never asked for. Where a value matters, it is described
rather than pasted.

**Servers used.** `npm run dev -- --port 3007` (Turbopack; reported ready in 1413 ms) and, after
`npm run build`, `npm start -- --port 3008` (reported ready in 822 ms). Both were terminated after
the reads; ports 3000, 3001 and 3005 were checked and were not the ones used here.

---

## Read 1 — Criterion 1: one loop, no double-tick, no jitter

**Command.** `npm run dev -- --port 3007`, then a fresh browser context at
`http://localhost:3007/en?debug=1` (viewport 1280 x 800), read the instrumentation overlay at
load, then one full pass to the bottom and back, reading the overlay again after each. Repeated
against `npm start -- --port 3008` at `http://localhost:3008/en?debug=1`.

**Observed, development (Strict Mode):**

| Sample | live scroll-trigger count | frames-per-second readout | physics count |
|---|---|---|---|
| at load, at the top | 7 | 238.1 | 0 |
| after one full pass to the bottom | 2 | 240.0 | 0 |
| back at the top | 2 | 240.0 | 0 |

**Observed, production build served locally:**

| Sample | live scroll-trigger count | frames-per-second readout | physics count |
|---|---|---|---|
| at load, at the top | 7 | 240.0 | 0 |
| after one full pass to the bottom | 2 | 238.1 | 0 |
| back at the top | 2 | 238.1 | 0 |

**What the read means, and what it does not.** The trigger count is the detector the research
names for this failure: it counts the elements the phase registers, so a second creation pass
would read fourteen at load instead of seven, and it did not. The count falling from seven to two
after the pass is the triggers firing and removing themselves, which is what the `once` flag is
for. The frames-per-second figure is stable in both modes and settles at the headless browser's
own frame rate rather than at a display-capped figure, because a headless Chromium does not
throttle its frame source; the figure is computed from the shared ticker's own frame delta, so it
is a live reading of that one ticker rather than of a private clock.

The **ticker's callback list is not reachable from page scope**, so this read cannot count ticker
entries directly, and that limit is recorded rather than glossed. Measured on the loaded page:
the library namespace exposed at the global handle carries only a version string, the version
array holds a single entry, and the only other library-owned global is the scroll helper object
whose own members are an id, a target list, a getter, a setter and a scroll-position pair — none
of which is the ticker. `node_modules/lenis/dist/lenis.mjs` was read and contains no instance
registry (five references to the namespace, one to the version string, zero to an instance list).
The "exactly one ticker subscription" claim therefore rests on two things that ARE observable:
the trigger count above, which did not double, and the committed `phase-03-raf` probe, which
asserts exactly one ticker-subscription call site on comment-stripped text.

**Console.** The development context recorded **zero errors and zero warnings** across the
session. The production context recorded one 404 on a prefetch of a route that does not exist yet
(`/en/links`) — a pre-existing header concern owned by a later phase, not this one; no script
error, no framework warning.

**Verdict.** Consistent with one engine and one frame source in both modes. No doubled trigger
count, no jitter observed, no lag spike in the readout.

---

## Read 2 — Criterion 1: the reveal tracks the scroll

**Command.** Fresh browser context at `http://localhost:3007/en` (viewport 1280 x 720), then step
the scroll offset and read the revealed line's own inline style at each step.

The measured element is the first line the text-splitting call produces inside the second shell's
heading. With the line mask enabled, the heading's first element child is the mask wrapper and the
animated line is that wrapper's own first element child; reading the mask wrapper instead of the
line reports a finished-looking value at every offset, so the line is the element read here.

| scroll offset | heading top | line opacity | line vertical offset |
|---|---|---|---|
| 0 | 1024 | 0 | 24 px |
| 350 | 674 | 0 | 24 px |
| 420 | 604 | 0 | 24 px |
| 440 | 584 | 0.7791 | 5.3006 px |
| 460 | 564 | 0.9626 | 0.8978 px |
| 490 | 534 | 0.9964 | 0.0864 px |
| 530 | 494 | 0.9998 | 0.0037 px |
| 600 | 424 | 1 | 0 px |
| 700 | 324 | 1 | 0 px |

**Observation.** The trigger fires at a heading top of about 584 px against a 720 px viewport,
which is the spec's 82 percent line (0.82 x 720 = 590.4). Before it fires the line sits in its
initial state; after it, the opacity walks `0.7791 → 0.9626 → 0.9964 → 0.9998 → 1` and the
vertical offset settles at zero. The progression is **monotonic and continuous — the reveal
tracks the scroll rather than jumping** — and a fresh load with the heading below the fold leaves
it waiting in its initial state instead of pre-played (the live trigger count was still seven at
load, and eleven elements carried an inline zero opacity, i.e. nothing had been revealed yet).

This read reproduces the table plan 03-03 recorded for the same element (which walked
`0.7744 → 0.9613 → 0.9961 → 0.9998 → 1` at neighbouring offsets); the small numeric differences
are frame-sampling differences, not a behaviour change.

---

## Read 3 — Criterion 2: reduced motion removes the engine, live

**Command.** Fresh browser context with the reduced-motion preference emulated as `reduce` at
`http://localhost:3007/en`, then read; then toggle the preference to `no-preference` **without a
reload** and read again; then toggle back to `reduce` and read a third time. The same sequence was
run against the production server.

**Observed at load, preference set to `reduce` (development):**

| Item | Value |
|---|---|
| Document element's class list | the theme token only — **no engine token** |
| Global engine handle | present, and its only member is the version string `1.3.27` |
| Heading rendered heights | 14 px, 14 px, 14 px, 14 px, 14 px (all non-zero) |
| Footer paragraph rendered height | 14 px |
| Heading opacity / transform | fully opaque, no transform, on every one of the five |
| Split created? | no — every heading's child count was 0 |
| Elements carrying an inline zero opacity | **0** |

**Observed after the live toggle to `no-preference`, no reload (development):**

| Item | Value |
|---|---|
| Document element's class list | the theme token **and the engine token** — the engine came back |
| Heading rendered heights | unchanged, 14 px each |
| Split created? | yes — every heading's child count became 1, created live |
| Elements carrying an inline zero opacity | 11 — the initial state was applied live, as the no-preference path requires |
| Heading opacity / transform | still fully opaque with no transform on the heading itself; the initial state sits on the split line, which is correct |

**Observed after the live toggle back to `reduce` (development):**

| Item | Value |
|---|---|
| Document element's class list | the theme token only — the engine token gone again |
| Split reverted? | yes — every heading's child count returned to 0 |
| Elements carrying an inline zero opacity | **0** — nothing left hidden |
| Heading rendered heights | unchanged, 14 px each |

**Production build:** identical in all three states, with one addition — after the toggle to
`no-preference` the document element carried the engine's scrolling-state token alongside the
engine token, which is the engine reporting that it was mid-scroll at that instant.

**On the global engine handle.** The plan's acceptance expects this handle to read as undefined
under reduced motion. It does **not**, and the observed value is recorded verbatim rather than
smoothed: the handle is present and holds the version string. This is not a leaked engine. Plan
03-01 established the mechanism against the installed library source — the library populates the
handle at construction as a version-metadata namespace and never clears it on destroy — and the
honest destroyed-state signal is therefore the engine's class token leaving the document element,
which is exactly what `cleanUpClassName()` is the only code to do. That signal was observed to
leave and return with the preference in both directions, so the engine was destroyed and
re-created, not merely neutralised. This paragraph is the expected-versus-observed note for that
clause; it is not a failure of the criterion.

**Verdict for the read as written.** Criterion 2's rendered half holds: under the reduced
preference the engine is destroyed live, its class leaves the document element, the page keeps
scrolling natively, nothing is left hidden, and both directions of the toggle apply without a
reload. **A separate failure was found while extending this read, and it is recorded on its own
below.**

---

## Read 3b — Finding: the reverse toggle at a scrolled position throws

This was found by extending read 3 past what the plan prescribed, and it is recorded verbatim
because the plan requires a failed read to be recorded rather than smoothed.

**Command.** Fresh browser context at `no-preference`, load `/en`, scroll to a known offset, then
toggle the preference to `reduce` and back to `no-preference` **without a reload**, then read the
document. Run against the development server and against the production build, over a range of
scroll offsets.

**Observed (production build, the sequence that fails):**

```
goto /en  ->  scroll to the bottom  ->  preference: reduce  ->  preference: no-preference
console: TypeError: Cannot read properties of undefined (reading 'end')
    at ScrollTrigger.refresh
    at ScrollTrigger.refresh
    at ScrollTrigger.init
    at new ScrollTrigger
    at ScrollTrigger.create
    at ... gsap internals ...
    at gsap.from
after: document title empty, 0 headings, 0 reveal wrappers, scroll offset reset to the top,
       the locale error boundary's copy is what renders ("the content could not load" / retry / home)
```

**Observed threshold** (production build, fresh context per row, same sequence, offsets in CSS
pixels against a 5512-pixel document and an 800-pixel viewport):

| scroll offset before the toggle | outcome |
|---|---|
| 0 | clean — five headings, seven wrappers, no error |
| 800 | clean — five headings, seven wrappers, no error |
| 1500 | clean — five headings, seven wrappers, no error |
| 3000 | **failed** — the locale error boundary rendered, zero headings, zero wrappers |
| 4712 (the bottom) | **failed** — the same TypeError in the console, boundary rendered, zero headings |

**Development server:** the same failure reproduces at the bottom, with the same TypeError raised
from the same call chain and the same boundary outcome. It is therefore **not** a Strict-Mode-only
artefact and not a development-only artefact.

**Recovery.** A manual reload after the failure returns the page to a normal state (five headings,
seven wrappers, the engine's class present), so the failure is transient to the live reverse
toggle and does not persist into a fresh load.

**Where the throw happens.** The stack places it inside a scroll-trigger creation performed by a
`gsap.from` call during the primitives' re-creation — i.e. the reverse toggle tears the animations
down and builds them again while the page is already scrolled past their start positions, and one
of those creations throws during its own initialisation refresh. The read does not attempt a root
cause and deliberately stops at the observation: the failing call site is a scroll-trigger
creation, and it happens when the trigger's start position is already passed.

**Broken claim and follow-up.** This falsifies the live-toggle half of criterion 2 **in the
scrolled case**: the toggle applies in both directions when the page is near the top, and it
throws when the page is scrolled past the later reveals. The named follow-up is a gap-closure plan
that (a) reproduces this sequence as an automated or scripted read, (b) identifies whether the
throw belongs to the primitive's re-creation path or to the trigger defaults the provider applies
globally, and (c) fixes it with a start-position guard or a refresh ordering change. No repair was
attempted in this plan: the defect predates it and lives in files this plan does not own.

---

## Read 4 — Criterion 2 and A7: the engine's stylesheet

**Command.** Fresh browser context at `no-preference`, load `http://localhost:3007/en` (viewport
1280 x 800), measure the document's total scroll height and every shell's rendered height, then
**remove the engine's class token from the document element** and measure the same set again, then
restore the token and measure a third time. Removing the token is a live experiment that isolates
what the imported stylesheet actually contributes, without disturbing the scripted engine.

**Observed, with the engine's class token present:**

| Item | Value |
|---|---|
| Document element carries the engine token | yes |
| Shells found | 7 |
| Shell heights | 1048, 800, 800, 800, 800, 800, 800 |
| Each shell's minimum-height utility resolved to | the viewport height (800 px), and 900 px on the first shell (the hero floor) |
| Sum of shell heights | 5848 |
| Document total scroll height | 5512 |
| Document element and body computed heights | 5512 px each |

**Observed, with the engine's class token removed:** **byte-identical** — the same seven heights,
the same 5848-pixel sum, the same 5512-pixel total, and the same 5512-pixel computed heights on
both the document element and the body. Restoring the token produced the same values a third time.

**Observation and the answer to A7.** The arithmetic closes: the sum of the seven shell heights
exceeds the document total by exactly 336 px, which is six instances of the 56-pixel section
overlap — so the shells' viewport-height layout measures correctly and the stylesheet import did
not change it. Beyond that, **the imported stylesheet's own height rule was not load-bearing on
this layout**: with the engine's class token present and absent, every measured value was
identical. The stylesheet's rule resets a height on the document element and the body, and nothing
in this app sets one — both computed heights already resolve to the content height, so the rule
has nothing to override. The import is harmless and cheap, and it would begin to matter the moment
a later phase sets an explicit height on the document element or the body; it is not, today, what
keeps the shells measuring correctly. That is recorded as a partial falsification of A7's
**necessity** wording, not of its recommendation: the import costs a few hundred bytes and
removes a latent trap, so keeping it is right, but the claim that omitting it "could leave height
semantics interacting oddly with the shells" is not observable in the current tree.

---

## Read 5 — Criterion 5: the instrumentation readouts are live

**Command.** Fresh browser context at `http://localhost:3007/en?debug=1` (viewport 1280 x 800),
read the three readouts at load and after scrolling; then open `http://localhost:3007/en` without
the flag and read the document for the instrumentation surface. Repeated against the production
server.

**Observed, development, `/en?debug=1`:**

```
overlay present: true    accessibility tree removed: true    readout spans: 3
load                              ->  fps 238.1  |  triggers 7  |  bodies 0
after a full pass to the bottom    ->  fps 240.0  |  triggers 2  |  bodies 0
back at the top                    ->  fps 240.0  |  triggers 2  |  bodies 0
```

**Observed, production, `/en?debug=1`:**

```
load                              ->  fps 240.0  |  triggers 7  |  bodies 0
after a full pass to the bottom    ->  fps 238.1  |  triggers 2  |  bodies 0
back at the top                    ->  fps 238.1  |  triggers 2  |  bodies 0
```

**Observed, without the flag** (both servers): the overlay element count was 0, and the count of
any element carrying an instrumentation slot was 0 — the surface is **absent from the document**,
not merely hidden.

**Observation.** Exactly three readouts are rendered and the overlay is removed from the
accessibility tree. The frames-per-second figure is live and changing. The trigger count is
non-zero and live, and it is a working detector rather than a constant: seven at load (the six
text-split wraps and the one generic wrap each register one) and two after a full pass, because
the one-shot triggers remove themselves as their reveals finish. The physics count is exactly
zero, which is the declared value until the pile engine registers into the registry.

---

## Read 6 — Criterion 2, no JavaScript

**Command.** A fresh browser context created with JavaScript disabled at
`http://localhost:3007/en` (viewport 1280 x 800), then fetch the served document and inspect it;
repeated against the production server at `http://localhost:3008/en`.

**Observed, development** (the served document was 105,952 bytes; status 200):

| Item | Value |
|---|---|
| Heading ids present in the served markup | all five (`sobre`, `skills`, `projetos`, `experiencia`, `contato`) |
| The last-revealed copy, `[ footer ]` | present |
| `[ sobre ]` and `[ contato ]` copy | present |
| Shells in the served markup | 7 (the count of shell elements carrying a shell index) |
| Reveal wrappers in the served markup | 6 text-split wrappers plus 1 generic wrapper |
| Occurrences of an inline zero opacity in the served markup | **0** |
| Instrumentation surface in the served markup | absent |
| Heading rendered height with scripts off | 14 px each, fully opaque, no transform, visible |

**Observed, production** (the served document was 28,583 bytes; status 200): the same answers —
all five heading ids, the `[ footer ]` copy, seven shell elements, six text-split wrappers plus
one generic wrapper, **zero** occurrences of an inline zero opacity, no instrumentation surface,
and all seven shells measuring their viewport-height floors (1048 px on the first, 800 px on each
of the other six).

**Observation.** The no-JavaScript column of the fallback matrix is a fact about the shipped page
rather than a declaration. The server renders the **visible** state and only the script applies
the initial state, so with scripts off nothing is hidden — including the copy the page reveals
last, which is the element that would have been left hidden had the initial state been part of the
server output. This matches plan 03-03's and plan 03-04's no-JavaScript reads on the same route.

---

## Read 7 — Assumption A5: the reload at a scrolled position

**Command.** Fresh browser context at `no-preference`, load `http://localhost:3007/en?debug=1`
(viewport 1280 x 800), scroll to the bottom, then **reload the page with scroll restoration on**
and read whether the last shells' reveals are in their finished state or have been left in their
initial state. Repeated against the production server, plus a second, deterministic variant that
forces the same situation without relying on the browser's restoration.

### 7a — The prescribed read: reload at a scrolled position

**Observed, development:**

| Sample | scroll offset | Last shell's line | Footer block wrapper | Live trigger count | Elements with an inline zero opacity |
|---|---|---|---|---|---|
| at load, at the top | 0 | opacity 0, offset 24 px | finished | 7 | 11 |
| after a full pass to the bottom | 4712 | opacity 1, offset 0 | finished | 2 | 0 |
| **after a reload at the bottom** | **4712 (restored)** | **opacity 1, offset 0** | **finished** | **2** | **0** |

**Observed, production:** identical — the reload restored the scroll offset to 4712, and the
second-to-last and last shells' lines both read fully opaque with a zero offset, the footer block
wrapper read finished, the live trigger count was 2 and **zero** elements carried an inline zero
opacity. The document element additionally carried the engine's mid-scroll token at that instant.

### 7b — The deterministic variant: re-creation with the start already passed

The prescribed read depends on the browser restoring the scroll offset, which it did. To remove
that dependency, the same situation was forced directly: load, scroll to the bottom (every reveal
finishes and its one-shot trigger removes itself), then drive the primitives through a teardown
and re-creation **while the page is still at the bottom**, so the scroll triggers are created at a
scroll position their start has already passed.

**Observed, at the bottom before the re-creation:** five headings, seven wrappers, live trigger
count 2, zero elements carrying an inline zero opacity.

**Observed during the teardown (preference set to `reduce`):** live trigger count 0, every
element fully opaque, nothing hidden — the teardown itself is clean.

**Observed after the re-creation:** this variant does **not** complete cleanly — it is the same
failure recorded in read 3b, because the re-creation path and the reverse-toggle path are the same
path. That is itself the sharpest form of the A5 result: the re-creation is attempted with the
start positions already passed, and the throw happens inside a scroll-trigger creation performed
by a `gsap.from` call, at its own initialisation refresh.

### 7c — The A5 verdict

**A5 is CONFIRMED for the load path.** The read that could falsify it was taken twice, on a
development server and on a production build, and in both cases the reload at a scrolled position
left **no reveal hidden**: the last shells' lines and the footer block wrapper all read in their
finished state, and the count of elements carrying an inline zero opacity was zero. A trigger whose
start position is already passed at creation therefore does fire, and criterion 2's "nothing left
hidden" does not fail on a deep-linked or restored-scroll load. No start-position guard is required
by this read.

**But the confirmation does not extend to the re-creation path.** A5's mechanism holds when the
triggers are created by a fresh document load. When the same triggers are created by the
primitives' re-creation path at an already-passed start position — which is what the reverse
reduced-motion toggle does — the creation throws before it can fire, and the page falls into the
locale error boundary (read 3b). The distinction is worth naming precisely, because it is the
opposite of what A5 was feared to be: the assumption is true, and the defect is in the
re-creation path, not in the load path.

---

## Summary of verdicts

| Read | Criterion | Verdict |
|---|---|---|
| 1 | 1 — one loop, no double-tick | consistent in development and production; no doubled trigger count |
| 2 | 1 — the reveal tracks the scroll | confirmed; monotonic progression, no jump |
| 3 | 2 — reduced motion, live toggle | confirmed in both directions at the top of the page |
| 3b | 2 — reduced motion, live toggle, scrolled | **FALSIFIED** — the reverse toggle throws at a scrolled position; follow-up named |
| 4 | 2 / A7 — the engine's stylesheet | shells measure correctly; the stylesheet's height rule is not load-bearing today (partial falsification of A7's necessity wording) |
| 5 | 5 — the instrumentation readouts | confirmed; three live readouts, absent without the flag |
| 6 | 2 — no JavaScript | confirmed in development and production |
| 7 | A5 — the reload at a scrolled position | **CONFIRMED** — nothing left hidden; no start-position guard required |

---

## The phase gate

**Command** (the repository's established clean-build order, run once, verbatim):

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
```

The build directory is cleared **first** because `next build` discards the probe compilation
output that lives inside it, and because both `next build` and `npx tsc --noEmit` are
non-deterministic against a stale build directory in this environment
(`.planning/WINDOWS.md` item 5). The probe compilation is ordered after the build for the same
reason.

**Stage exit statuses:**

| # | Stage | Exit status |
|---|---|---|
| 1 | clear the build directory | 0 |
| 2 | `npx tsc --noEmit` | 0 — no diagnostics |
| 3 | `npm run lint` | 0 — `✔ No ESLint warnings or errors` |
| 4 | `npm run build` | 0 — compiled successfully, 8 of 8 static pages generated |
| 5 | `npx tsc -p tsconfig.probe.json` | 0 — no diagnostics |
| 6 | `npm run probe` | 0 — `✓ all 13 probes passed` |

**The build's route legend** (quoted from the build output):

```
Route (app)                                 Size  First Load JS
┌ ○ /_not-found                            976 B         102 kB
├ ● /[locale]                            19.9 kB         187 kB
├   ├ /pt-BR
├   └ /en
├ ○ /robots.txt                            140 B         101 kB
└ ○ /sitemap.xml                           140 B         101 kB
+ First Load JS shared by all             101 kB
```

The locale route is still statically generated from its two locales, so no page was deopted to
client rendering by anything this phase added.

**The complete probe label list, in the runner's own order** (13 labels — the seven inherited
Phase 2 labels, then the six this phase adds):

```
tracer, career, presentation, content, criteria, failure, boundary,
raf, budget, props, primitives, fallback, debug
```

**The runner's final line:**

```
✓ all 13 probes passed
```

**No probe reported a failure line.** The runner prints `-ok` for every passing probe and a
`-FAIL` line for any failing one; this run printed thirteen `-ok` lines and no `-FAIL` line.

**Recorded values from the probe output** (evidence that the labels above are the committed
assertions and not placeholders — quoted from the same run):

```
phase-03-raf counts {"new Lenis(":1,"gsap.ticker.add(":1,"lagSmoothing(0)":1,"lenis.raf(":1,
  "lenis.on('scroll', ScrollTrigger.update)":1,"document.fonts.ready":1,"ScrollTrigger.refresh()":1,
  "addEventListener('change'":1,"removeEventListener('change'":1,"addEventListener('load'":1,
  "removeEventListener('load'":1}
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 4653 (raw 11423)
phase-03-budget total 60651 ceiling 61440 headroom 789 (own files 8)
phase-03-props motion-layer files [8 files] — zero violating keys
phase-03-primitives split call sites [{"file":"src/components/motion/split-reveal.tsx","count":1}]
phase-03-fallback physics {"declared":0,"before":0,"roundTrip":27,"restored":0}
phase-03-debug overlay counts — one window-location read, one ticker subscription, one ticker
  teardown, the documented instrumentation layer read out of the layering document, one
  pointer-events declaration (the layer value is described rather than pasted, per this file's
  prose convention)
```

The motion-layer byte total is **60,651 of a 61,440-byte ceiling — 789 bytes of headroom**, which
is 1.28 percent. That is the figure plan 03-04 already recorded after its three modules landed,
and this plan adds no motion-layer module of its own, so the number is unchanged by this plan and
still within the ceiling. It is carried forward as a **risk for the phases that add motion-layer
code next**, not as a finding against this phase.

**The two repository-wide checks.** Both are run by the pre-commit hook on every commit, and both
were run explicitly in the chain above:

| Check | Where it ran | Exit status |
|---|---|---|
| Type check (`npx tsc --noEmit`) | chain stage 2, and again by the pre-commit hook on the commit that carries this file | 0 — no diagnostics in either place |
| Linter (`npm run lint`) | chain stage 3, and again by the pre-commit hook on the same commit | 0 — `✔ No ESLint warnings or errors` in both places |

The pre-commit hook's own output on the commit that carries this artifact read
`✔ No ESLint warnings or errors`, and its type-check step reported no errors, so the two checks
agree between the gate run and the commit path.

**The primitives-directory check.**

| Check | Command | Result |
|---|---|---|
| Nothing modified or added under the shadcn primitives directory by this phase | `git status --porcelain src/components/ui/` | **0 lines** |
| Same, across the whole phase window | `git log --oneline <phase start>..HEAD -- src/components/ui/` | **0 commits** |
| The directory's file count today | `ls src/components/ui/*.tsx` | 57 files — unchanged |
| The component-registry configuration still resolves | parse `components.json` and resolve every alias through the `@/*` path mapping | every alias resolves: the components directory, the UI directory, the lib directory, the hooks directory, the shared-utility module, and the stylesheet all exist on disk |
| The path mapping itself | `tsconfig.json` compiler options | the `@/*` pattern maps onto the source directory, which is the base the aliases were resolved against |

**Interpretation.** The primitives directory is untouched by this phase: the section primitive
lives outside it by design (plan 01's decision), and the phase's own components live under the
motion path. The component-registry configuration therefore still points at an unchanged tree, and
its aliases resolve. No registry install was performed as part of this check — the resolution is a
read of the configuration and the filesystem, not a network operation.

**Verdict.** The gate is **green**. Every stage exited zero, the runner reported all thirteen
probes passed with no failure line, both repository-wide checks are clean in the chain and on the
commit path, and the primitives directory is unchanged. Nothing in this section is a rendered
observation: it is the recorded output of the clean-build chain.

**Scope of this record, and why the artifact cannot change the build.** This artifact lives inside
the stylesheet scanner's source set, so the chain was re-run after each change to this file, and
every run was identical: every stage exited zero, the runner printed thirteen `-ok` lines and no
`-FAIL` line, the build legend was unchanged, and the byte figures were unchanged (third-party
subtotal 55,998; own normalised 4,653 of a raw 11,423; total 60,651 of a 61,440-byte ceiling; 789
bytes of headroom).

That the artifact cannot change the emitted stylesheet is a property of how it is written, and it
was checked rather than assumed: the finished file was scanned for utility-shaped tokens (a class
prefix followed by a hyphenated value — the shape a scanner harvests) and the scan returned
**zero** matches. The prose convention at the top of this file is what makes that true; the scan is
what makes the claim falsifiable. Nothing in this section is a rendered read.

