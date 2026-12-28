import * as THREE from 'three'

export type Manoeuvre = 'forward' | 'back' | 'left' | 'right' | 'climb' | 'dive' | 'turnLeft' | 'turnRight'

export interface CameraControls {
  /** Puts the camera somewhere else at once. */
  place: (position: THREE.Vector3, target: THREE.Vector3) => void
  /** Starts or ends a manoeuvre. */
  steer: (manoeuvre: Manoeuvre, isActive: boolean) => void
  /** Lets go of everything and brings the camera to a halt. */
  stop: () => void
  /**
   * Moves the camera on.
   * @param seconds - The time since the previous call.
   * @returns Whether the view changed.
   */
  update: (seconds: number) => boolean
  /** The spot on the ground that the camera looks at, or one straight ahead when it looks at the horizon. */
  focus: () => THREE.Vector3
  dispose: () => void
}

/** Eye level, in metres. */
const LOWEST = 1.7
const FARTHEST = 9000
const MAX_PITCH = Math.PI / 2 - 0.001
/** How quickly the camera follows the controls: higher is more abrupt. */
const RESPONSE = 4
/** In radians per second. */
const TURN_RATE = 0.8
const PITCH_RATE = 0.8
/** Within this many pixels from the middle of the view the cursor does not steer. */
export const CURSOR_DEAD_ZONE = 14
/** How much harder than the keys the cursor can steer, far from the middle. */
const HARDEST_PULL = 2
/** How far the horizon tilts in a turn at full speed, in radians. */
const MAX_BANK = 0.4
/** In metres per second. */
const FULL_SPEED = 450
const SPEED_AT_GROUND = 30
/** From this height, in metres, everything moves at full speed. */
const FULL_SPEED_HEIGHT = 250
/** How far a firm scroll or pinch moves at full speed, in metres. */
const SCROLL_REACH = 75
const PINCH_REACH = 450
const PIXELS_PER_LINE = 33

/**
 * Flies the camera like a spaceship: it moves in the direction it looks, forward or back, or sideways, and hangs still as
 * soon as nothing drives it. The mouse cursor turns the nose towards it, also while hanging still, and faster the further it is
 * from the middle of the view. Dragging turns the nose too, and scrolling or pinching moves along the view. All
 * movements slow down close to the ground.
 */
