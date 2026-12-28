'use client'

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react'
import type { VillageModel } from '@/domains/village-model/domain'
import { COPY } from '@/ui/copy'
import type { Manoeuvre } from './camera-controls'
import { FlightPad } from './flight-pad'
import { SteeringGuide } from './steering-guide'
import { createVillageScene, type Viewpoint, type VillageScene } from './village-scene'

const VIEWPOINTS: readonly Viewpoint[] = ['village', 'centre', 'church', 'hazewinkel', 'canal', 'above']
const MODEL_URL = '/dorp-in-3d/model.json'

/** By the place of the key on the keyboard, so that WASD is ZQSD on a Belgian one. */
const KEYS: Partial<Record<string, Manoeuvre>> = {
  ArrowUp: 'climb', ArrowDown: 'dive', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'forward', KeyS: 'back', KeyA: 'left', KeyD: 'right', KeyQ: 'turnLeft', KeyE: 'turnRight', PageUp: 'forward', PageDown: 'back',
}

type Status = 'loading' | 'ready' | 'failed'

/**
 * The 3D model of the village, to fly through, with buttons for a few fixed views.
 */
export function VillageCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<VillageScene>(undefined)
  const [status, setStatus] = useState<Status>('loading')
  const [cursor, setCursor] = useState<{ x: number, y: number }>()

  useEffect(() => {
    const cancellation = new AbortController()
    loadModel(cancellation.signal)
      .then((model) => {
        if (cancellation.signal.aborted || !containerRef.current) return
        sceneRef.current = createVillageScene(containerRef.current, model)
        setStatus('ready')
      })
      .catch((error) => {
        if (cancellation.signal.aborted) return
        console.log('The 3D model could not be shown', error)
        setStatus('failed')
      })
    return () => {
      cancellation.abort()
      sceneRef.current?.dispose()
      sceneRef.current = undefined
    }
  }, [])

  function handleKey(event: KeyboardEvent, isPressed: boolean) {
    const manoeuvre = KEYS[event.code]
    if (!manoeuvre) return
    // Combinations such as Alt and an arrow belong to the browser, but letting go always counts.
    if (isPressed && (event.altKey || event.ctrlKey || event.metaKey)) return
    event.preventDefault()
    // A key that is held down keeps reporting itself.
    if (event.repeat) return
    sceneRef.current?.steer(manoeuvre, isPressed)
  }

  function trackCursor(event: PointerEvent) {
    // While dragging, the cursor does not steer. Neither does a finger.
    if (event.pointerType !== 'mouse' || event.buttons !== 0) {
      setCursor(undefined)
      return
    }
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    setCursor({ x: event.clientX - left - width / 2, y: event.clientY - top - height / 2 })
  }

  if (status === 'failed') return <p className="container-page text-ink-soft">{COPY.villageModel.unsupported}</p>

  return (
    <div
      className="container-page"
      onKeyDown={event => handleKey(event, true)}
      onKeyUp={event => handleKey(event, false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) sceneRef.current?.stop()
      }}
    >
      <div className="relative">
        <div
          ref={containerRef}
          className="h-[70dvh] cursor-crosshair touch-none overflow-hidden rounded-lg bg-parchment-deep"
          role="application"
          aria-label={COPY.villageModel.modelLabel}
          tabIndex={0}
          onPointerMove={trackCursor}
          onPointerLeave={() => setCursor(undefined)}
        />
        {status === 'ready' && <SteeringGuide cursor={cursor} />}
        {status === 'ready' && <FlightPad onSteer={(manoeuvre, isActive) => sceneRef.current?.steer(manoeuvre, isActive)} />}
        {status === 'loading' && (
          <p className="absolute inset-0 grid animate-pulse place-items-center text-ink-soft" role="status">{COPY.villageModel.loading}</p>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {VIEWPOINTS.map(viewpoint => (
          <button
            key={viewpoint}
            type="button"
            className="cursor-pointer rounded-full border border-gold/40 px-4 py-2 text-sm hover:bg-gold/15"
            onClick={() => sceneRef.current?.show(viewpoint)}
          >
            {COPY.villageModel.viewpoints[viewpoint]}
          </button>
        ))}
        <p className="text-sm text-ink-soft">{COPY.villageModel.hint}</p>
      </div>
    </div>
  )
}

async function loadModel(signal: AbortSignal): Promise<VillageModel> {
  const response = await fetch(MODEL_URL, { signal })
  if (!response.ok) throw new Error(`The server answered ${response.status}`)
  return response.json()
}
