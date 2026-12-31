const DEAD_ZONE = 0.15

/**
 * What the player does on a game controller with the standard layout, if there is one.
 */
export function readGamepad() {
  const gamepad = navigator.getGamepads().find(candidate => candidate?.connected)
  return { axis, isHeld }

  function axis(index: number) {
    const value = gamepad?.axes[index] ?? 0
    return Math.abs(value) < DEAD_ZONE ? 0 : value
  }

  function isHeld(buttons: readonly number[]) {
    return buttons.some(button => gamepad?.buttons[button]?.pressed)
  }
}
