'use client'

import dynamic from 'next/dynamic'
import { COPY } from '@/ui/copy'

/**
 * Leaflet needs the browser, so the names map is only loaded on the client.
 */
export const NameMap = dynamic(() => import('./name-canvas').then(module => module.NameCanvas), {
  ssr: false,
  loading: MapPlaceholder,
})

function MapPlaceholder() {
  return (
    <div className="grid size-full animate-pulse place-items-center bg-parchment-deep text-ink-soft">
      {COPY.maps.loading}
    </div>
  )
}
