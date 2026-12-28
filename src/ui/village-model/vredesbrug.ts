import * as THREE from 'three'
import { type Beam, between, createBeams, type Position } from './beams'

/**
 * The Vredesbrug, the lift bridge of Willebroek, with the roadway down. Its place follows the orthophoto, the height of
 * the towers the LiDAR measurements, and the shape was drawn after photos; the smaller parts are approximate.
 *
 * In metres, seen from the middle of the canal: x runs along the road to Blaasveld, y up and z to the south.
 */
const POSITION = { east: -613.5, north: 396 }
const BEARING = -0.066

/** The straight legs of the towers, along the canal. */
const CANAL_LEG = 21.4
/** The legs on the side of the land lean outwards up to the shoulder, and from there back in. */
const TOWER = [
  { height: 0, depth: 2.4, halfWidth: 12.5 },
  { height: 35.5, depth: 6, halfWidth: 6.3 },
  { height: 42.5, depth: 3.2, halfWidth: 4.8 },
] as const
/** The heights of the crossbars between the legs on either side of the road. */
const CROSSBARS = [7, 13, 20, 27.5, 35.5, 42.5] as const
/** The heights of the bars between the canal leg and the land leg. */
const RUNGS = [3, 7, 11, 15, 19, 23, 27, 31, 35.5, 39, 42.5] as const

/** The underside of the arch between the towers, from a tower to the middle of the canal. */
const ARCH = [
  { x: CANAL_LEG, bottom: 35.5, top: 41.6 }, { x: 17.4, bottom: 38.4, top: 42 }, { x: 14, bottom: 39.3, top: 42.4 },
  { x: 10.8, bottom: 40, top: 42.7 }, { x: 7.4, bottom: 40.4, top: 42.7 }, { x: 4, bottom: 40.7, top: 42.7 }, { x: 0.6, bottom: 41, top: 42.7 },
] as const

const DECK = { halfLength: 20.7, halfWidth: 6.75, height: 0.9, trussAt: 4.7 }
/** The height of the curved girders along the roadway, from one end to the other. */
const BOW = [0.5, 1.8, 2.8, 3.5, 4, 4.2, 4.2, 4.2, 4, 3.5, 2.8, 1.8, 0.5] as const

const SHEAVE = { radius: 2.1, width: 0.7, places: [-4.5, 4.5] }
/** The machine room hangs on the outside of the tower on the Blaasveld side. */
const MACHINE_ROOM_SIDE = 1

type Side = -1 | 1
const SIDES = [-1, 1] as const

export function createVredesbrug() {
  const materials = {
    steel: new THREE.MeshLambertMaterial({ color: '#3f80ab' }),
    dark: new THREE.MeshLambertMaterial({ color: '#2f6386' }),
    cable: new THREE.MeshLambertMaterial({ color: '#4a5258' }),
    road: new THREE.MeshLambertMaterial({ color: '#8e8a83' }),
    window: new THREE.MeshLambertMaterial({ color: '#d5dde0' }),
  }
  const bridge = new THREE.Group()
  bridge.add(
    createBeams([...SIDES.flatMap(towerBeams), ...SIDES.flatMap(archBeams), ...deckBeams()], materials.steel),
    createBeams(SIDES.flatMap(cableBeams), materials.cable),
    ...SIDES.flatMap(side => createTowerHead(side, materials.steel, materials.dark)),
    ...createMachineRoom(materials.steel, materials.window),
    createBox([DECK.halfLength * 2, 0.5, DECK.halfWidth * 2], [0, DECK.height - 0.35, 0], materials.road),
  )
  bridge.position.set(POSITION.east, 0, -POSITION.north)
  bridge.rotation.y = BEARING
  return bridge
}

function towerBeams(side: Side): Beam[] {
  const frames = SIDES.flatMap(south => sideFrame(side, south))
  const faces = [canalLegAt, landLegAt].flatMap(legAt => crossFrame(height => legAt(side, -1, height), height => legAt(side, 1, height)))
  return [...frames, ...faces]
}

