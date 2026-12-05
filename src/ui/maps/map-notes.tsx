import type { HistoricalMap } from '@/domains/cartography/domain'
import { COPY } from '@/ui/copy'
import { formatRange, formatYearValue } from '@/ui/format'

const periodLabel = (map: HistoricalMap) => {
  if (map.kind === 'reconstruction') {
    return `${COPY.maps.reconstruction} · ${formatRange(map.coverage)}`
  }
  if (!map.surveyed) {
    return formatYearValue(map.referenceYear)
  }
  return map.surveyed.until?.value === map.surveyed.from.value ? formatYearValue(map.surveyed.from.value) : formatRange(map.surveyed)
}

/**
 * Background and things to look for on the selected map.
 */
export function MapNotes({ map }: { map: HistoricalMap }) {
  return (
    <div>
      <p className="text-xs font-semibold tracking-wider text-brick uppercase">{periodLabel(map)}</p>
      <h2 className="mt-1 text-2xl font-semibold">{map.title}</h2>
      <p className="mt-2 text-sm text-ink-soft">{map.description}</p>
      <h3 className="mt-4 text-sm font-semibold">{COPY.maps.lookFor}</h3>
      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink-soft">
        {map.lookFor.map(item => <li key={item}>{item}</li>)}
      </ul>
    </div>
  )
}
