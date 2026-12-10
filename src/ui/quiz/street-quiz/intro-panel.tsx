import { STREET_QUIZ_AREAS, type StreetQuizArea } from '@/domains/quiz/domain'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'

interface IntroPanelProps {
  area: StreetQuizArea
  streetCount: number
  onAreaChange: (area: StreetQuizArea) => void
  onStart: () => void
}

/**
 * Choose the area and start: every street of that area is asked.
 */
export function IntroPanel({ area, streetCount, onAreaChange, onStart }: IntroPanelProps) {
  return (
    <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
      <div>
        <fieldset>
          <legend className="text-xs font-semibold tracking-[0.2em] text-ink-soft uppercase">{COPY.quiz.streets.chooseArea}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {STREET_QUIZ_AREAS.map(option => (
              <label key={option} className="cursor-pointer rounded-full border border-ink/25 px-4 py-1.5 text-sm font-medium has-checked:border-ink has-checked:bg-ink has-checked:text-parchment has-focus-visible:outline-2 has-focus-visible:outline-gold">
                <input type="radio" name="street-quiz-area" className="sr-only" checked={option === area} onChange={() => onAreaChange(option)} />
                {COPY.quiz.streets.areas[option]}
              </label>
            ))}
          </div>
        </fieldset>
        <h2 className="mt-4 font-serif text-xl font-semibold">
          {fill(COPY.quiz.streets.introTitle, { count: streetCount, area: COPY.quiz.streets.areas[area] })}
        </h2>
        <p className="mt-2 max-w-xl text-sm text-ink-soft">{COPY.quiz.streets.intro}</p>
      </div>
      <button type="button" onClick={onStart} className="shrink-0 rounded-full bg-brick px-8 py-3 text-lg font-semibold text-parchment shadow hover:bg-ink">
        {COPY.quiz.streets.start}
      </button>
    </div>
  )
}
