'use client'

import dynamic from 'next/dynamic'
import { COPY } from '@/ui/copy'

/**
 * Leaflet needs the browser, so the place map is only loaded on the client.
 */
export const PlaceMap = dynamic(() => import('./place-canvas').then(module => module.PlaceCanvas), {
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
