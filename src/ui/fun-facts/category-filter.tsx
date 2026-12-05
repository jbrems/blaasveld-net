import { FACT_CATEGORIES, type FactCategory } from '@/domains/trivia/domain'
import { COPY } from '@/ui/copy'

interface CategoryFilterProps {
  selected?: FactCategory
  onSelect: (category?: FactCategory) => void
}

function FilterChip({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${active ? 'border-moss bg-moss text-parchment' : 'border-ink/15 hover:border-moss'}`}
    >
      {label}
    </button>
  )
}

/**
 * Chips to narrow the facts down to one category.
 */
export function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <div role="group" aria-label={COPY.funFacts.filterLabel} className="flex flex-wrap gap-2">
      <FilterChip label={COPY.funFacts.all} active={!selected} onClick={() => onSelect(undefined)} />
      {FACT_CATEGORIES.map(category => (
        <FilterChip key={category} label={COPY.funFacts.categories[category]} active={selected === category} onClick={() => onSelect(category)} />
      ))}
    </div>
  )
}
