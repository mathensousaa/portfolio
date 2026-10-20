import type { Experience, ExperienceRole } from '@/types/entities'

/**
 * The one order source for the seven experience roles (D-07).
 *
 * The horizontal timeline renders one card per **role**, not per company, so six companies become
 * seven cards. The order those cards sit in must be computed once and read everywhere: this module
 * is that one place, and Phase 3 is its production consumer. **No section may re-sort the result** —
 * a section that sorted again could disagree with the probe, and two order sources is the defect
 * D-07 exists to prevent.
 *
 * Pure and compile-cheap: it imports types only, reads no clock, consults no timezone and mutates
 * neither the company array nor any role. `Date.now()` and `Intl` are absent by design: the order is
 * a property of the recorded ISO dates, so it is identical on every host and in every locale.
 *
 * The comparator is fixed rather than caller-supplied — a parameterised sort would let a consumer
 * impose a second order while still calling "the helper". `localeCompare` is deliberately absent:
 * a collation-aware comparison is environment data and could order two ISO dates by a rule nobody
 * reading the data would expect.
 */

/** The comparison result when the left row sorts first. */
const ORDER_BEFORE = -1

/** The comparison result when the right row sorts first. */
const ORDER_AFTER = 1

/** The comparison result when both rows sort equally — only an identical id can produce it. */
const ORDER_EQUAL = 0

/**
 * One role together with the company row it was flattened out of.
 *
 * The company is carried by reference, not copied: a card needs the company's name and logo, and a
 * copy would drift from the payload the rest of the page reads.
 */
export interface FlatExperienceRole {
  readonly company: Experience
  readonly role: ExperienceRole
}

/**
 * Ascending ISO `startDate`, then ascending `role.id` — the stable tiebreak (D-07).
 *
 * ISO `YYYY-MM-DD` strings compare lexicographically in date order, so no parsing and no locale
 * enters the primary key. The tiebreak makes two roles that started the same month deterministic:
 * without it, the result would depend on the input order, which is exactly the instability D-07
 * rules out.
 */
function compareFlatRoles(left: FlatExperienceRole, right: FlatExperienceRole): number {
  if (left.role.startDate < right.role.startDate) return ORDER_BEFORE
  if (left.role.startDate > right.role.startDate) return ORDER_AFTER
  if (left.role.id < right.role.id) return ORDER_BEFORE
  if (left.role.id > right.role.id) return ORDER_AFTER

  return ORDER_EQUAL
}

/**
 * Flattens every company's roles into one array, oldest first, with `role.id` as the tiebreak
 * (D-07).
 *
 * `flatMap` builds a new array of new pair objects and `sort` reorders that array in place, so the
 * caller's companies and roles are never written to. The input is `readonly` so a caller cannot be
 * handed a mutated aggregate even by accident.
 *
 * @returns a new array of exactly one entry per role, ordered oldest → newest.
 */
export function flattenExperienceRoles(experiences: readonly Experience[]): FlatExperienceRole[] {
  return experiences
    .flatMap((company) => company.roles.map((role) => ({ company, role })))
    .sort(compareFlatRoles)
}
