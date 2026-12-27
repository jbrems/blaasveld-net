import { INK } from './image-colours'
import { foliage, hatching, lancet, penLine, type Point } from './pen-strokes'

type Quad = readonly [Point, Point, Point, Point]

// Traced by eye from a photo of the south side (1993, Onroerend Erfgoed); the units are the pixels of that photo.
const VIEW = { x: 118, y: 92, width: 660, height: 545 }

const SPIRE_SHADE: Quad = [[231, 135], [231, 137], [260, 303], [236, 303]]
const NAVE_ROOF: Quad = [[262, 399], [482, 401], [452, 467], [247, 467]]
const AISLE_ROOF: Quad = [[245, 516], [450, 516], [452, 538], [226, 538]]
const CHOIR_ROOF: Quad = [[540, 447], [680, 449], [706, 520], [556, 516]]
const APSE_ROOF: Quad = [[680, 449], [680, 451], [742, 523], [706, 520]]
const TOWER_SHADE: Quad = [[240, 306], [260, 306], [250, 470], [236, 470]]

const CYPRESS: Quad = [[132, 600], [174, 600], [157, 456], [153, 456]]

const SHADED = [SPIRE_SHADE, NAVE_ROOF, AISLE_ROOF, CHOIR_ROOF, APSE_ROOF, TOWER_SHADE]

const OUTLINES = [
  // The tower: weathercock, spire with corner turrets, belfry and shaft.
  penLine([231, 136], [231, 100]),
  penLine([222, 112], [240, 112]),
  penLine([188, 303], [231, 135], [260, 303]),
  penLine([222, 303], [231, 137]),
  penLine([194, 303], [199, 258], [206, 303]),
  penLine([248, 303], [254, 268], [259, 303]),
  penLine([180, 303], [266, 303], [262, 312], [184, 312], [180, 303]),
  penLine([186, 312], [186, 380]),
  penLine([260, 312], [259, 396]),
  penLine([180, 380], [250, 380]),
  penLine([183, 380], [183, 594]),
  penLine([183, 418], [171, 442], [171, 594]),
  penLine([250, 380], [246, 467]),
  // The nave, with the aisle below it.
  penLine([262, 399], [482, 401]),
  penLine([262, 399], [247, 467], [452, 467]),
  penLine([245, 467], [245, 516], [450, 516]),
  penLine([245, 516], [226, 538], [452, 538]),
  penLine([220, 538], [220, 594]),
  // The side gable.
  penLine([446, 459], [500, 375], [552, 450]),
  penLine([452, 455], [452, 594]),
  penLine([547, 447], [547, 538]),
  penLine([452, 460], [547, 460]),
  penLine([452, 538], [615, 541], [617, 594]),
  // The choir.
  penLine([540, 447], [680, 449], [742, 523]),
  penLine([680, 449], [706, 520]),
  penLine([552, 516], [706, 520], [744, 524]),
  penLine([748, 528], [748, 598]),
  penLine([700, 522], [700, 596]),
]

const BUTTRESSES = [
  ...[294, 345, 398].map(x => penLine([x, 474], [x, 514])),
  ...[288, 337, 395, 507].map(x => penLine([x, 546], [x, 594])),
  penLine([652, 522], [652, 596]),
]

const WINDOWS = [
  ...[208, 224].map(x => lancet({ x, top: 324, bottom: 377, width: 12 })),
  ...[199, 213, 227].map(x => lancet({ x, top: 432, bottom: 470, width: 9 })),
  ...[265, 318, 371, 423].map(x => lancet({ x, top: 479, bottom: 512, width: 18 })),
  ...[308, 367, 427, 482, 528].map(x => lancet({ x, top: 566, bottom: 592, width: 11 })),
  ...[{ x: 476, top: 432 }, { x: 488, top: 416 }, { x: 500, top: 400 }, { x: 512, top: 416 }, { x: 524, top: 432 }]
    .map(({ x, top }) => lancet({ x, top, bottom: 453, width: 7 })),
  lancet({ x: 628, top: 526, bottom: 584, width: 22 }),
  lancet({ x: 676, top: 526, bottom: 586, width: 26 }),
  lancet({ x: 723, top: 530, bottom: 586, width: 15 }),
]

const GREENERY = [
  foliage([128, 606], [764, 610], 15),
  foliage([140, 621], [752, 624], 12),
  // The cypress in front of the tower.
  hatching(CYPRESS, 11),
  penLine(...CYPRESS),
]

const BIRDS = ['M330,215 q8,-9 14,0 q7,-9 15,-1', 'M380,180 q6,-7 11,0 q6,-7 12,-1', 'M420,235 q6,-7 11,0 q6,-7 12,-1']

/**
 * A pen drawing of the Sint-Amandus church of Blaasveld, in the manner of an old sketchbook.
 */
export function ChurchSketch({ width }: { width: number }) {
  return (
    <svg width={width} height={width * VIEW.height / VIEW.width} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}>
      {SHADED.map((corners, index) => <path key={index} d={`M${corners.join(' L')} Z`} fill={INK} fillOpacity="0.16" />)}
      <path d={SHADED.map(corners => hatching(corners, hatchCount(corners))).join(' ')} fill="none" stroke={INK} strokeOpacity="0.5" strokeWidth="1.1" />
      <path d={WINDOWS.join(' ')} fill={INK} fillOpacity="0.8" stroke={INK} strokeWidth="1" />
      <path d={[...OUTLINES, ...BUTTRESSES].join(' ')} fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="214" cy="406" r="13" fill="none" stroke={INK} strokeWidth="2" />
      <path d="M214,406 V397 M214,406 L220,409" stroke={INK} strokeWidth="1.8" />
      <circle cx="499" cy="496" r="24" fill="none" stroke={INK} strokeWidth="2" />
      <circle cx="499" cy="496" r="18" fill={INK} fillOpacity="0.8" />
      <path d={GREENERY.join(' ')} fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      <path d={BIRDS.join(' ')} fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

/** One stroke per few pixels, so that wide roofs and narrow shadows look equally dense. */
function hatchCount([a, b, c, d]: Quad) {
  return Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(c[0] - d[0])) / 6)
}
