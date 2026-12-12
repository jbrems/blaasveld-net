import { COPY } from '@/ui/copy'
import { SectionHeading } from '@/ui/common/section-heading'
import { NAVIGATION_ITEMS } from '@/ui/layout/navigation-items'
import { ExploreCard } from './explore-card'

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

/**
 * Entry points to the four main sections.
 */
export function ExploreGrid() {
  return (
    <section className="container-page mt-20">
      <SectionHeading title={COPY.home.exploreTitle}>{COPY.home.exploreLead}</SectionHeading>
      <ul className="grid gap-x-6 gap-y-10 pt-3 sm:grid-cols-2 lg:grid-cols-4">
        {NAVIGATION_ITEMS.map((item, index) => (
          <li key={item.href}>
            <ExploreCard
              href={item.href}
              numeral={NUMERALS[index] ?? ''}
              title={COPY.navigation[item.key]}
              description={COPY.home.sections[item.key]}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
