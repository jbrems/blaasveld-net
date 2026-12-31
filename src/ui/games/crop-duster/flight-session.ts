import * as THREE from 'three'
import type { FlightCourse } from '@/domains/games/domain'
import type { VillageModel } from '@/domains/village-model/domain'
import { createEngineSound } from '../shared/engine-sound'
import { createPuffs } from '../shared/puffs'
import type { GameSession } from '../shared/use-game'
import { createVillageWorld, FARTHEST_VIEW } from '../shared/village-world'
import { steerThrough } from './autopilot'
import { type CameraView, createChaseCamera } from './chase-camera'
import { createFlightInput, DEFAULT_SETTINGS, type FlightSettings, type TouchedControls } from './flight-input'
import { directionOf, fly, NO_CONTROLS } from './flight-physics'
import { findNextRing } from './guide'
import { createObstacles } from './obstacles'
import { createPlaneModel } from './plane-model'
import { advanceRace, type Race, type RaceSurroundings, returnToLastRing, startRace } from './race'
import { createRingModels } from './ring-models'
import { toRings } from './rings'
import { createVillageLimits } from './village-limits'
import { createWaymark } from './waymark'

/** Behind the start screen the plane flies the course by itself. */
export type Phase = 'demo' | 'countdown' | 'flying' | 'crashed' | 'paused' | 'finished'

export interface FlightReport {
  phase: Phase
  /** Whole seconds until the start. */
  countdown: number
  ringsPassed: number
  crashes: number
  /** In seconds. */
  elapsed: number
  /** In kilometres per hour. */
  speed: number
  /** In metres. */
  altitude: number
  isTooFar: boolean
}

export interface FlightSession extends GameSession {
  /** Takes over what the controls on the screen do. */
  touch: (controls: TouchedControls) => void
  configure: (settings: FlightSettings) => void
}

const COUNTDOWN = 3
const CRASH_TIME = 1.3
const REPORT_INTERVAL = 0.1
const TREES_VISIBLE_WITHIN = 2400
const SHADOW_REACH = 220
/** The speed at which the engine purrs calmly, in metres per second. */
const CALM_SPEED = 55
/** Behind the results the plane circles, high enough to stay clear of the houses. */
const VICTORY_ROUND = { turn: 0.3, climb: 0.7, height: 90 }
/** In seconds: short enough for the puffs to join into a trail. */
const SPRAY_INTERVAL = 0.012
const SPRAY_COLOURS = ['#f7fff0', '#e3f6cf', '#d2efb4']
const SMOKE_COLOURS = ['#f4efe6', '#8f8a84', '#ffb03a', '#ff7a3a']

/**
 * Draws the world of the crop duster game in a container and runs the game.
 * @param onReport - Hears how the flight goes, a few times per second.
 */
