import { CURSOR_DEAD_ZONE } from './camera-controls'

/**
 * A circle in the middle of the view with a line to the cursor, which shows where and how fast the nose turns.
 * @param cursor - The place of the mouse in pixels from the middle, or nothing when it does not steer.
 */
export function SteeringGuide({ cursor }: { cursor?: { x: number, y: number } }) {
  return (
    <svg className="pointer-events-none absolute top-1/2 left-1/2 hidden size-px overflow-visible fill-none pointer-fine:block" aria-hidden>
      {/* The dark lines keep the white ones visible against light roofs and the sky. */}
      <g className="stroke-black/50 stroke-4"><Guide cursor={cursor} /></g>
      <g className="stroke-white stroke-[1.5]"><Guide cursor={cursor} /></g>
    </svg>
  )
}

function Guide({ cursor }: { cursor?: { x: number, y: number } }) {
  const distance = cursor ? Math.hypot(cursor.x, cursor.y) : 0
  const edge = CURSOR_DEAD_ZONE / distance
  return (
    <>
      <circle r={CURSOR_DEAD_ZONE} />
      {cursor && distance > CURSOR_DEAD_ZONE && <line x1={cursor.x * edge} y1={cursor.y * edge} x2={cursor.x} y2={cursor.y} />}
    </>
  )
}
