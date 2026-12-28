import * as THREE from 'three'
import type { GroundPoint } from '@/domains/village-model/domain'
import { type Beam, between, createBeams, type Position } from './beams'

/**
 * The railway embankment between the canal and the level crossing on the Mechelsesteenweg. The rest of the village lies
 * on level ground, but without the embankment the railway bridge would hang in the air. The heights above the land next
 * to it follow the LiDAR measurements.
 */
const TRACK: readonly (readonly [east: number, north: number, height: number])[] = [
  [-606, 1083.5, 4.6], [-574, 1080, 4.6], [-503, 1073, 4.6], [-340, 1055, 5], [-295, 1048, 5], [-252, 1037, 5], [-222, 1027, 4.9],
  [-163, 1000, 4.6], [-102, 961, 4.6], [-50, 915, 4.6], [-4, 861, 4.5], [33, 806, 4.4], [57, 753, 4.2], [76, 700, 4.1],
  [97, 613, 4], [117, 516, 3.7], [138, 418, 3.2], [158, 320, 2.2], [178, 223, 1.2], [199, 125, 0.4], [208, 82, 0], [229, -18, 0],
]

/** Where a road or path runs underneath, by the middle and the length of the opening. */
const OPENINGS = [
  { at: [-332, 1054], length: 18 },
  { at: [-288.5, 1046.5], length: 10 },
  { at: [-264, 1040], length: 13 },
  { at: [75.5, 701], length: 6 },
] as const

/** The gap in the embankment for the canal and the road along its far bank. */
const CANAL_OPENING = { at: [-538.5, 1076.8], length: 71 } as const
/** The swing bridge over the canal, drawn after a photo: it turns on the round pier. */
const BRIDGE = { at: [-531.3, 1077], length: 56, bearing: -0.098, halfWidth: 4.2, deck: 4 } as const
/** The height of the curved girders of the swing bridge, from one end to the other. */
const BOW = [1.2, 2.6, 3.7, 4.6, 5.2, 5.6, 5.9, 6.4, 6.4, 5.9, 5.6, 5.2, 4.6, 3.7, 2.6, 1.2] as const
/** The flat span over the road along the far bank. */
const APPROACH = { at: [-566.5, 1080.4], length: 15 } as const
const PIER = { at: [-530.5, 1077], radius: 4.6 } as const
/** The wooden fenders that guide ships past the pier. */
const FENDERS = [
  [[-536, 1045], [-535.5, 1109]], [[-528, 1045], [-524, 1108]], [[-536, 1045], [-528, 1045]], [[-535.5, 1109], [-524, 1108]],
] as const
const FENDER_HEIGHT = 2.1

const HALF_CREST = 4.8
/** How far the slopes reach out for every metre of height. */
const SLOPE = 1.35
const HALF_BALLAST = 2.6
const DECK_THICKNESS = 0.9

interface Station {
  middle: THREE.Vector3
  /** Points to the left of the track, seen from the canal. */
  side: THREE.Vector3
}

/** In decimetres: north of this line the track is modelled here, and the flat railway of the model is not needed. */
const SOUTHERN_END = -250

export function isOnEmbankment(area: readonly GroundPoint[]) {
  return area.every(([, north]) => north > SOUTHERN_END)
}

