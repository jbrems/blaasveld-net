import type { MetadataRoute } from 'next'
import { fetchMaps } from '@/composition/cartography'
import { fetchPeople } from '@/composition/people'
import { fetchStories } from '@/composition/storytelling'
import { ERA_IDS } from '@/domains/shared/domain'
import { COPY } from '@/ui/copy'

const BASE_URL = 'https://blaasveld.net'

const STATIC_PATHS = ['', '/tijdlijn', '/kaarten', '/verhalen', '/weetjes', '/straatnamen', '/plaatsnamen', '/wie-is-wie', '/quiz', '/quiz/straten']

const entry = (path: string): MetadataRoute.Sitemap[number] => ({ url: `${BASE_URL}${path}` })

/**
 * Lists every page of the site for search engines.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [maps, stories, people] = await Promise.all([fetchMaps(), fetchStories(), fetchPeople()])
  return [
    ...STATIC_PATHS.map(entry),
    ...ERA_IDS.map(id => entry(`/tijdlijn/${COPY.eras[id].slug}`)),
    ...maps.map(map => entry(`/kaarten/${map.slug}`)),
    ...stories.map(story => entry(`/verhalen/${story.slug}`)),
    ...people.map(person => entry(`/wie-is-wie/${person.slug}`)),
  ]
}
