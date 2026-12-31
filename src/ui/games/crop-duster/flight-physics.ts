import * as THREE from 'three'

export interface FlightControls {
  /** From -1, hard to the left, to 1, hard to the right. */
  turn: number
  /** From -1, nose down, to 1, nose up. */
  climb: number
  brake: boolean
  /** Nothing levels off by itself, so that the plane can roll and loop. */
  isFree: boolean
}

export interface Flight {
  /** In metres: x is east, y is up and z is south, with the church in the middle. */
  position: THREE.Vector3
  orientation: THREE.Quaternion
  /** In radians, clockwise from the north. */
  heading: number
  pitch: number
  /** How far the plane is banked, eased towards what is being steered: from -1, fully to the left, to 1. */
  turn: number
  /** Flying freely, how fast the plane rolls, eased, from -1 to 1. */
  roll: number
  /** How hard the nose is pushed down or pulled up, eased, from -1 to 1. */
  pull: number
  /** In metres per second. */
  speed: number
}

export const NO_CONTROLS: FlightControls = { turn: 0, climb: 0, brake: false, isFree: false }

/** In metres per second. */
export const SPEED = { brake: 34, turbo: 92 } as const
/** In radians. */
export const MAX_PITCH = 0.62
/** In radians per second. */
const TURN_RATE = 1
/** How much sharper a full turn gets by pulling the nose up: 1 is twice as sharp. */
const PULL_SHARPNESS = 1
/** The part of the climb that a pull loses in a full turn, because it goes into the turn. */
const PULL_LOST_IN_TURN = 0.65
/** In radians: how far the plane tips over in a full turn. */
const BANK = 0.95
/** Flying freely, how fast the plane rolls, and pitches for a looping. In radians per second. */
const ROLL_RATE = 2.8
const LOOP_RATE = 1.3
/** Flying freely, a plane that is this close to level becomes exactly level. In radians. */
const NEARLY_LEVEL = 0.07
/** How fast the plane rights itself after flying freely, and when it touches the ground. In radians per second. */
const RECOVERY_RATE = 8
const GROUND_RECOVERY_RATE = 5
/** The plane only has to right itself when it is further off than one frame of steering. In radians. */
const OFF_COURSE = 0.4
/** How quickly the plane follows the controls: higher is more abrupt. */
const RESPONSE = { turn: 5, pull: 9, pitch: 3.2, speed: 1.6 }
/** The plane skims over the ground instead of crashing into it. In metres. */
const LOWEST = 2.6
/** Flying freely there is room for loopings far above the clouds. */
const HIGHEST = { levelling: 550, free: 1500 }
/** The nose comes down over this many metres below the highest point. */
const CEILING_SOFTNESS = 150

/** Puts the plane level, with its nose in a direction. */
export function setLevel(flight: Flight, heading: number) {
  Object.assign(flight, { heading, pitch: 0, turn: 0, roll: 0, pull: 0 })
  flight.orientation.copy(attitude(heading, 0, 0))
}

/**
 * Flies the plane on: it always moves ahead at full speed unless it brakes.
 */
export function fly(flight: Flight, controls: FlightControls, seconds: number) {
  const { damp } = THREE.MathUtils
  flight.speed = damp(flight.speed, controls.brake ? SPEED.brake : SPEED.turbo, RESPONSE.speed, seconds)
  flight.pull = damp(flight.pull, controls.climb, RESPONSE.pull, seconds)
  if (controls.isFree) steerFreely(flight, controls, seconds)
  else steerLevel(flight, controls, seconds)
  flight.position.addScaledVector(directionOf(flight), flight.speed * seconds)
  if (flight.position.y > LOWEST) return
  flight.position.y = LOWEST
  flight.pitch = Math.max(0, flight.pitch)
  flight.orientation.rotateTowards(attitude(flight.heading, flight.pitch, 0), GROUND_RECOVERY_RATE * seconds)
}

/** The plane turns while it banks, sharper when the nose is pulled up at the same time, and levels off by itself. */
function steerLevel(flight: Flight, { turn, climb }: FlightControls, seconds: number) {
  const { damp } = THREE.MathUtils
  flight.turn = damp(flight.turn, turn, RESPONSE.turn, seconds)
  const bank = Math.abs(flight.turn)
  flight.heading += flight.turn * TURN_RATE * (1 + Math.max(0, flight.pull) * bank * PULL_SHARPNESS) * seconds
  const climbLeft = climb > 0 ? 1 - bank * PULL_LOST_IN_TURN : 1
  const steepest = MAX_PITCH * Math.min(1, (HIGHEST.levelling - flight.position.y) / CEILING_SOFTNESS)
  flight.pitch = Math.min(damp(flight.pitch, climb * MAX_PITCH * climbLeft, RESPONSE.pitch, seconds), Math.max(-MAX_PITCH, steepest))
  const wanted = attitude(flight.heading, flight.pitch, flight.turn * BANK)
  const isOffCourse = flight.orientation.angleTo(wanted) > OFF_COURSE
  flight.orientation.rotateTowards(wanted, isOffCourse ? RECOVERY_RATE * seconds : Math.PI)
}

