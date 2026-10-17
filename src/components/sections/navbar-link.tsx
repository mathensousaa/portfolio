'use client'

import { Link, usePathname } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { useTranslations } from 'next-intl'

interface NavBarLinkProps {
  item: {
    key: string
    href: string
  }
}

export const NavBarLink = ({ item }: NavBarLinkProps) => {
  const t = useTranslations('navbar')
  const pathname = usePathname()

  return (
    <li
      data-nav-item
      className={cn(
        'h-fit hover:cursor-pointer hover:text-primary-foreground',
        pathname === item.href && 'font-extrabold',
      )}
    >
      <Link href={item.href} className="h-fit">
        {t(item.key)}
      </Link>
    </li>
  )
}
