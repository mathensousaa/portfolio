# v2 proposal — hero + horizontal Experiência (revised in v8)

Design artefact: `mockups/Portfólio — Matheus de Sousa v2 (hero + experiência horizontal).html`.

This document lists the **spec deltas only**. `docs/mockup-spec.json` is deliberately untouched: the
live probe suite reads it, so the spec edit must land in the same change as the implementation, never
before it. Rows marked *absent* are new keys, not edits to an existing one.

## v3 revision — owner feedback

Four changes landed on top of v2. Everything not listed here (header, Sobre, Contato, footer, the
pinned rail mechanics, the palette) is unchanged.

1. **Hero headline is the name, nothing else.** The `Engenheiro de Software` eyebrow is gone for good.
   The name is one typeface (`--font-sans`, weight 800, lowercase) — no serif italic word, no accent
   colour split. It is set large enough to span **69.3 % of a 1440 px viewport** (`998 px` at
   `126.72 px`), i.e. `clamp(48px, 8.8vw, 168px)`; it stays on one line down to 720 px and wraps below
   that. The colour is the effect: base at 45 % tertiary → full tertiary mid → cream core, so the
   three layers read apart even with the pointer away.
2. **Sobre unchanged.** Explicitly out of scope.
3. **The period left the entry and moved onto the rail.** One mono label under each dot, `11 px`,
   uppercase, `--muted-on-cream`; the current entry's label is full contrast, the others are dimmed
   to 45 %. The `01 / 06` counter stays, and the overall span (`2023 — 2026`) is stated once at the
   top right of the heading row.
4. **Experiência reads oldest → newest.** Track, dots, fill, counter and the reduced-motion list all
   run forward in time, so the section ends on the current role.

## v4 revision — owner feedback (one date grammar + split roles)

Two changes landed on top of v3. Nothing else moved: the hero, Sobre, Contato, the footer, the
palette, the pinned rail mechanics and the reduced-motion fallback are the v3 ones.

1. **One date grammar everywhere.** The rail labels used three shapes (`FEV – MAR 2023`,
   `2023 – 2025`, `JUN 2026 – ATUAL`). Every label is now `MMM YYYY – MMM YYYY`, uppercase, mono, one
   line, centred under its dot, both ends always stated; the open end reads `ATUAL`. The labels and
   the heading span are derived from each entry's ISO `startDate` / `endDate`, never hand-typed.
2. **ABDOU is two cards.** One company, two roles: the entry splits into a card per role and the
   section goes from six cards to seven, bonded by a shared company bracket.
3. **Supersedes in v3:** row 8 (`scrollLength`, six entries → seven), row 15 (label left
   `i × 100% / 5` → `/ 6`), row 16 (span `2023 — 2026` → `FEV 2023 — ATUAL`), row 21 (fallback
   "all six entries" → seven), row 23 (six monograms → seven cards, six companies).

## v5 revision — owner feedback (the bond stays implicit)

The dates, the axis and the card count are accepted as they are. The only rejection is the explicit
promotion treatment: it explained what the eye should be allowed to notice by itself.

1. **No promotion badge.** `↑ promoção` is gone from the card, the rail and the reduced-motion
   fallback. The second ABDOU role is just the next card.
2. **No company bracket.** The `┌──┐` rule over dots 3–4 and its
   `ABDOU | RETAIL DESIGN · 2 ANOS 3 MESES · JACAREÍ, SP · PRESENCIAL` label are deleted. Nothing
   replaces them: no brace, no connector, no "same company" annotation.
3. **A mark replaces the label.** Each of the seven dots carries a tiny company monogram centred
   above it (`IS`, `IF`, `AB`, `AB`, `V`, `8F`, `C&T`), in the band the bracket used to occupy. The
   current entry's mark is full contrast, the rest sit at 50 %. Because both ABDOU dots read `AB`,
   the eye infers "same company, second role" from the repetition alone. Nothing else says it.
4. **The non-current card is less dim.** `0.45` → `0.65`, so the description clears the 3:1
   large-text floor while still reading as secondary. The reduced-motion fallback already paints
   every entry at full opacity and stays that way.

Everything not listed here — the hero, Sobre, Contato, footer, rail geometry, dates, card count,
counter and travel length — is unchanged.

## v6 revision — official company logos

The monogram tiles were placeholders. Five of the six companies now carry their **official** mark; the
dates, the rail geometry, the seven cards, the counter, the travel length and the layout are untouched.

