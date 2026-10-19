---
phase: 07-header-i18n-metadata
audited: 2026-10-19T05:00:00Z
status: secured
asvs_level: 1
block_on: high
threats_total: 30
threats_closed: 27
threats_accepted: 3
threats_open: 0
verdict: SECURED
---

# Phase 7: Header, i18n & Metadata — Security Audit

**Phase goal:** A header that reads the page — top nav that morphs into a docked pill with
active-section tracking — plus locale-complete copy and correct per-locale metadata.

**Verdict:** `SECURED` — every declared `mitigate` threat's mechanism is present in the
implemented code at the cited boundary; the three `accept` threats carry a recorded rationale
below. `threats_open: 0`.

**Register:** five `<threat_model>` blocks (`security_asvs_level="1"`, `security_block_on="high"`),
29 numbered rows `T-7-01`…`T-7-29` plus the reserved `T-7-SC` row repeated in all five plans.
Severity order `critical > high > medium > low`; `block_on: high`, so only high/critical open
threats would block. There are none.

## Threat Verification

| Threat ID | Category | Severity | Disposition | Verdict | Evidence (implemented mechanism) |
|-----------|----------|----------|-------------|---------|----------------------------------|
| T-7-01 | Tampering | low | mitigate | SECURED | `navbar-link.tsx:137` `href={item.href}`; `header-constants.ts:16-19` re-exports the frozen `NAV_ITEMS` (`nav.ts:35` `as const satisfies NavItem[]`); the handler (`navbar-link.tsx:104-120`) reads only `item.href` — no `location`, no `searchParams`; no `dangerouslySetInnerHTML` in the file |
| T-7-02 | Tampering | low | mitigate | SECURED | `navbar-link.tsx:96-102` id = `` `${href.slice(1)}${ANCHOR_HEADING_SUFFIX}` `` from a constant href, lookup via `document.getElementById(id)` (never `querySelector`), with `if (!node) return`; probe `phase-07-header.ts:399` asserts the `getElementById` + null-guard form |
| T-7-03 | Information Disclosure | low | accept | ACCEPTED | Accepted: every value is a closed-union literal. `use-active-section.ts:124-126` narrows `data-bg` through `SECTION_BG_VALUES`; `:133` writes `data-active` as the literals `'true'`/`'false'`; `:138` writes `--p` as `String(number)`. No free-form value can reach an attribute |
| T-7-04 | Tampering | low | mitigate | SECURED | `dock-constants.ts:64-75` `DOCK_THEMES` writes only `var(--…)` semantic tokens; `dock.tsx` (read whole) contains zero hex/oklch literals. Probe `phase-07-dock.ts` asserts the named-token class strings |
| T-7-05 | Tampering | medium | mitigate | SECURED | `dock.tsx:133-137` spreads `DOCK_THEME_TWEEN`; that object is declared at `dock-constants.ts:104-107` in a file with **no `gsap.*(` call**, so the call's own keys reduce to `duration`/`ease` — both on `phase-03-props.ts`'s allowlist. Probe log: `tweenKeys ["duration","ease"]` |
| T-7-06 | Denial of Service | low | mitigate | SECURED | `navbar-link.tsx:100` `if (!node) return` before `focus()`; `:116` kills the pending `gsap.delayedCall` on re-click; `:122-127` kills it on unmount |
| T-7-07 | Tampering | low | mitigate | SECURED | `tokens.ts:48` `anchors: { offset: LENIS_ANCHOR_OFFSET, duration: LENIS_ANCHOR_DURATION }` — no `easing` function, no `onComplete`; option surface unchanged in kind |
| T-7-08 | Tampering | low | mitigate | SECURED | `use-active-section.ts:123-127` `resolveBg` narrows through `SECTION_BG_VALUES` via literal `.find`, then `:137` writes it as an attribute value only (`setAttribute(THEME_ATTR, nextBg)`) — never into a class name |
| T-7-09 | Tampering | low | mitigate | SECURED | `use-active-section.ts:98` roots = `DOCK_SECTIONS.map((e) => document.getElementById(e.anchor.slice(1)))` from a module constant; `:160-161` `if (!root) continue` — an absent element is skipped, so `observe(null)` cannot throw; no interpolated `querySelector` |
| T-7-10 | Denial of Service | medium | mitigate | SECURED | `use-scroll-progress.ts:59-64` compares the crossing boolean against `docked.current` and writes only on change; `:43,67` registers the listener with `SCROLL_LISTENER_OPTIONS = { passive: true }` |
| T-7-11 | Denial of Service | medium | mitigate | SECURED | `use-active-section.ts:167-169` `disconnect()` inside the callback when `!root.isConnected`, **and** `:193` `observers.forEach((o) => o.disconnect())` in cleanup — probe `phase-07-dock.ts:674` asserts count ≥ 2 (`disconnects 2`) |
| T-7-12 | Tampering | medium | mitigate | SECURED | Same spread shape as T-7-05; the extracted key set is a subset of the two allowlists (`tweenKeys ["duration","ease"]`), so a literal colour key cannot pass |
| T-7-13 | Information Disclosure | low | accept | ACCEPTED | Accepted: the tween fires at most once per section change (`dock.tsx:130` change guard, `appliedTheme` ref) — at most six times over a full pass, no per-frame scroll trace |
| T-7-14 | Tampering | **high** | mitigate | SECURED | `metadata.ts:56-73` `canonicalUrl()`/`alternateLanguages()` build from `SITE_ORIGIN` (`:29`) + `LOCALES`/`DEFAULT_LOCALE` and read no request value; `layout.tsx:88-98` uses them; no `headers()`/`next/headers` reference. Probe log: `origin https://matheusousa.dev … xdefault https://matheusousa.dev/pt-BR` |
| T-7-15 | Information Disclosure | **high** | mitigate | SECURED | `opengraph-image.tsx:51-101` awaits `params` but interpolates **no** `params` value; renders only module constants (`SITE_NAME`, `SITE_ROLE`, the `ms` mark); no `searchParams`. Probe `phase-07-metadata.ts:232` asserts `searchParams` absent (`searchParams 0`); `layout.tsx:134` gates the locale with `hasLocale` |
| T-7-16 | Tampering | **high** | mitigate | SECURED | `layout.tsx:148` is the layout's **only** `dangerouslySetInnerHTML`, over the module-level `ENTRANCE_GATE_SCRIPT` (`:65`) whose only interpolation is the build-time numeric `ENTRANCE_GATE_SAFETY_MS`. Probe `phase-07-metadata.ts:195-196` asserts the count is exactly 1 (`sinks 1`) |
| T-7-17 | Information Disclosure | medium | mitigate | SECURED | `opengraph-image.tsx:80-97` renders exactly three facts (`ms`, `SITE_NAME`, `SITE_ROLE`) — no `Profile` field, no email, no phone. Probe asserts no `Profile` reference (`facts 6`) |
| T-7-18 | Tampering | **high** | mitigate | SECURED | `error.tsx` (read whole) carries **zero** import statements; `git diff 2a0bfd1 HEAD -- scripts/probe/phase-02-boundary.ts` is empty (unamended). Probe `phase-07-i18n.ts:336,344-347` asserts the zero-import count, the three-literal residual and the pin's unamended state (`boundaryLiterals 3 boundaryImports 0`) |
| T-7-19 | Spoofing | medium | mitigate | SECURED | `opengraph-image.tsx` renders no `<img>`; `next.config.ts` (read whole) declares no `images.remotePatterns`; `phase-04-about.ts` is byte-unamended (git diff empty). Probe `phase-07-metadata.ts:236-240` re-asserts the ban (`remotePatterns 0`) |
| T-7-20 | Denial of Service | low | mitigate | SECURED | `opengraph-image.tsx:85-97` description node carries `maxWidth: 900`, `textAlign: 'center'` and **no fixed `width`**, so a long localized string wraps inside the 1200×630 canvas |
| T-7-21 | Tampering | medium | mitigate | SECURED¹ | `download-cv-button.tsx:60-71` and `dock.tsx:182-190` are real `<a href download>` with **no `target`**; `src/hooks/use-cv-download.ts` unchanged. See ¹ below |
| T-7-22 | Tampering | low | mitigate | SECURED | `download-cv-button.tsx:66` composes `buttonVariants({ variant: 'tertiary' })`; the file has no hex/oklch literal. Probe `phase-07-header.ts:802-825` counts `variant="tertiary"` exactly once and bare `bg-tertiary` exactly once (in `dock.tsx`) |
| T-7-23 | Denial of Service | low | mitigate | SECURED | `magnetic-button.tsx:99-105` removes both `pointermove` and `pointerleave` in the effect cleanup and kills the release tween; listeners attach only when `enabled` (`:73-77`); exactly one `matchMedia` (`:66`) |
| T-7-24 | Spoofing | low | accept | ACCEPTED | Accepted: `useIsMobile()` reads `(max-width: 767px)` and the hover is separately gated on `NAV_HOVER_QUERY` (`header-constants.ts:135`); a spoofed capability would only show an indicator with no input to drive it |
| T-7-25 | Information Disclosure | low | mitigate | SECURED | `magnetic-button.tsx` renders no dashed circle, no cream dot and no SVG (read whole). Probe asserts `border-dashed`/`rounded-full`/`<svg` return zero hits in the file |
| T-7-26 | Repudiation | **high** | mitigate | SECURED | `07-RENDERED-EVIDENCE.md` frontmatter names the process hazard (port + build mode), each read names its port, and the file carries `## Falsified expectation` (`:38`) and `## Falsified expectations` (`:347`) |
| T-7-27 | Repudiation | medium | mitigate | SECURED | `WINDOWS.md` frontmatter `open_count 6 / waived_count 1 / fixed_count 12 / total_count 19` sums correctly (6+1+12=19); entry 16 `fixed` with content reason, entry 4 `open` with the held-open disposition and the named escalation |
| T-7-28 | Information Disclosure | low | mitigate | SECURED | The reads run against a localhost production server on named ports (e.g. `3801`, `3957`) and fetch only that server's own documents/PNGs; no external host is contacted |
| T-7-29 | Tampering | medium | mitigate | SECURED | `07-RENDERED-EVIDENCE.md` carries the UI-consideration coverage ledger (`:396`, **46 rows**, ≥40) and the C1–C15 evidence table (`:460`, **15 rows**), each row naming a carrier or a restated dismissal reason |
| T-7-SC | Tampering | **high** | mitigate | SECURED | All five plans install nothing: `git log -- package.json package-lock.json` shows the last touch at `0e24375` (phase 05-03); the phase's 30 commits touch neither, and 07-05 changes no source file. No `[ASSUMED]`/`[SUS]` package exists |

