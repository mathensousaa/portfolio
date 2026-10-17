'use client'

import { NavBar } from '@/components/sections/navbar'
import { Logo } from '@/components/ui/logo'
import { LanguageSwitcher } from '@/components/language-switcher'
import { cn } from '@/lib/utils'
import type { ComponentProps } from 'react'
import { useIsMobile } from '@/hooks/use-mobile'

export const Header = ({ className, ref, ...props }: ComponentProps<'header'>) => {
  const isMobile = useIsMobile()

  return (
    <header
      ref={ref}
      data-nav-item
      className={cn(
        'fixed inset-x-0 z-70 mx-auto flex w-full items-center justify-between px-3 py-3 md:px-4 lg:px-6 xl:px-8',
        className,
      )}
      {...props}
    >
      <Logo />
      {isMobile ? (
        <NavBar className="bg-transparent text-foreground/50" />
      ) : (
        <>
          <NavBar /> <LanguageSwitcher />
        </>
      )}
    </header>
  )
}
