import type { Metadata } from 'next'
import { fetchStories } from '@/composition/storytelling'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { StoryGrid } from '@/ui/stories/story-grid'

export const metadata: Metadata = {
  title: COPY.stories.eyebrow,
  description: COPY.stories.description,
  alternates: { canonical: '/verhalen' },
}

/**
 * All stories, oldest first.
 */
export default async function StoriesPage() {
  const stories = await fetchStories()
  return (
    <>
      <PageIntro eyebrow={COPY.stories.eyebrow} title={COPY.stories.title}>
        <p>{COPY.stories.lead}</p>
      </PageIntro>
      <div className="container-page"><StoryGrid stories={stories} /></div>
    </>
  )
}
