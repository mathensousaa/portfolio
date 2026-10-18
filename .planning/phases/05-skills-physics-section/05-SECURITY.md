---
phase: 05-skills-physics-section
audited: 2026-10-18
asvs_level: 2
block_on: high
threats_total: 39
threats_closed: 34
threats_accepted: 5
threats_open: 0
verdict: SECURED
---

# Phase 5: Skills Physics Section — Security Audit

**Overall verdict: SECURED.** Every declared `mitigate` threat is present in the shipped
tree at the cited `file:line`; every declared `accept` threat is recorded below as an
accepted risk. No `transfer` disposition was declared. No `threat_flag` outside the
register was raised by any SUMMARY.

**Method.** ASVS Level 2 — each mitigation is verified to *address its vector at the
correct boundary*, not merely to exist as text. `block_on: high` (default; no
`asvs_level`/`block_on` key in `.planning/config.json`). The dynamic-import boundary and
the listener lifecycle were traced end-to-end (L3 depth) because they are this phase's
real attack surface.

## Per-Threat Verification

| ID | Category | Severity | Disposition | Verdict | Evidence (`file:line`) |
|----|----------|----------|-------------|---------|------------------------|
| T-5-01 | Tampering | high | mitigate | SECURED | `src/lib/presentation/tiles.ts:144` (`Object.hasOwn(TILE_PRESENTATION, key)`); same guard reused at `src/components/skills/gravity-box.tsx:260` |
| T-5-02 | Tampering | high | mitigate | SECURED | No `dangerouslySetInnerHTML`/`innerHTML`/`set:html` in `src/components/skills/` or `src/components/sections/skills.tsx` (grep: only a doc comment in `tile-icons.ts:11`); labels render as text nodes `skill-tile.tsx:75,77` |
| T-5-03 | Tampering | medium | mitigate | SECURED | Inline styles from sealed table `gravity-box.tsx:1016-1021`; `Math.min(..., 1)` clamp `:123` |
| T-5-04 | Tampering / DoS | medium | mitigate | SECURED | `aria-hidden="true"` + `pointer-events-none` on box svg `gravity-box.tsx:971-974`; floor shadow `:999`; world layer `:1007` |
| T-5-05 | DoS | medium | mitigate | SECURED | `BODY_COUNT = 27` const `skills-constants.ts:104`; seeds `TILE_ORDER.map` `:257`; engine builds `config.seeds.map` `pile-engine.ts:152`; probe asserts `getBodyCount() === 27` from a synthetic config `phase-05-pile.ts:505-508` |
| T-5-06 | Information Disclosure | low | mitigate | SECURED | sr-only list carries `skill.name` / `category.label` only `skills.tsx:101-112`; section never fetches (data via props) |
| T-5-07 | DoS | low | accept | ACCEPTED | Accepted risk — sessionStorage UI boolean; the try/catch pair exists `gravity-box.tsx:757-771` (see Accepted Risks) |
| T-5-SC | Tampering | high | mitigate | SECURED | `05-01` installs nothing; phase install gated by `05-RESEARCH.md:357-374` (OK, `postinstall: null`) |
| T-5-08 | Tampering | high | mitigate | SECURED | `tile-icons.ts:78` (`Object.hasOwn(TILE_ICONS, slug)`); probe clause `phase-05-a11y.ts:334-338` |
| T-5-09 | Tampering | medium | mitigate | SECURED | `tile-icons.ts` path-data only (zero `fill="#`/`http`); rendered `fill="currentColor"` `skill-tile.tsx:68` |
| T-5-10 | Tampering | high | mitigate | SECURED | Same text-node path as T-5-02; pill label as child `category-pills.tsx:82` |
| T-5-11 | Tampering / DoS | medium | mitigate | SECURED | Dim writes raw `style.opacity` with two fixed literals `gravity-box.tsx:905-910`; no `Composite` in leaf code (grep: comments only) |
| T-5-12 | Information Disclosure | low | mitigate | SECURED | sr-only list, proper nouns only `skills.tsx:101-112`; server-rendered |
| T-5-13 | DoS | low | mitigate | SECURED | `flex-wrap` row `category-pills.tsx:58`; `min-h-[var(--touch-target)]` `:74` |
| T-5-33 | DoS | low | mitigate | SECURED | Bounce effect guard + `.revert()` cleanup `gravity-box.tsx:933-950`; single `querySelector('[data-hint]')` `:936`; probe guard-count `phase-05-a11y.ts:439-454` |
| T-5-SC | Tampering | high | accept | ACCEPTED | Accepted risk — `05-02` installs nothing (see Accepted Risks) |
| T-5-14 | Tampering | high | mitigate | SECURED | Package-legitimacy audit OK `05-RESEARCH.md:367-374`; deps present `package.json:59,80` (`matter-js ^0.20.0`, `@types/matter-js ^0.20.2`) |
| T-5-15 | Tampering / DoS | high | mitigate | SECURED | Engine imports `matter-js` + types only `pile-engine.ts:37-38`; no `@/lib/motion`/`@/components`/`providers` (probe `phase-05-pile.ts:135-147`) |
| T-5-16 | DoS | high | mitigate | SECURED | `BODY_COUNT` constant (not payload length) `skills-constants.ts:104,257`; engine `pile-engine.ts:152`; probe `phase-05-pile.ts:483-508` |
| T-5-17 | DoS | medium | mitigate | SECURED | `step(deltaMs)` only, no `Matter.Runner` `pile-engine.ts:188-192`; leaf drives via `gsap.ticker` `gravity-box.tsx:562,570`; probe `phase-05-pile.ts:135-147,657-659` |
| T-5-18 | Tampering | medium | mitigate | SECURED | `MouseConstraint.create` over hand-built mouse `pile-engine.ts:169-184`; `Mouse.create(` absent (probe `phase-05-pile.ts:145`) |
| T-5-19 | Information Disclosure | low | mitigate | SECURED | Engine carries no secret/URL/env/logging — `pile-engine.ts` whole-file read |
| T-5-20 | DoS | low | accept | ACCEPTED | Accepted risk — probe/engine type coupling (see Accepted Risks) |
| T-5-SC | Tampering | high | mitigate | SECURED | Phase's one install behind audit `05-RESEARCH.md:357-374`; no `[SUS]`/`[SLOP]` |
| T-5-21 | Tampering | high | mitigate | SECURED | Single `import('@/lib/physics/pile-engine')` inside `if (shouldLoadEngine({ reducedMotion, viewportPx }))` `gravity-box.tsx:779-787`; probe brace-offset proof `phase-05-pile.ts:576-609` |
| T-5-22 | DoS | high | mitigate | SECURED | Pointer attach/detach pairs `gravity-box.tsx:538-547`; viewport pair `:698-707`; `observer.disconnect()` `:680`; ticker add/remove `:562,570`; `setPhysicsBodyCount(0)` `:572,683`; probe `adds:8 / removes:8` (`phase-05-fallback.ts:317-323`) |
| T-5-23 | Tampering | high | mitigate | SECURED | Effect-local engine, sole dep `[reducedMotion]` `gravity-box.tsx:371-811`; early return under reduce `:375` |
| T-5-24 | Tampering | medium | mitigate | SECURED | `writeTransform` numeric-only `gravity-box.tsx:401-406`; fixed `String(TILE_Z.dragged/rest)` `:485,516`; `tileKeyAt` returns key `:416-420` |
| T-5-25 | DoS | medium | mitigate | SECURED | Read defaults to "already fired" on throw, write only after impulse `gravity-box.tsx:757-771` |
| T-5-26 | Tampering | low | mitigate | SECURED | Pointer path cannot add/remove bodies — no `Composite` in leaf; `MouseConstraint` grabs only `pile-engine.ts:181-184` |
| T-5-27 | DoS | low | mitigate | SECURED | `onEngineResize` recomputes bounds / destroys below 768, never re-drops `gravity-box.tsx:727-734`; `k` write is one `Math.min` `:123` |
| T-5-28 | Information Disclosure | low | mitigate | SECURED | Debug overlay reads one number only `src/components/motion/debug-overlay.tsx:80`; no label/slug/position wired |
| T-5-SC | Tampering | high | accept | ACCEPTED | Accepted risk — `05-04` installs nothing (see Accepted Risks) |
| T-5-29 | Spoofing | high | mitigate | SECURED | Evidence names port + build mode per read and checks a hydration signal `05-RENDERED-EVIDENCE.md:26-41,58-66` |
| T-5-30 | Repudiation | high | mitigate | SECURED | Falsified expectation recorded verbatim with command/diagnosis `05-RENDERED-EVIDENCE.md:684,747` |
| T-5-31 | Information Disclosure | low | mitigate | SECURED | Reads record counts / computed styles / measurements / sessionStorage *presence* only `05-RENDERED-EVIDENCE.md:58-66` |
| T-5-32 | Tampering | medium | mitigate | SECURED | Two-server `.next` hazard stated and obeyed `05-RENDERED-EVIDENCE.md:7-8,34-36` |
| T-5-SC | Tampering | high | accept | ACCEPTED | Accepted risk — `05-05` installs nothing (see Accepted Risks) |

