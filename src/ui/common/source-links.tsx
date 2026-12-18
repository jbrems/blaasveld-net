import type { Source } from '@/domains/shared/domain'
import { COPY } from '@/ui/copy'

/**
 * The sources of a piece of history, in small, muted type: there for whoever looks, without drawing the eye.
 */
export function SourceLinks({ sources, className }: { sources: readonly Source[], className?: string }) {
  if (sources.length === 0) {
    return null
  }
  return (
    <p className={`text-xs leading-relaxed text-ink-soft/70 ${className ?? ''}`}>
      {sources.length === 1 ? COPY.sources.one : COPY.sources.many}{' '}
      {sources.map((source, index) => (
        <span key={source.label}>
          {index > 0 && ' · '}
          <SourceLink source={source} />
        </span>
      ))}
    </p>
  )
}

function SourceLink({ source }: { source: Source }) {
  const text = source.short ?? source.label
  if (!source.url) {
    return <span title={source.label}>{text}</span>
  }
  return (
    <a href={source.url} title={source.label} className="underline decoration-ink-soft/30 underline-offset-2 hover:text-brick" rel="noreferrer" target="_blank">
      {text}
    </a>
  )
}