¹ **T-7-21 evidence caveat (not an open threat).** The row cites "`phase-07-header.ts` asserts
`_blank` is absent", but no such clause exists in that probe (`grep -ni 'blank' scripts/probe/phase-07-*.ts`
returns nothing). The **mitigation itself is present and verified by direct code reading** — neither CV
anchor carries a `target` (or a `rel`), so no new browsing context opens — and `REVIEW.md`'s
"Verified clean" section independently confirms "No `target` on either CV anchor (tabnabbing surface
closed)". The verdict stands `SECURED`; the plan's *probe-citation* is inaccurate, recorded here so the
gap is legible rather than silent. The `download` attribute is present on both anchors
(`download-cv-button.tsx:63`, `dock.tsx:185`).

## Accepted Risks

The three `accept` dispositions are recorded here as the phase's accepted-risk log, each with the
rationale the plan gives rather than left unexamined:

- **T-7-03** (Information Disclosure, low) — every `data-*`/`--p` value written from section data is a
  closed-union literal resolved through a literal lookup; no attribute can carry a free-form value.
- **T-7-13** (Information Disclosure, low) — the theme tween is change-guarded and fires at most six
  times over a full pass, so no per-frame scroll signal is exposed.
- **T-7-24** (Spoofing, low) — the `md+` capability read is `matchMedia`-based and the hover is
  independently gated on `NAV_HOVER_QUERY`; a spoofed capability yields an undriven indicator only.

## Unregistered Flags

None. No `07-0*-SUMMARY.md` carries a `## Threat Flags` section, so no new attack surface was declared
by the executor. The one evidence discrepancy (T-7-21's absent probe clause) is a citation inaccuracy,
not new attack surface, and is recorded in the caveat above.

## Open Threats

None. `threats_open: 0` — no `mitigate` mechanism is absent and no accepted risk is unrecorded.

## Method Notes

- ASVS L1 depth: each mitigation was located in the file the plan cites and matched against the
  threat's own vector; the high-severity rows (T-7-14/15/16/18/26) were additionally traced to the
  boundary (builder → layout, constant → canvas, sink count, boundary imports, evidence record).
- Every declared `mitigate` verdict rests on a code match, not on the probe's log line; where a probe
  is cited as the evidence carrier it was read to confirm the clause exists (the single exception is
  T-7-21, above).
- Implementation files were not modified. This audit writes only this report.
