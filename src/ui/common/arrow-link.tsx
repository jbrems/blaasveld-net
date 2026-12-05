import Link, { type LinkProps } from 'next/link'
import type { ReactNode } from 'react'

interface ArrowLinkProps<Route extends string> {
  href: LinkProps<Route>['href']
  children: ReactNode
}

/**
 * A text link with a trailing arrow, used for "read more" style links.
 */
export function ArrowLink<Route extends string>({ href, children }: ArrowLinkProps<Route>) {
  return (
    <Link href={href} className="group inline-flex items-center gap-1 font-semibold text-brick hover:underline">
      {children}
      <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
    </Link>
  )
}
