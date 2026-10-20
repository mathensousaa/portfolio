import Image from 'next/image'

import { cn } from '@/lib/utils'

/**
 * The mark's render box, in pixels.
 *
 * `next/image` needs an intrinsic size, and the mark's CSS box is the same 46px at every width, so
 * the two cannot drift. `unoptimized` is what makes a **local SVG** legal here: the optimizer
 * rejects SVG sources unless `dangerouslyAllowSVG` is enabled, which this project does not do, and
 * the asset is a six-file local sprite that gains nothing from a resize pipeline.
 */
const MARK_RENDER_PX = 46

/**
 * The company mark — a directive-free leaf rendering one company's logo or its monogram avatar.
 *
 * ── The kind is a closed 2-value attribute, chosen by the payload ────────────────────────────────
 * The root carries `data-experience-mark` with the literal `logo` when `companyLogoUrl` is a
 * non-empty string and `avatar` when it is `null`, so the two treatments are picked by CSS from
 * the payload value rather than by a branch inside every class string. All six shipped companies
 * carry a logo, so the avatar branch is the payload's own fallback (`src/types/entities.ts`).
 *
 * ── The source is the payload's literal string, passed as a prop ─────────────────────────────────
 * The mark never builds a URL, never concatenates a path and writes no stylesheet call from the
 * value (T-03-01). It is `aria-hidden` and its `alt` is the empty string, because the mark's only
 * job is to be seen — the company name is already a text node beside it (A12).
 *
 * `next/image` with `unoptimized` rather than a bare `img`: the optimizer rejects SVG sources
 * unless `dangerouslyAllowSVG` is enabled, which the project does not do, and these six logos are
 * local, small and already sized by CSS.
 */
/**
 * A company's initials — the first letter of its first two words.
 *
 * The avatar branch's only content. It reads the payload string and never a fixed map, so a
 * renamed company re-letters its own monogram.
 */
function initialsOf(companyName: string): string {
  return companyName
    .split(' ')
    .slice(0, 2)
    .map((word) => word.slice(0, 1))
    .join('')
}

export function ExperienceMark({
  companyName,
  companyLogoUrl,
  className,
}: {
  companyName: string
  companyLogoUrl: string | null
  className?: string
}) {
  const logo =
    typeof companyLogoUrl === 'string' && companyLogoUrl.length > 0 ? companyLogoUrl : null
  const kind = logo === null ? 'avatar' : 'logo'

  return (
    <span
      data-experience-mark={kind}
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center',
        'h-[var(--experience-mark-size)] w-[var(--experience-mark-size)]',
        kind === 'avatar'
          ? 'border-primary-foreground rounded-[var(--radius-pill)] border-[length:var(--timeline-node-border)]'
          : 'overflow-hidden rounded-[var(--experience-mark-radius)]',
        className,
      )}
    >
      {logo === null ? (
        <span className="text-eyebrow text-primary-foreground">{initialsOf(companyName)}</span>
      ) : (
        <Image
          src={logo}
          alt=""
          width={MARK_RENDER_PX}
          height={MARK_RENDER_PX}
          unoptimized
          className="h-full w-full object-contain"
        />
      )}
    </span>
  )
}
