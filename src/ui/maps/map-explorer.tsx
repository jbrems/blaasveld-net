'use client'

import { useState } from 'react'
import { isPresentDay, type Bounds, type ExplorableMap, type TileSource } from '@/domains/cartography/domain'
import type { NamedPlace } from '@/domains/places/domain'
import type { Polyline } from '@/domains/quiz/domain'
import type { Place } from '@/domains/shared/domain'
import { ElevationLegend } from './elevation-legend'
import { MapCanvas } from './map-canvas'
import { MapNotes } from './map-notes'
import { OpacityControl } from './opacity-control'
import { PeriodPicker } from './period-picker'

interface MapExplorerProps {
  maps: readonly ExplorableMap[]
  initialId: string
  /** The places with a pin on every map. */
  places: readonly NamedPlace[]
  /** Towns outside the village, also with a pin on every map. */
  towns: readonly Place[]
  /** The area the maps can show. */
  limits: Bounds
  /** The official boundary of Blaasveld, drawn on every map. */
  officialBoundary?: Polyline
}

const DEFAULT_OPACITY = 0.9

const findMap = (maps: readonly ExplorableMap[], id: string) => maps.find(map => map.id === id) ?? maps[0]!

const baseTiles = (maps: readonly ExplorableMap[]): TileSource => {
  const imagery = maps.find(isPresentDay)?.imagery
  if (imagery?.type !== 'tiles') {
    throw new Error('The present-day map must be a tile map')
  }
  return imagery.tiles
}

const syncAddressBar = (slug: string) => window.history.replaceState(null, '', `/kaarten/${slug}`)

/**
 * Travel through time on the map: choose a period, and blend it with today.
 */
export function MapExplorer({ maps, initialId, places, towns, limits, officialBoundary }: MapExplorerProps) {
  const [selectedId, setSelectedId] = useState(initialId)
  const [opacity, setOpacity] = useState(DEFAULT_OPACITY)
  const map = findMap(maps, selectedId)
  const presentDay = isPresentDay(map)

  const selectPeriod = (id: string) => {
    setSelectedId(id)
    syncAddressBar(findMap(maps, id).slug)
  }

  return (
    <div className="container-page">
      <PeriodPicker maps={maps} selected={map.id} onSelect={selectPeriod} />
      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="h-[60vh] min-h-96 overflow-hidden rounded-2xl border border-ink/15 shadow-sm lg:h-[75vh]">
          <MapCanvas
            base={baseTiles(maps)}
            limits={limits}
            overlay={presentDay ? undefined : map.imagery}
            opacity={opacity}
            boundary={officialBoundary}
            places={places}
            towns={towns}
          />
        </div>
        <aside className="parchment-sheet space-y-6 rounded-sm p-5 lg:max-h-[75vh] lg:overflow-y-auto">
          {!presentDay && <OpacityControl value={opacity} onChange={setOpacity} />}
          {map.imagery.type === 'elevation' && <ElevationLegend scale={map.imagery.elevation.scale} />}
          <MapNotes map={map} />
        </aside>
      </div>
    </div>
  )
}