export function createFlightSession(container: HTMLElement, model: VillageModel, course: FlightCourse, onReport: (report: FlightReport) => void): FlightSession {
  const view = createChaseCamera(FARTHEST_VIEW)
  const rings = toRings(course)
  const village = createVillageWorld(container, model, {
    camera: view.camera,
    keepsTree: tree => !isInRing(tree),
    treesVisibleWithin: TREES_VISIBLE_WITHIN,
    shadowReach: SHADOW_REACH,
  })
  const plane = createPlaneModel()
  const puffs = createPuffs()
  const ringModels = createRingModels(rings)
  const waymark = createWaymark()
  village.scene.add(ringModels.object, waymark.object, plane.object, puffs.object)

  const world: RaceSurroundings = {
    rings,
    start: new THREE.Vector3(course.start.east, course.start.height, -course.start.north),
    limits: createVillageLimits(model.boundary),
    isHit: createObstacles(model.buildings, village.structures).isHit,
  }
  const input = createFlightInput()
  const sound = createEngineSound(CALM_SPEED)

  let race: Race = startRace(world)
  let phase: Phase = 'demo'
  let resumedPhase: Phase = 'flying'
  let cameraView: CameraView = 'chase'
  /** The seconds left in the countdown, or until the plane is back after a crash. */
  let waiting = 0
  let sinceSpray = 0
  let sinceReport = 0

  view.snapTo(race.flight)
  configure(DEFAULT_SETTINGS)
  village.run((seconds, time) => {
    if (phase !== 'paused') advance(seconds, time)
    sinceReport += seconds
    if (sinceReport > REPORT_INTERVAL) report()
  })

  return { start, pause, quit, switchView, configure, press: input.press, touch: input.touch, setMuted: sound.setMuted, dispose }

  function start() {
    sound.start()
    reset('countdown')
    waiting = COUNTDOWN
    report()
  }

  function quit() {
    reset('demo')
    report()
  }

  function reset(newPhase: Phase) {
    race = startRace(world)
    phase = newPhase
    input.release()
    plane.object.visible = true
    view.snapTo(race.flight)
  }

  function pause(isPaused: boolean) {
    const isPlaying = phase === 'countdown' || phase === 'flying' || phase === 'crashed'
    if (isPaused && isPlaying) {
      resumedPhase = phase
      phase = 'paused'
      sound.setEngine(0, false)
    }
    if (!isPaused && phase === 'paused') phase = resumedPhase
    input.release()
    report()
  }

  function switchView() {
    cameraView = cameraView === 'chase' ? 'nose' : 'chase'
  }

  function configure(settings: FlightSettings) {
    input.configure(settings)
    village.showPhotos(settings.hasPhotos)
  }

  function advance(seconds: number, time: number) {
    if (phase === 'flying') flyRace(seconds)
    else if (phase === 'demo') flyDemo(seconds)
    else if (phase === 'finished') flyVictoryRound(seconds)
    else wait(seconds)

    const { flight } = race
    plane.follow(flight, seconds)
    puffs.update(seconds)
    view.follow(flight, phase === 'flying' || phase === 'countdown' ? cameraView : 'chase', seconds)
    const guide = findNextRing(flight, race.remaining)
    ringModels.update(race.remaining, guide.ring, view.camera.position, time, seconds)
    waymark.update(view.camera, phase === 'flying' ? flight : undefined, guide.isInView ? undefined : guide.ring)
    village.update(flight.position, directionOf(flight).multiplyScalar(flight.speed), seconds)
    sound.setEngine(flight.speed, phase === 'countdown' || phase === 'flying')
  }

  function flyRace(seconds: number) {
    const controls = input.read()
    const event = advanceRace(race, world, controls, seconds)
    if (!controls.brake) spray(seconds)
    if (!event) return
    sound.play(event === 'ring' ? 'chime' : event)
    if (event === 'crash') {
      crash()
      return
    }
    if (race.last) ringModels.burst(race.last.ring)
    if (event === 'finish') phase = 'finished'
    report()
  }

  /** The autopilot flies through walls: nobody should see it fail. */
  function flyDemo(seconds: number) {
    const [target] = race.remaining
    const event = advanceRace(race, { ...world, isHit: () => false }, target ? steerThrough(race.flight, target) : NO_CONTROLS, seconds)
    if (event === 'finish') race.remaining = rings
  }

  function flyVictoryRound(seconds: number) {
    const climb = race.flight.position.y < VICTORY_ROUND.height ? VICTORY_ROUND.climb : 0
    fly(race.flight, { ...NO_CONTROLS, turn: VICTORY_ROUND.turn, climb }, seconds)
  }

  function wait(seconds: number) {
    waiting -= seconds
    if (phase === 'crashed') race.elapsed += seconds
    // A running start: the plane flies straight on and picks up speed, and the player takes over at full speed.
    else fly(race.flight, NO_CONTROLS, seconds)
    if (waiting > 0) return
    if (phase === 'crashed') {
      returnToLastRing(race, world)
      view.snapTo(race.flight)
      plane.object.visible = true
    }
    phase = 'flying'
    report()
  }

  function crash() {
    phase = 'crashed'
    waiting = CRASH_TIME
    plane.object.visible = false
    for (let index = 0; index < 30; index++) {
      puffs.add({
        position: race.flight.position.clone(),
        velocity: new THREE.Vector3().randomDirection().multiplyScalar(4 + Math.random() * 9).add(new THREE.Vector3(0, 4, 0)),
        lifetime: 0.7 + Math.random() * 0.8,
        size: 1 + Math.random() * 2.2,
        colour: SMOKE_COLOURS[index % SMOKE_COLOURS.length] ?? '#ffffff',
      })
    }
    report()
  }

  function spray(seconds: number) {
    plane.object.updateMatrixWorld()
    const nozzles = plane.nozzles.map(nozzle => nozzle.getWorldPosition(new THREE.Vector3()))
    const back = directionOf(race.flight).multiplyScalar(-race.flight.speed)
    for (sinceSpray += seconds; sinceSpray >= SPRAY_INTERVAL; sinceSpray -= SPRAY_INTERVAL) {
      for (const nozzle of nozzles) {
        puffs.add({
          position: nozzle.clone().addScaledVector(back, sinceSpray),
          velocity: new THREE.Vector3().randomDirection().multiplyScalar(1.2).add(new THREE.Vector3(0, -1.5, 0)),
          lifetime: 1.1 + Math.random() * 0.8,
          size: 0.35 + Math.random() * 0.45,
          colour: SPRAY_COLOURS[Math.floor(Math.random() * SPRAY_COLOURS.length)] ?? '#ffffff',
        })
      }
    }
  }

  function report() {
    sinceReport = 0
    const { flight, remaining, crashes, elapsed } = race
    onReport({
      phase,
      countdown: Math.max(1, Math.ceil(waiting)),
      ringsPassed: rings.length - remaining.length,
      crashes,
      elapsed,
      speed: Math.round(flight.speed * 3.6),
      altitude: Math.round(flight.position.y),
      isTooFar: phase === 'flying' && world.limits.pullAt(flight.position) > 0,
    })
  }

  /** A tree in the middle of a ring would hide it. */
  function isInRing([east, north, height]: readonly [number, number, number]) {
    return rings.some(({ position, radius }) =>
      height / 10 > position.y - radius && Math.hypot(east / 10 - position.x, -north / 10 - position.z) < radius)
  }

  function dispose() {
    sound.dispose()
    village.dispose()
  }
}
