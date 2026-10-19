---
phase: 06-projetos-experi-ncia-contato
audited: 2026-10-18
asvs_level: 1
block_on: high
verdict: SECURED
threats_total: 30
threats_closed: 29
threats_open: 0
threats_open_non_blocking: 1
---

# Phase 6: Projetos, Experiência & Contato — Security Audit

**Audited:** 2026-10-18
**ASVS Level:** 1 (mitigation PRESENT in the cited file, grep-level)
**Block threshold:** `high` (only `high` / `critical` open threats block)
**Verdict:** `SECURED` — every declared `mitigate` threat is present in the implemented
code; every `accept` threat carries its recorded rationale. One declared mitigation
(T-6-13) is **below** the block threshold and is recorded as an open, non-blocking item.

The register is the union of the five plans' `<threat_model>` blocks. Threat IDs
`T-6-01`…`T-6-05`, `T-6-08`…`T-6-31` and the reserved `T-6-SC` row are declared across
the five plans. `T-6-06` and `T-6-07` appear only in `06-RESEARCH.md`'s threat sketch and
were **not carried into any plan's `<threat_model>`** — they are not declared threats and
were not invented here.

## Threat Verification

| Threat ID | Category | Severity | Disposition | Verdict | Evidence (`file:line`) |
|-----------|----------|----------|-------------|---------|------------------------|
| T-6-01 | Tampering / Elevation | high | mitigate | CLOSED | `src/lib/presentation/project-links.ts:22-26` — `servableProjectUrl` rejects `null`, rejects `//` (protocol-relative, the WR-04 fix), accepts only `https:` / `/`; `src/components/projects/card-arrow.tsx:24,26-41` — `href` is the guarded value, a `null` result renders a `<span>` with no `href` |
| T-6-02 | Tampering / Elevation | high | mitigate | CLOSED | `src/components/sections/contact.tsx:92-101` — the two outline anchors' `href` and labels come only from `visibleSocialLinks(socialLinks)`; `src/lib/presentation/social-links.ts:22` filters `https:` / `mailto:` |
| T-6-03 | Tampering | high | mitigate | CLOSED | `src/components/sections/contact.tsx:74,78` — `href={\`mailto:${email}\`}` is a literal scheme prefix; the address is a **text node**; no `dangerouslySetInnerHTML` in the contact tree |
| T-6-04 | Denial of Service | high | mitigate | CLOSED | `src/components/projects/project-image-slot.tsx:46-47,63` — `isServable = !imageUrl \|\| imageUrl.startsWith('//') ? false : imageUrl.startsWith('/')`; `<Image>` mounts only when `imageUrl && !failed && isServable`, so a remote/`//host` `src` never reaches `next/image` |
| T-6-05 | Tampering | medium | mitigate | CLOSED | `src/components/projects/project-image-slot.tsx:59` — placeholder label is a `<span>{placeholderLabel}</span>` text node; `dangerouslySetInnerHTML` / `innerHTML` appear zero times in the projects tree |
| T-6-08 | — | low | accept | ACCEPTED | `src/components/sections/back-to-top.tsx:41` — `lenis.scrollTo(BACK_TO_TOP.target, …)` takes a numeric target (`footer-constants` `target = 0`) and a duration; `href="#top"` is a static literal. Rationale recorded in `06-04-PLAN.md` T-6-08 |
| T-6-09 | Spoofing | medium | mitigate | CLOSED | `src/components/sections/contact.tsx:96-97` — every new-tab anchor carries `target="_blank"` **and** `rel="noreferrer"`; `scripts/probe/phase-06-contact.ts:288-291` asserts `rel` count ≥ `target` count |
| T-6-10 | Information Disclosure | low | accept | ACCEPTED | `src/components/sections/footer.tsx:41-43` — three static `messages.footer` chrome literals; no payload value, no URL, no error text. Rationale recorded in `06-04-PLAN.md` T-6-10 |
| T-6-11 | Tampering | high | mitigate | CLOSED | Charged-path routing held: `git log ba535cf..HEAD` shows **no** phase-6 commit touches `package.json` / `pnpm-lock.yaml`; the budget HOLD (`scripts/probe/phase-03-budget.ts:236`) reads `total 61355` = `06-budget-baseline.txt` (0 bytes moved), and `src/lib/motion/tokens.ts` carries no phase-6-introduced value name |
| T-6-12 | Tampering | high | mitigate | CLOSED | `scripts/probe/phase-03-primitives.ts:567` — `splitWraps !== 0 \|\| headingWraps !== 0 \|\| eyebrowWraps !== 0 \|\| revealWraps !== 0`; `scripts/probe/phase-04-about.ts:392-395` — all four `!== 0` forms asserted and the retired `!== 4/3/1` forms asserted absent |
| T-6-13 | Information Disclosure | medium | mitigate | **OPEN (non-blocking)** | **Absent.** The declared payload-token comparison does not exist: the implemented messages clause (`scripts/probe/phase-06-contact.ts:294-305`) asserts only that `footer.{copyright,domain,backToTop}` are non-empty strings — it does **not** compare any key's value against a payload-data token set, and no probe in `scripts/probe/` does |
| T-6-14 | Denial of Service | medium | mitigate | CLOSED | `src/app/[locale]/page.tsx:27` — exactly one `await getResume()`; the page is directive-free; `scripts/probe/phase-06-a11y.ts:324-341` asserts `getResume === 1` and `directive === 0` |
| T-6-15 | Spoofing | low | accept | ACCEPTED | `scripts/probe/phase-06-a11y.ts:62-66,227-…` — the three shipped `<h2 id="…-heading">` ids are asserted exactly once per section file and were not renamed. Rationale recorded in `06-01-PLAN.md` T-6-15 |
| T-6-16 | Tampering | medium | mitigate | CLOSED | `src/components/sections/section.tsx:59` — shell 4 carries `zIndex: 4`; `src/components/projects/projects-constants.ts:47-52` — the card ladder is `lg:z-1`…`lg:z-4`, so nothing inside shell 4 can paint above shell 5; `PROJECT_CARD_RESET_CLASS` (`:74-75`) removes sticky/offset/z under reduce |
| T-6-17 | Denial of Service | high | mitigate | CLOSED | `src/components/projects/project-stack.tsx:134` — container flow height is `lg:min-h-[calc(var(--project-card-height)*var(--project-card-count))]` (4 × 560 = 2240px), **not** `--projects-stack-height` (960px) |
| T-6-18 | Tampering | medium | mitigate | CLOSED | `src/components/projects/project-stack.tsx:75-81,115` — `pillVars` is hoisted above `timeline.from(group, pillVars, …)`, so no object literal sits inside a `gsap.*(` call's arguments |
| T-6-19 | Denial of Service | medium | mitigate | CLOSED | `src/components/experience/timeline.tsx:82-94` — `measure()` reads one `getBoundingClientRect()` per node per refresh; `:155-172` — `onUpdate` is pure arithmetic (no rect read per frame); exactly one trigger; no `IntersectionObserver` in the experience tree |
| T-6-20 | Tampering | high | mitigate | CLOSED | `src/components/experience/timeline.tsx:114-145` — every tween vars object (`fillFrom`, `fillTo`, `entryFrom`, `focusTo`, `focusRest`, `companyTo`, `companyRest`) is hoisted; `:176-177` pass them by reference into `tl.fromTo` / `tl.from` |
| T-6-21 | Tampering | medium | mitigate | CLOSED | Exactly 3 `bg-tertiary` / `border-tertiary` across two files — `src/components/experience/timeline.tsx:209` (fill) + `src/components/experience/timeline-node.tsx:29` (ring + active fill); exactly 1 bare `text-tertiary` in the section (`experience.tsx:61`); no `ring-tertiary` |
| T-6-22 | Information Disclosure | medium | mitigate | CLOSED | `src/components/experience/timeline-entry.tsx:71-79,91-93` — renders `companyName` / `role` / `period` / `meta` / `text` / `tags` / `sub` only; `companyDescription`, `location`, `scopeLine` are never read |
| T-6-23 | Tampering | low | mitigate | CLOSED | `src/components/experience/timeline.tsx:104-108` — `dataset.state` is written from numeric progress vs precomputed offsets; the write target is the static literal selector `'[data-timeline-node]'` (`:68`), never built from data |
| T-6-24 | Denial of Service | medium | mitigate | CLOSED | `src/components/sections/experience.tsx:59,73` — the `<h2 id="experiencia-heading">` and the `<Timeline>` are siblings; `src/components/experience/timeline.tsx:198` owns the rail, so no `<h2>` can meet the rail at 320px |
| T-6-25 | Tampering | medium | mitigate | CLOSED | `src/hooks/use-cv-download.ts:5-14,25,29` — the path comes from a module-local `cvConfig` literal keyed by locale, never a payload value; `src/components/sections/contact-cv-action.tsx:28,33` reuses the hook and re-implements no download logic |
| T-6-26 | Denial of Service | medium | mitigate | CLOSED | `src/components/sections/back-to-top.tsx:39-40` — `preventDefault()` runs only **after** `if (!lenis) return`, so the `#top` native jump survives reduced motion, no-JS and pre-mount; `scripts/probe/phase-06-contact.ts:326-330` pins the ordering |
| T-6-27 | Repudiation | high | mitigate | CLOSED | `06-RENDERED-EVIDENCE.md` — R-1…R-8 each carry one command, one observed value and stated limits; no claim rests on a SUMMARY |
| T-6-28 | Tampering | high | mitigate | CLOSED | `06-RENDERED-EVIDENCE.md:583-607` — the `git diff --stat` against the phase base commit for `src/lib/motion/**`, `src/components/ui/**`, `docs/CONVENTIONS.md`, `package.json`, `pnpm-lock.yaml`, `src/hooks/use-cv-download.ts` and the HOLD probes, with the empty result stated |
| T-6-29 | Denial of Service | high | mitigate | CLOSED | `06-RENDERED-EVIDENCE.md:95` — R-1 reads the container's computed flow height as **2240px** (the stack-collapse trap's only honest detector), paired with `phase-06-projects`'s source clause |
| T-6-30 | Tampering | medium | mitigate | CLOSED | `06-RENDERED-EVIDENCE.md:8,38-44` — the harness header records the `process_hazard`, requires a hydration signal before any value is trusted, and states R-7's no-JS axis cannot have one |
| T-6-31 | Information Disclosure | low | mitigate | CLOSED | `06-RENDERED-EVIDENCE.md:517` — the three Phase 8 handoff effects are named with their spec keys; `WINDOWS.md` is read, never edited |
| T-6-SC | Tampering | high | mitigate | CLOSED | No phase-6 commit touches `package.json` or `pnpm-lock.yaml` (`git log ba535cf..HEAD -- package.json pnpm-lock.yaml` is empty); `DECLARED_ARTIFACTS` gains no entry |

