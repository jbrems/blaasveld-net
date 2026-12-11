import { cacheLife } from 'next/cache'
import { findPerson, listPeople } from '@/domains/people/application'
import { mentions, type MentionTarget, type Person } from '@/domains/people/domain'
import { inMemoryPersonRepository } from '@/domains/people/infrastructure/in-memory-person-repository'
import { fetchFunFacts } from './trivia'
import { fetchStories } from './storytelling'
import { fetchStreetNames } from './street-names'
import { fetchTimeline } from './timeline'

/**
 * Everyone after whom a street is named, from the earliest born to the latest.
 */
export const fetchPeople = async () => {
  'use cache'
  cacheLife('max')
  return listPeople(inMemoryPersonRepository)
}

const toTarget = (person: Person): MentionTarget => ({ slug: person.slug, aliases: person.aliases })

/**
 * The names to recognise in the texts of the site, so they can link to the people's pages.
 */
export const fetchMentionTargets = async (): Promise<MentionTarget[]> => {
  'use cache'
  cacheLife('max')
  return (await fetchPeople()).map(toTarget)
}

/**
 * Everywhere on the site that names a person: stories, timeline events, fun facts and the other people.
 * @param person - The person to look for.
 */
const findMentionsOf = async (person: Person) => {
  const target = toTarget(person)
  const named = (...texts: readonly string[]) => texts.some(text => mentions(text, target))
  const [stories, timeline, facts, people] = await Promise.all([fetchStories(), fetchTimeline(), fetchFunFacts(), fetchPeople()])
  return {
    stories: stories.filter(story => named(story.title, story.teaser, ...story.paragraphs)),
    events: timeline.flatMap(chapter => chapter.events).filter(event => named(event.title, event.summary)),
    facts: facts.filter(fact => named(fact.headline, fact.detail)),
    people: people.filter(other => other.id !== person.id && named(...other.paragraphs)),
  }
}

/**
 * One person, with the streets named after them and every page that mentions them.
 * @param slug - The person's slug.
 */
export const fetchPersonPage = async (slug: string) => {
  'use cache'
  cacheLife('max')
  const person = await findPerson(inMemoryPersonRepository, slug)
  if (!person) {
    return undefined
  }
  const [streetNames, mentioned] = await Promise.all([fetchStreetNames(), findMentionsOf(person)])
  const streets = streetNames.filter(street => street.personIds.includes(person.id))
  return { person, streets, mentioned }
}
