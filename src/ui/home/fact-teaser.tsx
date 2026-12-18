import { fetchFunFacts } from '@/composition/trivia'
import { ArrowLink } from '@/ui/common/arrow-link'
import { SourceLinks } from '@/ui/common/source-links'
import { COPY } from '@/ui/copy'
import { LinkedText } from '@/ui/people/linked-text'

const TEASER_IDS = ['mammoths', 'bolders', 'cafe-names']

/**
 * Three fun facts to tempt the reader.
 */
export async function FactTeaser() {
  const facts = (await fetchFunFacts()).filter(fact => TEASER_IDS.includes(fact.id))
  return (
    <section className="container-page mt-24">
      <div className="parchment-scroll rounded-sm px-6 py-14 sm:px-12">
        <h2 className="text-3xl font-semibold sm:text-4xl">{COPY.home.factsTitle}</h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-3">
          {facts.map(fact => (
            <li key={fact.id} className="border-l-2 border-gold pl-4">
              <p className="font-serif text-xl font-semibold">{fact.headline}</p>
              <p className="mt-1 text-ink-soft"><LinkedText text={fact.detail} /></p>
              <SourceLinks sources={fact.sources} className="mt-2" />
            </li>
          ))}
        </ul>
        <p className="mt-8"><ArrowLink href="/weetjes">{COPY.home.moreFacts}</ArrowLink></p>
      </div>
    </section>
  )
}
