'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { NavigationHref } from './navigation-items'

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`)

/**
 * A navigation link that marks itself as the current section.
 */
export function NavLink({ href, label }: { href: NavigationHref, label: string }) {
  const active = isActive(usePathname(), href)
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`rounded-full px-2 py-1.5 text-[0.8125rem] font-medium transition-colors sm:px-3 sm:text-sm ${active ? 'bg-ink text-parchment' : 'hover:bg-ink/10'}`}
    >
      {label}
    </Link>
  )
}