export function createCameraControls(camera: THREE.PerspectiveCamera, element: HTMLElement): CameraControls {
  const steering = new Set<Manoeuvre>()
  const pointers = new Map<number, THREE.Vector2>()
  /** Eased towards what is being steered: 1 is what a key does. */
  const turning = { yaw: 0, pitch: 0 }
  /** Where the mouse is, in pixels to the right of and above the middle of the view, or nothing when it is elsewhere. */
  let cursor: THREE.Vector2 | undefined
  /** From -1, full speed backwards or to the left, through 0, hanging still, to 1. */
  const pace = { ahead: 0, aside: 0 }
  const isSmooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let changed = true
  camera.rotation.order = 'YXZ'

  const listeners = new AbortController()
  const { signal } = listeners
  element.addEventListener('pointerdown', startDragging, { signal })
  element.addEventListener('pointermove', drag, { signal })
  element.addEventListener('pointermove', trackCursor, { signal })
  element.addEventListener('pointerleave', () => cursor = undefined, { signal })
  window.addEventListener('blur', () => cursor = undefined, { signal })
  element.addEventListener('pointerup', stopDragging, { signal })
  element.addEventListener('pointercancel', stopDragging, { signal })
  element.addEventListener('wheel', scroll, { signal, passive: false })

  return { place, steer, stop, update, focus, dispose: () => listeners.abort() }

  function place(position: THREE.Vector3, target: THREE.Vector3) {
    Object.assign(pace, { ahead: 0, aside: 0 })
    Object.assign(turning, { yaw: 0, pitch: 0 })
    camera.position.copy(position)
    camera.lookAt(target)
    changed = true
  }

  function steer(manoeuvre: Manoeuvre, isActive: boolean) {
    if (isActive) steering.add(manoeuvre)
    else steering.delete(manoeuvre)
  }

  function stop() {
    steering.clear()
  }

  function update(seconds: number) {
    pace.ahead = drive(pace.ahead, balance('forward', 'back'), seconds)
    pace.aside = drive(pace.aside, balance('right', 'left'), seconds)
    const pull = cursorPull()
    turning.yaw = ease(turning.yaw, balance('turnLeft', 'turnRight') - pull.x, seconds)
    turning.pitch = ease(turning.pitch, balance('climb', 'dive') + pull.y, seconds)
    if (turning.yaw !== 0 || turning.pitch !== 0) turn(turning.yaw * TURN_RATE * seconds, turning.pitch * PITCH_RATE * seconds)
    if (pace.ahead !== 0 || pace.aside !== 0) {
      fly(seconds)
      levelOffAboveGround(seconds)
    }
    // Tilting the horizon is only for show, so visitors who prefer less motion do without.
    if (isSmooth) bank(ease(camera.rotation.z, THREE.MathUtils.clamp(turning.yaw, -1, 1) * Math.abs(pace.ahead) * MAX_BANK, seconds))
    const result = changed
    changed = false
    return result
  }

  /** Picks up speed gradually, but stops at once. */
  function drive(current: number, wanted: number, seconds: number) {
    const isLetGo = current !== 0 && current * wanted <= 0
    return ease(isLetGo ? 0 : current, wanted, seconds)
  }

  function fly(seconds: number) {
    // Sideways stays level, also while the horizon tilts in a turn.
    const aside = new THREE.Vector3(1, 0, 0).applyAxisAngle(THREE.Object3D.DEFAULT_UP, camera.rotation.y)
    const course = camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(pace.ahead).addScaledVector(aside, pace.aside)
    moveBy(course.clampLength(0, 1).multiplyScalar(FULL_SPEED * slowdown() * seconds))
  }

  /** Close to the ground everything passes by at close range, so there the camera moves at a part of its full speed. */
  function slowdown() {
    const height = Math.min(1, camera.position.y / FULL_SPEED_HEIGHT)
    return THREE.MathUtils.lerp(SPEED_AT_GROUND / FULL_SPEED, 1, height)
  }

  function bank(roll: number) {
    if (roll === camera.rotation.z) return
    camera.rotation.z = roll
    changed = true
  }

  /** How hard the cursor pulls the nose towards it: harder further from the middle, up to the edge of the view. */
  function cursorPull() {
    if (!cursor || pointers.size > 0) return new THREE.Vector2()
    const distance = Math.max(0, cursor.length() - CURSOR_DEAD_ZONE)
    return cursor.clone().setLength(Math.min(HARDEST_PULL, distance / (element.clientHeight / 2)))
  }

  function balance(positive: Manoeuvre, negative: Manoeuvre) {
    return Number(steering.has(positive)) - Number(steering.has(negative))
  }

  function ease(current: number, wanted: number, seconds: number) {
    if (!isSmooth || Math.abs(wanted - current) < 0.002) return wanted
    return THREE.MathUtils.lerp(current, wanted, 1 - Math.exp(-RESPONSE * seconds))
  }

  /** Without this, a dive, or flying backwards with the nose up, would end stuck in the ground. */
  function levelOffAboveGround(seconds: number) {
    const isSinking = camera.rotation.x * pace.ahead < 0
    if (camera.position.y > LOWEST || !isSinking) return
    const most = PITCH_RATE * 2.5 * seconds
    turn(0, THREE.MathUtils.clamp(-camera.rotation.x, -most, most))
  }

  function moveBy(step: THREE.Vector3) {
    const { position } = camera
    position.add(step)
    position.y = THREE.MathUtils.clamp(position.y, LOWEST, FARTHEST)
    const range = Math.hypot(position.x, position.z)
    if (range > FARTHEST) position.set(position.x * FARTHEST / range, position.y, position.z * FARTHEST / range)
    changed = true
  }

  function moveAhead(distance: number) {
    moveBy(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(distance))
  }

  function startDragging(event: PointerEvent) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    element.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId, new THREE.Vector2(event.clientX, event.clientY))
  }

  function trackCursor(event: PointerEvent) {
    // A finger is only there while it drags.
    if (event.pointerType !== 'mouse') return
    const { left, top, width, height } = element.getBoundingClientRect()
    cursor = new THREE.Vector2(event.clientX - left - width / 2, top + height / 2 - event.clientY)
  }

  function drag(event: PointerEvent) {
    const previous = pointers.get(event.pointerId)
    if (!previous) return
    const current = new THREE.Vector2(event.clientX, event.clientY)
    const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1]
    pointers.set(event.pointerId, current)
    if (other) {
      moveAhead((current.distanceTo(other) - previous.distanceTo(other)) / element.clientHeight * PINCH_REACH * slowdown())
      return
    }
    look(current.clone().sub(previous))
  }

  /** The village sticks to the pointer: dragging to the left turns the camera to the right. */
  function look(shift: THREE.Vector2) {
    const radiansPerPixel = THREE.MathUtils.degToRad(camera.fov) / element.clientHeight
    turn(shift.x * radiansPerPixel, shift.y * radiansPerPixel)
  }

  /** Turns the nose to the left and up, in radians. */
  function turn(yaw: number, pitch: number) {
    camera.rotation.y += yaw
    camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x + pitch, -MAX_PITCH, MAX_PITCH)
    changed = true
  }

  function stopDragging(event: PointerEvent) {
    pointers.delete(event.pointerId)
  }

  function scroll(event: WheelEvent) {
    event.preventDefault()
    const pixels = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? event.deltaY * PIXELS_PER_LINE : event.deltaY
    moveAhead(-THREE.MathUtils.clamp(pixels, -200, 200) / 200 * SCROLL_REACH * slowdown())
  }

  function focus() {
    const direction = camera.getWorldDirection(new THREE.Vector3())
    const { position } = camera
    const farthest = Math.max(120, position.y * 5)
    const distance = direction.y < 0 ? Math.min(farthest, position.y / -direction.y) : farthest
    return position.clone().addScaledVector(direction, distance).setY(0)
  }
}
