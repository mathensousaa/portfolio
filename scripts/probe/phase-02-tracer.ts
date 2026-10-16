/**
 * The far end of the data stack: one CV value resolved through the accessor layer, in process,
 * with no browser and no server.
 *
 * It imports `@/lib/api/accessors` and never `@/lib/api/client`, so it proves the same surface a
 * section will use. It is retained after the scratch route is deleted in plan 02-05.
 */
import { USE_MOCK } from '@/config/environment'
import { getProfile } from '@/lib/api/accessors'

const EXPECTED_NAME = 'Matheus de Sousa'
const EXPECTED_EMAIL = 'mhenrique.sousa43@gmail.com'
const EXPECTED_LOCATION = 'São Paulo, Brazil'

function assertField(field: string, actual: string, expected: string): void {
  if (actual !== expected) {
    throw new Error(`${field} mismatch: expected "${expected}", received "${actual}"`)
  }
}

export async function run(): Promise<void> {
  if (!USE_MOCK) {
    throw new Error(
      'the tracer probe requires the mock branch (NEXT_PUBLIC_USE_MOCK unset or true)',
    )
  }

  const profile = await getProfile()

  assertField('profile.name', profile.name, EXPECTED_NAME)
  assertField('profile.email', profile.email, EXPECTED_EMAIL)
  assertField('profile.location', profile.location, EXPECTED_LOCATION)
}
