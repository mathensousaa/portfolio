import type { Locale } from '@/i18n/locales'
import type { Experience, ExperienceRole } from '@/types/entities'

/**
 * The one home for the experience timeline's date and duration derivation (D-02, D-03).
 *
 * Pure and compile-cheap: it imports types only, holds no state, and reads no clock. Every value
 * here is derived from a role's ISO `startDate` / `endDate`, so a role date change moves the
 * company span, the period line and the duration together — nothing about time is stored in the
 * payload and nothing is typed into a component.
 *
 * A malformed ISO date is the one input that could poison every downstream number, so
 * `parseIsoMonth` validates the shape and the ranges and throws a `RangeError` naming the offending
 * string. There is no path to `NaN` or a negative duration.
 */

/** The twelve months a year splits into — the only divisor in this module. */
const MONTHS_PER_YEAR = 12

/** The month number January carries; the month index is zero-based and the ISO month is not. */
const FIRST_MONTH = 1

/** The last valid ISO month number. */
const LAST_MONTH = MONTHS_PER_YEAR

/** The first valid day of any month in the supported ISO shape. */
const FIRST_DAY = 1

/**
 * How many days each month carries in a common year, January first.
 *
 * The day check reads this table rather than round-tripping a `Date.UTC` instant: constructing
 * first would let an impossible day (`2023-04-31`) roll into the next month and render a plausible
 * wrong month with no signal. February's entry is the common-year length; a leap year adds a day.
 */
const MONTH_LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

/** February's ISO month number — the only month whose length a leap year changes. */
const FEBRUARY = 2

/** The day February carries in a leap year. */
const LEAP_FEBRUARY_DAY = 29

/** A leap year is divisible by 4, except centuries unless they are also divisible by 400. */
const LEAP_YEAR_INTERVAL = 4
const CENTURY_INTERVAL = 100
const LEAP_CENTURY_INTERVAL = 400

/**
 * The lowest year this module accepts.
 *
 * `Date.UTC` maps the two-digit years `0..99` onto `1900..1999`, so `0099-01-01` would silently
 * render `Jan 1999`. Rejecting anything below four digits keeps the rendered year the year the ISO
 * string names, which is the promise `formatMonthYear` makes.
 */
const MINIMUM_PLAUSIBLE_YEAR = 1000

/** How many `-`-separated parts an ISO `YYYY-MM-DD` date carries. */
const ISO_DATE_PARTS = 3

/** A month range is inclusive at both ends, so the count is the difference plus this offset. */
const INCLUSIVE_MONTH_OFFSET = 1

/** The smallest duration the formatter accepts: one month. */
const MINIMUM_DURATION_MONTHS = 1

/** A duration with no month remainder states its years alone. */
const NO_MONTH_REMAINDER = 0

/** The anchored ISO date shape. Anchored so a trailing or leading junk segment cannot parse. */
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

/** The separator between the two ends of a period line: space, en dash, space. */
const PERIOD_SEPARATOR = ' – '

/** What an open role's period reads at its end, per locale. */
const OPEN_END_LABELS: Record<Locale, string> = {
  'pt-BR': 'atual',
  en: 'Present',
}

/** The duration unit words, per locale and per plural category. */
type DurationUnit = 'year' | 'month'
type PluralForm = 'one' | 'other'

const DURATION_LABELS: Record<Locale, Record<DurationUnit, Record<PluralForm, string>>> = {
  'pt-BR': {
    year: { one: 'ano', other: 'anos' },
    month: { one: 'mês', other: 'meses' },
  },
  en: {
    year: { one: 'yr', other: 'yrs' },
    month: { one: 'mo', other: 'mos' },
  },
}

/** The three numbers an ISO date states, already range-checked. */
export interface IsoMonthParts {
  year: number
  month: number
  day: number
}

/** A company's derived span: the earliest role start and the latest role end, or an open end. */
export interface ExperienceSpan {
  startDate: string
  endDate: string | null
}

/** @throws {RangeError} — the offending value is named in the message. */
function invalidDate(iso: string): RangeError {
  return new RangeError(`${iso} is not a valid ISO date (expected YYYY-MM-DD)`)
}

/** Whether the given year carries 29 February days. */
function isLeapYear(year: number): boolean {
  return (
    year % LEAP_YEAR_INTERVAL === 0 &&
    (year % CENTURY_INTERVAL !== 0 || year % LEAP_CENTURY_INTERVAL === 0)
  )
}

