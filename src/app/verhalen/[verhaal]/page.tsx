import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { fetchStories, fetchStory } from '@/composition/storytelling'
import { fetchEventsForStory } from '@/composition/timeline'
import { SourceLinks } from '@/ui/common/source-links'
import { SectionPlaceholder } from '@/ui/layout/section-placeholder'
import { StoryBody } from '@/ui/stories/story-body'
import { StoryEvents } from '@/ui/stories/story-events'
import { StoryHeader } from '@/ui/stories/story-header'
import { StoryPager } from '@/ui/stories/story-pager'

type Props = PageProps<'/verhalen/[verhaal]'>

/**
 * Every story is rendered at build time.
 */
export const generateStaticParams = async () => (await fetchStories()).map(story => ({ verhaal: story.slug }))

/**
 * Titles the page after its story.
 * @param props - The route props.
 */
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const result = await fetchStory((await params).verhaal)
  if (!result) {
    return {}
  }
  return { title: result.story.title, description: result.story.teaser, alternates: { canonical: `/verhalen/${result.story.slug}` } }
}

async function StoryContent({ params }: Props) {
  const result = await fetchStory((await params).verhaal)
  if (!result) {
    notFound()
  }
  const events = await fetchEventsForStory(result.story.id)
  return (
    <article className="container-page max-w-3xl pt-14 sm:pt-20">
      <div className="parchment-scroll rounded-sm px-6 py-12 sm:px-12">
        <StoryHeader story={result.story} />
        <StoryBody paragraphs={result.story.paragraphs} />
        <SourceLinks sources={result.story.sources} className="mt-8" />
        <StoryEvents events={events} />
      </div>
      <StoryPager previous={result.previous} next={result.next} />
    </article>
  )
}

/**
 * A single story, streamed behind a placeholder so navigation stays instant.
 */
export default function StoryPage(props: Props) {
  return (
    <Suspense fallback={<SectionPlaceholder section="stories" />}>
      <StoryContent {...props} />
    </Suspense>
  )
}
