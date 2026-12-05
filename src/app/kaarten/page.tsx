import type { Metadata } from 'next'
import { COPY } from '@/ui/copy'
import { MapsPageContent } from './maps-page-content'

const DEFAULT_MAP_ID = 'ferraris-1777'

export const metadata: Metadata = {
  title: COPY.maps.title,
  description: COPY.maps.description,
  alternates: { canonical: '/kaarten' },
}

/**
 * The map explorer, opening on the Ferraris map.
 */
export default function MapsPage() {
  return <MapsPageContent selectedId={DEFAULT_MAP_ID} />
}
