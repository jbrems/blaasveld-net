import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { fetchMaps, fetchMapView } from '@/composition/cartography'
import { SectionPlaceholder } from '@/ui/layout/section-placeholder'
import { MapsPageContent } from '../maps-page-content'

type Props = PageProps<'/kaarten/[kaart]'>

/**
 * Every period gets its own shareable address.
 */
export const generateStaticParams = async () => (await fetchMaps()).map(map => ({ kaart: map.slug }))

/**
 * Titles the page after its map.
 * @param props - The route props.
 */
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const view = await fetchMapView((await params).kaart)
  if (!view) {
    return {}
  }
  return { title: view.map.title, description: view.map.description, alternates: { canonical: `/kaarten/${view.map.slug}` } }
}

async function MapContent({ params }: Props) {
  const view = await fetchMapView((await params).kaart)
  if (!view) {
    notFound()
  }
  return <MapsPageContent selectedId={view.map.id} />
}

/**
 * The map explorer, opening on the requested period.
 */
export default function MapPage(props: Props) {
  return (
    <Suspense fallback={<SectionPlaceholder section="maps" />}>
      <MapContent {...props} />
    </Suspense>
  )
}
