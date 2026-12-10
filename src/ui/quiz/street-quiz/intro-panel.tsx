import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'

/**
 * Explains the quiz before the first street is asked.
 */
export function IntroPanel({ streetCount, onStart }: { streetCount: number, onStart: () => void }) {
  return (
    <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
      <div>
        <h2 className="font-serif text-xl font-semibold">{fill(COPY.quiz.streets.introTitle, { count: streetCount })}</h2>
        <p className="mt-2 max-w-xl text-sm text-ink-soft">{COPY.quiz.streets.intro}</p>
      </div>
      <button type="button" onClick={onStart} className="shrink-0 rounded-full bg-brick px-8 py-3 text-lg font-semibold text-parchment shadow hover:bg-ink">
        {COPY.quiz.streets.start}
      </button>
    </div>
  )
}