1. **Assets in the repo.** `public/logos/ciandt.jpg`, `public/logos/8figure.jpg`, `public/logos/vello.jpg`,
   `public/logos/ifsp.jpg`, `public/logos/industrial-service.jpg` — 100×100 JPEG, copied from the
   companies' LinkedIn avatars. They are the files the implementation points `Experience.companyLogoUrl`
   at; they are served from `public/`, so `next/image` needs no `remotePatterns`.
2. **Not from LinkedIn.** The CDN URLs are token-signed and expire (`403 deny-InvalidToken` once the
   token ages out). The repo copy is the source of truth; the mockup embeds each file as a base64
   `data:` URI and still makes **zero external requests**.
3. **ABDOU logo — resolved in v7.** Its LinkedIn avatar URL returns `403 deny-InvalidToken`, so v6
   kept the `AB` monogram on both cards and both rail dots. `public/logos/abdou.jpg` now supplies the
   real mark, and the monogram only survives as the fallback for a null `companyLogoUrl`.
4. **A knowing colour exception.** Official marks keep their own colour — no grayscale, no filter, no
   recolour. This departs from the monochrome identity on purpose; the tile (not the logo) is what
   supplies the consistency.
5. **Tile, not badge.** *Superseded in v7* — the five logos sat in the shared 46px / 12px-radius /
   1px-hairline light tile, inset 6px and `object-fit: contain`. v7 drops the frame entirely for image
   marks and keeps the tile only for monogram avatars.

## v7 revision — borderless logo marks

Every company now carries a real logo, and a mark that *is* an image no longer wears a tile frame.
Nothing else moved: the hero, Sobre, Contato, the footer, the dates, the rail geometry, the seven
cards, the counter, the travel length and the 0.65 dim are the v6 ones.

1. **ABDOU got its logo.** `public/logos/abdou.jpg` — 100 × 100 JPEG, a dark square with the white
   `ABDOU` wordmark — replaces the `AB` monogram on both ABDOU cards and both rail chips. The
   repetition still carries the "same company, two roles" cue; the repeated mark is now an image.
2. **Logo vs avatar is structural, not visual.** The mark element declares `data-kind="logo"` when
   `companyLogoUrl` resolves and `data-kind="avatar"` when it is `null`, and the two rule sets are
   written against that attribute:
   - **logo** — no border, no inset, `object-fit: cover`; the tile's `12px` radius clips the image
     through `overflow: hidden`. No hairline, no visible frame, no light ring.
   - **avatar** — `1px` hairline, light surface `color-mix(#fff 70%, --primary)`, `6px` inset, so a
     text mark reads as a deliberate placeholder rather than a broken image.
   A company added later with a null `companyLogoUrl` therefore gets the bordered avatar with no CSS
   edit. The rail chip follows the same switch at 18 px / 4 px radius.
3. **No crop beyond the radius, no recolour.** `cover` fills the tile edge to edge; the tile radius is
   the only crop. Official colour stays the knowing exception to the monochrome identity.

## v8 revision — the compact header becomes an icon dock

The **expanded header is out of scope**. The full pill, `Baixar CV` and `PT-BR | EN` stay byte-for-byte
as they are; only the docked state (`scrollY > 80`) changes.

1. **Six icons replace the badge, the label and the progress bar.** One real `<a>` per anchored
   section, in document order: `house` → `#top`, `user-round` → `#sobre`, `layers` → `#skills`,
   `folder-open` → `#projetos`, `briefcase` → `#experiencia`, `mail` → `#contato`. Lucide path data is
   inline SVG (20px, `stroke-width: 2`), never an icon font and never a request; `aria-label` is the
   section name and `aria-current="true"` marks the active one. `#skills` and `#projetos` are inert in
   this artefact because those sections are absent — exactly as the expanded nav already behaves.
2. **The progress bar is deleted.** No `[data-dock-progress]`, no `role="progressbar"`, no 96 × 3
   track. The active capsule and the icons carry position.
3. **The pill is the glass element.** `color-mix(surface 52%, transparent)` plus
   `blur(24px) saturate(180%) brightness(1.06)`; the edge is `inset 0 1px 0 rgb(255 255 255 / .28)`
   and the lift is `0 10px 40px rgb(0 0 0 / .18)`. There is **no `border`**. Surface/icon pairs reuse
   the existing per-surface inversion: cream pill + ink icons over dark, ink pill + cream icons over
   cream/green.
4. **One sliding capsule.** A single 44 × 44 capsule behind the active icon moves by
   `translateX(48 × index)` over `420ms cubic-bezier(.34, 1.56, .64, 1)`; fill and glyph invert against
   the pill. Six separate active backgrounds are not used.
