'use client'

import { useRef, useState } from 'react'
import type { FlightCourse } from '@/domains/games/domain'
import { COPY } from '@/ui/copy'
import { type BestTime, formatTime, readBestTime, saveBestTime } from '../shared/best-time'
import { GameDisplay, Instrument, JumpingNumber } from '../shared/game-display'
import { GameFrame } from '../shared/game-frame'
import { Controls, FinishPanel, Option, PausePanel, StartPanel } from '../shared/game-panels'
import { HoldButton, TouchControls } from '../shared/touch-controls'
import { useGame } from '../shared/use-game'
import { DEFAULT_SETTINGS, type FlightSettings, type TouchedControls } from './flight-input'
import { createFlightSession, type FlightReport } from './flight-session'

const TEXTS = COPY.games.cropDuster
const SHARED_TEXTS = COPY.games.common
/** Times on another course cannot be compared: raise the number when the rings change. */
const BEST_TIME_KEY = 'blaasveld:sproeivliegtuig:2'

/**
 * The crop duster game, with its start screen, instruments and results.
 */
export function FlightGame({ course }: { course: FlightCourse }) {
  const hasFinishedRef = useRef(false)
  const [best, setBest] = useState<BestTime | undefined>(() => readBestTime(BEST_TIME_KEY))
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const { frameRef, worldRef, sessionRef, report, hasFailed, isMuted, isOnScreen, isPlaying, start, mute, toggleFullscreen } = useGame({
    create: (container, model, handleReport) => createFlightSession(container, model, course, handleReport),
    onReport: keepBestTime,
  })
  const phase = report?.phase

  function keepBestTime({ phase, elapsed }: FlightReport) {
    const hasFinished = phase === 'finished'
    // The results are reported again and again, but only count once.
    if (hasFinished && !hasFinishedRef.current) setBest(saveBestTime(BEST_TIME_KEY, elapsed))
    hasFinishedRef.current = hasFinished
  }

  function configure(newSettings: FlightSettings) {
    setSettings(newSettings)
    sessionRef.current?.configure(newSettings)
  }

  function steer(controls: TouchedControls) {
    sessionRef.current?.touch(controls)
  }

  const help = (
    <>
      <Controls keyboard={TEXTS.keyboard} touch={TEXTS.touch} hint={TEXTS.sharpTurn} />
      <Options settings={settings} onConfigure={configure} />
    </>
  )

  return (
    <GameFrame
      frameRef={frameRef}
      worldRef={worldRef}
      label={TEXTS.gameLabel}
      loadingText={TEXTS.loading}
      isLoading={!report}
      hasFailed={hasFailed}
      isOnScreen={isOnScreen}
    >
      {report && isPlaying && (
        <>
          <TouchControls onStick={({ x, y }) => steer({ turn: x, climb: y })}>
            <HoldButton label={TEXTS.brake} onHold={brake => steer({ brake })} />
          </TouchControls>
          <GameDisplay
            countdown={report.phase === 'countdown' ? report.countdown : undefined}
            instruments={<Instruments report={report} ringCount={course.rings.length} />}
            message={describeTrouble(report)}
            isMuted={isMuted}
            onMute={mute}
            onPause={() => sessionRef.current?.pause(true)}
            onSwitchView={() => sessionRef.current?.switchView()}
            onFullscreen={toggleFullscreen}
          />
        </>
      )}
      {phase === 'demo' && <StartPanel texts={TEXTS} best={best} onStart={start}>{help}</StartPanel>}
      {phase === 'paused' && (
        <PausePanel texts={TEXTS} onResume={() => sessionRef.current?.pause(false)} onRestart={start} onQuit={() => sessionRef.current?.quit()}>{help}</PausePanel>
      )}
      {report && phase === 'finished' && (
        <FinishPanel title={TEXTS.finished} elapsed={report.elapsed} best={best} playAgain={TEXTS.playAgain} onRestart={start} onQuit={() => sessionRef.current?.quit()}>
          <p className="mt-1">{describeCrashes(report.crashes)}</p>
        </FinishPanel>
      )}
    </GameFrame>
  )
}

function Instruments({ report, ringCount }: { report: FlightReport, ringCount: number }) {
  return (
    <>
      <Instrument label={TEXTS.rings}><JumpingNumber value={report.ringsPassed} />/{ringCount}</Instrument>
      <Instrument label={SHARED_TEXTS.time}>{formatTime(report.elapsed)}</Instrument>
      <Instrument label={SHARED_TEXTS.speed} isExtra>{report.speed} km/u</Instrument>
      <Instrument label={TEXTS.altitude} isExtra>{report.altitude} m</Instrument>
    </>
  )
}

function Options({ settings, onConfigure }: { settings: FlightSettings, onConfigure: (settings: FlightSettings) => void }) {
  return (
    <div className="mt-3 space-y-1.5">
      <Option label={TEXTS.inverted} isChecked={settings.isInverted} onChange={isInverted => onConfigure({ ...settings, isInverted })} />
      <Option label={TEXTS.levelsOff} isChecked={settings.levelsOff} onChange={levelsOff => onConfigure({ ...settings, levelsOff })} />
      <Option label={SHARED_TEXTS.photos} isChecked={settings.hasPhotos} onChange={hasPhotos => onConfigure({ ...settings, hasPhotos })} />
    </div>
  )
}

function describeTrouble({ phase, isTooFar }: FlightReport) {
  if (phase === 'crashed') return TEXTS.crashed
  if (isTooFar) return TEXTS.tooFar
}

function describeCrashes(count: number) {
  if (count === 0) return TEXTS.crashes.none
  if (count === 1) return TEXTS.crashes.one
  return TEXTS.crashes.many.replace('{count}', String(count))
}
