import type { ReactNode } from 'react'
import { Ornament } from './ornament'

interface PageIntroProps {
  eyebrow: string
  title: string
  children?: ReactNode
}

/**
 * The heading block at the top of every page.
 */
export function PageIntro({ eyebrow, title, children }: PageIntroProps) {
  return (
    <header className="container-page pt-14 pb-10 sm:pt-20">
      <p className="text-sm font-semibold tracking-[0.2em] text-gold uppercase">{eyebrow}</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold sm:text-6xl">{title}</h1>
      <Ornament />
      {children && <div className="mt-5 max-w-2xl text-lg text-ink-soft">{children}</div>}
    </header>
  )
}
