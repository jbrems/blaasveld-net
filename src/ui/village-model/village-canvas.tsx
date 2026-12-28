'use client'

import { useEffect, useRef, useState } from 'react'
import type { VillageModel } from '@/domains/village-model/domain'
import { COPY } from '@/ui/copy'
import { createVillageScene, type Viewpoint, type VillageScene } from './village-scene'

const VIEWPOINTS: readonly Viewpoint[] = ['village', 'church', 'above']

/**
 * The 3D model of the village centre, to turn, tilt and zoom, with buttons for a few fixed views.
 */
export function VillageCanvas({ model }: { model: VillageModel }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<VillageScene>(undefined)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!containerRef.current) return
    try {
      sceneRef.current = createVillageScene(containerRef.current, model)
    }
    catch (error) {
      console.log('The 3D model could not be drawn', error)
      // eslint-disable-next-line react-hooks/set-state-in-effect -- only the browser can tell whether WebGL works
      setFailed(true)
    }
    return () => {
      sceneRef.current?.dispose()
      sceneRef.current = undefined
    }
  }, [model])

  if (failed) return <p className="container-page text-ink-soft">{COPY.villageModel.unsupported}</p>

  return (
    <div className="container-page">
      <div
        ref={containerRef}
        className="h-[70dvh] cursor-grab touch-none overflow-hidden rounded-lg active:cursor-grabbing"
        role="application"
        aria-label={COPY.villageModel.modelLabel}
        tabIndex={0}
      />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {VIEWPOINTS.map(viewpoint => (
          <button
            key={viewpoint}
            type="button"
            className="cursor-pointer rounded-full border border-gold/40 px-4 py-2 text-sm hover:bg-gold/15"
            onClick={() => sceneRef.current?.show(viewpoint)}
          >
            {COPY.villageModel.viewpoints[viewpoint]}
          </button>
        ))}
        <p className="text-sm text-ink-soft">{COPY.villageModel.hint}</p>
      </div>
    </div>
  )
}
