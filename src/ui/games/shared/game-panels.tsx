import type { ReactNode } from 'react'
import { COPY } from '@/ui/copy'
import { type BestTime, formatTime } from './best-time'

const TEXTS = COPY.games.common

interface PanelTexts {
  title: string
  start: string
  resume: string
}

/**
 * The start screen.
 * @param children - The controls and the options.
 */
export function StartPanel({ texts, best, onStart, children }: { texts: PanelTexts, best?: BestTime, onStart: () => void, children: ReactNode }) {
  return (
    <Panel title={texts.title}>
      {children}
      {best && <p className="mt-3 font-semibold">{TEXTS.best.replace('{time}', formatTime(best.seconds))}</p>}
      <div className="mt-5"><PrimaryButton onClick={onStart}>{texts.start}</PrimaryButton></div>
    </Panel>
  )
}

interface PausePanelProps {
  texts: PanelTexts
  onResume: () => void
  onRestart: () => void
  onQuit: () => void
  children: ReactNode
}

export function PausePanel({ texts, onResume, onRestart, onQuit, children }: PausePanelProps) {
  return (
    <Panel title={TEXTS.paused}>
      {children}
      <div className="mt-5 flex flex-wrap gap-2">
        <PrimaryButton onClick={onResume}>{texts.resume}</PrimaryButton>
        <SecondaryButton onClick={onRestart}>{TEXTS.restart}</SecondaryButton>
        <SecondaryButton onClick={onQuit}>{TEXTS.quit}</SecondaryButton>
      </div>
    </Panel>
  )
}

interface FinishPanelProps {
  title: string
  elapsed: number
  best?: BestTime
  playAgain: string
  onRestart: () => void
  onQuit: () => void
  children?: ReactNode
}

export function FinishPanel({ title, elapsed, best, playAgain, onRestart, onQuit, children }: FinishPanelProps) {
  return (
    <Panel title={title}>
      <p className="text-xl font-semibold">{TEXTS.yourTime.replace('{time}', formatTime(elapsed))}</p>
      {children}
      {best && <p className="mt-1">{best.isNew ? TEXTS.newRecord : TEXTS.best.replace('{time}', formatTime(best.seconds))}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <PrimaryButton onClick={onRestart}>{playAgain}</PrimaryButton>
        <SecondaryButton onClick={onQuit}>{TEXTS.quit}</SecondaryButton>
      </div>
    </Panel>
  )
}

interface ControlsProps {
  keyboard: readonly { keys: readonly string[], action: string }[]
  touch: string
  hint: string
}

/** How to steer, on this kind of device. */
export function Controls({ keyboard, touch, hint }: ControlsProps) {
  return (
    <>
      <h3 className="font-semibold">{TEXTS.controlsTitle}</h3>
      <div className="pointer-coarse:hidden">
        <dl className="mt-2 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1.5 text-sm">
          {keyboard.map(({ keys, action }) => (
            <div key={action} className="contents">
              <dt className="flex gap-1">
                {keys.map(key => <kbd key={key} className="min-w-7 rounded border border-ink/40 bg-parchment px-1.5 py-0.5 text-center font-sans text-xs font-semibold">{key}</kbd>)}
              </dt>
              <dd>{action}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-sm text-ink-soft">{TEXTS.gamepadHint}</p>
      </div>
      <p className="mt-2 hidden text-sm pointer-coarse:block">{touch}</p>
      <p className="mt-2 text-sm">{hint}</p>
    </>
  )
}

export function Option({ label, isChecked, onChange }: { label: string, isChecked: boolean, onChange: (isChecked: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" className="size-4 shrink-0 accent-brick" checked={isChecked} onChange={event => onChange(event.target.checked)} />
      {label}
    </label>
  )
}

function Panel({ title, children }: { title: string, children: ReactNode }) {
  return (
    <div className="absolute inset-0 grid place-items-center overflow-y-auto bg-black/30 p-4">
      <section className="w-full max-w-md parchment-sheet rounded-lg px-6 py-5">
        <h2 className="mb-3 text-3xl font-semibold">{title}</h2>
        {children}
      </section>
    </div>
  )
}

function PrimaryButton({ onClick, children }: { onClick: () => void, children: ReactNode }) {
  return <button type="button" className="cursor-pointer rounded-full bg-brick px-6 py-2.5 font-semibold text-parchment hover:bg-ink" onClick={onClick}>{children}</button>
}

function SecondaryButton({ onClick, children }: { onClick: () => void, children: ReactNode }) {
  return <button type="button" className="cursor-pointer rounded-full border border-ink/40 px-5 py-2.5 font-semibold hover:bg-ink/10" onClick={onClick}>{children}</button>
}
