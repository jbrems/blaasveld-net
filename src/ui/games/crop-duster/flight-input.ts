import * as THREE from 'three'
import { readGamepad } from '../shared/gamepad'
import { createHeldKeys } from '../shared/held-keys'
import type { FlightControls } from './flight-physics'

const STEERING_KEYS = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  brake: ['Space', 'ShiftLeft', 'ShiftRight'],
} as const
const GAMEPAD_BRAKE = [0, 1, 6]

export type TouchedControls = Partial<Pick<FlightControls, 'turn' | 'climb' | 'brake'>>

export interface FlightSettings {
  /** Steers like a real plane: pulling back lifts the nose. */
  isInverted: boolean
  /** The plane levels its wings and its nose by itself. Without this it can roll and loop. */
  levelsOff: boolean
  /** Shows satellite photos on the ground instead of drawn fields. */
  hasPhotos: boolean
}

export const DEFAULT_SETTINGS: FlightSettings = { isInverted: true, levelsOff: false, hasPhotos: false }

export interface FlightInput {
  /** What the player does right now, on the keyboard, the screen and a game controller together. */
  read: () => FlightControls
  /** @returns Whether the key is one to steer with. */
  press: (code: string, isPressed: boolean) => boolean
  /** Takes over what the controls on the screen do. */
  touch: (controls: TouchedControls) => void
  release: () => void
  configure: (settings: FlightSettings) => void
}

export function createFlightInput(): FlightInput {
  const keys = createHeldKeys(STEERING_KEYS)
  const touched = { turn: 0, climb: 0, brake: false }
  let settings = DEFAULT_SETTINGS
  return { read, press: keys.press, touch, release, configure: newSettings => settings = newSettings }

  function read(): FlightControls {
    const gamepad = readGamepad()
    const { clamp } = THREE.MathUtils
    // Pushing the stick of a game controller away counts as up.
    const climb = clamp(keys.axis('up', 'down') + touched.climb - gamepad.axis(1), -1, 1)
    return {
      turn: clamp(keys.axis('right', 'left') + touched.turn + gamepad.axis(0), -1, 1),
      climb: settings.isInverted ? -climb : climb,
      brake: keys.isHeld('brake') || touched.brake || gamepad.isHeld(GAMEPAD_BRAKE),
      isFree: !settings.levelsOff,
    }
  }

  function touch(controls: TouchedControls) {
    Object.assign(touched, controls)
  }

  function release() {
    keys.release()
    touch({ turn: 0, climb: 0, brake: false })
  }
}
