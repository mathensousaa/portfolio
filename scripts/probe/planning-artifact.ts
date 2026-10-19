/**
 * Planning-artifact resolution for the probe suite.
 *
 * A probe whose assertion reads a planning artifact must keep working after the milestone that owns
 * the artifact is archived: `complete-milestone` moves every phase directory from
 * `.planning/phases/<dir>` to `.planning/milestones/<milestone>-phases/<dir>`, and the milestone-level
 * files from `.planning/<name>` to `.planning/milestones/<milestone>-<name>`. A probe that reads a
 * literal `.planning/...` path therefore breaks the moment the milestone closes, and every future
 * close would leave the suite red.
 *
 * `readPlanningArtifact` resolves the path at run time against **both** states — the live location
 * first, then every milestone archive discovered on disk — and returns the text of the first
 * candidate that carries what the probe reads. Nothing here is hard-coded to a milestone version, so
 * the resolution survives the next archival. When no candidate carries the artifact, the read fails
 * loudly and by name rather than silently returning an empty string.
 *
 * The optional `match` argument is what makes the resolution content-aware. `.planning/ROADMAP.md`
 * still exists after archival, but the phase detail the hero probe reads out of it has moved to the
 * milestone roadmap, so existence alone would resolve to the wrong file. A candidate that exists but
 * does not carry the fact the probe asserts is not the artifact the probe means.
 *
 * The resolution is pure `node:fs`, not a shell-out to `gsd-tools find-phase`: the probe program is a
 * CommonJS build under `.next/gsd-probe` that must re-run from a clean clone, and the toolchain's
 * binary lives outside the repository, so depending on it would make the suite host-specific.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, sep } from 'node:path'

/** The planning root, relative to the repository root. */
const PLANNING_DIR = '.planning'

/** The milestone archive root, relative to the repository root. */
const MILESTONE_DIR = `${PLANNING_DIR}/milestones`

/** The archive-directory suffix that declares a milestone prefix. */
const ARCHIVE_SUFFIX = '-phases'

/** The live phase-directory prefix inside the planning root. */
const PHASES_PREFIX = 'phases/'

/**
 * What a candidate must carry to be the artifact a probe means: nothing at all (existence is enough),
 * a substring, a pattern, or a predicate over the candidate's text.
 */
export type PlanningArtifactMatch = string | RegExp | ((text: string) => boolean)

/** True when a repo-relative POSIX path names a file that exists in the tree. */
function isFile(relativePath: string): boolean {
  return existsSync(join(process.cwd(), relativePath.split('/').join(sep)))
}

/** The text of a repo-relative POSIX path. */
function readRelative(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath.split('/').join(sep)), 'utf8')
}

/** Every milestone prefix a `*-phases` archive directory declares, in a stable sorted order. */
function milestonePrefixes(): string[] {
  const root = join(process.cwd(), MILESTONE_DIR.split('/').join(sep))
  if (!existsSync(root)) return []
  const prefixes: string[] = []
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (entry.isDirectory() && entry.name.endsWith(ARCHIVE_SUFFIX)) {
      prefixes.push(entry.name.slice(0, -ARCHIVE_SUFFIX.length))
    }
  }
  return prefixes.sort()
}

/**
 * Every candidate location for a repo-relative `.planning/...` path, in resolution order: the live
 * location first, then each milestone archive's own location for the same artifact.
 */
export function planningCandidates(relativePath: string): string[] {
  if (!relativePath.startsWith(`${PLANNING_DIR}/`)) {
    throw new Error(
      `${relativePath} is not a planning artifact path — expected a repo-relative "${PLANNING_DIR}/..." path`,
    )
  }
  const tail = relativePath.slice(PLANNING_DIR.length + 1)
  const candidates = [relativePath]
  for (const prefix of milestonePrefixes()) {
    if (tail.startsWith(PHASES_PREFIX)) {
      candidates.push(`${MILESTONE_DIR}/${prefix}${ARCHIVE_SUFFIX}/${tail.slice(PHASES_PREFIX.length)}`)
    } else {
      candidates.push(`${MILESTONE_DIR}/${prefix}-${tail}`)
    }
  }
  return candidates
}

/** True when a candidate's text carries what the caller reads out of it. */
function carries(text: string, match?: PlanningArtifactMatch): boolean {
  if (match === undefined) return true
  if (typeof match === 'string') return text.includes(match)
  if (match instanceof RegExp) {
    match.lastIndex = 0
    return match.test(text)
  }
  return match(text)
}

/**
 * The text of a repo-relative `.planning/...` artifact, read from whichever location in the tree
 * actually carries it — the live location or a milestone archive. Fails loudly, by name, when no
 * candidate carries it.
 */
export function readPlanningArtifact(relativePath: string, match?: PlanningArtifactMatch): string {
  const candidates = planningCandidates(relativePath)
  for (const candidate of candidates) {
    if (!isFile(candidate)) continue
    const text = readRelative(candidate)
    if (carries(text, match)) return text
  }
  const absent = candidates.join(', ')
  if (match === undefined) {
    throw new Error(`${relativePath} is not in the tree — looked in ${absent}`)
  }
  throw new Error(
    `${relativePath} is not in the tree — looked in ${absent}, and none of them carries what the probe reads out of it`,
  )
}
