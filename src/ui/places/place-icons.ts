import type { NamedPlace, PlaceKind } from '@/domains/places/domain'

/**
 * The inner markup of the icon of a place, drawn on a 24 by 24 grid.
 * @param place - The place.
 */
export function placeIcon(place: Pick<NamedPlace, 'id' | 'kind'>) {
  return ICONS[ICON_BY_PLACE[place.id] ?? ICON_BY_KIND[place.kind]]
}

/** The icon in `currentColor`; details are cut out in `--pin`, the colour of the pin behind it. */
const CUT = 'fill="var(--pin)"'
const LINE = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
const CUT_LINE = 'fill="none" stroke="var(--pin)" stroke-width="1.6" stroke-linecap="round"'

const ICONS = {
  barrel: `<path d="M6 2h12c3 6.5 3 13.5 0 20H6C3 15.5 3 8.5 6 2z"/><path ${CUT_LINE} d="M4 7.5h16M4 16.5h16"/><circle ${CUT} cx="12" cy="12" r="1.7"/>`,
  basketball: `<circle cx="12" cy="12" r="10.5"/><path ${CUT_LINE} d="M1.5 12h21M12 1.5v21M4.6 4.6c4.5 4 4.5 10.8 0 14.8M19.4 4.6c-4.5 4-4.5 10.8 0 14.8"/>`,
  beer: `<path d="M4 9h12v12a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 4 21z"/><circle cx="5.5" cy="6.5" r="3"/><circle cx="10" cy="4.8" r="3.5"/><circle cx="14.5" cy="6.5" r="3"/><path ${LINE} d="M16 11.5h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3"/><path ${CUT_LINE} d="M7.5 12.5v6.5M12.5 12.5v6.5"/>`,
  broekventje: '<circle cx="12" cy="3.3" r="3.3"/><path d="M12 6.3c4 0 5.8 1.3 6.1 3.7l.7 4c.3 2-1 2.9-1.4 4.5H6.6c-.4-1.6-1.7-2.5-1.4-4.5l.7-4c.3-2.4 2.1-3.7 6.1-3.7z"/><path fill="none" stroke="var(--pin)" stroke-width="1.2" d="M9 6.5V11h6V6.5M12 14.5V21"/><circle cx="9.2" cy="18.8" r="2.5"/><circle cx="14.8" cy="18.8" r="2.5"/><path d="M4 21.7h16V24H4z"/>',
  bunker: `<path d="M1 20v-6l5-6h12l5 6v6z"/><path ${CUT} d="M6 12.5h12V15H6z"/>`,
  bust: '<circle cx="12" cy="6" r="4.7"/><path d="M3.5 18c0-4.5 3.5-6.5 8.5-6.5s8.5 2 8.5 6.5zM8 19.5h8V23H8z"/>',
  castle: `<path d="M2 22V4h2.5v2.5h2V4H9v6h6V4h2.5v2.5h2V4H22v18z"/><path ${CUT} d="M9.5 22v-5a2.5 2.5 0 0 1 5 0v5zM4.7 10h1.6v3.5H4.7zM17.7 10h1.6v3.5h-1.6z"/>`,
  chapel: `<path d="M4.5 22.5V14L12 7l7.5 7v8.5z"/><path ${LINE} d="M12 1.5V8M9.5 3.7h5"/><path ${CUT} d="M9.7 22.5V17a2.3 2.3 0 0 1 4.6 0v5.5z"/>`,
  church: `<path d="M3 22.5V12l4.5-7.5L12 12v10.5zM12.8 13H19l3 4v5.5h-9.2z"/><path ${LINE} d="M7.5 1v5M5.7 2.7h3.6"/><path ${CUT} d="M5.9 22.5V19a1.6 1.6 0 0 1 3.2 0v3.5zM6.7 12.5h1.6v3H6.7zM16.5 17.5h1.7v3h-1.7z"/>`,
  duck: `<circle cx="8" cy="6.5" r="4"/><path d="M4.7 5.5L.8 7.5l4 1.5zM5.5 8.5C6 12 3 12.5 3 16c0 3 2.5 5 5.5 5H15c4.5 0 7-4 7.5-10-3 2-6.5 2.2-8.5 1.2-1.5-.8-2.3-2-2.2-4.2z"/><circle ${CUT} cx="7.3" cy="5.8" r="1"/><path ${CUT_LINE} d="M9.5 15.5c2 2 5.5 2 7.5 0"/>`,
  farm: `<path d="M2 22V11l4-7h12l4 7v11z"/><path ${CUT_LINE} d="M7.5 22v-8.5h9V22M7.5 13.5l9 8.5M16.5 13.5l-9 8.5M10 8h4"/>`,
  footballPitch: '<rect x="0" y="4" width="24" height="16" rx="1"/><path fill="none" stroke="var(--pin)" stroke-width="1.3" d="M12 4v16M0 8.5h4.5v7H0M24 8.5h-4.5v7H24"/><circle fill="none" stroke="var(--pin)" stroke-width="1.3" cx="12" cy="12" r="3"/>',
  grass: '<path d="M10.5 21C10.5 13 9 7 5.5 3c7 3 8 10 8 18zM13 21c0-7 1.5-11 6-14-2.5 4.5-3 8-3 14zM8 21c0-4-2-7-6-9 6 0 9 3.5 9 9z"/><path d="M2 20h20v2.5H2z"/>',
  grave: `<path d="M5.5 20V9a6.5 6.5 0 0 1 13 0v11zM3 20.5h18V23H3z"/><path ${CUT_LINE} d="M12 6.5V16M8.8 9.7h6.4"/>`,
  heart: `<path d="M12 14.5C6.5 11 4 8.5 4 5.5A4 4 0 0 1 12 4a4 4 0 0 1 8 1.5c0 3-2.5 5.5-8 9zM8.5 16h7v3h-7zM5.5 20h13v3h-13z"/><path ${CUT_LINE} d="M12 5v5.5M9.8 7h4.4"/>`,
  heather: `<path ${LINE} d="M12 23V6M12 20l-6-7M12 20l6-7"/><circle cx="12" cy="3" r="2"/><circle cx="9.5" cy="6.5" r="2"/><circle cx="14.5" cy="6.5" r="2"/><circle cx="9.5" cy="11" r="2"/><circle cx="14.5" cy="11" r="2"/><circle cx="5" cy="9.5" r="2"/><circle cx="3.5" cy="13.5" r="2"/><circle cx="19" cy="9.5" r="2"/><circle cx="20.5" cy="13.5" r="2"/>`,
  hill: '<path d="M0 20.5c4.5 0 5.5-11 10-11s6 11 11 11z"/><path d="M15.5 13c1-1.2 1.7-1.7 2.5-1.7 2.8 0 3.5 9.2 6 9.2h-4.5c-1.8-1.5-2.8-4.8-4-7.5z"/><circle cx="18" cy="5.5" r="3"/>',
  house: `<path d="M12 2L1 12h3v10h16V12h3z"/><path ${CUT} d="M10 22v-6h4v6zM10 9.5h4v3.5h-4z"/>`,
  liftBridge: '<path d="M1.8 2.8a2.2 2.2 0 0 1 4.4 0zM17.8 2.8a2.2 2.2 0 0 1 4.4 0zM1.5 2.5h21v2H18.8V8.5C17.5 6.2 15 5.5 12 5.5S6.5 6.2 5.2 8.5V4.5H1.5z"/><path fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" d="M5.5 4v18M2.2 4L.8 8.5 2.6 22M5.5 8.5H.8L5.5 13H1.5l4 4.5H2M18.5 4v18M21.8 4l1.4 4.5L21.4 22M18.5 8.5h4.7L18.5 13h4l-4 4.5H22M5.5 20.5c3.5-3.5 9.5-3.5 13 0M9.5 18.5V21M12 18v3M14.5 18.5V21"/><path d="M0 20.5h24v2.2H0z"/>',
  mallet: `<g transform="rotate(45 12 12)"><path d="M5 1h14v8H5zM10.5 9h3v14.5h-3z"/><path ${CUT_LINE} d="M8 1v8M16 1v8"/></g>`,
  manor: `<path d="M1 22V11.5h5.5V9L12 4l5.5 5v2.5H23V22z"/><path ${LINE} d="M12 5V1.5h3.5"/><path ${CUT} d="M10.3 22v-5h3.4v5zM10.7 10h2.6v3h-2.6zM3 14.5h2.2V18H3zM18.8 14.5H21V18h-2.2z"/>`,
  music: `<path d="M8 3l13-2v5L8 8z"/><path ${LINE} d="M8 19V5M20 16.5V3"/><circle cx="5.5" cy="19" r="3.5"/><circle cx="17.5" cy="16.5" r="3.5"/>`,
  reeds: `<path ${LINE} d="M6.5 20V9M12 20V6M17.5 20v-9M12 18l3-5"/><rect x="4.5" y="4" width="4" height="8" rx="2"/><rect x="10" y="1" width="4" height="8" rx="2"/><rect x="15.5" y="6" width="4" height="7.5" rx="2"/><path ${LINE} d="M2 21.5c2-1.5 3.5-1.5 5 0s3.5 1.5 5 0 3.5-1.5 5 0 3 1.5 5 0"/>`,
  oldTown: `<path d="M1 16V11l2.7-3.3L6.4 11v5zM7.2 16V8.6h1.4V6.7H10V4.8h2v1.9h1.4v1.9h1.4V16zM15.6 16V7l2.1-6.5L19.8 7v9zM20.6 16v-4.3l1.2-1.7 1.2 1.7V16zM.5 17.2h23V23H.5z"/><path ${CUT} d="M10.3 9.5h1.4V12h-1.4zM17 8.5h1.4V11H17zM9.6 23v-1.6a2.4 2.4 0 0 1 4.8 0V23z"/>`,
  rowing: `<circle cx="9" cy="4.5" r="3"/><path d="M1 15.5h22c-1.5 3-4 4.5-7.5 4.5h-7C5 20 2.5 18.5 1 15.5z"/><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M8.5 9.5V15"/><path ${LINE} d="M9 10.5l5 1.5M12 9.5l10 13"/>`,
  school: `<path d="M12 4L0 9.5 12 15l12-5.5z"/><path d="M5 13.5v4.5c3.5 3 10.5 3 14 0v-4.5l-7 3.2z"/><path ${LINE} d="M22 10.5v7"/>`,
  spring: `<path d="M12 1c3.5 4.5 5 6.7 5 9a5 5 0 0 1-10 0c0-2.3 1.5-4.5 5-9z"/><path ${LINE} d="M2 18c2-1.5 3.5-1.5 5 0s3.5 1.5 5 0 3.5-1.5 5 0 3 1.5 5 0M6 22.5c2-1.3 4-1.3 6 0s4 1.3 6 0"/>`,
  townHall: `<path d="M12 1.5L1 8v2.5h22V8zM3 12h3.5v7H3zM10.3 12h3.4v7h-3.4zM17.5 12H21v7h-3.5zM1 20h22v2.5H1z"/><circle ${CUT} cx="12" cy="6.5" r="1.5"/>`,
  train: `<path d="M7 1.5h10a3 3 0 0 1 3 3V16a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V4.5a3 3 0 0 1 3-3z"/><path ${LINE} d="M7.5 19L5 22.5M16.5 19l2.5 3.5"/><path ${CUT} d="M6.5 5.5h11v5.5h-11z"/><circle ${CUT} cx="8" cy="15" r="1.4"/><circle ${CUT} cx="16" cy="15" r="1.4"/>`,
  tree: '<circle cx="12" cy="6.5" r="5.5"/><circle cx="6.5" cy="11" r="5"/><circle cx="17.5" cy="11" r="5"/><path d="M10.3 12h3.4l1.3 11H9z"/>',
  windmill: `<path d="M8.5 9.5L12 6l3.5 3.5L18 23H6z"/><path ${CUT} d="M10.5 23v-4.5h3V23z"/><path stroke="var(--pin)" stroke-width="5.5" d="M4 1l16 16M20 1L4 17"/><path stroke="currentColor" stroke-width="2.8" stroke-linecap="round" d="M4 1l16 16M20 1L4 17"/>`,
} as const

