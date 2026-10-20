import Image from 'next/image'

import { MARK_SIZE_CARD_PX, MARK_SIZE_CHIP_PX } from '@/components/experience/experience-constants'
import { cn } from '@/lib/utils'

/**
 * The mark's intrinsic render box, read from the geometry the same phase already owns.
 *
 * `next/image` needs an intrinsic size, and the mark's CSS box comes from `data-size` and the
 * stylesheet, so the two cannot drift — this number only keeps the optimizer out of the picture. It
 * is **imported**, never retyped: `MARK_SIZE_CARD_PX` / `MARK_SIZE_CHIP_PX` are the one home of the
 * 46px tile and the 18px chip, mirrored as `--experience-mark-size` and `--experience-chip-size`,
 * and the phase probe asserts the pair agrees (IN-04). `unoptimized` is what makes a **local SVG**
 * legal here: the optimizer rejects SVG sources unless `dangerouslyAllowSVG` is enabled, which this
 * project does not do, and the asset is a six-file local sprite that gains nothing from a resize
 * pipeline.
 */

/**
 * A company's initials — the first letter of its first two words.
 *
 * The avatar branch's only content. It reads the payload string and never a fixed map, so a renamed
 * company re-letters its own monogram.
 */
function initialsOf(companyName: string): string {
  return companyName
    .split(' ')
    .slice(0, 2)
    .map((word) => word.slice(0, 1))
    .join('')
}

/**
 * The company mark — a directive-free leaf rendering one company's logo or its monogram avatar.
 *
 * ── The kind is a closed 2-value attribute, chosen by the payload ────────────────────────────────
 * The root carries `data-kind` with the literal `logo` when `companyLogoUrl` is a non-empty string
 * and `avatar` when it is null. The two treatments are written as attribute-scoped rules in
 * `src/globals.css` (`[data-kind='logo']` and `[data-kind='avatar']`) rather than as conditional
 * class lists, so the payload chooses the branch and a caller cannot (T-03-06).
 *
 * ── The logo branch is borderless ────────────────────────────────────────────────────────────────
 * A 46px tile with a 12px radius at the card size and an 18px tile with a 4px radius at the chip
 * size (spec row 36). The radius is applied by the tile's own hidden overflow, the image fills it
 * edge to edge with a cover fit, and there is **no border, no inset, no light frame, no filter and
 * no recolour**: the official colour is the one sanctioned exception to the monochrome identity.
 *
 * ── The avatar branch is the payload's own fallback ──────────────────────────────────────────────
 * A one-pixel hairline, a light surface mixed from white and the cream token, a six-pixel inset and
 * the company's initials as text, so a company added later with a null logo reads as a deliberate
 * placeholder with no stylesheet edit and nothing can 404.
 *
 * ── The source is the payload's literal string, passed as a prop ─────────────────────────────────
 * The mark never builds a URL, never concatenates a path and writes no stylesheet call from the
 * value (T-03-01). It is `aria-hidden` and its `alt` is the empty string, because the mark's only
 * job is to be seen — the company name is already a text node beside it (A12).
 *
 * ── One size prop, two closed values ────────────────────────────────────────────────────────────
 * `card` is the tile on a track card, `chip` is the same mark at the rail's scale. The rail chip and
 * the list row mount this component too, so the two ABDOU marks are literally the same element twice
 * (D-07).
 */
export function ExperienceMark({
  companyName,
  companyLogoUrl,
  size = 'card',
  className,
}: {
  companyName: string
  companyLogoUrl: string | null
  size?: 'card' | 'chip'
  className?: string
}) {
  const logo =
    typeof companyLogoUrl === 'string' && companyLogoUrl.length > 0 ? companyLogoUrl : null
  const kind = logo === null ? 'avatar' : 'logo'
  const renderPx = size === 'chip' ? MARK_SIZE_CHIP_PX : MARK_SIZE_CARD_PX

  return (
    <span
      data-experience-mark=""
      data-kind={kind}
      data-size={size}
      aria-hidden="true"
      className={cn('flex shrink-0 items-center justify-center', className)}
    >
      {logo === null ? (
        <span className="text-eyebrow text-primary-foreground">{initialsOf(companyName)}</span>
      ) : (
        <Image src={logo} alt="" width={renderPx} height={renderPx} unoptimized />
      )}
    </span>
  )
}
