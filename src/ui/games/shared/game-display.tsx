import type { ReactNode } from 'react'
import { COPY } from '@/ui/copy'

const TEXTS = COPY.games.common

const ICONS = {
  pause: 'M8 5v14M16 5v14',
  sound: 'M4 10v4h4l5 4V6L8 10H4M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',
  silence: 'M4 10v4h4l5 4V6L8 10H4M17 10l4 4M21 10l-4 4',
  camera: 'M3 8h4l2-3h6l2 3h4v11H3zM12 10a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4',
  fullscreen: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
}

interface GameDisplayProps {
  /** Whole seconds until the start, if it has not started yet. */
  countdown?: number
  instruments: ReactNode
  /** A short message in the middle, such as after a crash. */
  message?: string
  /** The name of the place where the player is, or something else that is good to know. */
  notice?: string
  isMuted: boolean
  onMute: (isMuted: boolean) => void
  onPause: () => void
  onSwitchView: () => void
  onFullscreen: () => void
  children?: ReactNode
}

/**
 * The instruments, buttons and messages over the view while playing.
 */
export function GameDisplay({ countdown, instruments, message, notice, isMuted, onMute, onPause, onSwitchView, onFullscreen, children }: GameDisplayProps) {
  return (
    <div className="pointer-events-none absolute inset-0 pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] text-white">
      <div className="flex items-start justify-between gap-2 p-3">
        <dl className="flex flex-wrap gap-2">{instruments}</dl>
        <div className="pointer-events-auto flex gap-1.5">
          <DisplayButton label={TEXTS.fullscreen} icon="fullscreen" className="handheld:hidden" onClick={onFullscreen} />
          <DisplayButton label={TEXTS.switchView} icon="camera" onClick={onSwitchView} />
          <DisplayButton label={isMuted ? TEXTS.unmute : TEXTS.mute} icon={isMuted ? 'silence' : 'sound'} onClick={() => onMute(!isMuted)} />
          <DisplayButton label={TEXTS.pause} icon="pause" onClick={onPause} />
        </div>
      </div>
      <div className="absolute inset-x-0 top-1/4 text-center" role="status">
        {countdown !== undefined && (
          <p key={countdown} className="animate-quiz-bump font-serif text-8xl font-bold text-gold drop-shadow-[0_3px_6px_rgb(0_0_0/0.7)]">{countdown}</p>
        )}
        {message && <p className="mx-auto w-fit rounded-full bg-brick px-5 py-2 text-lg font-semibold text-black shadow-lg">{message}</p>}
        {notice && !message && <p key={notice} className="mx-auto w-fit max-w-[90%] animate-quiz-bump rounded-full bg-black/60 px-5 py-2 font-serif text-xl font-bold text-gold shadow-lg">{notice}</p>}
      </div>
      {children}
    </div>
  )
}

export function Instrument({ label, isExtra = false, children }: { label: string, isExtra?: boolean, children: ReactNode }) {
  return (
    <div className={`rounded-lg bg-black/55 px-3 py-1.5 ${isExtra ? 'max-sm:hidden' : ''}`}>
      <dt className="text-[0.625rem] font-semibold tracking-widest text-white/75 uppercase">{label}</dt>
      <dd className="text-lg leading-tight font-semibold tabular-nums">{children}</dd>
    </div>
  )
}

/** A number that jumps when it changes. */
export function JumpingNumber({ value }: { value: number }) {
  return <span key={value} className="inline-block animate-quiz-bump">{value}</span>
}

function DisplayButton({ label, icon, className = '', onClick }: { label: string, icon: keyof typeof ICONS, className?: string, onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid size-11 cursor-pointer place-items-center rounded-lg bg-black/55 hover:bg-black/70 active:bg-black/85 ${className}`}
      // Keeps the focus on the game, so that the space bar does not press the button again.
      onMouseDown={event => event.preventDefault()}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={ICONS[icon]} />
      </svg>
    </button>
  )
}
