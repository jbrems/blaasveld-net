import type { ReactNode } from 'react'

interface ArrowButtonProps {
  onClick: () => void
  children: ReactNode
}

/**
 * A button that looks like an {@link ArrowLink}, for "read more" that stays on the same page.
 */
export function ArrowButton({ onClick, children }: ArrowButtonProps) {
  return (
    <button type="button" onClick={onClick} className="group inline-flex items-center gap-1 text-left font-semibold text-brick hover:underline">
      {children}
      <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
    </button>
  )
}
