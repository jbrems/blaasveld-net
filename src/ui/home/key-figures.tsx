import { COPY } from '@/ui/copy'

const FIGURES = [
  { value: '1125', key: 'firstMention' },
  { value: '450 ha', key: 'area' },
  { value: '67', key: 'inns' },
  { value: '1977', key: 'merger' },
] as const

/**
 * A strip of headline numbers.
 */
export function KeyFigures() {
  return (
    <section aria-label={COPY.home.figuresLabel} className="container-page -mt-px">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-b-2xl bg-ink/10 sm:grid-cols-4">
        {FIGURES.map(figure => (
          <div key={figure.key} className="bg-parchment-deep px-5 py-6">
            <dt className="sr-only">{COPY.home.figures[figure.key]}</dt>
            <dd>
              <span className="block font-serif text-3xl font-semibold text-gold">{figure.value}</span>
              <span className="text-sm text-ink-soft">{COPY.home.figures[figure.key]}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