## New Attack Surface (SUMMARY.md `## Threat Flags`)

The five `06-0*-SUMMARY.md` files record no new attack surface beyond the declared
register — each `## Threat Flags` section states "None" and maps its surface to the
plan's own threat IDs (T-6-01…T-6-05, T-6-16…T-6-18, T-6-19…T-6-24, T-6-02/03/09,
T-6-27…T-6-31). No `unregistered_flag` was found.

## Open Threats

| Threat ID | Category | Severity | Blocking? | Mitigation Expected | Files Searched |
|-----------|----------|----------|-----------|---------------------|----------------|
| T-6-13 | Information Disclosure | medium | **No** (medium < `block_on` `high`) | A messages clause asserting no chrome key's value matches a payload-data token set (project names / companies / roles / tags / social labels) | `scripts/probe/phase-06-a11y.ts`, `scripts/probe/phase-06-projects.ts`, `scripts/probe/phase-06-contact.ts`, `scripts/probe/phase-06-timeline.ts`, `scripts/probe/run.cjs` |

**T-6-13 is non-blocking** (medium severity, below the `high` threshold) and does **not**
count toward `threats_open`. The implemented messages clause only asserts the footer's
three keys are non-empty strings; the declared payload-token comparison is absent. The
shipped `messages/{en,pt-BR}.json` values read clean of payload data, but the declared
guard is not present — so the mitigation is unverified, not satisfied. Tracked here for
a follow-up clause or an explicit accepted-risk entry.