**Counts:** 34 SECURED · 5 ACCEPTED · 0 OPEN · 0 TRANSFERRED.

## Focus-Area Findings

- **Dynamic-import surface (T-5-21, T-5-15).** Exactly one call site, syntactically inside
  the single `shouldLoadEngine` guard; the literal is absent from every other file under
  `src/` (probe clause 13, brace-offset proof). Nothing can force the load in a fallback:
  the whole engine effect returns at `:375` under reduce (no observer is even created), the
  `<768px` branch makes the predicate false, and the no-JS axis has no script. The `.catch`
  leaves the static pile with no retry and no registry write `:783-786`.
- **Listener lifecycle (T-5-22, T-5-33, T-5-27).** All subscriptions are paired in source
  (`addEventListener` 8 / `removeEventListener` 8) and in teardown — pointer pairs, the
  viewport pair, `observer.disconnect()`, the ticker pair, and `setPhysicsBodyCount(0)`. No
  leak path found; no ticker entry survives a Strict-Mode double-invoke or a reduced-motion
  flip (`bounce.revert()`, effect-local engine).
- **`sessionStorage` (T-5-07, T-5-25).** Both the read and the write are `try/catch`-wrapped;
  the read defaults to *already-fired* on throw, and the flag is written only after the
  impulse fires — so a throwing store cannot replay or a non-physics session cannot consume it.
