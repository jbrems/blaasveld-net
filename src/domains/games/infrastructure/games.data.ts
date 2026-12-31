import { slugOf } from '@/domains/shared/domain'
import type { Game } from '../domain'

export const GAMES: readonly Game[] = [
  {
    slug: slugOf('sproeivliegtuig'),
    title: 'Het sproeivliegtuig',
    description: 'Vlieg zo snel mogelijk door alle ringen: laag over Hazewinkel, onder de Vredesbrug door en tussen de huizen van de Mechelsesteenweg.',
    picture: '/images/spellen/sproeivliegtuig.webp',
  },
  {
    slug: slugOf('ronde-van-blaasveld'),
    title: 'De Ronde van Blaasveld',
    description: 'Race met een cartoonauto tegen de klok door het dorp: van de kerk naar de Vredesbrug en met een grote lus terug.',
    picture: '/images/spellen/ronde-roadster.webp',
  },
]