## Notes

- **`next/image` remote-src path.** The WR-04 hardening is present in **both** guards:
  `servableProjectUrl` (`project-links.ts:24`) and the image slot (`project-image-slot.tsx:46`)
  each reject a `//`-prefixed (protocol-relative) URL before the same-origin branch, so
  neither the card arrow's `href` nor the `next/image` `src` can be steered cross-origin
  by a `//host` value.
- **`dangerouslySetInnerHTML`.** Zero occurrences in any phase-6 file. The only hits under
  `src/` are pre-existing and outside this phase (`src/app/[locale]/layout.tsx:110`'s
  entrance-gate script, `src/components/ui/chart.tsx:77`).
- **`lenis.scrollTo` selector.** `back-to-top.tsx` passes `BACK_TO_TOP.target` — a numeric
  `0` from `footer-constants` — never a selector or URL, so it cannot be steered.
- **Sticky stack click-targets.** The shell root (`section.tsx:50-59`) and the stack
  container (`project-stack.tsx:130-135`) carry no `overflow-hidden` and no `fixed`
  full-viewport layer; the cards are `position: sticky` inside shell 4 with a bounded
  `z 1-4` (`T-6-16`), so no layer swallows clicks above shell 5's controls.
- **`accept` dispositions.** The three accepted threats (T-6-08, T-6-10, T-6-15) carry
  their rationale in the owning plans and are recorded as ACCEPTED above; this file is the
  accepted-risks log for the phase.

---

_Audited: 2026-10-18 · Auditor: gsd-security-auditor · Depth: ASVS L1 · Method: direct
source read + probe-clause trace + git history, no SUMMARY claim taken as evidence._
