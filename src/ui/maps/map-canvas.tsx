'use client'

import dynamic from 'next/dynamic'
import { COPY } from '@/ui/copy'

function MapPlaceholder() {
  return (
    <div className="grid size-full animate-pulse place-items-center bg-parchment-deep text-ink-soft">
      {COPY.maps.loading}
    </div>
  )
}

/**
 * Leaflet needs the browser, so the canvas is only loaded on the client.
 */
export const MapCanvas = dynamic(() => import('./leaflet-canvas').then(module => module.LeafletCanvas), {
  ssr: false,
  loading: MapPlaceholder,
})
