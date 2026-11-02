# Phase 5: Folder-Tab Cards - Context

**Gathered:** 2026-11-02
**Status:** Ready for planning
**Mode:** auto-resolved (no user available — every grey area decided from `ROADMAP.md`, `REQUIREMENTS.md`, `docs/mockup-spec.json`, the shipped card and the measured stack)

<domain>
## Phase Boundary

Every project card must read as **one folder**: a body whose top edge carries a raised, rounded
**tab** inset from the left, the tab carrying that card's own label, and the four folders stacking as
the section scrolls with **every tab still visible at rest**.

In scope: the card's anatomy (`project-card.tsx`), its section-local constants
(`projects-constants.ts`), the four mobile stack offsets and one new tab-height token
(`globals.css`), the spec row (`docs/mockup-spec.json`), and the evidence (one new source probe +
one new rendered reader).

Out of scope: the stack's mechanism (sticky + z-order + the section's one `ScrollTrigger`), the
section shell, the arrow/pill/image leaves, the four variant palettes, any horizontal tab row, any
GSAP or motion-layer change.

</domain>

<decisions>
## Implementation Decisions

### The tab's anatomy
- **D-01: the tab carries the card's number and its name, in a compact title role.** The head row is
  split, not moved: the tab takes the number (`text-eyebrow`, the shipped role) and the name at
  `text-card-title-md` (26→40px), because the shipped `text-card-title-lg` is 60px at 1440 and cannot
  sit in a tab of any sane height. The arrow stays on the card's own surface, in the body's first
  row, right-aligned — it is the link affordance and it must not float over the folder behind.
- **D-02: the tab lives inside the folder's 560px box, at its top, inset from the left by the card's
  own `--project-card-padding-x`.** The body sits under it, keeping `--radius-project-card` on all
  four corners; the tab's two top corners take the existing `--radius-tile` (16px) — no new radius
  token. The notch to the left of the tab is the body's own top-left corner, so the silhouette is a
  folder: a shoulder at the left, the body's top edge 60px lower.
  Consequence: the desktop offsets **do not move** (0 / 130 / 260 / 390 stay), so
  `--project-card-height` (560), `--projects-stack-height` (960), the flow-height calc and the
  recorded pinned composition are all byte-untouched. The 130px band already holds a 60px tab plus
  70px of body.
- **D-03: the tab is 60px tall (`--project-card-tab-height`).** 40px title (leading 1.05 → 42px) with
  18px of padding at 1440; 26px title at 390. It is the one new number the phase adds.
- **D-04: the body's own top padding becomes 12px (`--project-card-body-padding-top`); its bottom
  padding stays 36px.** The tab already provides the folder's top rhythm, and the body's first row
  (the 48px arrow) has to stay inside the 66px of body the next folder leaves visible at rest —
  12 + 48 = 60 ≤ 66. With the shipped 36px the arrow's bottom would sit 18px under the folder in
  front. The render read measures the arrow's rect against the next folder's top so this is
  falsifiable.
- **D-05: the four variants keep their `(surface, title)` pairs.** The tab paints the variant's
  `surface` and its label the variant's `title`; the body paints the same `surface` and keeps `body`.
  Nothing about the palette moves; the cream variants' tab label is the shipped title-on-surface pair
  and the render read measures its ratio rather than asserting it from the constants.

### The stack
- **D-06: the desktop offsets stay exactly as shipped (0 / 130 / 260 / 390).** A folder whose tab is
  *inside* its band needs no extra room; the band's 130px is 60px of tab + 70px of body, and the
  folder in front starts 130px below, so no tab can be covered. This is the literal reading of the
  hard constraint "the same sticky behaviour, z-order and offsets".
- **D-07: the four mobile offsets move to 88 / 148 / 208 / 268 — one tab height apart.** Below `lg`
  the shipped offsets are 88 / 98 / 108 / 118 (10px apart), so at rest each folder left a 10px
  sliver: a 60px tab would be 50px covered by the folder in front. The first offset (88, just below
  the 78px fixed header) is kept and the three steps become the tab's height, so every tab is fully
  visible and the front folder still shows 476px of body at 390 (268 + 560 = 828 ≤ 844). Only the
  offsets' values move, and only to the tab's height.
- **D-08: the stack's mechanism is untouched.** Same `sticky`, same z ladder, same one
  `ScrollTrigger`, same `PROJECT_CARD_RESET_CLASS`, same shadow on the rising cards. The tab is a
  static child: no tween, no new trigger, no `requestAnimationFrame`, `src/lib/motion/tokens.ts`
  gains nothing.

### The contract
- **D-09: the card stays one link target with no new focusable node.** The tab is a `<div>` with a
  `<p>` number and a `<p>` name — no heading, no `<a>`, no `<button>`, no `tabIndex`. The arrow is the
  same single `CardArrow` mount, in the body's first row.
- **D-10: `docs/mockup-spec.json` gains `components.projectCard.tab`** (`height`, `radius`,
  `inset`, `carries`) and `projects.cardStack.params.mobileOffsets`, and its `padding`/`header` rows
  are re-expressed for the new anatomy — in the same commit as the code. The spec's desktop `offsets`
  row is unchanged, which is what keeps `phase-06-projects.ts`'s geometry clause honest instead of
  circular.

### Evidence
- **D-11: one new source probe `scripts/probe/phase-folder.ts` (label `folder`)** — the tab's
  presence and position in the source, the surface's two carriers and the root's none, the label
  inside the tab, the one-arrow/no-focusable counts, the mobile offsets' exact arithmetic, the
  desktop offsets' immobility and the reset class verbatim. The label is `folder`, not a second
  `projects`/`a11y`: the suite already owns those and a duplicate label makes a failure ambiguous.
