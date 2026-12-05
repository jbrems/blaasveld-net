import type { StoryKind } from '@/domains/storytelling/domain'
import { COPY } from '@/ui/copy'

/**
 * Marks a story as a legend, so readers know not to take it literally.
 */
export function StoryKindLabel({ kind }: { kind: StoryKind }) {
  if (kind !== 'legend') {
    return null
  }
  return <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">{COPY.stories.legend}</span>
}