5. **The morph is one node.** The same `.nav-pill` animates its measured width/height to 357 × 52 over
   `380ms cubic-bezier(.34, 1.56, .64, 1)`; the nav items and language toggle fade in 120ms; the icons
   cascade (opacity 0→1, `translateY(6px)`, `scale(.82)`) with a **40ms** stagger starting at 160ms.
   The return unwinds in reverse. `Flip` is not needed: no node is swapped or remounted.
6. **Dock-style hover.** Gated to `(hover: hover) and (pointer: fine)`: each glyph scales
   `1 + 0.35 · exp(-(d/72)²)` and lifts up to `3px`, lerped at `0.18` per frame. The hovered name is a
   mono 11px chip **below** the pill (a tooltip above would be clipped by the viewport edge), above the
   page content and absolutely positioned so it never shifts the layout.
7. **Reduced motion and keyboard.** Under `prefers-reduced-motion: reduce` there is no magnify, no
   cascade and no overshoot: the morph is instant, glyphs are static and the icons still navigate.
   Each icon draws a `2px` `currentColor` focus ring inside its 44px target (no new token), and the
   tooltip also appears on `:focus-visible`.

Measured at 1440×900: pill **357 × 52**, `backdrop-filter: blur(24px) saturate(1.8) brightness(1.06)`,
six icon anchors, `documentElement.scrollWidth === innerWidth`.

## v10 revision — the expanded pill adopts the dock's glass

The top state was the last solid surface in the header: a cream pane (`--nav-pill-surface`) carrying
`--nav-idle-text` labels. Past `scrollY 80` the same node became ink glass, so the morph changed
material as well as size. v10 makes the expanded pill wear the dock's recipe, and both states now
share one material.

1. **One material.** `.nav-pill` carries `color-mix(in oklab, --primary-foreground 52%, transparent)`,
   `backdrop-filter: blur(24px) saturate(180%) brightness(1.06)` (plus the `-webkit-` alias),
   `inset 0 1px 0 rgb(255 255 255 / .28)` and `0 10px 40px rgb(0 0 0 / .18)` over the existing
   `999px` radius. **No `border` property** — the edge is the inset highlight. Geometry is untouched:
   `6px` inner padding, `44px` item height, the same four labels and the same sliding indicator.
   `--hdr-pill` resolves to ink on every surface, so the pane no longer flips with the page.
2. **The content inverts**, because a dark pane needs light labels and a cream capsule needs an ink
   glyph:

   | Element | v9 (solid cream pane) | v10 (ink glass pane) |
   |---|---|---|
   | Idle label | `--nav-idle-text`, oklch(0.3 0.01 56) | `--muted-foreground`, oklch(0.709 0.01 56.259) |
   | Active label | `--primary` cream on an ink capsule | `--primary-foreground` ink on a cream capsule |
   | Sliding indicator | `--primary-foreground` (ink) | `--primary` (cream) |

   This is the dock's dark-surface capsule pair exactly (cream capsule + ink glyph), so the indicator
   is the same in both states. `Baixar CV` stays solid green with cream text, the `ms` mark stays bare,
   `PT-BR \| EN` stays bare text with its 1px divider, and the below-`md` header is unchanged.
3. **Contrast is measured, not assumed.** The labels are 15px/700 uppercase, so they are not WCAG
   "large text" and must clear **4.5:1**. The idle label renders `rgb(166 160 155)` over a composited
   glass of `rgb(16 14 14)` (median across the pane) — **7.44:1**, so no tone raise was needed. The
   active pair measures **19.66:1** (ink `rgb(5 5 5)` on cream `rgb(255 252 224)`).
4. **The 80px threshold is colour-continuous.** The docked pane on a dark section now uses the same
   ink recipe (`--dock-surface: --primary-foreground`, `--dock-fg: --primary`, cream hairline) instead
   of the old cream pane, so `background-color` at `scrollY 79` and `scrollY 81` is byte-identical
   (`oklab(0.11492 0 0 / 0.52)`). The morph resizes the glass; it does not recolour it. The cream and
   green dock variants keep their existing tokens.
5. **Measured at 1440×900:** expanded pill `417 × 56`, computed background
   `oklab(0.11492 0.0000002 -0.00001 / 0.52)`, `backdrop-filter: blur(24px) saturate(1.8)
   brightness(1.06)`, `border-width: 0px`, `scrollWidth === innerWidth` (1440). The four item boxes
   measure 83 / 83 / 109 / 130 px with this offline font stack; the spec's 92 / 88 / 108 / 138 assume
   Inter metrics, and no width rule was added or changed.

## v11 revision — hover grows the icon box, not just its glyph

The owner's report was that hovering an icon magnified the glyph but **the spacing between the icons
never grew**. A `transform: scale()` paints outside the layout, so the row cannot widen and a
neighbour cannot move. v11 animates the **box** instead, identically in both header states.

