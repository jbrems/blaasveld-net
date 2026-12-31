import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { VillageModel } from '@/domains/village-model/domain'

const MODEL_URL = '/dorp-in-3d/model.json'

/** Behind the start screen a demonstration is running. */
type RestingPhase = 'demo' | 'paused' | 'finished'

export interface GameSession {
  start: () => void
  /** Pauses the game or continues it. */
  pause: (isPaused: boolean) => void
  /** Back to the start screen. */
  quit: () => void
  switchView: () => void
  setMuted: (isMuted: boolean) => void
  /** @returns Whether the key is one to steer with. */
  press: (code: string, isPressed: boolean) => boolean
  dispose: () => void
}

interface GameOptions<Session, Report> {
  create: (container: HTMLElement, model: VillageModel, onReport: (report: Report) => void) => Session
  /** Hears how the game goes, a few times per second. */
  onReport: (report: Report) => void
}

/**
 * Runs a game in the 3D village: loads the model, passes on the keys and keeps the page still while playing.
 */
export function useGame<Session extends GameSession, Report extends { phase: string }>({ create, onReport }: GameOptions<Session, Report>) {
  const frameRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const sessionRef = useRef<Session>(undefined)
  const [model, setModel] = useState<VillageModel>()
  const [report, setReport] = useState<Report>()
  const [hasFailed, setHasFailed] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const isOnScreen = report !== undefined && report.phase !== 'demo'
  const isPlaying = report !== undefined && !isResting(report.phase)

  const handleReport = useEffectEvent((next: Report) => {
    onReport(next)
    setReport(next)
  })
  const createSession = useEffectEvent((container: HTMLElement, model: VillageModel) => create(container, model, handleReport))

  useEffect(() => {
    const cancellation = new AbortController()
    let session: Session | undefined
    loadModel(cancellation.signal)
      .then((model) => {
        if (cancellation.signal.aborted || !worldRef.current) return
        setModel(model)
        session = createSession(worldRef.current, model)
        sessionRef.current = session
      })
      .catch((error) => {
        if (cancellation.signal.aborted) return
        console.log('The game could not be shown', error)
        setHasFailed(true)
      })
    return () => {
      cancellation.abort()
      session?.dispose()
      sessionRef.current = undefined
    }
  }, [])

  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    const session = sessionRef.current
    // Combinations belong to the browser, but letting go always counts.
    if (!session || !isOnScreen || (event.type === 'keydown' && (event.altKey || event.ctrlKey || event.metaKey))) return
    const isPressed = event.type === 'keydown'
    if (isPlaying && session.press(event.code, isPressed)) {
      event.preventDefault()
      return
    }
    if (!isPressed || event.repeat) return
    if (event.key === 'Escape' || event.code === 'KeyP') session.pause(isPlaying)
    if (event.code === 'KeyR') session.start()
    if (event.code === 'KeyC') session.switchView()
  })

  useEffect(() => {
    const listeners = new AbortController()
    const { signal } = listeners
    window.addEventListener('keydown', handleKey, { signal })
    window.addEventListener('keyup', handleKey, { signal })
    window.addEventListener('blur', () => sessionRef.current?.pause(true), { signal })
    return () => listeners.abort()
  }, [])

  useEffect(() => {
    if (!isOnScreen) return
    document.documentElement.classList.add('game-playing')
    return () => document.documentElement.classList.remove('game-playing')
  }, [isOnScreen])

  return { frameRef, worldRef, sessionRef, model, report, hasFailed, isMuted, isOnScreen, isPlaying, start, mute, toggleFullscreen }

  function start() {
    // The start button disappears: without this the page would scroll with the first key.
    frameRef.current?.focus({ preventScroll: true })
    if (!window.matchMedia('(pointer: coarse)').matches) frameRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    sessionRef.current?.start()
  }

  function mute(muted: boolean) {
    setIsMuted(muted)
    sessionRef.current?.setMuted(muted)
  }

  function toggleFullscreen() {
    const change = document.fullscreenElement ? document.exitFullscreen() : frameRef.current?.requestFullscreen()
    change?.catch(error => console.log('Full screen is not possible', error))
  }
}

function isResting(phase: string): phase is RestingPhase {
  return phase === 'demo' || phase === 'paused' || phase === 'finished'
}

async function loadModel(signal: AbortSignal): Promise<VillageModel> {
  const response = await fetch(MODEL_URL, { signal })
  if (!response.ok) throw new Error(`The server answered ${response.status}`)
  return response.json()
}
