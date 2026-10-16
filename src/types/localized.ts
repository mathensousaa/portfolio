/**
 * The bilingual content contract (D-05): every content field the approved spec carries in both
 * languages is a `Localized<T>`.
 *
 * `Locale` is imported from its single home rather than redeclared, so a locale added to
 * `LOCALES` cannot drift away from the content types that key off it.
 */

import type { Locale } from '@/i18n/locales'

/** Both languages travel on the wire for every content field. */
export type Localized<T> = Record<Locale, T>
