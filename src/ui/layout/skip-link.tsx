import { COPY } from '@/ui/copy'

/**
 * Lets keyboard users jump past the navigation.
 */
export function SkipLink() {
  return (
    <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[2000] focus:rounded focus:bg-ink focus:px-3 focus:py-2 focus:text-parchment">
      {COPY.layout.skipToContent}
    </a>
  )
}