1. **One shared model.** For each item, `d = |pointerX − itemCentreX|`,
   `s = 1 + 0.35 · exp(−(d / 100)²)`, `targetW = baseW · s` and `targetH = baseH · s`. The constants
   are shared by both states: amplitude `0.35`, influence radius `100px`, lift `3px` at the peak.
2. **Layout, not paint.** The real `width` and `height` are written every frame, so the flex row
   widens and pushes its neighbours apart. The glyph or label inside scales with the box
   (`scale(s)`) so the icon reads as magnified rather than padded. A transform on its own can never
   move a sibling.
3. **Lerp.** The current scale and lift approach the target at `0.18` per frame; `mouseleave` sends
   the targets back to `1`, so the return is the same glide with no jump.
4. **Compact pill.** The 44px boxes reach `44 × 1.35 ≈ 59.4px`; the pill's own width (357px base) is
   recomputed from the live boxes, gaps and divider every frame, so it breathes wider and taller
   symmetrically around its centre. The active capsule is re-read from the active icon's
   `offsetLeft` / `offsetTop` / `offsetWidth` / `offsetHeight` every frame instead of a fixed
   `48 × index` translate, because those numbers now change while hovering.
5. **Expanded nav.** The four labelled items run the same model on their rendered base widths: the
   labels spread, the pill widens symmetrically, and the cream indicator follows the hovered item's
   live rect (`translateX` from `offsetLeft`, `width` from `offsetWidth`, height and top from the same
   box). The `ms` wordmark and the `PT-BR \| EN` toggle stay fixed. **Superseded in v12:** the
   expanded capsule now marks the active section — see the v12 revision below.
6. **Reduced motion.** No magnification and no gap growth: the boxes stay at base size, the indicator
   still marks the active section (hover is only a tint), and every control remains usable. A
   mid-session switch releases the row instantly.

Measured at 1440×900: compact pill `357 → 411px`, icon glyph gaps `28 → 35.5px` beside the pointer;
expanded pill `416.8 → 478.6px`, label gaps `36 → 45.1px`, indicator within `0.4px` of the hovered
item, wordmark and toggle moved `0px`.

## v12 revision — the expanded capsule marks the active section, hover is a tint

The owner's report was that the expanded capsule followed the pointer, so the section actually being
read had no marker while anything was hovered — while the compact dock's identical capsule marked the
active section. The same shape meant two different things in the two header states.

1. **One meaning.** The expanded capsule is positioned from the active section: the same
   scroll-derived state the compact dock computes (the last section whose top crossed the viewport
   middle). `hero` → Início, `skills` → Skills, `projetos` → Projetos, `experiencia` and `contato` →
   Experiência; Sobre has no expanded label, so it keeps Início. The dock dispatches the section id
   and the expanded nav listens, so there is one source of truth rather than two observers. The
   `350ms cubic-bezier(.2, .8, .2, 1)` on `transform`/`width` still slides the capsule when the
   section changes during scroll.
2. **Superseded:** `components.navPill.behaviour`. The original said *"hover sets the indicator to the
   hovered item; mouseleave returns the indicator to item 0"*. That is now **superseded**: hover no
   longer moves the capsule at all. The reason is the compact dock — the same cream capsule already
   meant "you are here" there, so the two states had to agree.
3. **Hover is a tint.** Idle labels keep `--muted-foreground` (measured 7.44:1 on the ink glass); the
   hovered label goes to full `--primary` at `150ms`. The active label does **not** brighten — it stays
   ink on its cream capsule, because the capsule already carries the cue. `mouseleave` clears the tint
   and nothing else.
4. **Magnify is unchanged.** The `0.35 / 100px` proximity model still grows the item boxes and the
   pill on hover, and the active item's live `offsetLeft`/`offsetTop` are re-read every frame. Its live
   width/height are adopted while that item itself is under the pointer; a neighbour's magnify cannot
   resize the active capsule, so the capsule measures the same at rest and while hovering any other
   item. At `scrollY 0` the capsule stays at `translateX(6px)` / `83px` whether PROJETOS is hovered or
   not, and it moves to a new item when the active section changes.

## Deltas

