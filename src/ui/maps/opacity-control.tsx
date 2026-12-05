import { COPY } from '@/ui/copy'

interface OpacityControlProps {
  value: number
  onChange: (value: number) => void
}

/**
 * A slider to blend the historical map with the village of today.
 */
export function OpacityControl({ value, onChange }: OpacityControlProps) {
  return (
    <label className="block">
      <span className="flex justify-between text-sm font-semibold">
        <span>{COPY.maps.then}</span>
        <span className="text-ink-soft">{COPY.maps.blend}</span>
        <span>{COPY.maps.now}</span>
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round((1 - value) * 100)}
        onChange={event => onChange(1 - Number(event.target.value) / 100)}
        className="mt-2 w-full accent-brick"
        aria-label={COPY.maps.blendLabel}
      />
    </label>
  )
}
