---
phase: 3
phase_name: motion-scaffold-reveal-primitives
status: secured
threats_total: 16
threats_open: 0
asvs_level: 1
block_on: high
verified: "2026-10-17"
---

# Phase 03 Security Audit — Motion Scaffold & Reveal Primitives

**Config:** no `<config>` block supplied → `asvs_level` 1 (presence-level verification), `block_on` `high`.
All 15 register threats plus the reserved `T-3-SC` row carry disposition `mitigate`; none is
`accept` or `transfer`, so no accept/transfer verification paths were needed.

## Per-Threat Verification

| ID | Sev | Disp | Verdict | Evidence (implemented mechanism) |
|----|-----|------|---------|----------------------------------|
| T-3-SC | high | mitigate | SECURED | `package.json` `"lenis": "^1.3.27"`, no `lenis/react`; blocking human registry checkpoint recorded in `03-01-SUMMARY.md` (Mitigation A, 4 checks); probe rejects the adapters subpackage and a GSAP re-resolve |
| T-3-01 | medium | mitigate | SECURED | `motion-provider.tsx:24` two-name `registerPlugin(ScrollTrigger, SplitText)`; `:27` `ScrollTrigger.defaults(SCROLLTRIGGER_DEFAULTS)` (named const `tokens.ts:125`); asserted `phase-03-raf.ts:474-488,551-556`; import allowlist `phase-03-budget.ts:245-264` |
| T-3-02 | high | mitigate | SECURED | `motion-provider.tsx:97-121` one engine / one `ticker.add` / one `lagSmoothing(0)` + symmetric cleanup; asserted `phase-03-raf.ts:82-93,380-432,529-546`; live detector `debug-overlay.tsx:79` |
| T-3-03 | medium | mitigate | SECURED | `phase-03-raf.ts:96-101,558-560` zero-count across `src/` for `requestAnimationFrame(`, `autoRaf: true`, `scrollerProxy`, `invalidateOnRefresh: false` |
| T-3-04 | low | mitigate | SECURED | `globals.css:309-315` self-contained `@media (prefers-reduced-motion: reduce) [data-reveal='true']`; static literal `tokens.ts:113` (never interpolated) |
| T-3-05 | low | mitigate | SECURED | `phase-03-raf.ts:57-58` imports only `node:fs` / `node:path`; `phase-03-budget.ts:48-50`; no `eval` or dynamic import anywhere in the probes |
| T-3-06 | high | mitigate | SECURED | `phase-03-budget.ts:203-264`: ceiling parsed from the spec `:176-186`, every artifact required `:208-217`, both figures printed `:232-237`, import-subset clause `:245-264`; RED mutant `BUDGET-FAIL zod` in `03-02-SUMMARY.md` |
| T-3-07 | high | mitigate | SECURED | one refresh `phase-03-raf.ts:92` + one listener pair `:562-573`; one `SplitText.create` `phase-03-primitives.ts:485-498`; live trigger count `debug-overlay.tsx:79` |
| T-3-08 | medium | mitigate | SECURED | `split-reveal.tsx:75-86` closed 5-key `cva`; literal maps `:98-104,:122-128`; asserted against the spec `phase-03-primitives.ts:369-425`, no-hero `phase-03-fallback.ts:365-380` |
| T-3-09 | high | mitigate | SECURED | single `SplitText.create` `split-reveal.tsx:250`; `autoSplit` + returned `onSplit` `:253-297`; split reverted in cleanup `:307-310`; asserted `phase-03-primitives.ts:485-509` |
| T-3-10 | high | mitigate | SECURED | reduced-motion guard before creation `reveal.tsx:69`, `split-reveal.tsx:213`; asserted `phase-03-primitives.ts:516-525`; CSS belt `globals.css:309-315`; no-JS read `03-RENDERED-EVIDENCE.md` Read 6 |
| T-3-11 | high | mitigate | SECURED | `debug-overlay.tsx:62` boolean-only compare against the literal `'1'`; asserted effect-located + literal + no query token in markup `phase-03-debug.ts:181-205` |
| T-3-12 | high | mitigate | SECURED | `debug-overlay.tsx:61-65` effect-based flag; `:90` `if (!enabled) return null`; `:94` `aria-hidden`; asserted `phase-03-debug.ts:187-192,259-261,275-280` |
| T-3-13 | high | mitigate | SECURED | `debug-overlay.tsx:84-87` subscribes to the shared ticker + teardown; asserted one `ticker.add`, the teardown, and zero `requestAnimationFrame(` `phase-03-debug.ts:220-238`; provider single subscription `phase-03-raf.ts:84` |
| T-3-14 | medium | mitigate | SECURED | `fallback-matrix.ts:59-127` 8×4 matrix + hero marker/reason; per-cell full-text and exact-equality asserted `phase-03-fallback.ts:405-451`; RED mutant `FALLBACK-FAIL` in `03-04-SUMMARY.md` |
| T-3-15 | medium | mitigate | SECURED | `03-RENDERED-EVIDENCE.md` reads 1–7 + the Read 3b failure verbatim + verdict table `:428-439` + gate `:443-467`; single artifact, command + observation per read |

## Overall Verdict

**SECURED** — every declared `mitigate` threat has a verifiable implemented mechanism at the cited
location. `threats_open: 0`. No `accept`/`transfer` entries to check. No unregistered threat flags
(`## Threat Flags` is "None" in all five summaries). No `dangerouslySetInnerHTML`, `eval`-like
dynamic import, or unvalidated env read in the phase surface (the one
`dangerouslySetInnerHTML` in the repo is pre-existing in `src/components/ui/chart.tsx`, outside
this phase).

## Open Threats

_None._

## Non-Register Observation

REVIEW.md `CR-01` — the reverse reduced-motion toggle at a scrolled position throws
(`ScrollTrigger.refresh` reading `undefined.end`) — is a crash affecting availability. It is **not**
in the plan threat register, so it is not scored here. The fix (`hasPassedStart` guards + deferred
`refresh(true)`) is present in code (`reveal.tsx:27-29`, `split-reveal.tsx:35-37`,
`motion-provider.tsx:43-45`) and its browser re-verification was subsequently taken by the phase
verifier: `03-VERIFICATION.md` records the reproduction no longer occurring in dev or prod at
offsets 0/800/1500/3000/bottom.