/** The canal leg and the land leg on one side of the road, with the ladder of bars between them. */
function sideFrame(side: Side, south: Side): Beam[] {
  const canalLeg = (height: number) => canalLegAt(side, south, height)
  const landLeg = (height: number) => landLegAt(side, south, height)
  const legs = TOWER.slice(1).flatMap(({ height }, index) => {
    const start = TOWER[index]?.height ?? 0
    return [
      { from: canalLeg(start), to: canalLeg(height), thickness: 0.9 },
      { from: landLeg(start), to: landLeg(height), thickness: 0.7 },
    ]
  })
  const bars = RUNGS.flatMap((height, index) => {
    const below = RUNGS[index - 1] ?? 0
    return [
      { from: canalLeg(height), to: landLeg(height), thickness: 0.35 },
      { from: canalLeg(below), to: landLeg(height), thickness: 0.28 },
    ]
  })
  return [...legs, ...bars]
}

/** The crossbars over the road, each held up in the middle by two diagonals. */
function crossFrame(left: (height: number) => Position, right: (height: number) => Position): Beam[] {
  return CROSSBARS.flatMap((height, index) => {
    const crossbar = { from: left(height), to: right(height), thickness: 0.45 }
    const below = CROSSBARS[index - 1]
    // The road passes under the lowest crossbar, so there are only short braces in the corners.
    if (below === undefined) {
      const inner = (share: number) => between([left(height), right(height)], share)
      return [
        crossbar,
        { from: left(1.5), to: inner(0.22), thickness: 0.45 },
        { from: right(1.5), to: inner(0.78), thickness: 0.45 },
      ]
    }
    const middle = between([left(height), right(height)], 0.5)
    return [
      crossbar,
      { from: left(below), to: middle, thickness: 0.38 },
      { from: right(below), to: middle, thickness: 0.38 },
    ]
  })
}

/** Half of the arch between the towers: two girders that nearly meet in the middle. */
function archBeams(side: Side): Beam[] {
  const point = (index: number, edge: 'bottom' | 'top', south: Side): Position => {
    const { x, [edge]: height } = ARCH[index] ?? ARCH[0]
    return [side * x, height, south * profileAt(Math.min(height, 42.5)).halfWidth]
  }
  const girders = SIDES.flatMap(south => ARCH.slice(1).flatMap((_, index): Beam[] => [
    { from: point(index, 'bottom', south), to: point(index + 1, 'bottom', south), thickness: 0.6 },
    { from: point(index, 'top', south), to: point(index + 1, 'top', south), thickness: 0.5 },
    { from: point(index + 1, 'bottom', south), to: point(index + 1, 'top', south), thickness: 0.3 },
    { from: point(index, 'top', south), to: point(index + 1, 'bottom', south), thickness: 0.3 },
  ]))
  const crossings = ARCH.slice(1).flatMap((_, index): Beam[] => [
    { from: point(index + 1, 'bottom', -1), to: point(index + 1, 'bottom', 1), thickness: 0.35 },
    { from: point(index + 1, 'top', -1), to: point(index + 1, 'top', 1), thickness: 0.3 },
    { from: point(index, 'bottom', -1), to: point(index + 1, 'bottom', 1), thickness: 0.25 },
  ])
  // Both halves meet in a hinge.
  const hinge = SIDES.map((south): Beam => ({ from: point(ARCH.length - 1, 'bottom', south), to: [0, 41.8, south * 4.9], thickness: 0.35 }))
  return [...girders, ...crossings, ...hinge]
}

