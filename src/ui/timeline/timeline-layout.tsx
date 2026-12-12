import type { ReactNode } from 'react'
import type { EraId } from '@/domains/shared/domain'
import { EraNav } from './era-nav'

/**
 * Two columns: era navigation beside the timeline.
 */
export function TimelineLayout({ currentEraId, children }: { currentEraId?: EraId, children: ReactNode }) {
  return (
    <div className="container-page grid gap-10 lg:grid-cols-[14rem_1fr]">
      <aside className="hidden sm:block"><EraNav currentEraId={currentEraId} /></aside>
      <div>{children}</div>
    </div>
  )
}
