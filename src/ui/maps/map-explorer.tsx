'use client'

import { useState } from 'react'
import type { MentionTarget } from '@/domains/people/domain'
import { isPresentDay, type MapView, type TileSource } from '@/domains/cartography/domain'
import { LandmarkList } from './landmark-list'
import { MapCanvas } from './map-canvas'
import { MapNotes } from './map-notes'
import { OpacityControl } from './opacity-control'
import { PeriodPicker } from './period-picker'

interface MapExplorerProps {
  views: readonly MapView[]
  initialId: string
  targets: readonly MentionTarget[]
}

const DEFAULT_OPACITY = 0.9

const findView = (views: readonly MapView[], id: string) => views.find(view => view.map.id === id) ?? views[0]!

const baseTiles = (views: readonly MapView[]): TileSource => {
  const imagery = views.map(view => view.map).find(isPresentDay)?.imagery
  if (imagery?.type !== 'tiles') {
    throw new Error('The present-day map must be a tile map')
  }
  return imagery.tiles
}

const syncAddressBar = (slug: string) => window.history.replaceState(null, '', `/kaarten/${slug}`)

/**
 * Travel through time on the map: choose a period, blend it with today and explore its landmarks.
 */
export function MapExplorer({ views, initialId, targets }: MapExplorerProps) {
  const [selectedId, setSelectedId] = useState(initialId)
  const [opacity, setOpacity] = useState(DEFAULT_OPACITY)
  const [focusedId, setFocusedId] = useState<string>()
  const view = findView(views, selectedId)
  const presentDay = isPresentDay(view.map)

  const selectPeriod = (id: string) => {
    setSelectedId(id)
    syncAddressBar(findView(views, id).map.slug)
  }

  return (
    <div className="container-page">
      <PeriodPicker maps={views.map(candidate => candidate.map)} selected={view.map.id} onSelect={selectPeriod} />
      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="h-[60vh] min-h-96 overflow-hidden rounded-2xl border border-ink/15 shadow-sm lg:h-[75vh]">
          <MapCanvas
            base={baseTiles(views)}
            overlay={presentDay ? undefined : view.map.imagery}
            opacity={opacity}
            landmarks={view.landmarks}
            focusedId={focusedId}
            onSelect={setFocusedId}
            targets={targets}
          />
        </div>
        <aside className="parchment-sheet space-y-6 rounded-sm p-5 lg:max-h-[75vh] lg:overflow-y-auto">
          {!presentDay && <OpacityControl value={opacity} onChange={setOpacity} />}
          <MapNotes map={view.map} />
          <LandmarkList landmarks={view.landmarks} focusedId={focusedId} onSelect={setFocusedId} />
        </aside>
      </div>
    </div>
  )
}
