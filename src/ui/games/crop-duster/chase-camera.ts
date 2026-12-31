import * as THREE from 'three'
import { directionOf, type Flight, SPEED } from './flight-physics'

/** In metres behind and above the plane. */
const DISTANCE = 16
/** At full speed the camera falls back and sees wider. */
const RUSH_DISTANCE = 4
const HEIGHT = 5.4
/** The point in front of the plane that the camera looks at. */
const LOOK_AHEAD = 22
/** How quickly the camera swings in behind the plane: higher is more abrupt. */
const RESPONSE = 4.5
const FIELD_OF_VIEW = 62
const RUSH_FIELD_OF_VIEW = 14
/** On an upright phone the view is widened, or the rings beside the plane would be out of sight. */
const NARROW_SCREEN_EXTRA = 12
/** Which part of the bank of the plane the horizon shows. */
const TILT = 0.22
const LOWEST = 1.6
/** How quickly the horizon becomes level again after a looping. */
const UPRIGHT_RESPONSE = 3
/** In radians per second: faster would make the player dizzy. */
const UPRIGHT_RATE = 2.4
const WORLD_UP = new THREE.Vector3(0, 1, 0)

export type CameraView = 'chase' | 'nose'

export interface ChaseCamera {
  camera: THREE.PerspectiveCamera
  /** Moves along with the plane. */
  follow: (flight: Flight, view: CameraView, seconds: number) => void
  /** Puts the camera right behind the plane at once. */
  snapTo: (flight: Flight) => void
}

export function createChaseCamera(farthestView: number): ChaseCamera {
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 1, farthestView)
  const isSmooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  /** The direction in which the camera looks and its upper side, both a little behind on the plane. */
  const direction = new THREE.Vector3(0, 0, -1)
  const up = WORLD_UP.clone()
  let laggingRush = 0
  return { camera, follow, snapTo }

  function snapTo(flight: Flight) {
    direction.copy(directionOf(flight))
    up.copy(WORLD_UP)
    laggingRush = 0
  }

  function follow(flight: Flight, view: CameraView, seconds: number) {
    const { damp, clamp } = THREE.MathUtils
    const rush = clamp((flight.speed - SPEED.brake) / (SPEED.turbo - SPEED.brake), 0, 1)
    swingBehind(directionOf(flight), seconds)
    turnUpright(flight, seconds)
    laggingRush = damp(laggingRush, rush, 3, seconds)

    if (view === 'nose') lookFromNose(flight)
    else lookFromBehind(flight)
    camera.fov = FIELD_OF_VIEW + (camera.aspect < 1 ? NARROW_SCREEN_EXTRA : 0) + (isSmooth ? laggingRush * RUSH_FIELD_OF_VIEW : 0)
    camera.updateProjectionMatrix()
  }

  /** Turns along with the plane without rolling, also straight up and over the top of a looping. */
  function swingBehind(wanted: THREE.Vector3, seconds: number) {
    const wholeTurn = new THREE.Quaternion().setFromUnitVectors(direction, wanted)
    const turn = new THREE.Quaternion().slerp(wholeTurn, 1 - Math.exp(-RESPONSE * seconds))
    direction.applyQuaternion(turn).normalize()
    up.applyQuaternion(turn).projectOnPlane(direction).normalize()
  }

  /** Brings the horizon back to level, but not in the middle of a looping. */
  function turnUpright({ pull }: Flight, seconds: number) {
    const upright = WORLD_UP.clone().projectOnPlane(direction)
    const levelness = upright.length()
    if (levelness < 0.05) return
    const angle = Math.atan2(up.clone().cross(upright).dot(direction), up.dot(upright))
    const patience = up.y < 0 ? 1 - Math.abs(pull) : 1
    const step = angle * (1 - Math.exp(-UPRIGHT_RESPONSE * levelness ** 2 * patience * seconds))
    up.applyAxisAngle(direction, THREE.MathUtils.clamp(step, -UPRIGHT_RATE * seconds, UPRIGHT_RATE * seconds))
  }

  function lookFromBehind({ position, turn }: Flight) {
    camera.position.copy(position)
      .addScaledVector(direction, -(DISTANCE + laggingRush * RUSH_DISTANCE))
      .addScaledVector(up, HEIGHT)
    camera.position.y = Math.max(LOWEST, camera.position.y)
    camera.up.copy(up)
    camera.lookAt(position.clone().addScaledVector(direction, LOOK_AHEAD))
    if (isSmooth) camera.rotateZ(-turn * TILT)
  }

  /** From the nose the horizon tilts and rolls all the way along with the plane, unless the player prefers less motion. */
  function lookFromNose(flight: Flight) {
    const ahead = directionOf(flight)
    const planeUp = WORLD_UP.clone().applyQuaternion(flight.orientation)
    camera.position.copy(flight.position).addScaledVector(ahead, 1.2).addScaledVector(planeUp, 2)
    camera.up.copy(isSmooth ? planeUp : up)
    camera.lookAt(camera.position.clone().add(ahead))
  }
}
