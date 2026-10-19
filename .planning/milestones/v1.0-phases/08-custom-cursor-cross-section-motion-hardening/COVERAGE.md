# Phase 8 — API Coverage Decision

No external API integration: this phase touches no external API, SDK or service. It composes
in-tree surfaces only — the custom cursor's delegated pointer listeners and `gsap.quickTo` on the
provider's existing ticker, the six section handoffs as scrubbed `ScrollTrigger`s over the shipped
stacks, the owed micro-interactions as CSS rules plus one allowlisted `clipPath` tween, and the
hardening bar as rendered reads recorded in `08-RENDERED-EVIDENCE.md`. The phase adds no dependency,
no fetch, no network path and no `href`; `package.json` and `pnpm-lock.yaml` are byte-untouched, and
the only transient tool it invokes is the Lighthouse runner through `npx --yes` (never added).
