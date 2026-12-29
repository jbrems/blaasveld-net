import { fetchMaps, fetchTowns } from '@/composition/cartography'
import { fetchNamedPlaces } from '@/composition/places'
import { fetchStreetMap } from '@/composition/quiz'
import type { Bounds, ExplorableMap } from '@/domains/cartography/domain'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { MapExplorer } from '@/ui/maps/map-explorer'
import { isShownOnOldMaps } from '@/ui/maps/old-map-places'

/** All maps show the area of the elevation map, the only one that is a picture with edges. */
const limitsOf = (maps: readonly ExplorableMap[]): Bounds => {
  for (const { imagery } of maps) {
    if (imagery.type === 'elevation') return imagery.elevation.bounds
  }
  throw new Error('There is no elevation map')
}

/**
 * Shared content of the map pages, with one period selected.
 */
export async function MapsPageContent({ selectedId }: { selectedId: string }) {
  const [maps, places, towns, streetMap] = await Promise.all([fetchMaps(), fetchNamedPlaces(), fetchTowns(), fetchStreetMap('groot-blaasveld')])
  return (
    <>
      <PageIntro eyebrow={COPY.maps.eyebrow} title={COPY.maps.title}>
        <p>{COPY.maps.lead}</p>
      </PageIntro>
      <MapExplorer
        maps={maps}
        initialId={selectedId}
        places={places.filter(isShownOnOldMaps)}
        towns={towns}
        limits={limitsOf(maps)}
        officialBoundary={streetMap.officialBoundary}
      />
    </>
  )
}
