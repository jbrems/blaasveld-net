import type { ReactNode, Ref } from 'react'
import { COPY } from '@/ui/copy'

const TEXTS = COPY.games.common

interface GameFrameProps {
  frameRef: Ref<HTMLDivElement>
  /** The 3D world is drawn in here. */
  worldRef: Ref<HTMLDivElement>
  label: string
  loadingText: string
  isLoading: boolean
  hasFailed: boolean
  isOnScreen: boolean
  children: ReactNode
}

/**
 * The window of a game. On a phone it fills the screen while playing.
 */
export function GameFrame({ frameRef, worldRef, label, loadingText, isLoading, hasFailed, isOnScreen, children }: GameFrameProps) {
  if (hasFailed) return <p className="container-page text-ink-soft">{TEXTS.unsupported}</p>

  return (
    <div className="container-page">
      <div
        ref={frameRef}
        tabIndex={-1}
        className={`relative h-[75dvh] overflow-hidden rounded-lg bg-parchment-deep outline-none select-none ${isOnScreen ? 'handheld:fixed handheld:inset-0 handheld:z-[1100] handheld:h-dvh handheld:rounded-none' : ''}`}
      >
        <div ref={worldRef} className="absolute inset-0" role="img" aria-label={label} />
        {isLoading && <p className="absolute inset-0 grid animate-pulse place-items-center text-ink-soft" role="status">{loadingText}</p>}
        {children}
      </div>
    </div>
  )
}

/** While the code of the game is loading. */
export function GamePlaceholder({ loadingText }: { loadingText: string }) {
  return (
    <div className="container-page">
      <div className="grid h-[75dvh] animate-pulse place-items-center rounded-lg bg-parchment-deep text-ink-soft">{loadingText}</div>
    </div>
  )
}
