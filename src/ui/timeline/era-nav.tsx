import Link, { type LinkProps } from 'next/link'
import { ERAS, type EraId } from '@/domains/shared/domain'
import { COPY } from '@/ui/copy'

function EraNavLink<Route extends string>({ href, label, current }: { href: LinkProps<Route>['href'], label: string, current: boolean }) {
  return (
    <Link
      href={href}
      aria-current={current ? 'page' : undefined}
      className={`block rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors ${current ? 'bg-moss text-parchment' : 'hover:bg-ink/5'}`}
    >
      {label}
    </Link>
  )
}

/**
 * Navigation between the eras of the timeline.
 */
export function EraNav({ currentEraId }: { currentEraId?: EraId }) {
  return (
    <nav aria-label={COPY.timeline.erasNavigation} className="lg:sticky lg:top-24">
      <ul className="flex gap-1 overflow-x-auto lg:flex-col">
        <li><EraNavLink href="/tijdlijn" label={COPY.timeline.allEras} current={!currentEraId} /></li>
        {ERAS.map(era => (
          <li key={era.id}>
            <EraNavLink href={`/tijdlijn/${COPY.eras[era.id].slug}`} label={COPY.eras[era.id].name} current={era.id === currentEraId} />
          </li>
        ))}
      </ul>
    </nav>
  )
}
