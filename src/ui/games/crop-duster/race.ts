import * as THREE from 'three'
import { directionOf, type Flight, type FlightControls, fly, headingTowards, setLevel, SPEED } from './flight-physics'
import { isThroughRing, type Ring } from './rings'
import type { VillageLimits } from './village-limits'

export type RaceEvent = 'ring' | 'crash' | 'finish'

export interface Race {
  readonly flight: Flight
  /** The rings that are left, which can be flown in any order. */
  remaining: readonly Ring[]
  /** The ring that was flown last, and in which direction. */
  last?: { ring: Ring, heading: number }
  crashes: number
  /** In seconds. */
  elapsed: number
}

export interface RaceSurroundings {
  rings: readonly Ring[]
  start: THREE.Vector3
  limits: VillageLimits
  isHit: (from: THREE.Vector3, flight: Flight) => boolean
}

/** In metres per second: the plane picks up speed during the countdown. */
const START_SPEED = 15

/** The plane is already in the air, facing the first ring. */
export function startRace({ start, rings }: RaceSurroundings): Race {
  const flight = { position: start.clone(), orientation: new THREE.Quaternion(), heading: 0, pitch: 0, turn: 0, roll: 0, pull: 0, speed: START_SPEED }
  setLevel(flight, rings[0] ? headingTowards(start, rings[0].position) : 0)
  return { flight, remaining: rings, crashes: 0, elapsed: 0 }
}

/**
 * Flies on for a moment.
 * @returns What happened, if anything.
 */
export function advanceRace(race: Race, { limits, isHit }: RaceSurroundings, controls: FlightControls, seconds: number): RaceEvent | undefined {
  const { flight } = race
  const from = flight.position.clone()
  fly(flight, limits.keepClose(flight, controls, seconds), seconds)
  race.elapsed += seconds
  if (isHit(from, flight)) {
    race.crashes++
    return 'crash'
  }
  const flown = race.remaining.find(ring => isThroughRing(from, flight.position, ring))
  if (!flown) return
  race.last = { ring: flown, heading: headingThrough(flown, flight) }
  race.remaining = race.remaining.filter(ring => ring !== flown)
  return race.remaining.length === 0 ? 'finish' : 'ring'
}

/** A ring faces the free way along the street or the water: the plane follows it, in the direction in which it came. */
function headingThrough({ direction }: Ring, flight: Flight) {
  const isAlong = directionOf(flight).dot(direction) > 0
  return Math.atan2(direction.x, -direction.z) + (isAlong ? 0 : Math.PI)
}

/** After a crash the plane continues from the last ring, or from the start. */
export function returnToLastRing({ flight, last }: Race, { rings, start }: RaceSurroundings) {
  flight.position.copy(last?.ring.position ?? start)
  setLevel(flight, last?.heading ?? (rings[0] ? headingTowards(start, rings[0].position) : 0))
  flight.speed = SPEED.brake
}
