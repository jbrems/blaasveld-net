import { fetchMentionTargets } from '@/composition/people'
import { MentionText } from './mention-text'

/**
 * A text from the site's content in which people's names link to their pages. Server only.
 */
export async function LinkedText({ text, excludeSlug }: { text: string, excludeSlug?: string }) {
  const targets = await fetchMentionTargets()
  return <MentionText text={text} targets={targets} excludeSlug={excludeSlug} />
}
