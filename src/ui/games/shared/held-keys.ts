export interface HeldKeys<Control extends string> {
  /** @returns Whether the key is one to steer with. */
  press: (code: string, isPressed: boolean) => boolean
  isHeld: (control: Control) => boolean
  /** From -1 to 1. */
  axis: (positive: Control, negative: Control) => number
  release: () => void
}

/**
 * Remembers which steering keys are held down.
 * @param keys - By their place on the keyboard, so that WASD is ZQSD on a Belgian one.
 */
export function createHeldKeys<Control extends string>(keys: Readonly<Record<Control, readonly string[]>>): HeldKeys<Control> {
  const steeringKeys = new Set(Object.values<readonly string[]>(keys).flat())
  const held = new Set<string>()
  return { press, isHeld, axis, release: () => held.clear() }

  function press(code: string, isPressed: boolean) {
    if (!steeringKeys.has(code)) return false
    if (isPressed) held.add(code)
    else held.delete(code)
    return true
  }

  function isHeld(control: Control) {
    return keys[control].some(key => held.has(key))
  }

  function axis(positive: Control, negative: Control) {
    return Number(isHeld(positive)) - Number(isHeld(negative))
  }
}
