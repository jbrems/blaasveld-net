import type { CoatOfArms, EventIllustration as Illustration } from '@/domains/timeline/domain'
import { COPY } from '@/ui/copy'
import { EventPicture } from './event-picture'
import { PipenpoyArms } from './pipenpoy-arms'
import { TenckeArms } from './tencke-arms'

/**
 * A picture shown next to an event in place of a map, when the picture tells the story better.
 */
export function EventIllustration({ illustration }: { illustration: Illustration }) {
  if (illustration.kind === 'picture') {
    return <EventPicture picture={illustration.picture} />
  }
  return <ArmsFigure arms={illustration.arms} />
}

function ArmsFigure({ arms }: { arms: CoatOfArms }) {
  const copy = COPY.timeline.arms[arms]
  return (
    <figure className="w-fit shrink-0">
      <div className="flex h-[200px] w-80 items-center justify-center rounded-xl border border-ink/15 bg-parchment-deep shadow-sm">
        {arms === 'pipenpoy' && <PipenpoyArms label={copy.label} />}
        {arms === 'tencke' && <TenckeArms label={copy.label} />}
      </div>
      <figcaption className="mt-1.5 max-w-80 text-xs text-ink-soft">
        <span className="font-semibold text-ink">{copy.title}</span>
        <span className="block">{copy.caption}</span>
      </figcaption>
    </figure>
  )
}
