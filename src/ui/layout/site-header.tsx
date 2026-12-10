import { COPY } from '@/ui/copy'
import { NavLink } from './nav-link'
import { NAVIGATION_ITEMS } from './navigation-items'
import { Wordmark } from './wordmark'

/**
 * The sticky header with the site name and main navigation.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-[1000] border-b border-gold/20 bg-parchment/90 backdrop-blur">
      <div className="container-page flex flex-wrap items-center justify-between gap-3 py-3">
        <Wordmark />
        <nav aria-label={COPY.layout.mainNavigation}>
          <ul className="flex flex-wrap sm:gap-1">
            {NAVIGATION_ITEMS.map(item => (
              <li key={item.href}><NavLink href={item.href} label={COPY.navigation[item.key]} /></li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
