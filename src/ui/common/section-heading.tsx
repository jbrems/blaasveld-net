import type { ReactNode } from 'react'
import { Ornament } from './ornament'

interface SectionHeadingProps {
  id?: string
  title: string
  children?: ReactNode
}

/**
 * A heading for a section within a page.
 */
export function SectionHeading({ id, title, children }: SectionHeadingProps) {
  return (
    <div className="mb-8 max-w-2xl">
      <h2 id={id} className="text-3xl font-semibold sm:text-4xl">{title}</h2>
      <Ornament />
      {children && <p className="mt-3 text-ink-soft">{children}</p>}
    </div>
  )
}
