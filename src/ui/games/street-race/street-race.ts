import * as THREE from 'three'
import { driveAlong } from './autopilot'
import type { Streets } from './collisions'
import { type Car, type DrivingControls, drive, headingOf } from './driving'
import type { Checkpoint, Route } from './route'

export interface StreetRace {
  car: Car
  /** Where the car is on the route, for as long as it drives by itself. */
  along: number
  /** The number of checkpoints that the car has driven through. */
  passed: number
  /** In seconds since the start. */
  elapsed: number
  /** The seconds that the car has been trying to drive without getting anywhere. */
  stuckFor: number
}

export type StreetRaceEvent = 'checkpoint' | 'finish' | 'crash' | 'reset'

/** Touching a checkpoint with the side of the car is enough, in metres. */
const TOUCH = 1.2
const RESET_SPEED = 6
const STUCK_TIME = 2.2
/** A longer frame is divided, or a fast car could pass through a wall. In seconds. */
const LONGEST_STEP = 1 / 60
/** A lighter touch makes no sound, in metres per second. */
const HARD_HIT = 5
/** From here a checkpoint in front of the car is easy to see: in metres, and in radians to either side. */
const VIEW = { length: 260, halfAngle: 0.5, step: 4 }

/** The car stands still at the start. */
export function startStreetRace(route: Route): StreetRace {
  const car: Car = { position: new THREE.Vector3(), heading: 0, velocity: new THREE.Vector3(), steering: 0, spin: 0, grip: 1 }
  putOnRoad(car, route, 0, 0)
  return { car, along: 0, passed: 0, elapsed: 0, stuckFor: 0 }
}

/** Drives along the route without a player. */
export function driveItself(race: StreetRace, route: Route, streets: Streets, seconds: number) {
  move(race.car, route, streets, driveAlong(race.car, race.along, route), seconds)
  race.along = route.locate(race.car.position, race.along).along
}

/**
 * Drives on for a moment.
 * @returns What happened, if anything.
 */
export function advanceStreetRace(race: StreetRace, route: Route, streets: Streets, controls: DrivingControls, seconds: number): StreetRaceEvent | undefined {
  const { car } = race
  race.elapsed += seconds
  const impact = move(car, route, streets, controls, seconds)
  if (passCheckpoint(race, route)) return race.passed === route.checkpoints.length ? 'finish' : 'checkpoint'

  const isTrying = Math.abs(controls.throttle) > 0.4
  race.stuckFor = isTrying && car.velocity.length() < 1.5 ? race.stuckFor + seconds : 0
  const { x, z } = car.position
  if (race.stuckFor > STUCK_TIME || streets.isDeepWater(x, z) || streets.isOutside(x, z)) {
    putOnRoad(car, route, route.checkpoints[race.passed - 1]?.along ?? 0, RESET_SPEED)
    race.stuckFor = 0
    return 'reset'
  }
  if (impact > HARD_HIT) return 'crash'
}

/** @returns Whether the car just drove through the next checkpoint. */
export function passCheckpoint(race: StreetRace, route: Route) {
  const next = nextCheckpoint(race, route)
  if (!next || next.position.distanceTo(race.car.position) > next.radius + TOUCH) return false
  race.passed++
  return true
}

export function nextCheckpoint({ passed }: StreetRace, { checkpoints }: Route): Checkpoint | undefined {
  return checkpoints[passed]
}

/** Whether a checkpoint is in front of the car, without houses in between. */
export function isInView({ position, heading }: Car, checkpoint: Checkpoint, streets: Streets) {
  const way = checkpoint.position.clone().sub(position)
  const distance = way.length()
  const ahead = new THREE.Vector3(Math.sin(heading), 0, -Math.cos(heading))
  if (distance > VIEW.length || way.angleTo(ahead) > VIEW.halfAngle) return false
  way.normalize()
  for (let along = VIEW.step; along < distance - checkpoint.radius; along += VIEW.step) {
    if (streets.isSolid(position.x + way.x * along, position.z + way.z * along)) return false
  }
  return true
}

/** @returns How hard the car hit something, in metres per second. */
function move(car: Car, route: Route, streets: Streets, controls: DrivingControls, seconds: number) {
  const steps = Math.max(1, Math.ceil(seconds / LONGEST_STEP - 0.001))
  let hardest = 0
  for (let step = 0; step < steps; step++) {
    const before = car.position.clone()
    drive(car, controls, streets.surfaceAt(car.position.x, car.position.z), seconds / steps)
    hardest = Math.max(hardest, streets.collide(car, before))
  }
  return hardest
}

function putOnRoad(car: Car, route: Route, along: number, speed: number) {
  const { position, direction } = route.at(along)
  car.position.copy(position)
  car.heading = headingOf(direction)
  car.velocity.copy(direction).multiplyScalar(speed)
  Object.assign(car, { steering: 0, spin: 0, grip: 1 })
}
