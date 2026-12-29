import Link from 'next/link'
import { isExplorable, type HistoricalMap } from '@/domains/cartography/domain'
import type { Place } from '@/domains/shared/domain'
import { fetchMapForYear } from '@/composition/cartography'
import { COPY } from '@/ui/copy'
import { fill, formatYearValue } from '@/ui/format'
import { ReconstructionMiniMap } from './reconstruction-mini-map'
import { StaticTileMap } from './static-tile-map'

interface EventMapProps {
  eventId: string
  year: number
  place: Place
}

const mapName = (map: HistoricalMap) =>
  map.kind === 'reconstruction' ? `${map.title} (${COPY.timeline.reconstructionNote})` : `${map.title} (${formatYearValue(map.referenceYear)})`

function MapImage({ eventId, map, place }: { eventId: string, map: HistoricalMap, place: Place }) {
  const label = fill(COPY.timeline.mapLabel, { place: place.name, map: map.title })
  if (map.imagery.type === 'reconstruction') {
    return <ReconstructionMiniMap id={eventId} reconstruction={map.imagery.reconstruction} center={place.position} label={label} />
  }
  if (map.imagery.type === 'elevation') {
    return null
  }
  return <StaticTileMap tiles={map.imagery.tiles} center={place.position} label={label} />
}

/**
 * A small map showing where an event happened, on the map that best shows the village at the time.
 */
export async function EventMap({ eventId, year, place }: EventMapProps) {
  const map = await fetchMapForYear(year)
  if (!map) {
    return null
  }
  return (
    <figure className="w-fit shrink-0">
      <div className="overflow-hidden rounded-xl border border-ink/15 shadow-sm">
        <MapImage eventId={eventId} map={map} place={place} />
      </div>
      <figcaption className="mt-1.5 max-w-80 text-xs text-ink-soft">
        <span className="font-semibold text-ink">{place.name}</span>
        {place.approximate && <span> · {COPY.timeline.approximate}</span>}
        <span className="block">
          {mapName(map)}
          {isExplorable(map) && <> · <Link href={`/kaarten/${map.slug}`} className="text-brick hover:underline">{COPY.timeline.openMap}</Link></>}
        </span>
      </figcaption>
    </figure>
  )
}
