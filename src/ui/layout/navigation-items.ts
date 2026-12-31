import type { COPY } from '@/ui/copy'

export const NAVIGATION_ITEMS = [
  { href: '/tijdlijn', key: 'timeline' },
  { href: '/kaart', key: 'names' },
  { href: '/verhalen', key: 'stories' },
  { href: '/weetjes', key: 'funFacts' },
  { href: '/kaarten', key: 'maps' },
  { href: '/wie-is-wie', key: 'people' },
  { href: '/spellen', key: 'games' },
] as const satisfies readonly { href: string, key: keyof typeof COPY.navigation }[]

export type NavigationHref = typeof NAVIGATION_ITEMS[number]['href']
