import { placeById } from '@/domains/shared/infrastructure/gazetteer.data'
import type { Bounds, MapFeature, Reconstruction } from '../domain'
import { around, at, blob, rectangle } from './geometry-helpers'

const BOUNDS: Bounds = { south: 51.038, west: 4.340, north: 51.088, east: 4.415 }

const church = placeById('church').position
const castle = placeById('castle').position
const villageGreen = placeById('village-green').position
const kebbinglei = placeById('kebbinglei').position
const krekelenberg = placeById('krekelenberg').position

const RUPEL_SEA = [
  at(51.0745, 4.340), at(51.0728, 4.350), at(51.0742, 4.359), at(51.0718, 4.368), at(51.0733, 4.378),
  at(51.0708, 4.388), at(51.0728, 4.398), at(51.0712, 4.408), at(51.0722, 4.415), at(51.088, 4.415), at(51.088, 4.340),
]

const TIDAL_FLATS = [
  at(51.0700, 4.340), at(51.0685, 4.352), at(51.0700, 4.362), at(51.0680, 4.372), at(51.0692, 4.384),
  at(51.0668, 4.394), at(51.0685, 4.405), at(51.0672, 4.415), at(51.0730, 4.415), at(51.0745, 4.340),
]

const RUPEL_RIVER = [
  at(51.0815, 4.340), at(51.0822, 4.355), at(51.0812, 4.370), at(51.0802, 4.385), at(51.0795, 4.400), at(51.0790, 4.415),
  at(51.0812, 4.415), at(51.0818, 4.400), at(51.0826, 4.385), at(51.0836, 4.370), at(51.0845, 4.355), at(51.0838, 4.340),
]

const RUPEL_DYKE = [at(51.0810, 4.340), at(51.0817, 4.355), at(51.0807, 4.370), at(51.0797, 4.385), at(51.0790, 4.400), at(51.0785, 4.415)]

const PREHISTORIC_MARSH = [
  at(51.0530, 4.3790), at(51.0575, 4.3765), at(51.0625, 4.3710), at(51.0660, 4.3640), at(51.0690, 4.3560),
  at(51.0700, 4.3480), at(51.0700, 4.415), at(51.0560, 4.415), at(51.0520, 4.4060), at(51.0505, 4.3960), at(51.0520, 4.3860),
]

const BROEK = [
  at(51.0575, 4.3830), at(51.0610, 4.3790), at(51.0660, 4.3760), at(51.0720, 4.3700), at(51.0778, 4.3730),
  at(51.0785, 4.3900), at(51.0765, 4.4050), at(51.0690, 4.4120), at(51.0600, 4.4080), at(51.0558, 4.3980), at(51.0545, 4.3900),
]

const ZWARTE_BEEK = [at(51.0400, 4.3755), at(51.0440, 4.3745), at(51.0500, 4.3735), at(51.0560, 4.3712), at(51.0601, 4.3709), at(51.0660, 4.3705), at(51.0740, 4.3690), at(51.0812, 4.3670)]

const MECHELSE_WEG = [at(51.0380, 4.4120), at(51.0470, 4.3952), at(51.0520, 4.3840), at(51.0563, 4.3730), at(51.0575, 4.3690), at(51.0600, 4.3600), at(51.0620, 4.3480), at(51.0640, 4.3400)]

const KASTEELWEG = [at(51.0562, 4.3735), at(51.0559, 4.3765), at(51.0550, 4.3790), at(51.0545, 4.3840), at(51.0540, 4.3866)]

const DORPSWEG = [at(51.0559, 4.3765), at(51.0520, 4.3790), at(51.0485, 4.3800), at(51.0468, 4.3805), at(51.0420, 4.3795)]

const CANAL = [at(51.0380, 4.3640), at(51.0500, 4.3630), at(51.0600, 4.3610), at(51.0700, 4.3560), at(51.0790, 4.3485), at(51.0830, 4.3440)]

const DUNES: MapFeature[] = [
  { type: 'area', style: 'dune', points: blob(at(51.0560, 4.3740), 380, 520, 1) },
  { type: 'area', style: 'dune', points: blob(krekelenberg, 300, 260, 2) },
  { type: 'area', style: 'dune', points: blob(at(51.0536, 4.3876), 220, 280, 3) },
  { type: 'area', style: 'dune', points: blob(at(51.0450, 4.3640), 260, 340, 4) },
]

const OLD_FORESTS: MapFeature[] = [
  { type: 'area', style: 'forest', points: blob(at(51.0428, 4.3560), 650, 850, 5) },
  { type: 'area', style: 'forest', points: blob(at(51.0440, 4.4040), 600, 700, 6) },
  { type: 'area', style: 'forest', points: blob(at(51.0505, 4.3620), 350, 420, 7) },
]

const HEATH: MapFeature = { type: 'area', style: 'heath', points: blob(placeById('heihoek-chapel').position, 380, 520, 8) }

const symbols = (symbol: 'house' | 'hut' | 'barrow', positions: readonly ReturnType<typeof at>[]): MapFeature[] =>
  positions.map(position => ({ type: 'symbol', symbol, position }))

const label = (text: string, position: ReturnType<typeof at>, emphasis?: 'large' | 'water'): MapFeature =>
  ({ type: 'label', text, position, emphasis })

