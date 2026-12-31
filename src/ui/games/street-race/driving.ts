import * as THREE from 'three'
import { turnBetween } from '../crop-duster/flight-physics'
import { toRight } from './route'

export interface DrivingControls {
  /** From -1, braking or reversing, to 1, full throttle. */
  throttle: number
  /** From -1, to the left, to 1, to the right. */
  steer: number
  /** Lets the tail slide out, for sharp bends. */
  handbrake: boolean
}

/** On dirt the car is as quick as on the road, but it throws up dust. */
export type Surface = 'road' | 'dirt' | 'grass'

export interface Car {
  position: THREE.Vector3
  /** In radians, clockwise from the north. */
  heading: number
  /** In metres per second. */
  velocity: THREE.Vector3
  /** The steering wheel, eased towards what is being steered. */
  steering: number
  /** How quickly the car turns, in radians per second, clockwise. */
  spin: number
  /** From 0, while the handbrake makes the tyres slide, to 1. */
  grip: number
}

const UP = new THREE.Vector3(0, 1, 0)
/** In metres per second. */
export const TOP_SPEED = 46
const REVERSE_SPEED = 9
/** In metres per second, per second. */
const ACCELERATION = 15
export const BRAKING = 26
const HANDBRAKING = 4
/** How quickly the car slows down by itself. */
const ROLLING_RESISTANCE = 0.3
const GRASS_SPEED = 15
const GRASS_RESISTANCE = 2.2
/** The sideways acceleration that the tyres can hold. */
export const CORNERING = 40
/** In metres. */
const TURNING_CIRCLE = 4.2
/** How quickly the steering wheel and the car follow the player. Sliding, the car is lazier, which keeps a drift smooth. */
const RESPONSE = { sliding: { wheel: 11, spin: 12 }, normal: { wheel: 16, spin: 20 } }
/** How quickly the tyres stop a sideways slide. */
const SIDEWAYS_RESISTANCE = { sliding: 0.35, normal: 10 }
/** The part of a slide that becomes speed ahead when the tyres grip again. */
const SLIDE_TO_SPEED = 0.7
const SLIDE = {
  /** In metres per second: the handbrake only makes a car slide that drives faster. */
  from: 2.5,
  /** Up to the slow speed the car can spin all the way round, from the fast one it stays at an angle. In metres per second. */
  slow: 13,
  fast: 26,
  /** How quickly the tail swings out, in radians per second. */
  spin: { slow: 4.6, fast: 3.4 },
  /** The largest angle at high speed between where the car points and where it goes, in radians. */
  mostAngle: 1.25,
  /** The sideways acceleration that bends the way of the car to where it points, in metres per second, per second. */
  pull: 46,
  /** The most that the way of the car bends, in radians per second. */
  mostBend: 4,
  /** The tyres find their grip back in this many seconds, so that the slide lasts a little longer than the handbrake. */
  recovery: 0.9,
}

/**
 * Drives a car on for a moment. It goes where it points, except that the handbrake makes it slide through the bend sideways.
 */
export function drive(car: Car, { throttle, steer, handbrake }: DrivingControls, surface: Surface, seconds: number) {
  const { damp, lerp } = THREE.MathUtils
  const isSliding = handbrake && car.velocity.length() > SLIDE.from
  car.grip = isSliding ? 0 : Math.min(1, car.grip + seconds / SLIDE.recovery)
  const { sliding, normal } = RESPONSE
  car.steering = damp(car.steering, steer, lerp(sliding.wheel, normal.wheel, car.grip), seconds)
  car.spin = damp(car.spin, lerp(slidingSpin(car), grippingSpin(car), car.grip), lerp(sliding.spin, normal.spin, car.grip), seconds)
  car.heading += car.spin * seconds

  bendSlide(car, seconds)

  const total = car.velocity.length()
  const ahead = aheadOf(car)
  const right = toRight(ahead)
  const sideways = car.velocity.dot(right)
  const remaining = damp(sideways, 0, lerp(SIDEWAYS_RESISTANCE.sliding, SIDEWAYS_RESISTANCE.normal, car.grip ** 2), seconds)
  let forward = car.velocity.dot(ahead)
  if (throttle > 0 && forward > 0) forward = Math.min(Math.max(forward, total), forward + (Math.abs(sideways) - Math.abs(remaining)) * SLIDE_TO_SPEED)
  forward = accelerate(forward, throttle, seconds)
  if (handbrake) forward -= Math.sign(forward) * Math.min(Math.abs(forward), HANDBRAKING * seconds)
  if (surface === 'grass' && forward > GRASS_SPEED) forward = damp(forward, GRASS_SPEED, GRASS_RESISTANCE, seconds)
  car.velocity.copy(ahead).multiplyScalar(forward).addScaledVector(right, remaining)
  car.position.addScaledVector(car.velocity, seconds)
}

/** With grip, the car turns as sharply as its tyres can hold. */
function grippingSpin(car: Car) {
  const speed = forwardSpeed(car)
  return car.steering * Math.sign(speed) * Math.min(Math.abs(speed) / TURNING_CIRCLE, CORNERING / Math.max(1, Math.abs(speed)))
}

/** Sliding, the tail swings out quickly. Steering the other way brings it back. */
function slidingSpin(car: Car) {
  const { lerp, clamp, smoothstep } = THREE.MathUtils
  const haste = smoothstep(car.velocity.length(), SLIDE.slow, SLIDE.fast)
  const angle = slideAngle(car) * Math.sign(car.steering)
  const room = 1 - clamp(angle / SLIDE.mostAngle, 0, 1)
  return car.steering * lerp(SLIDE.spin.slow, SLIDE.spin.fast, haste) * lerp(1, room, haste)
}

/** A sliding car does not just go straight on: the way it goes bends to where it points, without losing speed. */
function bendSlide(car: Car, seconds: number) {
  const bend = Math.min(SLIDE.mostBend, SLIDE.pull / Math.max(1, car.velocity.length()))
  const turn = Math.sin(slideAngle(car)) * bend * (1 - car.grip) * seconds
  // Headings go clockwise, and angles around the upright axis the other way.
  car.velocity.applyAxisAngle(UP, -turn)
}

/** The angle from where the car goes to where it points, in radians: positive when it points more to the right. */
export function slideAngle(car: Car) {
  if (car.velocity.length() < 2) return 0
  return turnBetween(headingOf(car.velocity), car.heading)
}

function accelerate(speed: number, throttle: number, seconds: number) {
  if (throttle > 0 && speed >= 0) return speed + throttle * ACCELERATION * (1 - speed / TOP_SPEED) * seconds
  if (throttle > 0) return Math.min(0, speed + throttle * BRAKING * seconds)
  if (throttle < 0 && speed > 0) return Math.max(0, speed + throttle * BRAKING * seconds)
  if (throttle < 0) return Math.max(-REVERSE_SPEED, speed + throttle * ACCELERATION * 0.6 * seconds)
  return THREE.MathUtils.damp(speed, 0, ROLLING_RESISTANCE, seconds)
}

export function aheadOf({ heading }: Pick<Car, 'heading'>) {
  return new THREE.Vector3(Math.sin(heading), 0, -Math.cos(heading))
}

/** Negative in reverse. */
export function forwardSpeed(car: Car) {
  return car.velocity.dot(aheadOf(car))
}

export function slideSpeed(car: Car) {
  return Math.abs(car.velocity.dot(toRight(aheadOf(car))))
}

export function headingOf({ x, z }: THREE.Vector3) {
  return Math.atan2(x, -z)
}
