import { fetchStoryById } from '@/composition/storytelling'
import { ArrowLink } from '@/ui/common/arrow-link'
import { COPY } from '@/ui/copy'

/**
 * A link from a timeline event to its story.
 */
export async function StoryLink({ storyId }: { storyId: string }) {
  const story = await fetchStoryById(storyId)
  if (!story) {
    return null
  }
  return <ArrowLink href={`/verhalen/${story.slug}`}>{COPY.timeline.readStory}</ArrowLink>
}
