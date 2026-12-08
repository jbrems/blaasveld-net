import type { ReactNode } from 'react'

// Heraldic tinctures stay the same in light and dark mode: azure is blue and argent is silver, whatever the theme.
export const AZURE = '#2b5c9e'
export const ARGENT = '#eeeeea'
export const OUTLINE = '#14233a'

/**
 * An empty azure shield to draw charges on, in a 200 × 240 coordinate space.
 */
export function HeraldicShield({ label, children }: { label: string, children: ReactNode }) {
  return (
    <svg viewBox="0 0 200 240" className="h-[184px] w-auto" role="img" aria-label={label}>
      <path d="M10,10 H190 V110 C190,178 142,214 100,232 C58,214 10,178 10,110 Z" fill={AZURE} stroke="var(--color-gold)" strokeWidth="5" strokeLinejoin="round" />
      {children}
    </svg>
  )
}
