# Deferred Items — Phase 02 (typed-data-layer-api-contract)

Discovered during plan 02-01 execution. Out of that plan's scope; recorded for the plan that owns
it.

---

## 1. The temporary scratch route IS prerendered — `next build` does emit its HTML

- **Found during:** plan 02-01, task 1 (`npm run build` on the tracer commit)
- **Owner:** plans 02-05 and 02-06
- **What was believed:** plan 02-01's "Verified target" section, and plans 02-05/02-06 task text,
  state as *verified* that `/[locale]` is **not** prerendered by `next build` (`.next/server/app/`
  contains only `_not-found.html`), so there is no built HTML to grep and the rendered half of
  criterion 1 must be carried as a `backstop` truth.
- **What is actually true after 02-01:** adding `src/app/[locale]/scratch/page.tsx` changed it.
  `npm run build` now reports `● /[locale]/scratch` (SSG, `generateStaticParams` from the locale
  layout) and writes real prerendered HTML:

  ```
  .next/server/app/en/scratch.html
  .next/server/app/pt-BR/scratch.html
  ```

  Both files contain the resolved CV profile and the accessor marker:

  ```
  data-accessor="getProfile"
  Matheus de Sousa
  AI Full-Stack Engineer
  São Paulo, Brazil
  mhenrique.sousa43@gmail.com
  ```

  (`/[locale]` itself still emits no `.html` — only `[locale]/page.js` — so the original
  observation was true for the home route and stopped being true about the whole `[locale]`
  segment the moment a child route that resolves cleanly was added.)
- **Why it matters:** criterion 1's rendered half is currently classified `backstop` /
  `human_judgment: true` "because there is no built HTML". That justification is now falsifiable.
  Plans 02-05 and 02-06 can add a cheap, deterministic built-output assertion —
  `grep -o 'Matheus de Sousa' .next/server/app/en/scratch.html` after `npm run build`, paired with
  the existing source-file assertion per `docs/CONVENTIONS.md` (f) — and promote the rendered read
  from a held-out human judgment to a proven one.
- **Not acted on here:** 02-01's plan deliberately carries that truth as a `backstop` and states
  the evidence boundary explicitly ("no claim in this plan overstates its evidence"). Strengthening
  it is 02-05's and 02-06's call, not 02-01's, and editing another plan's evidence strategy is out
  of scope for this executor.
- **Caveat to check before relying on it:** the `.html` files are wiped by every `npm run build`, so
  the assertion must run as part of the same build-and-verify sequence, after the build and before
  the probe compile (which writes into `.next/gsd-probe`).

---

## 2. `../../career-ops/cv.md` is one directory higher than every plan states

- **Found during:** plan 02-01, task 1 (read_first resolution)
- **Owner:** every phase-2 plan that lists it in `<read_first>` (02-02, and the CONTEXT carry it too)
- **What is stated:** `../../career-ops/cv.md`
- **What resolves:** nothing. From `Portfólio/portfolio-2`, `../../` is `Workspace/Pessoais/`, and
  the real file is at `Pessoais/career-ops/cv.md` — i.e. `../../../career-ops/cv.md`. There is no
  `career-ops` directory under `Portfólio/`.
- **Impact:** none on correctness — this executor located the canonical file and read the real
  Summary text from it (the values 02-01 needed are reproduced verbatim in
  `src/lib/mock/index.ts`). The purely cosmetic risk is that a later plan's read_first gate reports
  a missing file and a future executor treats it as a blocker.
- **Suggested fix:** correct the path in the late plans' `<read_first>` lists (and in the CONTEXT's
  canonical-references section) to `../../../career-ops/cv.md`.

---

## 3. Correction to item 2 — the path in the plans is already correct

- **Found during:** plan 02-02, task 1 (read_first resolution), then re-verified directly
- **Owner:** every phase-2 plan — this SUPERSEDES item 2 above
- **What item 2 claims:** `../../career-ops/cv.md` resolves to nothing and the real file is
  `../../../career-ops/cv.md`.
- **What is actually true:** the opposite. Run from the repo root
  (`Workspace/Pessoais/Portfólio/portfolio-2`):

  ```
  ../../../career-ops/cv.md -> MISSING
  ../../career-ops/cv.md    -> EXISTS   (= Workspace/Pessoais/career-ops/cv.md)
  ../career-ops/cv.md       -> MISSING
  ```

  `..` is `Portfólio`, so `../..` is `Pessoais` — one directory *higher* than `Portfólio`, which is
  exactly where `career-ops/` lives. The plan and CONTEXT path is therefore correct, and
  plan 02-02 read the CV from it and used the real Summary text verbatim.
- **Why the correction matters:** acting on item 2 would break a working path. Do NOT change
  `../../career-ops/cv.md` to `../../../career-ops/cv.md` in any later plan. Item 2 was presumably
  recorded from a different working directory than the repo root.
- **Status:** resolved — no code or plan change is required; item 2's suggestion should be ignored.

---

## 4. `messages/*.json` already carries `Início` / `Projetos` as chrome keys — a nav-label grep will false-positive

- **Found during:** plan 02-03, task 2 (checking the "nav labels are not moved into next-intl"
  prohibition)
- **Owner:** plan 02-06 and Phase 7 (`I18N-01`)
- **What was checked:** the plan prohibits moving the nav `label` values into
  `messages/en.json` / `messages/pt-BR.json`, because D-06 keeps *chrome* there while D-05
  classifies nav `label` as `Localized<T>` *content*.
- **What is actually true:** the scaffold's existing chrome already contains those words.
  `grep -rn 'Início\|Projetos' messages/` matches `messages/pt-BR.json:22` (`nav.home`), `:24`
  (`nav.projects`) and `:29` (a second `home` key). A naive assertion of the form "no nav label
  appears in the message files" therefore fails on a correct tree. Plan 02-03 touched no message
  file at all (`git status --short messages/` is empty), which is the property that actually
  needed proving.
- **Suggested form for a future assertion:** assert on the plan's own diff or on the message
  file's contents excluding the pre-existing `nav.*` keys — not on the string alone.
- **Status:** open (a documentation trap, not a defect in shipped code)

---

## 5. The spec's `Skills` nav label is identical in both locales — a "both locales differ" assertion fails on correct data

- **Found during:** plan 02-03, task 2 (the resolver assertion in the probe)
- **Owner:** any later plan or phase writing a bilingual completeness assertion (Phase 7's
  `I18N-02`, and the Phase 4/6 section work)
- **What was believed:** that a bilingual field carrying "both languages" implies the two strings
  differ — a first draft of the probe asserted exactly that for every fixture.
- **What is actually true:** `docs/mockup-spec.json` `data.nav[1].label` is
  `{ 'pt-BR': 'Skills', en: 'Skills' }` — the same word in both languages, deliberately. The
  probe's `presentation-probe-ok` run failed with
  `NAV_ITEMS["skills"].label: expected two distinct locale strings, both locales returned "Skills"`
  until the assertion was re-anchored to the spec's `home` label (`Início` / `Home`), which is
  genuinely locale-sensitive.
- **Impact on the shipped probe:** none — the resolver's anti-fallback property is still proven,
  just against a fixture where the property is meaningful.
- **Status:** open (a trap for a future assertion, not a defect in shipped code)
