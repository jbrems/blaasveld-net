import type { PlacedLandmark } from '@/domains/cartography/domain'
import { COPY } from '@/ui/copy'

interface LandmarkListProps {
  landmarks: readonly PlacedLandmark[]
  focusedId?: string
  onSelect: (id: string) => void
}

function StatusDot({ status }: { status: PlacedLandmark['status'] }) {
  const style = status === 'standing' ? 'bg-brick' : 'border-2 border-dashed border-ink-soft bg-parchment'
  return <span aria-hidden className={`inline-block size-3 shrink-0 rounded-full ${style}`} />
}

function LandmarkButton({ placed, focused, onSelect }: { placed: PlacedLandmark, focused: boolean, onSelect: (id: string) => void }) {
  return (
    <button
      type="button"
      aria-pressed={focused}
      onClick={() => onSelect(placed.landmark.id)}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${focused ? 'bg-moss-light' : 'hover:bg-ink/5'}`}
    >
      <StatusDot status={placed.status} />
      <span className="flex-1">{placed.landmark.name}</span>
      <span className="text-xs text-ink-soft">{COPY.maps[placed.status]}</span>
    </button>
  )
}

/**
 * The landmarks on the current map, as a list that controls the map.
 */
export function LandmarkList({ landmarks, focusedId, onSelect }: LandmarkListProps) {
  return (
    <div>
      <h3 className="text-sm font-semibold">{COPY.maps.landmarks}</h3>
      <ul className="mt-2 space-y-0.5">
        {landmarks.map(placed => (
          <li key={placed.landmark.id}>
            <LandmarkButton placed={placed} focused={placed.landmark.id === focusedId} onSelect={onSelect} />
          </li>
        ))}
      </ul>
    </div>
  )
}
