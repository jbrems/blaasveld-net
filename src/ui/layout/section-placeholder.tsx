import { COPY } from '@/ui/copy'

/**
 * Shown while a page that depends on its URL is streamed in, so navigation stays instant.
 */
export function SectionPlaceholder({ section }: { section: keyof typeof COPY.navigation }) {
  return (
    <div className="container-page pt-20" aria-busy="true">
      <p className="text-sm font-semibold tracking-[0.2em] text-gold uppercase">{COPY.navigation[section]}</p>
      <div className="mt-4 h-14 max-w-xl animate-pulse rounded-xl bg-ink/10" />
      <div className="mt-6 h-5 max-w-2xl animate-pulse rounded bg-ink/10" />
      <div className="mt-3 h-5 max-w-lg animate-pulse rounded bg-ink/10" />
    </div>
  )
}
