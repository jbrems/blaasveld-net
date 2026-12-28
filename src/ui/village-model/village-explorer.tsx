'use client'

import dynamic from 'next/dynamic'
import { COPY } from '@/ui/copy'

/**
 * Three.js needs the browser, so the model is only drawn on the client.
 */
export const VillageExplorer = dynamic(() => import('./village-canvas').then(module => module.VillageCanvas), {
  ssr: false,
  loading: ModelPlaceholder,
})

function ModelPlaceholder() {
  return (
    <div className="container-page">
      <div className="grid h-[70dvh] animate-pulse place-items-center rounded-lg bg-parchment-deep text-ink-soft">
        {COPY.villageModel.loading}
      </div>
    </div>
  )
}
