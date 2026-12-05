import Link from 'next/link'
import { ERAS, type Era } from '@/domains/shared/domain'
import { SectionHeading } from '@/ui/common/section-heading'
import { COPY } from '@/ui/copy'
import { formatRange } from '@/ui/format'

function EraStop({ era, index }: { era: Era, index: number }) {
  const texts = COPY.eras[era.id]
  return (
    <li className="relative pl-10">
      <span aria-hidden className="absolute top-1 left-0 grid size-7 place-items-center rounded-full border border-gold/60 font-serif text-sm text-gold">{index + 1}</span>
      <Link href={`/tijdlijn/${texts.slug}`} className="group block">
        <span className="text-xs font-semibold tracking-wider text-ink-soft uppercase">{formatRange(era.period)}</span>
        <span className="block font-serif text-xl font-semibold group-hover:text-brick">{texts.name}</span>
        <span className="block text-sm text-ink-soft">{texts.tagline}</span>
      </Link>
    </li>
  )
}

/**
 * The six eras of village history at a glance.
 */
export function EraRibbon() {
  return (
    <section className="container-page mt-20">
      <SectionHeading title={COPY.home.erasTitle}>{COPY.home.erasLead}</SectionHeading>
      <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {ERAS.map((era, index) => <EraStop key={era.id} era={era} index={index} />)}
      </ol>
    </section>
  )
}
