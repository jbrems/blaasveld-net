import type { EraId } from '@/domains/shared/domain'
import { COPY } from '@/ui/copy'

/**
 * A small label naming the era something belongs to.
 */
export function EraBadge({ eraId }: { eraId: EraId }) {
  return (
    <span className="inline-block rounded-full bg-moss-light px-3 py-1 text-xs font-semibold text-moss">
      {COPY.eras[eraId].name}
    </span>
  )
}