type PlaceIcon = keyof typeof ICONS

/** For places that have no icon of their own below. */
const ICON_BY_KIND: Record<PlaceKind, PlaceIcon> = {
  building: 'house',
  chapel: 'chapel',
  monument: 'bust',
  trade: 'beer',
  estate: 'manor',
  wetland: 'reeds',
  upland: 'hill',
  sport: 'footballPitch',
}

const ICON_BY_PLACE: Partial<Record<string, PlaceIcon>> = {
  'scheyvaertshof': 'farm',
  'kasteeldomein': 'castle',
  'kasteel-ten-berg': 'castle',
  'molenhof': 'windmill',
  'putten-van-lacourt': 'duck',
  'veertienbunders': 'spring',
  'hazewinkel': 'rowing',
  'heihoek': 'heather',
  'kleine-heide': 'heather',
  'dries': 'grass',
  'sint-amanduskerk': 'church',
  'gemeentehuis': 'townHall',
  'heilig-hartbeeld': 'heart',
  'broekventje': 'broekventje',
  'sint-jorisschool': 'school',
  'vredesbrug': 'liftBridge',
  'brouwerij-de-valk': 'barrel',
  'brouwerij-van-roey': 'barrel',
  'rubenszaal': 'music',
  'kerkhof': 'grave',
  'tamme-kastanje': 'tree',
  'museum-herman-de-cuyper': 'mallet',
  'duitse-bunkers': 'bunker',
  'station-blaasveld': 'train',
  'basketpleintje': 'basketball',
  // Only on the old maps.
  'dendermonde': 'oldTown',
  'mechelen': 'oldTown',
}
