import * as THREE from 'three'
import { turnBetween } from '../crop-duster/flight-physics'
import { aheadOf, type Car, forwardSpeed, slideAngle, TOP_SPEED } from './driving'

/** In metres behind and above the car. */
const DISTANCE = { slow: 5.1, fast: 6.7, closest: 2.3 }
const HEIGHT = 2.3
/** The point in front of the car that the camera looks at. */
const LOOK_AHEAD = 7
const LOOK_HEIGHT = 1.2
/** How quickly the camera swings in behind the car: higher is more abrupt. */
const RESPONSE = 5
/** From 0, always behind the car, to 1, always behind where it goes. */
const SLIDE_SHARE = 0.6
const FIELD_OF_VIEW = 62
const RUSH_FIELD_OF_VIEW = 16
/** On an upright phone the view is widened, or the next bend would be out of sight. */
const NARROW_SCREEN_EXTRA = 12
/** Near enough to see the bonnet, in metres. */
const NEAREST_VIEW = 0.4
/** The place of the driver's eyes, just in front of the windscreen, or the roof would be in the way. */
const DRIVER = { ahead: 0.25, height: 1.32 }

export type RaceView = 'chase' | 'driver'

export interface RaceCamera {
  camera: THREE.PerspectiveCamera
  follow: (car: Car, view: RaceView, seconds: number) => void
  /** Puts the camera right behind the car at once. */
  snapTo: (car: Car) => void
}

/**
 * @param isSolid - Whether a place is inside a house, where the camera cannot go.
 */
export function createRaceCamera(farthestView: number, isSolid: (x: number, z: number) => boolean): RaceCamera {
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, NEAREST_VIEW, farthestView)
  const isSmooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const lagging = { heading: 0, rush: 0, distance: DISTANCE.slow }
  return { camera, follow, snapTo }

  function snapTo({ heading }: Car) {
    Object.assign(lagging, { heading, rush: 0, distance: DISTANCE.slow })
  }

  function follow(car: Car, view: RaceView, seconds: number) {
    const { damp, clamp, lerp } = THREE.MathUtils
    // In a slide the camera looks along where the car goes, which shows it from the side.
    const swing = turnBetween(lagging.heading, forwardSpeed(car) > 3 ? car.heading - slideAngle(car) * SLIDE_SHARE : car.heading)
    lagging.heading += swing * (1 - Math.exp(-RESPONSE * seconds))
    lagging.rush = damp(lagging.rush, clamp(forwardSpeed(car) / TOP_SPEED, 0, 1), 3, seconds)
    if (view === 'driver') lookFromDriver(car)
    else lookFromBehind(car, seconds)
    camera.fov = lerp(FIELD_OF_VIEW, FIELD_OF_VIEW + (isSmooth ? RUSH_FIELD_OF_VIEW : 0), lagging.rush) + (camera.aspect < 1 ? NARROW_SCREEN_EXTRA : 0)
    camera.updateProjectionMatrix()
  }

  function lookFromBehind({ position }: Car, seconds: number) {
    const direction = aheadOf(lagging)
    const room = findRoom(position, direction, THREE.MathUtils.lerp(DISTANCE.slow, DISTANCE.fast, lagging.rush))
    // In front of a wall at once, but only slowly back.
    lagging.distance = room < lagging.distance ? room : THREE.MathUtils.damp(lagging.distance, room, 3, seconds)
    camera.position.copy(position).addScaledVector(direction, -lagging.distance).setY(HEIGHT)
    camera.lookAt(position.clone().addScaledVector(direction, LOOK_AHEAD).setY(LOOK_HEIGHT))
  }

  function lookFromDriver(car: Car) {
    const direction = aheadOf(car)
    camera.position.copy(car.position).addScaledVector(direction, DRIVER.ahead).setY(DRIVER.height)
    camera.lookAt(camera.position.clone().add(direction).setY(DRIVER.height - 0.08))
  }

  function findRoom(position: THREE.Vector3, direction: THREE.Vector3, wanted: number) {
    for (let distance = DISTANCE.closest; distance < wanted; distance += 0.5) {
      const place = position.clone().addScaledVector(direction, -distance - 0.5)
      if (isSolid(place.x, place.z)) return distance
    }
    return wanted
  }
}
