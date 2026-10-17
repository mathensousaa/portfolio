# Phase 3 — API Coverage Declaration

**Assessed:** 2026-10-17
**Gate:** `api_coverage_gate`

## Declaration

No external API integration: this phase adds no outbound HTTP surface, no third-party service,
no SDK with a remote endpoint, and no vendor capability to enumerate — it ships client-side motion
infrastructure (a scroll engine, one animation-frame loop, an ease registry, two reveal primitives,
a typed fallback declaration, a physics-count accessor and a flag-gated instrumentation overlay),
and its only new dependency is a client-side scroll-smoothing library that runs entirely in the
browser with no server endpoint, no credential and no network call.

## Why each candidate is not an API surface

| Candidate | Consumer | Endpoint | Credential | Capability matrix |
|---|---|---|---|---|
| `lenis` (core package) | browser only — constructs against `window`, `document` and `matchMedia` in a client leaf | none | none | not applicable: it is a library, not a service |
| `gsap` + its two registered plugins | browser only — module-scope registration mutates an in-process registry | none | none | not applicable |
| `@gsap/react` | browser only — an animation-context hook | none | none | not applicable |
| the `?debug=1` query flag | the same document's own URL, read in an effect | none | none | not applicable: an in-document input, not an API |

Phase 2 owns the milestone's one data surface (the live resume endpoint behind a single
environment switch) and its coverage declaration governs that surface. Phase 3 neither calls it nor
changes it.

## Advisory: assumption-delta architecture check

Fires only on a singular→plural, required→optional, or derived→chosen transition. Assessed:

- **Fallback matrix: singular → plural.** Phase 1 recorded `prefers-reduced-motion: reduce` as one
  binding axis for Phases 3–8 and shipped zero animation. This phase promotes that single axis into a
  **typed declaration of eight systems across four axes**, while implementing exactly one system.
  The now-primary noun is the *system × axis pair*, not the media feature.

  Decision: **add-alongside**. The media feature remains the runtime mechanism the primitives read;
  the matrix is added as a declaration surface beside it rather than replacing it, because six of the
  eight systems belong to later phases and the declaration is what those phases (and the
  accessibility-and-hardening audit) are checked against. Nothing about the existing behaviour is
  demoted — the phase implements the scroll-engine row and the text-system reduced-motion path, and
  declares the rest.

- **Reveal behaviour: derived → chosen.** Phase 1's contract records the reduced-motion axis but
  derives no behaviour from it. This phase *chooses* the behaviour (destroy the engine; mount no
  tween; apply no `from` state; keep the stylesheet override as the belt). That is a first choice
  rather than a change of an existing one, so no transition fires beyond the one recorded above.

- **Tween vocabulary: plural by construction.** The five-name ease registry replaces nothing — the
  repository currently has three ad-hoc raw ease strings inside two components. The registry is the
  single new source; the ad-hoc strings are not migrated by this phase (the loading screen is the
  next phase's rework), so no promote/no-change decision applies here.
