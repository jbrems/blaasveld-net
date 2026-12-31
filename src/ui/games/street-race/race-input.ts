import * as THREE from 'three'
import { readGamepad } from '../shared/gamepad'
import { createHeldKeys } from '../shared/held-keys'
import type { DrivingControls } from './driving'

const DRIVING_KEYS = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  throttle: ['ArrowUp', 'KeyW'],
  brake: ['ArrowDown', 'KeyS'],
  handbrake: ['Space', 'ShiftLeft', 'ShiftRight'],
} as const
/** The standard layout of a game controller: the lower button or the right trigger is the throttle. */
const GAMEPAD = { throttle: [0, 7], brake: [1, 6], handbrake: [2, 5] }
/** Pushing the stick this far away from the player starts the race, from 0 to 1. */
const SETS_OFF_FROM = 0.35

export interface TouchedDrivingControls {
  steer?: number
  /** How far the stick is pushed away from the player, from -1 to 1. */
  push?: number
  isBraking?: boolean
  isSliding?: boolean
}

export interface RaceInput {
  /** What the player does right now, on the keyboard, the screen and a game controller together. */
  read: () => DrivingControls
  /** Whether the player presses forward. On a touch screen that is pushing the stick away. */
  isSettingOff: () => boolean
  /** @returns Whether the key is one to steer with. */
  press: (code: string, isPressed: boolean) => boolean
  /** Takes over what the controls on the screen do. */
  touch: (controls: TouchedDrivingControls) => void
  release: () => void
}

/**
 * @param hasAutoThrottle - On a touch screen there is no thumb left for the throttle: the car drives unless it brakes.
 */
export function createRaceInput(hasAutoThrottle: boolean): RaceInput {
  const keys = createHeldKeys(DRIVING_KEYS)
  const touched = { steer: 0, push: 0, isBraking: false, isSliding: false }
  return { read, isSettingOff, press: keys.press, touch: controls => Object.assign(touched, controls), release }

  function read(): DrivingControls {
    const gamepad = readGamepad()
    const isBraking = keys.isHeld('brake') || touched.isBraking || gamepad.isHeld(GAMEPAD.brake)
    const isDriving = hasAutoThrottle || keys.isHeld('throttle') || gamepad.isHeld(GAMEPAD.throttle)
    return {
      throttle: isBraking ? -1 : Number(isDriving),
      steer: THREE.MathUtils.clamp(keys.axis('right', 'left') + touched.steer + gamepad.axis(0), -1, 1),
      handbrake: keys.isHeld('handbrake') || touched.isSliding || gamepad.isHeld(GAMEPAD.handbrake),
    }
  }

  function isSettingOff() {
    return keys.isHeld('throttle') || touched.push > SETS_OFF_FROM || readGamepad().isHeld(GAMEPAD.throttle)
  }

  function release() {
    keys.release()
    Object.assign(touched, { steer: 0, push: 0, isBraking: false, isSliding: false })
  }
}
