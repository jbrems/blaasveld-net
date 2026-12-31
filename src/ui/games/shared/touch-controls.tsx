import { type PointerEvent, type ReactNode, useState } from 'react'

/** How far the thumb has to move from where it landed to steer at full strength, in pixels. */
const REACH = 56

interface Stick {
  pointerId: number
  /** Where the thumb landed, in pixels from the corner of the touch area. */
  origin: { x: number, y: number }
  shift: { x: number, y: number }
}

/**
 * A stick that appears wherever the left thumb lands, and buttons for the right thumb. Only for touch screens.
 * @param onStick - Hears how far the stick is pushed: x to the right and y away from the player, from -1 to 1.
 * @param children - The buttons.
 */
export function TouchControls({ onStick, children }: { onStick: (push: { x: number, y: number }) => void, children: ReactNode }) {
  const [stick, setStick] = useState<Stick>()

  function grab(event: PointerEvent) {
    if (stick) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const { left, top } = event.currentTarget.getBoundingClientRect()
    setStick({ pointerId: event.pointerId, origin: { x: event.clientX - left, y: event.clientY - top }, shift: { x: 0, y: 0 } })
  }

  function drag(event: PointerEvent) {
    if (stick?.pointerId !== event.pointerId) return
    const { left, top } = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - left - stick.origin.x
    const y = event.clientY - top - stick.origin.y
    const scale = Math.min(1, REACH / Math.max(1, Math.hypot(x, y)))
    const shift = { x: x * scale, y: y * scale }
    setStick({ ...stick, shift })
    onStick({ x: shift.x / REACH, y: -shift.y / REACH })
  }

  function letGo(event: PointerEvent) {
    if (stick?.pointerId !== event.pointerId) return
    setStick(undefined)
    onStick({ x: 0, y: 0 })
  }

  return (
    <div className="hidden pointer-coarse:block">
      <div
        className="absolute inset-y-0 left-0 w-3/5 touch-none"
        onPointerDown={grab}
        onPointerMove={drag}
        onLostPointerCapture={letGo}
        onContextMenu={event => event.preventDefault()}
      >
        <StickPicture stick={stick} />
      </div>
      <div className="absolute flex items-end gap-3 right-[calc(1rem+env(safe-area-inset-right))] bottom-[calc(1.5rem+env(safe-area-inset-bottom))]">
        {children}
      </div>
    </div>
  )
}

/** Until the thumb lands, the stick waits in the corner to show where to steer. */
function StickPicture({ stick }: { stick?: Stick }) {
  const place = stick ? { left: stick.origin.x, top: stick.origin.y } : { left: '6rem', bottom: '1.5rem' }
  return (
    <div
      className={`pointer-events-none absolute size-28 -translate-x-1/2 rounded-full border-2 border-white/60 bg-black/25 ${stick ? '-translate-y-1/2' : 'opacity-60'}`}
      style={place}
      aria-hidden
    >
      <div
        className="absolute top-1/2 left-1/2 size-12 rounded-full bg-white/80"
        style={{ transform: `translate(calc(-50% + ${stick?.shift.x ?? 0}px), calc(-50% + ${stick?.shift.y ?? 0}px))` }}
      />
    </div>
  )
}

export function HoldButton({ label, onHold }: { label: string, onHold: (isHeld: boolean) => void }) {
  return (
    <button
      type="button"
      className="size-24 touch-none rounded-full bg-black/55 font-semibold text-white shadow-lg active:scale-95"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        onHold(true)
      }}
      onLostPointerCapture={() => onHold(false)}
      onContextMenu={event => event.preventDefault()}
    >
      {label}
    </button>
  )
}
