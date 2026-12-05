import Link from 'next/link'
import { COPY } from '@/ui/copy'

/**
 * The site name, linking home.
 */
export function Wordmark() {
  return (
    <Link href="/" className="flex items-baseline gap-2">
      <span className="font-serif text-2xl font-semibold">Blaasveld</span>
      <span className="text-xs font-semibold tracking-widest text-gold uppercase">{COPY.layout.since}</span>
    </Link>
  )
}
