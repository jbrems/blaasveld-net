import type { ElevationScale } from '@/domains/cartography/domain'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'

const formatMetres = (metres: number) => metres.toLocaleString('nl-BE')

/**
 * Explains the colours of the elevation map.
 */
export function ElevationLegend({ scale }: { scale: ElevationScale }) {
  return (
    <div>
      <h3 className="text-sm font-semibold">{COPY.maps.elevation}</h3>
      <div aria-hidden className="mt-2 h-3 rounded-full" style={{ backgroundImage: `linear-gradient(to right, ${scale.ramp.join(', ')})` }} />
      <p className="mt-1 flex justify-between text-xs text-ink-soft">
        <span>0 m</span>
        <span>{fill(scale.area.highest > scale.top ? COPY.maps.elevationTopAndAbove : COPY.maps.elevationTop, { top: formatMetres(scale.top) })}</span>
      </p>
      {scale.area.lowest < 0 && (
        <p className="mt-1 flex items-center gap-2 text-xs text-ink-soft">
          <span aria-hidden className="size-3 rounded-full" style={{ backgroundColor: scale.belowZero }} />
          {COPY.maps.elevationBelowZero}
        </p>
      )}
      <p className="mt-1 text-xs text-ink-soft">
        {fill(COPY.maps.elevationRange, {
          lowest: formatMetres(scale.village.lowest),
          highest: formatMetres(scale.village.highest),
          areaHighest: formatMetres(Math.round(scale.area.highest)),
        })}
      </p>
    </div>
  )
}