export function createRailway() {
  const materials = {
    earth: new THREE.MeshLambertMaterial({ color: '#97a270', side: THREE.DoubleSide }),
    ballast: new THREE.MeshLambertMaterial({ color: '#8f8272', side: THREE.DoubleSide }),
    concrete: new THREE.MeshLambertMaterial({ color: '#b5afa3' }),
    steel: new THREE.MeshLambertMaterial({ color: '#6f8a6c' }),
    wood: new THREE.MeshLambertMaterial({ color: '#7a6a55' }),
  }
  const group = new THREE.Group()
  const distances = distancesAlongTrack()
  const total = distances.at(-1) ?? 0
  const openings = [...OPENINGS, CANAL_OPENING]
    .map(({ at, length }) => ({ middle: distanceNearest(at, distances), length }))
    .map(({ middle, length }) => ({ from: middle - length / 2, to: middle + length / 2 }))
    .sort((a, b) => a.from - b.from)
  const starts = [0, ...openings.map(({ to }) => to)]
  const ends = [...openings.map(({ from }) => from), total]
  starts.forEach((from, index) => {
    const stations = stationsBetween(from, ends[index] ?? total, distances)
    group.add(new THREE.Mesh(embankment(stations), materials.earth))
  })
  group.add(new THREE.Mesh(ballast(stationsBetween(0, total, distances)), materials.ballast))
  for (const { at, length } of OPENINGS) group.add(createDeck(at, length, distances, materials.concrete))
  group.add(createSwingBridge(materials.steel, materials.concrete))
  group.add(createDeck(APPROACH.at, APPROACH.length, distances, materials.steel))
  group.add(createBeams(FENDERS.flatMap(fenderBeams), materials.wood))
  group.traverse((object) => {
    object.castShadow = true
    object.receiveShadow = true
  })
  return group
}

function createSwingBridge(steel: THREE.Material, concrete: THREE.Material) {
  const { at: [east, north], length, bearing, halfWidth, deck } = BRIDGE
  const panels = BOW.length - 1
  const foot = (index: number, z: number): Position => [-length / 2 + index * length / panels, deck, z]
  const top = (index: number, z: number): Position => [foot(index, z)[0], deck + (BOW[index] ?? 0), z]
  const girders = [-halfWidth, halfWidth].flatMap(z => [
    { from: foot(0, z), to: foot(panels, z), thickness: 0.9 },
    { from: foot(0, z), to: top(0, z), thickness: 0.5 },
    ...BOW.slice(1).flatMap((_, index): Beam[] => {
      const leansBack = index >= panels / 2
      return [
        { from: top(index, z), to: top(index + 1, z), thickness: 0.6 },
        { from: foot(index + 1, z), to: top(index + 1, z), thickness: 0.35 },
        { from: leansBack ? top(index, z) : foot(index, z), to: leansBack ? foot(index + 1, z) : top(index + 1, z), thickness: 0.4 },
      ]
    }),
  ])
  // Trains need headroom, so only the high middle part is joined over the track; the heaviest frame stands on the pier.
  const crossings = BOW.flatMap((height, index): Beam[] => height < 5.5
    ? []
    : [{ from: top(index, -halfWidth), to: top(index, halfWidth), thickness: height > 6 ? 0.8 : 0.35 }])
  const portal = [7, 8].flatMap(index => [-halfWidth, halfWidth].map((z): Beam => ({ from: foot(index, z), to: top(index, z), thickness: 0.9 })))
  const bridge = new THREE.Group()
  bridge.add(createBeams([...girders, ...crossings, ...portal], steel))
  const floor = new THREE.Mesh(new THREE.BoxGeometry(length, 0.6, halfWidth * 2), steel)
  floor.position.y = deck
  bridge.add(floor)
  bridge.position.set(east, 0, -north)
  bridge.rotation.y = bearing

  const pier = new THREE.Mesh(new THREE.CylinderGeometry(PIER.radius, PIER.radius, deck - 0.3, 24), concrete)
  pier.position.set(PIER.at[0], (deck - 0.3) / 2, -PIER.at[1])
  const group = new THREE.Group()
  group.add(bridge, pier)
  return group
}

/** Rows of planks between posts in the water. */
function fenderBeams([from, to]: typeof FENDERS[number]): Beam[] {
  const line = (height: number): [Position, Position] => [[from[0], height, -from[1]], [to[0], height, -to[1]]]
  const planks = [0.5, 1.3, FENDER_HEIGHT].map((height): Beam => ({ from: line(height)[0], to: line(height)[1], thickness: 0.4 }))
  const posts = Math.max(2, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / 3))
  return [...planks, ...Array.from({ length: posts + 1 }, (_, post): Beam => ({
    from: between(line(0), post / posts), to: between(line(FENDER_HEIGHT + 0.2), post / posts), thickness: 0.5,
  }))]
}

