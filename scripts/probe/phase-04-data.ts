/**
 * The hero's data path, bound to what it claims — HERO-04 / D-01, D-02, D-03.
 *
 * Four clauses:
 *
 *   1. the one pure helper exists, exports `visibleSocialLinks`, declares **one** import — a
 *      type-only import of `SocialLink` from `@/types/entities` — and carries the URL-scheme guard
 *      (`https:` / `mailto:`) that keeps a stored `javascript:` row from reaching an `href`.
 *   2. `hero.tsx` declares no `https://` literal and calls neither `t('github')` nor `t('linkedin')`:
 *      the labels and destinations come from `SocialLink`, not from chrome.
 *   3. `page.tsx` awaits `getResume()` exactly once and passes both `profile` and `socialLinks` as
 *      props to `<Hero` — the one route to `socialLinks` without a sixth accessor.
 *   4. neither `page.tsx` nor `hero.tsx` carries a `'use client'` directive: the hero never fetches
 *      and never enters the client module graph.
 *
 * It reads files as **text** with `node:fs` and never imports anything under `src/` (Pitfall 10).
 * It runs under `--conditions=react-server` for consistency with the majority of the suite; the
 * condition is inert here because no module it resolves differs between the two resolution modes.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The one pure helper (D-02). */
const HELPER_FILE = 'src/lib/presentation/social-links.ts'
/** The thin Server Component the page hands props to. */
const HERO_FILE = 'src/components/sections/hero.tsx'
/** The Server Component that awaits the aggregate once. */
const PAGE_FILE = 'src/app/[locale]/page.tsx'

/** @throws always — a named assertion failure, so the RED output reads as evidence. */
function fail(message: string): never {
  throw new Error(message)
}

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8')
}

function count(text: string, needle: string): number {
  return text.split(needle).length - 1
}

function skipString(text: string, start: number): number {
  const quote = text[start]
  let i = start + 1
  while (i < text.length) {
    if (text[i] === '\\') {
      i += 2
      continue
    }
    if (text[i] === quote) return i + 1
    i++
  }
  return i
}

function skipBlockComment(text: string, start: number): number {
  const end = text.indexOf('*/', start + 2)
  return end < 0 ? text.length : end + 2
}

function skipLineComment(text: string, start: number): number {
  const end = text.indexOf('\n', start)
  return end < 0 ? text.length : end
}

/** Removes block and line comments while respecting string literals. */
function stripComments(text: string): string {
  let out = ''
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      const end = skipString(text, i)
      out += text.slice(i, end)
      i = end
      continue
    }
    if (ch === '/' && text[i + 1] === '*') {
      i = skipBlockComment(text, i)
      out += ' '
      continue
    }
    if (ch === '/' && text[i + 1] === '/') {
      i = skipLineComment(text, i)
      continue
    }
    out += ch
    i++
  }
  return out
}

export async function run(): Promise<void> {
  // 1. The pure helper: one type-only import, the export, and the scheme guard.
  const helper = stripComments(read(HELPER_FILE))
  const importLines = helper.split('\n').filter((line) => line.trimStart().startsWith('import '))
  if (importLines.length !== 1) {
    fail(
      `${HELPER_FILE} must declare exactly one import (a type-only one), measured ${importLines.length}: ${JSON.stringify(importLines)}`,
    )
  }
  if (!/^import type \{[^}]*\bSocialLink\b[^}]*\} from '@\/types\/entities'$/.test(importLines[0].trim())) {
    fail(
      `${HELPER_FILE}'s only import must be a type-only import of SocialLink from '@/types/entities', measured "${importLines[0].trim()}"`,
    )
  }
  if (!helper.includes('export function visibleSocialLinks(')) {
    fail(`${HELPER_FILE} does not export visibleSocialLinks`)
  }
  for (const scheme of ["'https:'", "'mailto:'"]) {
    if (!helper.includes(scheme)) {
      fail(`${HELPER_FILE} carries no ${scheme} scheme guard — a javascript: row could reach an href`)
    }
  }

  // 2. hero.tsx carries no hardcoded destination and no chrome label call.
  const hero = stripComments(read(HERO_FILE))
  if (count(hero, 'https://') !== 0) {
    fail(`${HERO_FILE} still declares a hardcoded https:// destination`)
  }
  for (const call of ["t('github')", "t('linkedin')"]) {
    if (count(hero, call) !== 0) {
      fail(`${HERO_FILE} still calls ${call} — the label comes from SocialLink.label`)
    }
  }

  // 3. page.tsx awaits the aggregate once and passes both slices down.
  const page = stripComments(read(PAGE_FILE))
  if (count(page, 'await getResume()') !== 1) {
    fail(
      `${PAGE_FILE} must await getResume() exactly once, measured ${count(page, 'await getResume()')}`,
    )
  }
  if (!/<Hero[^>]*\bprofile=\{profile\}[^>]*\bsocialLinks=\{socialLinks\}/.test(page)) {
    fail(`${PAGE_FILE} does not pass both profile and socialLinks as props to <Hero`)
  }

  // 4. Neither file carries a client directive.
  for (const file of [PAGE_FILE, HERO_FILE]) {
    if (stripComments(read(file)).includes('use client')) {
      fail(`${file} must stay a Server Component and gain no client directive`)
    }
  }

  console.log(
    `phase-04-data helperImports ${importLines.length} schemeGuards 2 heroLiterals ${count(hero, 'https://')} getResumeCalls ${count(page, 'await getResume()')} clientDirectives 0`,
  )
}
