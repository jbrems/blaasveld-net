import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { fetchMap, fetchMaps } from '@/composition/cartography'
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
  const map = await fetchMap((await params).kaart)
  if (!map) {
    return {}
  }
  return { title: map.title, description: map.description, alternates: { canonical: `/kaarten/${map.slug}` } }
}

async function MapContent({ params }: Props) {
  const map = await fetchMap((await params).kaart)
  if (!map) {
    notFound()
  }
  return <MapsPageContent selectedId={map.id} />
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
