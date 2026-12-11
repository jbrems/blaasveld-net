import { LinkedText } from '@/ui/people/linked-text'

/**
 * The paragraphs of a story, with a drop cap on the first one. Names of people link to their pages.
 */
export function StoryBody({ paragraphs }: { paragraphs: readonly string[] }) {
  return (
    <div className="space-y-5 font-serif text-lg leading-relaxed sm:text-xl">
      {paragraphs.map((paragraph, index) => (
        <p key={paragraph.slice(0, 32)} className={index === 0 ? 'drop-cap' : undefined}><LinkedText text={paragraph} /></p>
      ))}
    </div>
  )
}
