import Link from 'next/link'
import type { NavigationHref } from '@/ui/layout/navigation-items'

export interface ExploreCardProps {
  href: NavigationHref
  title: string
  description: string
  numeral: string
}

/**
 * A large link to one of the main sections of the site.
 */
export function ExploreCard({ href, title, description, numeral }: ExploreCardProps) {
  return (
    <Link href={href} className="group flex h-full flex-col parchment-scroll rounded-sm px-6 py-9 transition hover:-translate-y-1">
      <span aria-hidden className="font-serif text-3xl font-semibold text-gold">{numeral}</span>
      <h3 className="mt-4 text-2xl font-semibold group-hover:text-brick">{title}</h3>
      <p className="mt-2 text-ink-soft">{description}</p>
    </Link>
  )
}
