# Phase 4: One Pointer Light - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-02
**Phase:** 04-one-pointer-light
**Areas discussed:** Which light continues, The field's element, The extent's expression, How the gate
resolves, What stays untouched, One mount / one listener, Fallbacks, Probe design, Rendered evidence
form, Spec row disposition

---

## Which light continues

The owner says the mouse "ilumina por onde ele passa" and that it must be one animation across hero and
Sobre. Two lights exist in the hero today: the title's mask and a 520 px surface wash.

| Option | Description | Selected |
|--------|-------------|----------|
| The surface wash | It is already the hero's surface light, it is one element, and it is the only light that has any meaning where Sobre has no title | ✓ |
| The title mask | Sobre has no masked title; extending it would be a second title treatment or a light with nothing to light | |
| Both, as one new field element | A new element would duplicate a wash that already exists, and on the hero the two would stack (double brightness, then a dip where the old one stops) | |

**User's choice:** none — the owner was unavailable; the phase prompt's boundary states the rule ("the
title mask is a hero thing… Sobre's effect is the light on the surrounding surface").
**Notes:** Recorded as D-01/D-07.

---

## The field's element

| Option | Description | Selected |
|--------|-------------|----------|
| The existing `[data-slot="cursor-glow"]` node | Already pointer-driven, already inside the one `z-80` layer, already `aria-hidden` + `pointer-events-none`, already `fixed` in viewport space | ✓ |
| A new decorative leaf over the pair | A second 520 px wash with its own listener or its own reader of the same stream; two owners of one light | |
| A wrapper element around the two `<section>`s | Fights the `-56px` overlap and the shells' z-index stack, and changes the page's DOM for a boolean | |

**User's choice:** none. **Notes:** A `fixed` viewport-space element spans both shells by construction,
so "one tracked element spanning both shells" needs no wrapper. Recorded as D-04/D-06.

---

## The extent's expression

| Option | Description | Selected |
|--------|-------------|----------|
| One `data-light-pair` container in `page.tsx` around the two leading `<Section>`s | The pair is one element, its layout box spans the handoff band, and the fact is declared where the pair exists; derived from the spec's leading `dark, dark` run | ✓ |
| A `field: 'light'` marker on two `SHELLS` rows, rendered `data-light-pair` | Measured: during the handoff the hero shrinks and lifts while Sobre rises, so a band of body background (`101px` at `scrollY 750`) sits between the two shells — the pointer's target there is neither shell, so the light blinks in the band | |
| The two shell ids (`#top`, `#sobre`) | Ids are the nav's anchors, not a statement about surfaces; a new shell would have to remember the list | |
| `[data-bg='dark']` | Also matches Projetos and the footer, which are not adjacent to the hero | |
| A per-frame rect test against the pair's union | A hit-test per frame for a value that changes once per crossing | |

**User's choice:** none. **Notes:** The geometry read is what decided the shape: layout boxes are
contiguous while both shells are transformed, so the container covers the band the shells leave. The
probe re-derives the pair from `pageArchitecture.backgroundSequence` at run time. Recorded as D-02.

---

## How the gate resolves

| Option | Description | Selected |
|--------|-------------|----------|
| Ancestry on the existing delegated `pointerover`/`pointerout` pair | The flag does not change at the hero→Sobre boundary at all; one DOM walk per event | ✓ |
| A per-frame rect test against the pair's union | A hit-test per frame, for a value that changes once per boundary crossing | |
| A `scroll` listener comparing the boundary to the viewport | A second source of truth for a position the pointer already carries | |

**User's choice:** none. **Notes:** Crossing the internal boundary fires `pointerout` on a hero node
(still inside the pair) and `pointerover` on a Sobre node (still inside), so no flip can happen there.
Recorded as D-03.

---

## What stays untouched

| Option | Description | Selected |
|--------|-------------|----------|
| The title mask, the choreography, the tokens, the budget | The phase is one predicate; the mask's `mousemove on hero` trigger is the spec's own scope | ✓ |
| Extend the mask's listener to the pair | Two listeners for the light and a mask that tracks over Skills and Projetos; the Phase-4 record already rejected the document-wide variant | |
| Spend the 62-byte motion headroom on a shared pointer module | A refactor of a Phase-8 file for an unobservable gain | |

**User's choice:** none. Recorded as D-05/D-07/D-08.

---

## One mount / one listener

| Option | Description | Selected |
|--------|-------------|----------|
| Inherit the cursor's mount and its one `pointermove` | The field adds zero elements, mounts, listeners, ticker entries and tokens | ✓ |
| Mount the field on its own with its own listener | Would be the second listener the requirement forbids, and a second owner of the same wash | |

**User's choice:** none. **Notes:** The requirement's observable is "one tracked element, no duplicate
on the second section"; a count of `pointermove` registrations across `src/` stays at 2 (the field's one
delegated stream + the title mask's own) — the number the tree already had. Recorded as D-04.

---

## Fallbacks

| Option | Description | Selected |
|--------|-------------|----------|
| Inherit the cursor's three gates | Pointer query, reduced motion, low-end FPS — unchanged; the field has been part of the cursor layer since Phase 8 | ✓ |
| Give the field its own gate that ignores the FPS floor | A new fallback axis for a light that has never had one, and a field that behaves differently from its own layer | |

**User's choice:** none. **Notes:** Touch keeps the title's drift; reduce attaches no listener and
paints the base layer cream. Recorded as D-09/D-10/D-11.

---

## Probe design

| Option | Description | Selected |
|--------|-------------|----------|
| One source probe for the mechanism + one rendered read for continuity | The source clause pins the marker, the ancestry, the one node and the one mount; the read samples opacity and transform per pointer step | ✓ |
| Source probe only | Cannot see a dip: the shipped tree had one element and one listener already, and still dipped | |
| Rendered read only | Cannot pin the mechanism, so a regression could pass by accident of geometry | |

**User's choice:** none. **Notes:** `phase-04-light.ts`, label `light`, appended to `run.cjs` (40 → 41).
Recorded as D-12.

---

## Rendered evidence form

| Option | Description | Selected |
|--------|-------------|----------|
| A committed `render-reads-light.cjs` writing a JSON read, run pre-fix and post-fix | The RED baseline is the same pointer path on the pre-fix build; re-runnable from a clean clone | ✓ |
| Only the post-fix read | The phase's discriminating measurement would be unrecorded | |

**User's choice:** none. Recorded as D-13.

---

## Spec row disposition

| Option | Description | Selected |
|--------|-------------|----------|
| Add `params.scope` to `animations[hero.glowCursor]` | States the extent; `size`/`background`/offset unchanged, which is what the two existing probes compare | ✓ |
| Leave the spec | The row would describe a hero-only wash the code no longer scopes to the hero | |
| Rename the row's id | Would break two probes' `find(row.id === 'hero.glowCursor')` for a cosmetic gain | |

**User's choice:** none. Recorded as D-14.

---

## the agent's Discretion

The owner was unavailable for the whole discussion. Every grey area above was resolved from
`ROADMAP.md` § Phase 4, `REQUIREMENTS.md` `V12-LIGHT-01/02`, the owner's recorded words and the code —
each recorded as a numbered decision in `04-CONTEXT.md`.
