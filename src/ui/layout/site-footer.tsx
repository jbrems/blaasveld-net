import { COPY } from '@/ui/copy'

const SOURCES = [
  { href: 'https://www.willebroek.be', key: 'exhibition' },
  { href: 'https://www.geopunt.be', key: 'historicalMaps' },
  { href: 'https://www.openstreetmap.org/copyright', key: 'presentDayMap' },
] as const

/**
 * The footer with sources and credits.
 */
export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-gold/20 bg-black/30">
      <div className="container-page grid gap-8 py-12 sm:grid-cols-2">
        <div>
          <p className="font-serif text-xl font-semibold">Blaasveld</p>
          <p className="mt-2 max-w-sm text-sm text-ink-soft">{COPY.footer.about}</p>
        </div>
        <div>
          <p className="text-sm font-semibold">{COPY.footer.sources}</p>
          <ul className="mt-2 space-y-1 text-sm text-ink-soft">
            {SOURCES.map(source => (
              <li key={source.href}>
                <a href={source.href} className="hover:text-brick hover:underline" rel="noreferrer" target="_blank">{COPY.footer[source.key]}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
