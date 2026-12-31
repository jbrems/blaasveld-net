'use client'

import { useRef, useState } from 'react'
import type { RaceRoute } from '@/domains/games/domain'
import type { VillageModel } from '@/domains/village-model/domain'
import { COPY } from '@/ui/copy'
import { type BestTime, formatTime, readBestTime, saveBestTime } from '../shared/best-time'
import { GameDisplay, Instrument, JumpingNumber } from '../shared/game-display'
import { GameFrame } from '../shared/game-frame'
import { Controls, FinishPanel, Option, PausePanel, StartPanel } from '../shared/game-panels'
import { HoldButton, TouchControls } from '../shared/touch-controls'
import { useGame } from '../shared/use-game'
import { MiniMap } from './mini-map'
import { createRaceSession, type RaceReport } from './race-session'

const TEXTS = COPY.games.streetRace
const SHARED_TEXTS = COPY.games.common
/** The same list every time, or the map would be drawn over and over. */
const NO_ROADS: VillageModel['roads'] = []
/** Times on another route cannot be compared: raise the number when it changes. */
const BEST_TIME_KEY = 'blaasveld:stratenrace:7'

/**
 * The street race, with its start screen, instruments and results.
 */
export function RaceGame({ route }: { route: RaceRoute }) {
  const hasFinishedRef = useRef(false)
  const [best, setBest] = useState<BestTime | undefined>(() => readBestTime(BEST_TIME_KEY))
  const [hasPhotos, setHasPhotos] = useState(false)
  const { frameRef, worldRef, sessionRef, model, report, hasFailed, isMuted, isOnScreen, isPlaying, start, mute, toggleFullscreen } = useGame({
    create: (container, model, handleReport) => createRaceSession(container, model, route, handleReport),
    onReport: keepBestTime,
  })
  const phase = report?.phase

  function keepBestTime({ phase, elapsed }: RaceReport) {
    const hasFinished = phase === 'finished'
    // The results are reported again and again, but only count once.
    if (hasFinished && !hasFinishedRef.current) setBest(saveBestTime(BEST_TIME_KEY, elapsed))
    hasFinishedRef.current = hasFinished
  }

  function showPhotos(isShown: boolean) {
    setHasPhotos(isShown)
    sessionRef.current?.showPhotos(isShown)
  }

  const help = (
    <>
      <Controls keyboard={TEXTS.keyboard} touch={TEXTS.touch} hint={TEXTS.hint} />
      <div className="mt-3">
        <Option label={SHARED_TEXTS.photos} isChecked={hasPhotos} onChange={showPhotos} />
      </div>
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
          <TouchControls onStick={({ x, y }) => sessionRef.current?.touch({ steer: x, push: y })}>
            <HoldButton label={TEXTS.handbrake} onHold={isSliding => sessionRef.current?.touch({ isSliding })} />
            <HoldButton label={TEXTS.brake} onHold={isBraking => sessionRef.current?.touch({ isBraking })} />
          </TouchControls>
          <GameDisplay
            instruments={<Instruments report={report} total={route.checkpoints.length} />}
            message={report.isBack ? TEXTS.back : undefined}
            notice={phase === 'ready' ? describeStart() : report.place}
            isMuted={isMuted}
            onMute={mute}
            onPause={() => sessionRef.current?.pause(true)}
            onSwitchView={() => sessionRef.current?.switchView()}
            onFullscreen={toggleFullscreen}
          >
            <MiniMap route={route} roads={model?.roads ?? NO_ROADS} checkpointsPassed={report.checkpointsPassed} position={report.position} />
          </GameDisplay>
        </>
      )}
      {phase === 'demo' && <StartPanel texts={TEXTS} best={best} onStart={start}>{help}</StartPanel>}
      {phase === 'paused' && (
        <PausePanel texts={TEXTS} onResume={() => sessionRef.current?.pause(false)} onRestart={start} onQuit={() => sessionRef.current?.quit()}>{help}</PausePanel>
      )}
      {report && phase === 'finished' && (
        <FinishPanel
          title={TEXTS.finished}
          elapsed={report.elapsed}
          best={best}
          playAgain={TEXTS.playAgain}
          onRestart={start}
          onQuit={() => sessionRef.current?.quit()}
        />
      )}
    </GameFrame>
  )
}

function describeStart() {
  return window.matchMedia('(pointer: coarse)').matches ? TEXTS.readyTouch : TEXTS.ready
}

function Instruments({ report, total }: { report: RaceReport, total: number }) {
  return (
    <>
      <Instrument label={TEXTS.checkpoints}><JumpingNumber value={report.checkpointsPassed} />/{total}</Instrument>
      <Instrument label={SHARED_TEXTS.time}>{formatTime(report.elapsed)}</Instrument>
      <Instrument label={SHARED_TEXTS.speed} isExtra>{report.speed} km/u</Instrument>
    </>
  )
}
