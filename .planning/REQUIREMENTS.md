# Requirements — Milestone v1.2 — Boot, Chrome & Folders

**Source:** the owner's review of the shipped site (2026-11-02), five items, desktop **and** mobile.
Every requirement below is one observable the owner asked for. `ROADMAP.md` maps them to phases;
`STATE.md` carries their status.

---

## Boot on Every Visit

### V12-BOOT-01 — The boot runs on every load

**Status:** Complete (01-01, 01-02) — proved by two reloads in one context
(`01-RENDERED-READS.json` runs[0]/runs[1]) and by `phase-01-boot` clauses 1-3.

The loading screen and the entrance choreography run on **every** page load, first visit or not. No
storage key decides it and no state is remembered between visits.

- **Observable:** two consecutive reloads in the same browser context both show the loading screen.
- **Proof:** a rendered read that reloads twice and records the loader's presence both times.

### V12-BOOT-02 — The hold is a preload, not a timer

**Status:** Complete (01-01, 01-02) — proved by three reads: 276 ms unthrottled, 1340 ms with a
1200 ms font delay, 2637 ms with a 4000 ms delay where the ceiling lifts it while fonts are still
loading.

The loader holds on a readiness set — the web fonts resolved, the hero's masked layers painted, the
motion provider mounted — with a bounded ceiling so a slow asset cannot trap the page.

- **Observable:** under throttling the screen stays up longer than the unthrottled run, and it always
  lifts by the ceiling.
- **Proof:** two rendered runs (normal, throttled) recorded with their hold durations.

### V12-BOOT-03 — Reduced motion is still free

**Status:** Complete (01-01, 01-02) with one recorded residual — the reduce path takes no
hold and builds no choreography, but it keeps the spec's 200 ms fade, so there is a 200 ms overlay
that never waits. Changing that needs the `fallbackMatrix` cell, the spec cell and the v1.0 ledger to
move together; see `01-VERIFICATION.md` § The residual.

`prefers-reduced-motion: reduce` reaches the page with no choreography and no hold.

- **Observable:** the reduce run shows the settled page immediately, with no entrance overlay.
- **Proof:** one rendered read in a reduced-motion context.

---

## Section Chrome & Copy

### V12-COPY-01 — The eyebrows are gone
No section renders the `NN — name` eyebrow line. Sobre carried one as well, so it is removed with the
other four; the hero has none by design.

- **Observable:** the rendered page carries zero eyebrow strings in either locale, and no section
  component imports an `EYEBROW_SEPARATOR` constant.
- **Proof:** probe (source) + rendered read (text).

### V12-COPY-02 — One heading per section, ids intact
Every section keeps exactly one heading, and each heading keeps the `id` the nav's anchor focus
targets (`#sobre-heading` … `#contato-heading`), so the focus move still lands.

- **Observable:** six headings, six ids, the nav's focus call still resolves.
- **Proof:** probe (structure) + the existing anchor-focus clause.

### V12-COPY-03 — The Projects heading reads in the right order (pt-BR)
Portuguese renders "Projetos" followed by the serif "selecionados". English keeps "Selected" +
"Projects".

- **Observable:** the pt-BR heading's text order in the DOM is Projetos → selecionados; the en
  heading is unchanged.
- **Proof:** rendered read in both locales.

---

## Nav Collapse & Expand

### V12-NAV-01 — The width interpolates in both directions

**Status:** Complete (03-01) — proved by `03-RENDERED-READS.json`: 22 distinct widths down, 23 up,
each sampled per frame with the transition's own `currentTime`; one distinct width per crossing before
the fix.

The pill's width animates between its expanded and docked values on the way down **and** on the way
back up. No instant step.

- **Observable:** sampling the pill's width across the 80px crossing yields intermediate values in
  both directions.
- **Proof:** a rendered read sampling width per frame across each crossing.

### V12-NAV-02 — Nothing else about the morph changes

**Status:** Complete (03-01) — resting `536.17px` / `349px` unchanged at 1440, 1024 and 768; capsule
delta `0` in both states; the crossing under the pointer still steps; the 390 tab bar still `366px`.

