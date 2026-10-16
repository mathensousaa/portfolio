/**
 * The single content-locale resolver (D-07).
 *
 * Every bilingual content field is a `Localized<T>`, which is `Record<Locale, T>` — so both keys
 * are guaranteed present at compile time and one pure lookup is all the resolution this needs.
 * Keeping it in one function means every section resolves a localized value the same way, and no
 * component ever indexes a localized value inline.
 *
 * There is deliberately no fallback: silently serving English to a pt-BR visitor would render the
 * wrong language and hide a missing translation, which is the defect this helper exists to make
 * impossible. The server path reads the request locale from next-intl and passes it in; no client
 * variant is created here because this phase has no client leaf that resolves content in the
 * browser (D-07, D-21), and an unused client surface would only add bundle cost.
 */

import type { Locale } from '@/i18n/locales'
import type { Localized } from '@/types/localized'

/** Returns the value's string for the requested locale. */
export function resolveLocalized<T>(value: Localized<T>, locale: Locale): T {
  return value[locale]
}