/** The last day the given ISO month actually carries in the given year. */
function lastDayOfMonth(year: number, month: number): number {
  return month === FEBRUARY && isLeapYear(year)
    ? LEAP_FEBRUARY_DAY
    : MONTH_LENGTHS[month - FIRST_MONTH]
}

/**
 * Parses an ISO `YYYY-MM-DD` date into its three range-checked numbers.
 *
 * The shape is matched by a named anchored pattern and the year, the month and the day the month
 * actually carries are checked before any arithmetic runs, so a bad value can never reach
 * `Date.UTC` or a month count as `NaN`. `2023-04-31` and `2023-02-30` fail **here**, naming the
 * string, rather than reaching a formatter that would roll them into May or March.
 *
 * @throws {RangeError} when the string is malformed or a part is out of range.
 */
export function parseIsoMonth(iso: string): IsoMonthParts {
  const match = ISO_DATE_PATTERN.exec(iso)

  if (match === null || match.length !== ISO_DATE_PARTS + 1) {
    throw invalidDate(iso)
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  if (year < MINIMUM_PLAUSIBLE_YEAR) {
    throw invalidDate(iso)
  }

  if (month < FIRST_MONTH || month > LAST_MONTH) {
    throw invalidDate(iso)
  }

  if (day < FIRST_DAY || day > lastDayOfMonth(year, month)) {
    throw invalidDate(iso)
  }

  return { year, month, day }
}

/**
 * A date's integer month index: `year × 12 + (month − 1)`.
 *
 * Month-index arithmetic is subtraction and addition only; no division enters it, so the count can
 * never round.
 */
function monthIndex(parts: IsoMonthParts): number {
  return parts.year * MONTHS_PER_YEAR + (parts.month - FIRST_MONTH)
}

/**
 * The inclusive number of months a pair of ISO dates spans.
 *
 * Sep 2024 → Sep 2025 is 13, not 12: both end months count. Jul 2023 → Sep 2024 is 15 and
 * Jul 2023 → Sep 2025 is 27 (D-03).
 *
 * @throws {RangeError} when either date is malformed or the end precedes the start.
 */
export function inclusiveMonthCount(startDate: string, endDate: string): number {
  const startIndex = monthIndex(parseIsoMonth(startDate))
  const endIndex = monthIndex(parseIsoMonth(endDate))

  if (endIndex < startIndex) {
    throw new RangeError(`${endDate} precedes ${startDate}, so it spans no months`)
  }

  return endIndex - startIndex + INCLUSIVE_MONTH_OFFSET
}

/**
 * A company's span, derived from its roles (D-02).
 *
 * The start is the earliest role start and the end the latest role end; the end is `null` while any
 * role is open, because an open role makes the company open. Every role's dates are parsed on the
 * way, so a malformed one fails here rather than downstream.
 *
 * @throws {RangeError} when the company carries no roles or a role's date is malformed.
 */
export function companySpan(experience: Experience): ExperienceSpan {
  if (experience.roles.length === 0) {
    throw new RangeError(`${experience.companyName} carries no roles, so it has no span`)
  }

  let startIndex = Number.POSITIVE_INFINITY
  let endIndex = Number.NEGATIVE_INFINITY
  let startDate = ''
  let endDate: string | null = null
  let hasOpenRole = false

  for (const role of experience.roles) {
    const roleStartIndex = monthIndex(parseIsoMonth(role.startDate))

    if (roleStartIndex < startIndex) {
      startIndex = roleStartIndex
      startDate = role.startDate
    }

    if (role.endDate === null) {
      hasOpenRole = true
      continue
    }

    const roleEndIndex = monthIndex(parseIsoMonth(role.endDate))

    if (roleEndIndex > endIndex) {
      endIndex = roleEndIndex
      endDate = role.endDate
    }
  }

  return { startDate, endDate: hasOpenRole ? null : endDate }
}

/**
 * A company's duration as an inclusive month count, or `null` while any role is open (D-03).
 *
 * `null` rather than a guess: an open role has no end month to count to, and CI&T's card states its
 * period alone.
 */
export function companyDurationMonths(experience: Experience): number | null {
  const span = companySpan(experience)

  if (span.endDate === null) {
    return null
  }

  return inclusiveMonthCount(span.startDate, span.endDate)
}

/** A single role's duration in inclusive months, or `null` while the role is current. */
export function roleDurationMonths(role: ExperienceRole): number | null {
  if (role.endDate === null) {
    return null
  }

  return inclusiveMonthCount(role.startDate, role.endDate)
}

/** One duration part, with the unit word its locale's plural rules select. */
function durationPart(months: number, unit: DurationUnit, locale: Locale): string {
  const pluralForm: PluralForm =
    new Intl.PluralRules(locale).select(months) === 'one' ? 'one' : 'other'

  return `${months} ${DURATION_LABELS[locale][unit][pluralForm]}`
}

/**
 * A month count as the unit words a card renders: `2 meses`, `1 ano 3 meses`, `2 yrs 3 mos`.
 *
 * Below a year the count states months; from a year up it states whole years plus a non-zero month
 * remainder, so `12` reads as `1 ano` / `1 yr` and `27` as `2 anos 3 meses` / `2 yrs 3 mos`.
 *
 * @throws {RangeError} when the count is not a positive integer.
 */
export function formatDuration(months: number, locale: Locale): string {
  if (!Number.isInteger(months) || months < MINIMUM_DURATION_MONTHS) {
    throw new RangeError(`${months} is not a positive whole number of months`)
  }

  if (months < MONTHS_PER_YEAR) {
    return durationPart(months, 'month', locale)
  }

  const years = Math.floor(months / MONTHS_PER_YEAR)
  const remainder = months - years * MONTHS_PER_YEAR
  const yearsPart = durationPart(years, 'year', locale)

  if (remainder === NO_MONTH_REMAINDER) {
    return yearsPart
  }

  return `${yearsPart} ${durationPart(remainder, 'month', locale)}`
}

/**
 * One ISO date as a short month and year: `jul 2023` / `Jul 2023`.
 *
 * **The instant is UTC-anchored** (`Date.UTC` from the parsed parts) and the formatter is pinned to
 * `timeZone: 'UTC'`, so the rendered month is the month the ISO date names on every host. A
 * local-time construct renders the previous month on a UTC+X host and would only look right on a
 * negative-offset machine (D-03). `parseIsoMonth` has already rejected a day the month does not
 * carry, so the instant cannot roll into a neighbouring month.
 *
 * @throws {RangeError} when the date is malformed or the locale carries no month/year parts.
 */
export function formatMonthYear(iso: string, locale: Locale): string {
  const parts = parseIsoMonth(iso)
  const instant = Date.UTC(parts.year, parts.month - FIRST_MONTH, parts.day)
  const formatted = new Intl.DateTimeFormat(locale, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(instant)
  const month = formatted.find((part) => part.type === 'month')
  const year = formatted.find((part) => part.type === 'year')

  if (month === undefined || year === undefined) {
    throw new RangeError(`${locale} produces no month/year parts for ${iso}`)
  }

  return `${month.value.replace(/\.$/, '')} ${year.value}`
}

/**
 * A period line from two ISO dates: `jul 2023 – set 2025`, or `Jun 2026 – Present` while open.
 *
 * Both ends are always stated; an open end reads `atual` in pt-BR and `Present` in en.
 *
 * @throws {RangeError} when a date is malformed.
 */
export function formatPeriod(startDate: string, endDate: string | null, locale: Locale): string {
  const start = formatMonthYear(startDate, locale)
  const end = endDate === null ? OPEN_END_LABELS[locale] : formatMonthYear(endDate, locale)

  return `${start}${PERIOD_SEPARATOR}${end}`
}

/** A company's derived period line (D-02). */
export function formatCompanyPeriod(experience: Experience, locale: Locale): string {
  const span = companySpan(experience)

  return formatPeriod(span.startDate, span.endDate, locale)
}

/** A role's own period line. */
export function formatRolePeriod(role: ExperienceRole, locale: Locale): string {
  return formatPeriod(role.startDate, role.endDate, locale)
}

/** A company's localized duration, or `null` while any role is open. */
export function formatCompanyDuration(experience: Experience, locale: Locale): string | null {
  const months = companyDurationMonths(experience)

  return months === null ? null : formatDuration(months, locale)
}

/** A role's localized duration, or `null` while the role is current. */
export function formatRoleDuration(role: ExperienceRole, locale: Locale): string | null {
  const months = roleDurationMonths(role)

  return months === null ? null : formatDuration(months, locale)
}
