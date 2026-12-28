import { COPY } from '@/ui/copy'
import type { Manoeuvre } from './camera-controls'

const BUTTONS: readonly { manoeuvre: Exclude<Manoeuvre, 'turnLeft' | 'turnRight'>, icon: string }[] = [
  { manoeuvre: 'back', icon: 'M5 12h14' },
  { manoeuvre: 'climb', icon: 'M12 20V5M5 12l7-7 7 7' },
  { manoeuvre: 'forward', icon: 'M5 12h14M12 5v14' },
  { manoeuvre: 'left', icon: 'M20 12H5M12 5l-7 7 7 7' },
  { manoeuvre: 'dive', icon: 'M12 4v15M5 12l7 7 7-7' },
  { manoeuvre: 'right', icon: 'M4 12h15M12 5l7 7-7 7' },
]

/**
 * Buttons to hold down, for visitors without a keyboard. Left out of the tab order, because the keys do the same.
 */
export function FlightPad({ onSteer }: { onSteer: (manoeuvre: Manoeuvre, isActive: boolean) => void }) {
  return (
    <div className="absolute right-3 bottom-3 grid touch-none grid-cols-3 gap-1.5 select-none">
      {BUTTONS.map(({ manoeuvre, icon }) => (
        <button
          key={manoeuvre}
          type="button"
          tabIndex={-1}
          aria-label={COPY.villageModel.manoeuvres[manoeuvre]}
          title={COPY.villageModel.manoeuvres[manoeuvre]}
          className="grid size-11 cursor-pointer place-items-center rounded-lg bg-black/55 text-white hover:bg-black/70 active:bg-black/85"
          // Keeps the focus where it is: losing it stops the camera.
          onMouseDown={event => event.preventDefault()}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            onSteer(manoeuvre, true)
          }}
          onLostPointerCapture={() => onSteer(manoeuvre, false)}
          onContextMenu={event => event.preventDefault()}
        >
          <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d={icon} />
          </svg>
        </button>
      ))}
    </div>
  )
}