- **SSR inline styles (T-5-03).** Values are numbers from the sealed `TILE_PRESENTATION`
  table plus a clamped measurement; no payload string reaches a style attribute.
- **Visually-hidden list (T-5-06, T-5-12, T-5-04).** Every tile root is `aria-hidden`
  (`skill-tile.tsx:50`) and the world layer too (`gravity-box.tsx:1007`); the sr-only list
  carries all 27 names under six category groups and is server-rendered on every axis.
- **`matter-js` as an unmeasured dependency (T-5-15, D-02).** Genuinely absent from
  `DECLARED_ARTIFACTS` (fixed 5-path list `phase-03-budget.ts:56-62`) and from the closed
  7-entry `IMPORT_ALLOWLIST` (`:76-84`) — grep for `matter` in the budget probe returns
  nothing; the runtime external-specifier line lists 7 specifiers, no `matter-js`.
- **Drag path (CR-01, T-5-24).** `box.setPointerCapture(event.pointerId)` on grab
  `gravity-box.tsx:473` routes an outside release back to the box; the release clamp is in
  matter units `:511` (`THROW_VELOCITY_CAP_MATTER_UNITS` = 20, `skills-constants.ts:236-237`).

## Unregistered Flags

None. Every `05-0*-SUMMARY.md` `## Threat Flags` row is `none-new`, and each maps its
claimed surface back to a declared threat ID. No new attack surface appeared without a
threat mapping.

## Accepted Risks

| Threat ID | Risk | Basis |
|-----------|------|-------|
| T-5-07 | `sessionStorage` impulse flag (DoS on throw) | UI boolean, no identity, no capability; read/write guarded `gravity-box.tsx:757-771` |
| T-5-20 | Probe suite coupled to engine types | Price of a real in-process engine assertion; `npx tsc --noEmit` on the engine is the primary gate |
| T-5-SC (05-02) | npm install surface | Plan installs nothing (`package.json`/lockfile untouched) |
| T-5-SC (05-04) | npm install surface | Plan installs nothing (`package.json`/lockfile untouched) |
| T-5-SC (05-05) | npm install surface | Plan installs nothing; runs existing scripts + an installed devDependency |

The one phase install (`matter-js` + `@types/matter-js`, `05-03`) is `mitigate` and verified
against the recorded package-legitimacy audit (`05-RESEARCH.md:357-374`).

## Open Threats

None. `threats_open: 0` — no blocking-open threat and no non-blocking-open threat.

## SECURITY AUDIT COMPLETE

**Verdict: SECURED** — 34 SECURED · 5 ACCEPTED · 0 OPEN · 0 TRANSFERRED; `threats_open: 0`.
All 34 `mitigate` mitigations are present in the shipped code at the cited lines (ASVS L2);
the 5 `accept` dispositions are recorded above. No implementation file was modified.
