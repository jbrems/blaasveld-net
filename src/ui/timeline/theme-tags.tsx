import type { EventTheme } from '@/domains/timeline/domain'
import { COPY } from '@/ui/copy'

/**
 * The themes an event touches on.
 */
export function ThemeTags({ themes }: { themes: readonly EventTheme[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label={COPY.timeline.themesLabel}>
      {themes.map(theme => (
        <li key={theme} className="rounded-full border border-ink/15 px-2.5 py-0.5 text-xs text-ink-soft">{COPY.timeline.themes[theme]}</li>
      ))}
    </ul>
  )
}
