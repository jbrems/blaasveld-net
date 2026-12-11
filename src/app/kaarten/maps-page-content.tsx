import { fetchMaps, fetchMapView } from '@/composition/cartography'
import { fetchMentionTargets } from '@/composition/people'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { MapExplorer } from '@/ui/maps/map-explorer'

const loadViews = async () => {
  const maps = await fetchMaps()
  const views = await Promise.all(maps.map(map => fetchMapView(map.slug)))
  return views.filter(view => view !== undefined)
}

/**
 * Shared content of the map pages, with one period selected.
 */
export async function MapsPageContent({ selectedId }: { selectedId: string }) {
  const [views, targets] = await Promise.all([loadViews(), fetchMentionTargets()])
  return (
    <>
      <PageIntro eyebrow={COPY.maps.eyebrow} title={COPY.maps.title}>
        <p>{COPY.maps.lead}</p>
      </PageIntro>
      <MapExplorer views={views} initialId={selectedId} targets={targets} />
    </>
  )
}
