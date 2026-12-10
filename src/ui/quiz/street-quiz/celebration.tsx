import type { CSSProperties } from 'react'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'

const PARTICLES = 14
const COLOURS = ['#d6a84a', '#3f7a37', '#9c3d26', '#f1e6cc', '#8fb6c4']

/**
 * A short burst of confetti and the points won, laid over the map after a correct answer.
 * Remount it (with a new key) to play it again.
 */
export function Celebration({ points }: { points: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[500] grid place-items-center overflow-hidden">
      <div className="relative">
        {Array.from({ length: PARTICLES }, (_, index) => (
          <span
            key={index}
            className="animate-quiz-particle absolute top-0 left-0 size-2.5 rounded-sm"
            style={{
              'background': COLOURS[index % COLOURS.length],
              '--angle': `${(360 / PARTICLES) * index}deg`,
              '--distance': `${90 + (index % 3) * 35}px`,
            } as CSSProperties}
          />
        ))}
        <span className="animate-quiz-points absolute -translate-x-1/2 -translate-y-1/2 font-serif text-5xl font-bold whitespace-nowrap text-moss [text-shadow:0_2px_0_#f1e6cc,0_0_12px_#f1e6cc]">
          {fill(COPY.quiz.streets.points, { points })}
        </span>
      </div>
    </div>
  )
}