| # | Spec key | Current value | Proposed value |
|---|---|---|---|
| 1 | `sections[hero].eyebrow` | absent | **removed in v3** — the hero has no eyebrow. The role line lives in Sobre, not above the name. |
| 2 | `sections[hero].content.displayName` | `"matheus de sousa"` (one string rendered `lowercase`) | unchanged text, **one style**: `--font-sans` 800, lowercase, no serif word and no accent-coloured segment. |
| 3 | `sections[hero].layout.titlePosition` | `absolute, centered, top: calc(50% - 90px)` | centred flex column: title → lead 44px → socials 30px (no eyebrow above). `--hero-title-offset` / `--hero-lead-offset` retired. |
| 4 | `sections[hero].content.titleSize` | `--type-hero-display: clamp(44px, 6.8vw, 140px)` | `clamp(48px, 8.8vw, 168px)` — measured `126.72 px` and `998 px` wide at 1440 (69.3 % of the viewport). Floor raised so mobile never clips. |
| 5 | `sections[hero].content.titleColour` | base `50 % tertiary`, mid `tertiary`, core `primary`; `sousa` forced to full tertiary at rest | base `45 % tertiary`, mid `tertiary`, core `primary`; no per-word exception. The base/mid gap is the whole effect. |
| 6 | `sections[experiencia].layout` | absent (vertical implied by `components.timelineNode`) | `horizontal` — pinned `100svh` stage inside a `scrollHeight ≈ 100svh + travel` wrapper. |
| 7 | `sections[experiencia].entriesPerView` | absent | `2` — entry width `(viewport − 3 × gutter) / 2`, row gap = gutter, so the third entry starts exactly at the right edge at rest. |
| 8 | `sections[experiencia].scrollLength` | absent | ~2 viewports of vertical travel for six entries (`2052 px` at 1440×900; `travel = max(2 × vh, 0.75 × overflow)`). |
| 9 | `sections[experiencia].order` | newest → oldest (`aria-label` "mais recente primeiro") | **oldest → newest** (`fev 2023` → `atual`). Track translate, fill `scaleX`, dot fill and counter all read forward. |
| 10 | `sections[experiencia].heading.layout` | absent (two-column grid, wraps in its column) | single line, `white-space: nowrap` at ≥ 1024px; `--type-section-display-md` unchanged. |
| 11 | `sections[experiencia].heading.meta` | counter only | span `2023 — 2026` above the counter, both mono `--type-mono-tiny` `--muted-on-cream`, right-aligned in the heading row. |
| 12 | `sections[experiencia].hint` | `"a linha se preenche conforme você rola"` | `"role para navegar →"` (the fill is now horizontal and the dot row is the progress instrument). |
| 13 | `components.timelineNode` | vertical: `size 16px`, `2px solid tertiary`, `rail 2px at left 19px`, fill `height 0→100%` | same tokens, horizontal: `16px` dots evenly spaced on a full-width `2px` rail, hollow → filled; fill is `scaleX`. |
| 14 | `sections[experiencia].entry.period` | printed top-right of the entry head (`jun 2026 – atual`) | **removed from the entry.** The period is a label under its rail dot: JetBrains Mono `11px`, uppercase, `--muted-on-cream`, current = full contrast / rest = 45 %. The entry keeps monogram, company, role, description, chips. |
| 15 | `sections[experiencia].rail.label` | absent | one label per dot, `position: absolute; left: i × 100% / 5`, centred, `nowrap`; first and last anchor inward so a long period can never widen the page. Rail box grows `16px → 42px` to carry them. |
| 16 | `sections[experiencia].rail.span` | absent | `"2023 — 2026"` — derived from the six entries (`fev 2023` → `atual`), stated once in the heading row, not per entry. |
| 17 | `animations[experience.timelineFill].params.fill` | `"tertiary, height animated 0% → 100%"` | `"tertiary, scaleX 0 → 1 on the horizontal rail"`. |
| 18 | `animations[experience.timelineFill].params.rail` | `"2px at left 19px, top 10px"` | `"2px, horizontal, inset 8px inside the gutter, above the track"`. |
| 19 | `animations[experience.timelineFill].params.nodes` | `"fill when passed"` | `"dot i fills when entry i becomes current (index = round(progress × 5)); label i is `is-current` at the same index"`. |
| 20 | `animations[experience.timelineFill].implementation` | `"GSAP ScrollTrigger scrub, animate height"` | `"sticky wrapper + scroll progress → translateX on the track and scaleX on the fill"`. Production may keep GSAP; the mockup proves the vanilla equivalent. |
| 21 | `animations[experience.timelineFill].fallback.reducedMotion` | `"rail fully filled"` | `"vertical list, oldest → newest, vertical rail fully filled, dates under the dots in the rail gutter, all six entries visible in flow"`. |
| 22 | `sections[experiencia].entry.reveal` | absent | each entry `opacity 0.65 → 1`, `translateY 16px → 0`, 500ms `ui`; only the current entry is full. Supersedes the v4 `0.45` so the dimmed description clears the 3:1 large-text floor. |
| 23 | `data.experiences[].logo` | absent (`companyLogoUrl: null` on all six) | **superseded in v6/v7** — see rows 35 and 36. The field keeps its name (`companyLogoUrl`) and now holds `public/logos/*.jpg` for **all six** companies. |
| 24 | `sections[contato].minHeight` | absent in the spec; `src/components/sections/section.tsx` `SHELLS[5].minHeight = 'viewport'` | `"content"` — padding 112 / 120, no `min-h-svh`. |
| 25 | `sections[contato].layout` | absent | email + actions on one row (`align-items: flex-end`, wraps below 900px); email keeps the 3px → 5px underline. |
| 26 | `sections[footer].minHeight` | `'content'` (already) | unchanged — recorded so the two shells are explicitly content-height together. |
| 27 | `components.header.top.palette` | `navPillSurface` pill, cream logo, green CV (dark surface only) | palette flips per surface at the top state too: cream pill on dark, ink pill on cream/green, ink CV on both light surfaces, `PT-BR \| EN` separated by a 1px divider and no pill. |
| 28 | `meta.boardReference.landingHeight` | `6672` | re-measure after the revisions (`5275` at 1440×900 pinned; `4682` at 1440 with reduced motion). The number is a board reference, not a build constant. |
| 29 | `data.experiences[].sub` | `string \| absent` — a single optional sub-role on the entry | **replaced by `roles: Array<{ title, employmentType, startDate, endDate, description, tags }>`** — one object per role. The company's own `startDate` / `endDate` / duration are **derived** (earliest role start, latest role end, inclusive-month count) rather than stored: change a role date and the rail and the card follow. The v5 mockup no longer prints a company total; the derivation stays available for the card metadata. |
| 30 | `sections[experiencia].rail.label` / `heading.span` | three shapes mixed: `FEV – MAR 2023`, `2023 – 2025`, `JUN 2026 – ATUAL` | **one grammar everywhere**: `MMM YYYY – MMM YYYY`, uppercase, mono, one line, centred under its dot; the open end reads `ATUAL`. Both ends are always stated — never year-only, never month-only — and the string is derived from the entry's ISO dates. The heading row span becomes `FEV 2023 — ATUAL`. At 1440 the widest label is 123 px in a 237 px slot (min gap 29 px); below 1280 px the two edge labels centre on their dots so the anchored first/last never touch a neighbour, and the dot spacing never changes. |
| 31 | `sections[experiencia].entry.duration` | absent — the period was the only time string | derived per role as an **inclusive month count** and rendered `SET 2024 – SET 2025 · 1 ano 1 mês`: `set 2024 → set 2025` is 13 months, not 12; `jul 2023 → set 2024` is 15 → `1 ano 3 meses`. Nothing is stored as text in the mockup's data. The open role keeps the period alone (`JUN 2026 – ATUAL`, the table's `— (current)`). |
| 32 | `sections[experiencia].entry.split` | one card per company (ABDOU was a single card) | **one card per role.** Both ABDOU cards keep their own company line and the same ABDOU logo (v7 — it was the `AB` monogram in v5). The bond is implicit: no bracket, no group label, no `↑ promoção` chip. On the rail, the repeated ABDOU mark above both dots is the only cue, per row 34. In the reduced-motion fallback no company/total/location line and no spine are added — the two cards simply follow each other. Supersedes the v4 bracket and promotion treatment. |
| 33 | `sections[experiencia].entries` / `scrollLength` | 6 entries; `scrollLength ≈ 2` viewports (`travel = max(2 × vh, 0.75 × overflow)` = `2052 px`) | **7 entries** — the counter reads `01 / 07` … `07 / 07` in the same oldest → newest direction, the rail carries seven dots and the fill still runs `scaleX 0 → 1` across the whole track. Travel is re-proportioned to `max(2 × vh, 0.72 × overflow)` = **`2462 px` = 2.73 viewports** at 1440×900 (up from 2.28), so seven cards stay inside the 2.5–2.8 band. Supersedes row 8. |
| 34 | `sections[experiencia].rail.mark` | absent (v4 carried one shared-company bracket over the two ABDOU dots) | **one chip per dot**, centred on the dot's x above it: 18 × 18 px, 4 px radius, `opacity 0.5` / current `1`. It paints the card's own mark: **six official logos** (superseded in v7 — borderless, edge to edge, no inset) and no monogram glyph anywhere. The repeated ABDOU chip is the company cue; the rail carries no other company text. Supersedes the v4 bracket; supersedes row 23. |
| 35 | `data.experiences[].companyLogoUrl` | `null` on all six entries | **six real assets**, served from the repo: `public/logos/ciandt.jpg`, `public/logos/8figure.jpg`, `public/logos/vello.jpg`, `public/logos/ifsp.jpg`, `public/logos/industrial-service.jpg`, `public/logos/abdou.jpg` (all 100 × 100 JPEG). `companyLogoUrl` points at them for every company — no entry is `null` any more. Local files are mandatory — the CDN URLs are token-signed and expire, and `public/` needs no `remotePatterns` in `next/image`. |
| 36 | `sections[experiencia].entry.logo` | 40 px tile, 12 px radius, 1 px hairline, monogram only | **46 px tile, 12 px radius, no border and no inset** (`data-kind="logo"`), `object-fit: cover`, radius applied through `overflow: hidden`; no filter and **no recolour**. Official colour is a deliberate exception to the monochrome identity; the tile provides the consistency. The **avatar fallback** (`data-kind="avatar"`, a null `companyLogoUrl`) keeps the `1 px` hairline, the light surface `color-mix(#fff 70%, --primary)` and the `6 px` inset. The rail chip follows the same switch at 18 px / 4 px radius. |
| 37 | `components.header.docked.pillContents` | `msBadge` 44 px, `sectionLabel` `{index} · {section}`, `progressBar` 96 × 3, `cvIconButton` 44 px | **six** icon anchors (one per anchored section, document order), a **1 px** hairline and the green CV target. The badge, the label and the progress bar are removed; `aria-label` is the section name and `aria-current="true"` marks the active icon. |
| 38 | `components.header.docked.pill.size` | absent | **357 × 52** at 1440 (44 px hit targets, 20 px glyphs, 4 px gaps, 4 px padding, 1 px divider). Under the 390 px ceiling, so the 40 px fallback is not used. |
| 39 | `components.header.docked.variants[].surface` | solid `navPillSurface` / `ink` pill | `color-mix(in oklab, surface 52%, transparent)` with `blur(24px) saturate(180%) brightness(1.06)`, `inset 0 1px 0 rgb(255 255 255 / .28)` and `0 10px 40px rgb(0 0 0 / .18)`; **no `border`**. The surface/icon pair per theme is unchanged. |
| 40 | `components.header.docked.indicator` | absent (the progress bar carried position) | one 44 × 44 capsule behind the active icon, `translateX(48 × index)` over `420ms cubic-bezier(.34, 1.56, .64, 1)`. The fill mirrors the expanded nav's indicator: on **cream and green** panels `--primary-foreground` (ink) carrying a `--primary` (cream) glyph, on **dark** panels `--primary` (cream) carrying `--primary-foreground` (ink). The name chip below the pill uses the same pair, so it never lands cream-on-cream under a light pane. |
| 41 | `interactionArchitecture.stateTransitions.dockMorph` | `Flip.shared` between nav and dock, 0.38 s, 60 ms stagger | **same-node CSS** width/height transition at **380ms** `cubic-bezier(.34, 1.56, .64, 1)`, nav items and language toggle fade at 120ms, icons cascade at a **40ms** stagger from 160ms. Nothing is swapped or remounted; the return reverses. |
| 42 | `components.header.docked.hover` | absent | **superseded in v11 — see row 44.** Capability-gated proximity magnify `1 + 0.35 · exp(-(d/72)²)`, `translateY(-3px)`, lerped at `0.18`; mono 11px name chip **below** the pill, `z-index` above the pill, absolute so it never shifts layout; also shown on `:focus-visible`. |
| 43 | `components.header.docked.fallback.reducedMotion` | absent | morph is instant, icons static (no magnify, no cascade, no overshoot), tooltip without the rise; the icons still navigate and keep their focus ring. |
| 44 | `components.header.hover.magnify` | row 42 scaled only the 20px glyph inside a fixed 44px anchor, so the row never widened | **shared box model for both states**: `s = 1 + 0.35 · exp(-(d/100)²)`, `targetW = baseW · s`, `targetH = baseH · s`, lift `3px`, lerped at `0.18`/frame. The item's real **`width`/`height`** animate, so the row widens and the gaps open; the glyph/label scales with the box. Compact 44px boxes reach ~59.4px (pill `357 → 411px`); the expanded items grow on their rendered widths (pill `416.8 → 478.6px`). Capsule and indicator are recomputed from the live `offsetLeft`/`offsetTop`/`offsetWidth`/`offsetHeight` every frame. Reduced motion keeps the base box. **v12:** the expanded capsule's position tracks the active item's live offsets; its size stays at the active item's base box unless that item is itself hovered. |
| 45 | `components.navPill.behaviour` | `"hover sets the indicator to the hovered item; mouseleave returns the indicator to item 0"` | **superseded in v12** — the expanded capsule is driven by the active section in both header states (the dock's scroll-derived state); hover only tints the hovered label to full `--primary` over `150ms`, and the active label stays ink on the capsule. Reason: the compact dock already gave the same cream capsule a "you are here" meaning, so the two states had to agree. |

## Notes for the implementation

- **Probe coupling.** Rows 13–21 change what `animations[experience.timelineFill]` means, so any probe
  that asserts `height`/vertical node geometry must change with those rows in the same commit. Nothing
  here is safe to land as a spec-only edit.
- **Dates and a11y.** The rail is `aria-hidden` (it is a progress instrument), so each entry keeps a
  copy of its period in the entry head. In the pinned state that copy is clipped to a 1×1 box — it
  stays in the reading order without painting twice; in the vertical fallback the same element is the
  visible label on the vertical rail. No date exists only inside the decorative rail.
- **No `overflow-x`.** The track is clipped by `.exp-viewport { overflow: hidden }`. The rail labels are
  the one new absolute element that could widen the page, so the first label anchors at the rail start
  and the last one anchors at its end; `scrollWidth === innerWidth` holds from 360 to 1920 px.
- **Order is content, not styling.** Reversing the six `<li>`s was the only source change for row 9; the
  JS still indexes entries 0–5 and counts forward, so no scroll math changed.
- **Dates are data (v4).** Each `<li>` carries only `data-start` / `data-end` (ISO, `data-end` omitted
  on the open role); every visible label and duration is derived at load in `experienceDates()`. No
  duration exists as stored text, so a date edit can never leave a stale count behind — the same
  reason the seven rail chips, dots and labels are generated, not typed.
- **Logos are local assets (v6/v7).** `public/logos/*.jpg` are the source of truth for all six
  companies, and `companyLogoUrl` points at them. Do not point `companyLogoUrl` at `media.licdn.com`:
  those URLs are token-signed and an aged token answers `403 deny-InvalidToken`. Serving from
  `public/` also means `next/image` needs no `remotePatterns` entry and no image proxy.
- **The mockup stays offline.** All six logos are inlined as base64 `data:` URIs in the token block, so
  the artefact still opens with zero external requests; the base64 bytes are declared once and shared by
  the card tile and the rail chip, not duplicated per card.
- **Dock icons are anchors (v8).** Each icon is a real `<a href="#…">` with `aria-label`; the active one
  carries `aria-current="true"` and is recomputed from scroll position (the pinned Experiência wrapper is
  several viewports tall, so the last section whose top crossed the viewport middle is the active one).
  The production dock's `role="progressbar"` and its 96 × 3 track are gone — do not reintroduce them.
- **Copy still open.** The mockup's Sobre paragraph and the email address are provisional: the spec
  carries `[PARÁGRAFO SOBRE VOCÊ]` and `[seu@email.com]`. They must be filled by the owner before the
  implementation is considered content-complete.
- **Scope.** Skills and Projetos stay out of this artefact; the mockup keeps only the five sections
  the revision touches (hero, Sobre, Experiência, Contato, footer) so the pinned section has a real
  scroll rhythm around it.

## Addendum — the rail as a control (v2.1)

The a11y bullet above ("The rail is `aria-hidden` …") is **superseded**. The rail is now a control,
not a progress instrument:

- **It is a labelled `<nav>` of seven `<button type="button">` nodes.** Each name is the company and
  the period (`"Industrial Service, Feb 2023 – Mar 2023"`) and the current node carries
  `aria-current="true"`. The `<ol>` of roles stays the section's content: the rail never repeats a
  title, description, duration or tag, and the cards stay `aria-hidden`.
- **A click is a scroll, not a write.** The stage resolves `progress = index / (cards − 1)` across
  the trigger's own `start`/`end` and scrolls Lenis there (the native jump without the engine).
  Writing `x` or the fill's `scaleX` on click would be overwritten by the scrubbed tween on the next
  frame, so the scrub stays the only scroll-driven writer.
- **Hover and focus preview.** The dot grows by `1.12` and gains a 4px tertiary ring at 18%, the chip
  lifts `-2px` and brightens, the label reaches full ink, and a **separate ghost fill** extends to
  the node at `0.55` opacity — a second element is what keeps the preview out of the scrubbed fill's
  ownership. Everything runs at `160ms`; under reduced motion the ring and colours still change, the
  growth, lift and transitions do not, and the preview lands with no animation.
- **The pointer gate.** Hover is behind `(hover: hover) and (pointer: fine)`; `:focus-visible` is
  ungated, so the keyboard ring exists on every pointer capability and Enter/Space triggers the same
  jump. The seven targets measure at least 44px in both axes.
