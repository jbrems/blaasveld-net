import Link from 'next/link'
import type { Story } from '@/domains/storytelling/domain'
import { COPY } from '@/ui/copy'

interface StoryPagerProps {
  previous?: Story
  next?: Story
}

function PagerLink({ story, direction }: { story: Story, direction: 'previous' | 'next' }) {
  const isNext = direction === 'next'
  return (
    <Link href={`/verhalen/${story.slug}`} className={`group block rounded-2xl border border-ink/10 p-5 hover:border-brick/40 ${isNext ? 'text-right' : ''}`}>
      <span className="text-sm text-ink-soft">{isNext ? COPY.stories.later : COPY.stories.earlier}</span>
      <span className="block font-serif text-lg font-semibold group-hover:text-brick">{story.title}</span>
    </Link>
  )
}

/**
 * Navigation to the stories before and after the current one.
 */
export function StoryPager({ previous, next }: StoryPagerProps) {
  return (
    <nav aria-label={COPY.stories.moreStories} className="mt-12 grid gap-4 sm:grid-cols-2">
      <div>{previous && <PagerLink story={previous} direction="previous" />}</div>
      <div>{next && <PagerLink story={next} direction="next" />}</div>
    </nav>
  )
}
