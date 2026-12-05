import type { HistoricalMap } from '@/domains/cartography/domain'
import { COPY } from '@/ui/copy'
import { formatYearValue } from '@/ui/format'

interface PeriodPickerProps {
  maps: readonly HistoricalMap[]
  selected: string
  onSelect: (id: string) => void
}

function PeriodButton({ map, selected, onSelect }: { map: HistoricalMap, selected: boolean, onSelect: (id: string) => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(map.id)}
      className={`flex min-w-32 shrink-0 flex-col rounded-xl border px-4 py-2 text-left transition-colors ${selected ? 'border-ink bg-ink text-parchment' : 'border-ink/15 bg-parchment-deep hover:border-gold'}`}
    >
      <span className="font-serif text-xl font-semibold whitespace-nowrap">{map.kind === 'reconstruction' ? `ca. ${formatYearValue(map.referenceYear)}` : map.referenceYear}</span>
      <span className={`text-xs whitespace-nowrap ${selected ? 'text-parchment/80' : 'text-ink-soft'}`}>{map.title}</span>
    </button>
  )
}

/**
 * Lets the reader travel between the periods.
 */
export function PeriodPicker({ maps, selected, onSelect }: PeriodPickerProps) {
  return (
    <div role="group" aria-label={COPY.maps.choosePeriod} className="flex gap-2 overflow-x-auto pb-1">
      {maps.map(map => <PeriodButton key={map.id} map={map} selected={map.id === selected} onSelect={onSelect} />)}
    </div>
  )
}