/** The curved girders on both sides of the roadway, and the railings of the footpaths outside them. */
function deckBeams(): Beam[] {
  const { halfLength, halfWidth, height, trussAt } = DECK
  const xAt = (index: number) => -halfLength + index * 2 * halfLength / (BOW.length - 1)
  const girders = SIDES.flatMap((south) => {
    const z = south * trussAt
    const top = (index: number): Position => [xAt(index), height + (BOW[index] ?? 0), z]
    const foot = (index: number): Position => [xAt(index), height, z]
    const panels = BOW.slice(1).flatMap((_, index): Beam[] => {
      const leansBack = index < (BOW.length - 1) / 2
      return [
        { from: top(index), to: top(index + 1), thickness: 0.55 },
        { from: foot(index), to: top(index), thickness: 0.32 },
        { from: leansBack ? top(index) : foot(index), to: leansBack ? foot(index + 1) : top(index + 1), thickness: 0.32 },
      ]
    })
    return [...panels, { from: foot(0), to: foot(BOW.length - 1), thickness: 0.6 }]
  })
  const railings = SIDES.flatMap(south => [0.6, 1.1].map((up): Beam => ({
    from: [-halfLength, height + up, south * halfWidth], to: [halfLength, height + up, south * halfWidth], thickness: 0.1,
  })))
  return [...girders, ...railings]
}

/** The cables hold the ends of the curved girders, beside the roadway. */
function cableBeams(side: Side): Beam[] {
  return SHEAVE.places.flatMap(place => [-0.15, 0.15].flatMap(z => [19.3, 19.7].map((x): Beam => ({
    from: [side * x, DECK.height + 0.5, place + z], to: [side * x, 44.5, place + z], thickness: 0.12,
  }))))
}

/** The platform with the big wheels for the cables, and the counterweight that hangs under it while the bridge is down. */
function createTowerHead(side: Side, steel: THREE.Material, dark: THREE.Material) {
  const platform = createBox([6.4, 1.9, 10.4], [side * (CANAL_LEG + 0.4), 43.6, 0], steel)
  const counterweight = createBox([2, 4.5, 6], [side * (CANAL_LEG + 2.2), 39, 0], dark)
  const sheaves = SHEAVE.places.map((z) => {
    const sheave = new THREE.Mesh(new THREE.CylinderGeometry(SHEAVE.radius, SHEAVE.radius, SHEAVE.width, 24), dark)
    sheave.rotation.x = Math.PI / 2
    sheave.position.set(side * CANAL_LEG, 44.8, z)
    sheave.castShadow = true
    return sheave
  })
  const edge = (x: number, height: number): Beam => ({
    from: [side * x, height, -5.2], to: [side * x, height, 5.2], thickness: 0.1,
  })
  const railing = createBeams([18.6, 25].flatMap(x => [edge(x, 45.1), edge(x, 45.6)]), steel)
  return [platform, counterweight, ...sheaves, railing]
}

function createMachineRoom(steel: THREE.Material, glass: THREE.Material) {
  const side = MACHINE_ROOM_SIDE
  const [middle, front] = [side * (CANAL_LEG + 4.6), side * (CANAL_LEG + 7.1)]
  return [
    createBox([5.6, 0.3, 21], [side * (CANAL_LEG + 4.4), 6.9, 0], steel),
    createBox([5, 7, 7], [middle, 10.4, 0], steel),
    createBox([0.1, 1.2, 5.6], [front, 9.2, 0], glass),
    createBox([0.1, 1, 2.4], [front, 12.4, 0], glass),
  ]
}

function createBox(size: Position, position: Position, material: THREE.Material) {
  const box = new THREE.Mesh(new THREE.BoxGeometry(...size), material)
  box.position.set(...position)
  box.castShadow = true
  box.receiveShadow = true
  return box
}

function canalLegAt(side: Side, south: Side, height: number): Position {
  return [side * CANAL_LEG, height, south * profileAt(height).halfWidth]
}

function landLegAt(side: Side, south: Side, height: number): Position {
  const { depth, halfWidth } = profileAt(height)
  return [side * (CANAL_LEG + depth), height, south * halfWidth]
}

function profileAt(height: number) {
  const [foot, shoulder, top] = TOWER
  const [low, high] = height <= shoulder.height ? [foot, shoulder] : [shoulder, top]
  const share = (height - low.height) / (high.height - low.height)
  return {
    depth: low.depth + share * (high.depth - low.depth),
    halfWidth: low.halfWidth + share * (high.halfWidth - low.halfWidth),
  }
}
