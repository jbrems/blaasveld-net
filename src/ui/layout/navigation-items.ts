import type { COPY } from '@/ui/copy'

export const NAVIGATION_ITEMS = [
  { href: '/tijdlijn', key: 'timeline' },
  { href: '/kaarten', key: 'maps' },
  { href: '/verhalen', key: 'stories' },
  { href: '/weetjes', key: 'funFacts' },
  { href: '/quiz', key: 'quiz' },
] as const satisfies readonly { href: string, key: keyof typeof COPY.navigation }[]

export type NavigationHref = typeof NAVIGATION_ITEMS[number]['href']