/** The short bridge that carries the track over an opening in the embankment. */
function createDeck(at: readonly [number, number], length: number, distances: readonly number[], material: THREE.Material) {
  const { middle, side } = stationAt(distanceNearest(at, distances), distances)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(length + 1, DECK_THICKNESS, HALF_CREST * 2), material)
  deck.position.copy(middle).setY(middle.y - DECK_THICKNESS / 2)
  deck.rotation.y = Math.atan2(-side.x, -side.z)
  return deck
}

function embankment(stations: readonly Station[]) {
  const sections = stations.map(({ middle, side }) => {
    const foot = HALF_CREST + middle.y * SLOPE
    return [[foot, 0], [HALF_CREST, middle.y], [-HALF_CREST, middle.y], [-foot, 0]]
      .map(([out = 0, up = 0]) => middle.clone().addScaledVector(side, out).setY(up))
  })
  const ends = [sections[0], sections.at(-1)].flatMap(section => section ? quad(section[0], section[1], section[2], section[3]) : [])
  return toGeometry([...skin(sections), ...ends])
}

function ballast(stations: readonly Station[]) {
  return toGeometry(skin(stations.map(({ middle, side }) => [HALF_BALLAST, -HALF_BALLAST].map(out =>
    middle.clone().addScaledVector(side, out).setY(middle.y + 0.35)))))
}

/** Stretches a surface over consecutive cross-sections. */
function skin(sections: readonly (readonly THREE.Vector3[])[]) {
  return sections.slice(1).flatMap((section, index) =>
    section.slice(1).flatMap((_, corner) =>
      quad(sections[index]?.[corner], section[corner], section[corner + 1], sections[index]?.[corner + 1])))
}

function quad(a?: THREE.Vector3, b?: THREE.Vector3, c?: THREE.Vector3, d?: THREE.Vector3) {
  return a && b && c && d ? [a, b, c, a, c, d] : []
}

function toGeometry(corners: THREE.Vector3[]) {
  const geometry = new THREE.BufferGeometry().setFromPoints(corners)
  geometry.computeVertexNormals()
  return geometry
}

function distancesAlongTrack() {
  let distance = 0
  return TRACK.map(([east, north], index) => {
    const [previousEast, previousNorth] = TRACK[index - 1] ?? [east, north]
    distance += Math.hypot(east - previousEast, north - previousNorth)
    return distance
  })
}

function distanceNearest([east, north]: readonly [number, number], distances: readonly number[]) {
  const total = distances.at(-1) ?? 0
  let nearest = { distance: 0, gap: Infinity }
  for (let distance = 0; distance <= total; distance += 0.5) {
    const { middle } = stationAt(distance, distances)
    const gap = Math.hypot(middle.x - east, middle.z + north)
    if (gap < nearest.gap) nearest = { distance, gap }
  }
  return nearest.distance
}

/** The corners of the track between two distances, and those distances themselves. */
function stationsBetween(from: number, to: number, distances: readonly number[]) {
  return [from, ...distances.filter(distance => distance > from + 0.5 && distance < to - 0.5), to]
    .map(distance => stationAt(distance, distances))
}

function stationAt(distance: number, distances: readonly number[]): Station {
  const next = Math.max(1, distances.findIndex(corner => corner >= distance))
  const [start, end] = [TRACK[next - 1], TRACK[next]]
  const [startDistance, endDistance] = [distances[next - 1], distances[next]]
  if (!start || !end || startDistance === undefined || endDistance === undefined) throw new Error(`No track at ${distance}`)
  const share = (distance - startDistance) / (endDistance - startDistance)
  const middle = new THREE.Vector3(...toScene(start)).lerp(new THREE.Vector3(...toScene(end)), share)
  const direction = new THREE.Vector3(end[0] - start[0], 0, start[1] - end[1]).normalize()
  return { middle, side: new THREE.Vector3(direction.z, 0, -direction.x) }
}

function toScene([east, north, height]: readonly [number, number, number]): Position {
  return [east, height, -north]
}