/** The plane rolls and pitches around its own axes without any limit, and stays the way it was steered. */
function steerFreely(flight: Flight, { turn, climb }: FlightControls, seconds: number) {
  const { orientation } = flight
  // Between -1 and 1, the turn is how fast the plane rolls here.
  flight.roll = THREE.MathUtils.damp(flight.roll, turn, RESPONSE.pull, seconds)
  orientation.multiply(turnAround('z', -flight.roll * ROLL_RATE * seconds))
  orientation.multiply(turnAround('x', flight.pull * LOOP_RATE * seconds))
  // The lift of banked wings pulls the nose around, most of all in level flight.
  const direction = directionOf(flight)
  const bank = -wingOf(flight).y
  orientation.premultiply(turnAround('y', -bank * Math.hypot(direction.x, direction.z) * TURN_RATE * seconds))
  if (turn === 0 && climb === 0) settle(flight, seconds)

  lowerNoseNearCeiling(flight, seconds)
  followOrientation(flight)
}

/** Near the highest point the plane tips over to level, but it can still turn and roll. */
function lowerNoseNearCeiling(flight: Flight, seconds: number) {
  const closeness = THREE.MathUtils.clamp((flight.position.y - HIGHEST.free) / CEILING_SOFTNESS + 1, 0, 1)
  const direction = directionOf(flight)
  if (closeness === 0 || direction.y <= 0) return
  // Straight up there is no way ahead to tip over to: then the belly side will do.
  const isVertical = Math.hypot(direction.x, direction.z) < 0.01
  const aside = isVertical ? wingOf(flight) : direction.clone().cross(AXES.y).normalize()
  const angle = Math.min(Math.asin(Math.min(1, direction.y)), closeness * RECOVERY_RATE * seconds)
  flight.orientation.premultiply(new THREE.Quaternion().setFromAxisAngle(aside, -angle))
}

/** Without this, letting go exactly level would be almost impossible. */
function settle({ orientation }: Flight, seconds: number) {
  const { x: pitch, y: yaw, z: roll } = new THREE.Euler().setFromQuaternion(orientation, 'YXZ')
  if (Math.abs(roll) > NEARLY_LEVEL) return
  const { damp } = THREE.MathUtils
  const settledPitch = Math.abs(pitch) > NEARLY_LEVEL ? pitch : damp(pitch, 0, RESPONSE.pitch, seconds)
  orientation.copy(attitude(-yaw, settledPitch, -damp(roll, 0, RESPONSE.pitch, seconds)))
}

/** Keeps the angles up to date, for when the plane has to level off again. */
function followOrientation(flight: Flight) {
  const direction = directionOf(flight)
  flight.heading = Math.atan2(direction.x, -direction.z)
  flight.pitch = Math.asin(THREE.MathUtils.clamp(direction.y, -1, 1))
  flight.turn = THREE.MathUtils.clamp(-wingOf(flight).y / Math.sin(BANK), -1, 1)
}

/**
 * @param heading - Clockwise from the north.
 * @param bank - Positive is over to the right.
 */
export function attitude(heading: number, pitch: number, bank: number) {
  return new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, -heading, -bank, 'YXZ'))
}

const AXES = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) }

function turnAround(axis: keyof typeof AXES, angle: number) {
  return new THREE.Quaternion().setFromAxisAngle(AXES[axis], angle)
}

/** Where the nose points. */
export function directionOf({ orientation }: Pick<Flight, 'orientation'>) {
  return new THREE.Vector3(0, 0, -1).applyQuaternion(orientation)
}

/** Where the right wing points. */
export function wingOf({ orientation }: Pick<Flight, 'orientation'>) {
  return new THREE.Vector3(1, 0, 0).applyQuaternion(orientation)
}

export function headingTowards(from: THREE.Vector3, to: THREE.Vector3) {
  return Math.atan2(to.x - from.x, from.z - to.z)
}

/** The shortest way to turn from one heading to another, in radians: positive is to the right. */
export function turnBetween(from: number, to: number) {
  return THREE.MathUtils.euclideanModulo(to - from + Math.PI, Math.PI * 2) - Math.PI
}