- **D-12: one new rendered reader `scripts/probe/render-reads-folder.cjs`** — at 1440 and at 390, in
  the assembled rest state: each tab's box and text, `tab.bottom <= nextCard.top`, the body's top at
  the tab's bottom, the pinned positions, the arrow's visibility, the link/focusable count per card
  and the measured contrast of every variant's tab label. It is run against the pre-change tree first
  and its failure is the RED baseline.
- **D-13: no existing probe clause is weakened.** `phase-06-projects.ts`'s geometry clause keeps
  comparing the CSS offsets to the spec's offsets (which do not move); the new probe adds the
  mobile offsets, which no clause covered before. Any clause that has to be re-expressed is named in
  the plan and in the report with what replaced it.

</decisions>

<canonical_refs>
## Canonical References

### Phase contract
- `.planning/ROADMAP.md` § "Phase 5: Folder-Tab Cards" — the goal and the five success criteria that
  gate the phase.
- `.planning/REQUIREMENTS.md` § "Folder-Tab Cards" — V12-FOLDER-01…04, each with its observable and
  its proof.
- `.planning/REQUIREMENTS.md` § "Milestone v1.2" header / `.planning/ROADMAP.md` § "Milestone v1.2" —
  the owner's reference: "a folder body with a raised tab on its top edge carrying the card's label,
  the cards stacking so each successive folder sits over the last".

### The shipped card and the stack
- `src/components/projects/project-card.tsx` — the `cva` card, the head row and the body row.
- `src/components/projects/projects-constants.ts` — `PROJECT_CARD_VARIANTS`, the sticky/top/z class
  maps, `PROJECT_CARD_HEIGHT_CLASS`, `PROJECT_CARD_RESET_CLASS`, `PROJECT_CARD_SHADOW_CLASS`.
- `src/components/projects/project-stack.tsx` — the section's one client leaf; its header records why
  the container's flow height is `4 × 560` and why no ancestor may clip.
- `src/components/sections/projects.tsx` — the section shell and the four card mounts.
- `src/components/projects/card-arrow.tsx` — the one link/span affordance.
- `src/components/projects/project-image-slot.tsx` — the image slot and its tinted placeholder.
- `src/globals.css` § `:root` — `--radius-project-card`, `--radius-tile`, `--project-card-*`
  (height, count, padding, gap, offsets, mobile offsets), `--shadow-project-card`.
- `docs/mockup-spec.json` — `components.projectCard`, `data.projectCards`,
  `animations['projects.cardStack']`.

### Evidence
- `scripts/probe/phase-06-projects.ts` — the card contract: the spec-backed geometry, the closed
  variant map, the trigger budget, the no-clip/no-min-width rules.
- `scripts/probe/phase-06-a11y.ts` — the decorative layers, the focus floor and the colour
  prohibitions the card participates in.
- `scripts/probe/render-reads-light.cjs` — the browser-reader shape this phase's reader follows
  (`READ_BASE`, `READ_ONLY`, settle loops, the committed JSON).
- `.planning/phases/04-one-pointer-light/04-RENDERED-EVIDENCE.md` — the evidence table format.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- The `Card` primitive from `@/components/ui/card` stays the card's root — composed through `cn`,
  never forked; its radius/padding/gap are already overridden by the card's own values.
- `PROJECT_CARD_VARIANTS[v].surface` / `.title` / `.body` / `.tint` are the palette's only handles;
  the tab reuses `surface` and `title`, so the variant map does not grow.
- `PROJECT_CARD_TOP_CLASS`, `PROJECT_CARD_Z_CLASS`, `PROJECT_CARD_STICKY_CLASS`,
  `PROJECT_CARD_RESET_CLASS`, `PROJECT_CARD_HEIGHT_CLASS` are already the stack's whole mechanism.

### Established Patterns
- Section-local values live in `projects-constants.ts` (never `src/lib/motion/tokens.ts`, which is
  byte-budgeted); CSS custom properties live in `globals.css`'s `:root` and are mirrored in
  `docs/mockup-spec.json`, which probes compare at run time.
- A DOM contract is an attribute (`data-project-card`, `data-card-pill`, …), and the leaf queries it.
- Probes read files as **text** and never import a React leaf; the one module they require is
  directive-free and runtime-import-free.

### Integration Points
- `project-card.tsx` is rendered by the Server Component `projects.tsx` and passed to
  `ProjectStack` as `children`, so the tab adds nothing to the client module graph.
- The hover rules key on `[data-project-card]` and its `[data-card-*]` children, so the tab and the
  body inherit the shipped lift with no new selector.
- The sticky/`top`/`z` classes must stay on the **root**, because `position: sticky` is meaningless on
  a child of a transparent static box and the probe asserts the root's class set.

</code_context>

<specifics>
## Specific Ideas

- The owner's words: "queria que os cards fossem como se fosse uma pastinha… ele tem aquela
  rebarbinha em cima" — a folder with its little flap on top, each flap showing above the folder in
  front.
- The notch matters: the tab is *inset* from the left, so the body's own rounded top-left corner
  shows to the left of the tab. A full-width strip would read as a header bar, not a folder.
- "Every tab still visible at rest" is the phase's sharpest claim, and it is the one the rendered
  read must show at both 1440 and 390.

</specifics>

<deferred>
## Deferred Ideas

- A horizontal tab row / tabbed navigation between projects — explicitly not this phase ("it is not a
  horizontal tab row").
- Making the mobile stack show more than the front folder's tab strip — a mobile reading-density
  question, not this phase's.
- Restoring the cards' own sticky travel (the recorded Phase 8 regression, `08-RENDERED-EVIDENCE.md`
  M-4d) — still a handoff-mechanism change, still deferred.

</deferred>

---

*Phase: 5-Folder-Tab Cards*
*Context gathered: 2026-11-02*
