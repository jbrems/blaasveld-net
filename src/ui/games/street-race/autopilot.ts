import * as THREE from 'three'
import { type Route } from './route'
import { aheadOf, BRAKING, type Car, CORNERING, type DrivingControls, forwardSpeed, TOP_SPEED } from './driving'

/** How far ahead a driver looks for bends, in metres. */
const SIGHT = 90
const SIGHT_STEP = 6
/** Not on the very limit of the tyres, and without braking as late as possible. */
const CAUTION = { cornering: 0.4, braking: 0.45 }

/**
 * Drives the car along the route by itself, and slows down for bends.
 * @param along - Where the car is on the route.
 */
export function driveAlong(car: Car, along: number, route: Route): DrivingControls {
  const speed = Math.max(0, forwardSpeed(car))
  const target = route.at(along + 5 + speed * 0.3)
  const goal = target.position.sub(car.position)
  const ahead = aheadOf(car)
  const angle = Math.atan2(ahead.x * goal.z - ahead.z * goal.x, ahead.dot(goal))
  const wantedSpeed = safeSpeed(route, along)
  return {
    steer: THREE.MathUtils.clamp(angle * 2.6, -1, 1),
    throttle: THREE.MathUtils.clamp((wantedSpeed - speed) * 0.5, -1, 1),
    handbrake: false,
  }
}

/** The highest speed from which every bend in sight can still be taken. */
function safeSpeed(route: Route, along: number) {
  let safest = TOP_SPEED
  for (let distance = 0; distance <= SIGHT; distance += SIGHT_STEP) {
    const bend = Math.abs(route.at(along + distance).bend)
    const inBend = Math.sqrt(CORNERING * CAUTION.cornering / Math.max(bend, 0.001))
    safest = Math.min(safest, Math.sqrt(inBend ** 2 + 2 * BRAKING * CAUTION.braking * distance))
  }
  return safest
}
