import { useLocale, useTranslations } from 'next-intl'

import { SplitReveal } from '@/components/motion/split-reveal'
import { ANCHOR_FOCUS_TABINDEX } from '@/components/sections/header-constants'
import { GravityBox } from '@/components/skills/gravity-box'
import { HIDDEN_LIST_ID } from '@/components/skills/skills-constants'
import { DEFAULT_LOCALE, isValidLocale, type Locale } from '@/i18n/locales'
import { mergeSkillsWithPresentation } from '@/lib/presentation/tiles'
import type { SkillCategory } from '@/types/entities'

/**
 * The skills section's content — a directive-free Server Component that owns its own reveals.
 *
 * It renders the shell's *content*, not the shell: `src/app/[locale]/page.tsx` still wraps it in
 * `<Section index={3}>`, which is the single source of the −56px overlap, the 56px top radius and
 * the shell's z-index (do not re-implement that primitive here).
 *
 * **It never fetches.** The skills arrive as props from the route's existing single
 * `await getResume()` (the Phase 4 D-01 pattern), so the phase adds no accessor and no second call.
 *
 * **The one merge happens here, once.** The section flattens the six categories, sorts by
 * `Skill.displayOrder` (which `src/lib/mock/skills.ts` sets to the spec's global tile index) and
 * calls `mergeSkillsWithPresentation` exactly once — so the merged key order equals `TILE_ORDER`
 * and the 27 tiles render from the data layer, never from strings inside a component (D-12).
 */

/**
 * The locked eyebrow separator: space, em dash, space.
 *
 * Declared once, never inline — the UI-SPEC §Copywriting Contract fixes the literal, and a second
 * copy would be the drift this constant exists to prevent (`about.tsx:33`'s precedent).
 */
export const EYEBROW_SEPARATOR = ' — '

export function Skills({ skillCategories }: { skillCategories: SkillCategory[] }) {
  const t = useTranslations('skills')
  const rawLocale = useLocale()
  // `useLocale()` is typed as a plain string, so it is narrowed through the project's own type
  // guard rather than asserted: a locale outside the closed set falls back to the default instead
  // of indexing `Localized<T>` with an unknown key.
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE

  const skills = skillCategories
    .flatMap((category) => category.skills)
    .sort((a, b) => a.displayOrder - b.displayOrder)
  const tiles = mergeSkillsWithPresentation(skills)

  /**
   * The six pill descriptors — built **once**, here.
   *
   * The Server Component is the only place the group-id format is written, so each pill's
   * `aria-controls` and the hidden list's group id cannot drift, and the pill labels are the
   * payload's own bilingual `SkillCategory.label` (data, not chrome — no `messages` key names a
   * category). The client island receives the array and holds only the pressed id (D-15, SKILLS-07).
   */
  const categoryGroups = skillCategories.map((category) => {
    const controlsId = `${HIDDEN_LIST_ID}-${category.id}`

    return {
      id: category.id,
      label: category.label[locale],
      controlsId,
      labelId: `${controlsId}-label`,
      skills: category.skills,
    }
  })

  return (
    <>
      {/* The spec's `sections[skills].index` literal, the locked separator, then the localized word.
          The eyebrow is a `<p>`, never a heading, so Skills carries exactly one heading (SKILLS-07). */}
      <p className="text-eyebrow text-tertiary-foreground">{`02${EYEBROW_SEPARATOR}${t('eyebrow')}`}</p>
      <SplitReveal variant="heading">
        <h2
          id="skills-heading"
          tabIndex={ANCHOR_FOCUS_TABINDEX}
          className="text-section-display-xl"
        >
          {t('heading')}{' '}
          {/* Skills has no `accent` key in the spec, so the serif italic accent takes no colour change. */}
          <span className="font-serif italic">{t('headingAccent')}</span>
        </h2>
      </SplitReveal>

      <GravityBox tiles={tiles} categories={categoryGroups} />

      {/*
        The hint line — `text-serif-lead` / `text-tertiary-foreground` (role 10). Its `data-hint`
        attribute is the **one** hook the client island needs to reach this node: the hint is a
        sibling of the leaf's root, so `gravity-box.tsx` resolves it with `document.querySelector`
        (the `hero-pointer-overlay.tsx` / `entrance-screen.tsx` precedent). The attribute is unique
        in the tree.
      */}
      <p className="text-serif-lead text-tertiary-foreground" data-hint>
        {t('hint')}
      </p>

      {/*
        The accessible content path (D-15, SKILLS-07): the tiles are decorative and `aria-hidden`,
        so a visually-hidden plain list carries all 27 skill names, grouped under the six
        categories' own bilingual labels. It is server-rendered markup hidden by CSS, present on
        every axis, and never conditionally mounted — so it is the content with JavaScript disabled
        too. Each group's id is the pill's `aria-controls` target, and both sides are built from
        the one `categoryGroups` array above.
      */}
      <ul id={HIDDEN_LIST_ID} className="sr-only">
        {categoryGroups.map((group) => (
          <li key={group.id}>
            <p id={group.labelId}>{group.label}</p>
            <ul id={group.controlsId} aria-labelledby={group.labelId}>
              {group.skills.map((skill) => (
                <li key={skill.id}>{skill.name}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </>
  )
}