const OERLANDSCHAP: Reconstruction = {
  bounds: BOUNDS,
  features: [
    { type: 'area', style: 'marsh', points: PREHISTORIC_MARSH },
    { type: 'area', style: 'tidal-flat', points: TIDAL_FLATS },
    { type: 'area', style: 'water', points: RUPEL_SEA },
    ...OLD_FORESTS,
    { type: 'area', style: 'forest', points: blob(at(51.0480, 4.3880), 450, 600, 9) },
    ...DUNES,
    { type: 'line', style: 'stream', points: ZWARTE_BEEK.slice(0, 6) },
    { type: 'line', style: 'track', points: MECHELSE_WEG },
    ...symbols('hut', around(kebbinglei, [[0, 0], [25, 45], [-30, 35]])),
    ...symbols('barrow', around(kebbinglei, [[70, 90], [95, 40], [60, 150]])),
    label('Rupel', at(51.0815, 4.3700), 'water'),
    label('slikken en schorren', at(51.0705, 4.3940), 'water'),
    label('veenmoeras', at(51.0625, 4.3960)),
    label('zandrug', at(51.0538, 4.3700)),
    label('IJzertijdboerderij', at(51.0590, 4.3760)),
    label('Romeinse heirbaan', at(51.0485, 4.3990)),
    label('eikenbos', at(51.0420, 4.3560)),
  ],
}

const VROEGE_MIDDELEEUWEN: Reconstruction = {
  bounds: BOUNDS,
  features: [
    { type: 'area', style: 'marsh', points: BROEK },
    { type: 'area', style: 'marsh', points: blob(at(51.0700, 4.3500), 500, 700, 10) },
    { type: 'area', style: 'water', points: RUPEL_RIVER },
    ...OLD_FORESTS,
    ...DUNES,
    HEATH,
    { type: 'line', style: 'stream', points: ZWARTE_BEEK },
    { type: 'line', style: 'track', points: MECHELSE_WEG },
    { type: 'line', style: 'track', points: DORPSWEG },
    { type: 'area', style: 'settlement', points: blob(villageGreen, 60, 80, 11) },
    ...symbols('house', around(villageGreen, [[45, -60], [-40, -70], [60, 40], [-55, 55]])),
    ...symbols('house', around(krekelenberg, [[0, 0], [40, -50], [-35, 45]])),
    label('Rupel', at(51.0855, 4.3640), 'water'),
    label('Het Broek', at(51.0680, 4.3960)),
    label('dries', at(51.0585, 4.3690)),
    label('Krekelenberg', at(51.0440, 4.3830)),
    label('weg Mechelen – Dendermonde', at(51.0470, 4.4040)),
    label('heide', at(51.0430, 4.3925)),
  ],
}

const HEERLIJKHEID: Reconstruction = {
  bounds: BOUNDS,
  features: [
    { type: 'area', style: 'marsh', points: BROEK },
    { type: 'area', style: 'water', points: RUPEL_RIVER },
    { type: 'area', style: 'forest', points: blob(at(51.0428, 4.3560), 450, 600, 5) },
    { type: 'area', style: 'forest', points: blob(at(51.0440, 4.4040), 400, 500, 6) },
    ...DUNES,
    HEATH,
    { type: 'area', style: 'water', points: blob(placeById('peat-ponds').position, 70, 110, 12) },
    { type: 'area', style: 'water', points: blob(at(51.0590, 4.3990), 60, 90, 13) },
    { type: 'area', style: 'moat', points: rectangle(castle, 95, 120) },
    { type: 'area', style: 'settlement', points: rectangle(castle, 55, 75) },
    { type: 'line', style: 'stream', points: ZWARTE_BEEK },
    { type: 'line', style: 'dyke', points: RUPEL_DYKE },
    { type: 'line', style: 'canal', points: CANAL },
    { type: 'line', style: 'road', points: MECHELSE_WEG },
    { type: 'line', style: 'road', points: KASTEELWEG },
    { type: 'line', style: 'track', points: DORPSWEG },
    { type: 'area', style: 'settlement', points: blob(villageGreen, 70, 90, 11) },
    ...symbols('house', around(villageGreen, [[50, -70], [-45, -80], [70, 45], [-60, 60], [10, 110], [-20, -130]])),
    ...symbols('house', around(krekelenberg, [[0, 0], [40, -50], [-35, 45]])),
    { type: 'symbol', symbol: 'church', position: church },
    { type: 'symbol', symbol: 'castle', position: castle },
    label('Rupel', at(51.0855, 4.3640), 'water'),
    label('Rupeldijk', at(51.0772, 4.3930)),
    label('Het Broek', at(51.0680, 4.3960)),
    label('Blaersvelt', at(51.0595, 4.3700), 'large'),
    label('kasteel', at(51.0522, 4.3905)),
    label('Krekelenberg', at(51.0440, 4.3830)),
    label('Willebroekse vaart (1561)', at(51.0662, 4.3705), 'water'),
    label('naar Mechelen', at(51.0410, 4.4040)),
  ],
}

export const RECONSTRUCTIONS = { OERLANDSCHAP, VROEGE_MIDDELEEUWEN, HEERLIJKHEID } as const
