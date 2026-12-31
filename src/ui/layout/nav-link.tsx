'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Suspense } from 'react'
import type { NavigationHref } from './navigation-items'

interface NavLinkProps {
  href: NavigationHref
  label: string
}

/**
 * A navigation link that marks itself as the current section.
 * On pages that are not known at build time (a shared quiz score), the link is unmarked until the URL is known.
 */
export function NavLink(props: NavLinkProps) {
  return (
    <Suspense fallback={<SectionLink {...props} active={false} />}>
      <PathAwareLink {...props} />
    </Suspense>
  )
}

function PathAwareLink(props: NavLinkProps) {
  return <SectionLink {...props} active={isActive(usePathname(), props.href)} />
}

function SectionLink({ href, label, active }: NavLinkProps & { active: boolean }) {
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

function isActive(pathname: string, href: string) {
  // The quizzes are listed on the page of the games.
  if (href === '/spellen' && pathname.startsWith('/quiz/')) return true
  return pathname === href || pathname.startsWith(`${href}/`)
}
