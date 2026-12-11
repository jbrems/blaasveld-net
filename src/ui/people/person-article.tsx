import Link from 'next/link'
import type { Person } from '@/domains/people/domain'
import type { StreetName } from '@/domains/street-names/domain'
import type { Story } from '@/domains/storytelling/domain'
import { eraOfEvent, type HistoricalEvent } from '@/domains/timeline/domain'
import type { FunFact } from '@/domains/trivia/domain'
import { ArrowLink } from '@/ui/common/arrow-link'
import { COPY } from '@/ui/copy'
import { formatYear } from '@/ui/format'
import { describeLifeEvent } from './life-dates'
import { LinkedText } from './linked-text'

interface PersonArticleProps {
  person: Person
  streets: readonly StreetName[]
  mentioned: {
    stories: readonly Story[]
    events: readonly HistoricalEvent[]
    facts: readonly FunFact[]
    people: readonly Person[]
  }
}

/**
 * The page of one person: who they were, the streets named after them, and where else the site mentions them.
 */
export function PersonArticle({ person, streets, mentioned }: PersonArticleProps) {
  return (
    <article className="container-page max-w-3xl pt-14 sm:pt-20">
      <div className="parchment-scroll rounded-sm px-6 py-12 sm:px-12">
        <PersonHeader person={person} />
        <div className="space-y-5 font-serif text-lg leading-relaxed sm:text-xl">
          {person.paragraphs.map((paragraph, index) => (
            <p key={paragraph.slice(0, 32)} className={index === 0 ? 'drop-cap' : undefined}>
              <LinkedText text={paragraph} excludeSlug={person.slug} />
            </p>
          ))}
        </div>
        <PersonStreets streets={streets} />
        <PersonMentions {...mentioned} />
        <PersonSources person={person} />
      </div>
      <nav className="mt-10"><ArrowLink href="/wie-is-wie">{COPY.people.allPeople}</ArrowLink></nav>
    </article>
  )
}

function PersonHeader({ person }: { person: Person }) {
  return (
    <header className="pb-8">
      <p className="text-sm font-semibold tracking-[0.2em] text-gold uppercase">{person.role}</p>
      <h1 className="mt-3 text-4xl font-semibold sm:text-6xl">{person.name}</h1>
      <p className="mt-4 text-xl text-ink-soft">{person.summary}</p>
      <dl className="mt-4 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
        {person.born && <LifeLine label={COPY.people.born} value={describeLifeEvent(person.born)} />}
        {person.died && <LifeLine label={COPY.people.died} value={describeLifeEvent(person.died)} />}
      </dl>
    </header>
  )
}

function LifeLine({ label, value }: { label: string, value: string }) {
  return (
    <>
      <dt className="font-semibold">{label}</dt>
      <dd className="text-ink-soft">{value}</dd>
    </>
  )
}

function PersonStreets({ streets }: { streets: readonly StreetName[] }) {
  if (streets.length === 0) {
    return null
  }
  return (
    <section className="mt-12 rounded-2xl bg-gold/15 p-6">
      <h2 className="text-xl font-semibold">{COPY.people.streets}</h2>
      <ul className="mt-3 space-y-2">
        {streets.map(street => (
          <li key={street.streetId} className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="font-serif text-lg font-semibold">{street.name}</span>
            <ArrowLink href={`/straatnamen?straat=${street.streetId}`}>{COPY.people.showOnMap}</ArrowLink>
          </li>
        ))}
      </ul>
    </section>
  )
}

function PersonMentions({ stories, events, facts, people }: PersonArticleProps['mentioned']) {
  if (stories.length + events.length + facts.length + people.length === 0) {
    return null
  }
  return (
    <aside className="mt-8 rounded-2xl bg-moss-light p-6">
      <h2 className="text-xl font-semibold text-moss">{COPY.people.mentionedIn}</h2>
      <MentionGroup title={COPY.people.stories} items={stories.map(story => ({ key: story.id, href: `/verhalen/${story.slug}`, label: story.title }))} />
      <MentionGroup
        title={COPY.people.timeline}
        items={events.map(event => ({
          key: event.id,
          href: `/tijdlijn/${COPY.eras[eraOfEvent(event)].slug}#${event.id}`,
          label: `${formatYear(event.year)} — ${event.title}`,
        }))}
      />
      <MentionGroup title={COPY.people.funFacts} items={facts.map(fact => ({ key: fact.id, href: `/weetjes#fact-${fact.id}`, label: fact.headline }))} />
      <MentionGroup title={COPY.people.people} items={people.map(other => ({ key: other.id, href: `/wie-is-wie/${other.slug}`, label: other.name }))} />
    </aside>
  )
}

interface MentionItem {
  key: string
  href: string
  label: string
}

function MentionGroup({ title, items }: { title: string, items: readonly MentionItem[] }) {
  if (items.length === 0) {
    return null
  }
  return (
    <section className="mt-4">
      <h3 className="text-xs font-semibold tracking-wider uppercase">{title}</h3>
      <ul className="mt-1 space-y-1">
        {items.map(item => (
          <li key={item.key}>
            {/* Typed routes cannot check hrefs that are built from data. */}
            <Link href={item.href as never} className="hover:text-brick hover:underline">{item.label}</Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function PersonSources({ person }: { person: Person }) {
  return (
    <section className="mt-8 text-sm text-ink-soft">
      <h2 className="font-semibold">{COPY.people.sources}</h2>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        {person.sources.map(source => (
          <li key={source.label}>
            {source.url ? <a href={source.url} className="underline hover:text-brick" rel="noreferrer">{source.label}</a> : source.label}
          </li>
        ))}
      </ul>
    </section>
  )
}
