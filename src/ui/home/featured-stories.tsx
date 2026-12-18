import { fetchStories } from '@/composition/storytelling'
import { ArrowLink } from '@/ui/common/arrow-link'
import { SectionHeading } from '@/ui/common/section-heading'
import { COPY } from '@/ui/copy'
import { StoryGrid } from '@/ui/stories/story-grid'

const FEATURED_COUNT = 3

/**
 * A selection of stories, spread across the centuries.
 * One extra story fills the second row of the two-column tablet layout; the grid hides it elsewhere.
 */
export async function FeaturedStories() {
  const stories = await fetchStories()
  const step = Math.max(1, Math.floor(stories.length / FEATURED_COUNT))
  const spread = stories.filter((_, index) => index % step === 0).slice(0, FEATURED_COUNT)
  const extra = stories.find(story => !spread.includes(story))
  const featured = extra ? [...spread, extra] : spread
  return (
    <section className="container-page mt-20">
      <SectionHeading title={COPY.home.storiesTitle}>{COPY.home.storiesLead}</SectionHeading>
      <StoryGrid stories={featured} twoColumnExtra={Boolean(extra)} />
      <p className="mt-6"><ArrowLink href="/verhalen">{COPY.home.allStories}</ArrowLink></p>
    </section>
  )
}
