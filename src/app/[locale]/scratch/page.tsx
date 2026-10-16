import { hasLocale } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { routing } from '@/i18n/routing'
import { getProfile } from '@/lib/api/accessors'

/**
 * The temporary verification surface for Phase 2 (D-18): a Server Component that resolves one
 * typed value through the accessor layer. Deleted in plan 02-05; the probes outlive it.
 */
export default async function ScratchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  setRequestLocale(locale)

  const profile = await getProfile()

  return (
    <main className="min-h-svh bg-background px-6 py-24 text-foreground">
      <div data-accessor="getProfile">
        <h1 className="text-foreground">{profile.name}</h1>
        <p className="text-muted-foreground">{profile.title}</p>
        <p className="text-muted-foreground">{profile.location}</p>
        <p className="text-muted-foreground">{profile.email}</p>
      </div>
    </main>
  )
}