The resting widths at both ends are unchanged, the capsule keeps tracking the active item, and the
magnify still suspends the transition while it runs.

- **Observable:** resting widths equal the shipped ones; the capsule's delta against its item stays 0.
- **Proof:** the existing glass probe clauses plus the rendered read.

---

## One Pointer Light

### V12-LIGHT-01 — One continuous light across Hero and Sobre
**Status:** Complete (04-01) — proved by `04-RENDERED-READS.json`: the same 36-step pointer path that
measured 28 unlit steps before the change measures 0, with the gradient's centre tracking the
pointer at 0/0 per-step deviation on both axes.

The pointer-driven light follows the pointer from the hero into Sobre with no seam, dip or restart at
the boundary. It is a pointer effect only: the rest of the choreography stays per-section.

- **Observable:** a pointer path crossing the boundary produces a continuous gradient track.
- **Proof:** a rendered read sampling the light's position across the boundary.

### V12-LIGHT-02 — One mount, one listener, fallbacks intact
**Status:** Complete (04-01) — one tracked wash node, one mount, one added `pointermove` (the cursor's
delegated stream) and one for the title mask; zero under `reduce` and zero on touch, from the
same read.

The effect is mounted once for the pair. Touch keeps its fallback and reduced motion attaches no
pointer listener.

- **Observable:** one listener registration, one tracked element; no duplicate on the second section.
- **Proof:** probe (single mount site) + a reduce read.

---

## Folder-Tab Cards

### V12-FOLDER-01 — Each card is a folder with a tab
**Status:** Complete (05-01) — proved by `05-RENDERED-READS.json` at both widths: four tabs
(`0→60 / 130→190 / 260→320 / 390.23→450.23` at 1440; `88→148 / 148→208 / 208→268 / 268.39→328.39` at
390), each carrying its number and name, each with `body.top == tab.bottom`; and by `phase-folder`
clauses 1 and 6.

Every project card renders a raised tab on its top edge carrying the card's number and name, with the
body below it.

- **Observable:** four tabs, four labels, each above its own body.
- **Proof:** rendered read (structure + geometry).

### V12-FOLDER-02 — The stack still stacks, and the tabs stay visible
**Status:** Complete (05-01) — the desktop offsets did not move (`tops [0, 130, 260, 390.23]`,
`top 0/130/260/390px`, `z-index 1/2/3/4`), and the clearance under each tab measures **70 / 70 /
70.23px** at 1440 and **0 / 0 / 0.39px** at 390 (the mobile step *is* the tab height, so the tabs are
contiguous by construction). `phase-folder` clauses 2-4 and 8 pin the arithmetic and the reset.

Pinning, offsets and z-order keep working with the tab added: no card's tab is covered by the folder
in front at rest.

- **Observable:** at rest each card's tab is not fully occluded; the sticky behaviour is unchanged.
- **Proof:** rendered read at 1440 and at 390.

### V12-FOLDER-03 — The card's content contract survives
**Status:** Complete (05-01) — the tab paints the variant's `surface` and labels it in the variant's
`title`, so the pairs are unchanged; measured tab-label contrast `19.66 / 10.13 / 16.87 / 10.13:1`,
the two cream variants at **19.66:1** and **10.13:1**. One link target per card (`focusables
[1,1,1,0]`, `a[href] [1,1,1,0]`), the image slot and pill row untouched.

The four palette variants keep their surface/title/body pairs (the cream ones readable), and the
image slot, pill row and link affordance are unchanged.

- **Observable:** measured contrast on the cream variants; one link target per card.
- **Proof:** rendered read + the existing project-card probe.

### V12-FOLDER-04 — Desktop and mobile
**Status:** Complete (05-01) — the same 60px tab box, the same left inset (`72 → 115.19` at 1440,
`20 → 40` at 390) and the same body-under-tab edge at both widths; at 390 the four tabs are
`88 / 148 / 208 / 268` and the front folder ends at `828.39`, inside the 844px fold.

The folder anatomy holds at both widths, including the mobile stack offsets introduced in the
previous pass.

- **Observable:** the same tab geometry and stack behaviour at 390 and at 1440.
- **Proof:** the two rendered reads named in V12-FOLDER-02.
