import * as THREE from 'three'
import type { RaceRoute } from '@/domains/games/domain'
import type { VillageModel } from '@/domains/village-model/domain'
import { toMetres } from '@/ui/village-model/ground-plan'
import { createFlatAreas } from '@/ui/village-model/surroundings'
import { createEngineSound } from '../shared/engine-sound'
import { createPointer } from '../shared/pointer'
import { createPuffs } from '../shared/puffs'
import type { GameSession } from '../shared/use-game'
import { createVillageWorld, FARTHEST_VIEW } from '../shared/village-world'
import { createCarModel } from './car-model'
import { createCheckpointModels } from './checkpoint-models'
import { createStreets } from './collisions'
import { aheadOf, type Car, forwardSpeed, slideSpeed } from './driving'
import { createRaceCamera, type RaceView } from './race-camera'
import { createRaceInput, type TouchedDrivingControls } from './race-input'
import { createRoute } from './route'
import { createSkidMarks } from './skid-marks'
import { advanceStreetRace, driveItself, isInView, nextCheckpoint, passCheckpoint, startStreetRace } from './street-race'

/** Behind the start screen and the results, the car drives by itself. When it is ready, it waits for the player. */
export type RacePhase = 'demo' | 'ready' | 'racing' | 'paused' | 'finished'

export interface RaceReport {
  phase: RacePhase
  checkpointsPassed: number
  /** The sight or street of the checkpoint that was just driven through, if it has a name. */
  place: string | undefined
  /** In seconds. */
  elapsed: number
  /** In kilometres per hour. */
  speed: number
  /** Whether the car was just put back on the road. */
  isBack: boolean
  /** Where the player is, in metres east and north of the church. */
  position: readonly [east: number, north: number]
}

export interface RaceSession extends GameSession {
  /** Takes over what the controls on the screen do. */
  touch: (controls: TouchedDrivingControls) => void
  showPhotos: (isShown: boolean) => void
}

const REPORT_INTERVAL = 0.1
const TREES_VISIBLE_WITHIN = 900
const SHADOW_REACH = 90
/** The speed at which the engine purrs calmly, in metres per second. */
const CALM_SPEED = 20
/** How long a message stays, in seconds. */
const MESSAGE_TIME = 2.2
/** From this sideways speed the tyres smoke and leave marks, in metres per second. */
const SLIDES_FROM = 3.5
/** The arrow above the car, which shows the way when the next checkpoint is out of sight. */
const WAYMARK = { chase: { ahead: 0, height: 2.9 }, driver: { ahead: 6, height: 2.1 }, size: 0.42 }
const SMOKE_INTERVAL = 0.03
const SMOKE_COLOURS = ['#f4f1ea', '#e2ded5']
const DUST_COLOURS = { grass: ['#c9b58c', '#a9b070'], dirt: ['#b8946a', '#a07c55'] }
/** Over photos the ground shows through. Above the layers of the streets. */
const DIRT = { colour: '#9c7a52', layer: 4, opacityOverPhotos: 0.35 }

/**
 * Draws the world of the street race in a container and runs the game.
 * @param onReport - Hears how the race goes, a few times per second.
 */
export function createRaceSession(container: HTMLElement, model: VillageModel, data: RaceRoute, onReport: (report: RaceReport) => void): RaceSession {
  const route = createRoute(data)
  const view = createRaceCamera(FARTHEST_VIEW, (x, z) => streets.isSolid(x, z))
  const village = createVillageWorld(container, model, {
    camera: view.camera,
    keepsTree: tree => !isOverRoute(toMetres(tree)),
    treesVisibleWithin: TREES_VISIBLE_WITHIN,
    shadowReach: SHADOW_REACH,
  })
  const streets = createStreets(model, village.structures, route)
  const carModel = createCarModel()
  const checkpoints = createCheckpointModels(route.checkpoints)
  const waymark = createPointer()
  waymark.object.scale.setScalar(WAYMARK.size)
  const skidMarks = createSkidMarks()
  const puffs = createPuffs()
  const dirtRoads = createFlatAreas(route.dirtRoads, DIRT.colour, DIRT.layer, DIRT.opacityOverPhotos)
  dirtRoads.material.opacity = 1
  village.scene.add(dirtRoads, checkpoints.object, waymark.object, carModel.object, skidMarks.object, puffs.object)
  const input = createRaceInput(window.matchMedia('(pointer: coarse)').matches)
  const sound = createEngineSound(CALM_SPEED)

  let race = startStreetRace(route)
  let phase: RacePhase = 'demo'
  let resumedPhase: RacePhase = 'racing'
  let raceView: RaceView = 'chase'
  let message: { place?: string, isBack: boolean, timeLeft: number } | undefined
  let sinceSmoke = 0
  let sinceReport = 0

  view.snapTo(race.car)
  village.run((seconds, time) => {
    if (phase !== 'paused') advance(seconds, time)
    sinceReport += seconds
    if (sinceReport > REPORT_INTERVAL) report()
  })

  return {
    start, pause, quit, dispose,
    switchView: () => raceView = raceView === 'chase' ? 'driver' : 'chase',
    press: input.press, touch: input.touch, setMuted: sound.setMuted, showPhotos,
  }

  function showPhotos(isShown: boolean) {
    dirtRoads.material.opacity = isShown ? DIRT.opacityOverPhotos : 1
    village.showPhotos(isShown)
  }

  function start() {
    sound.start()
    reset('ready')
    report()
  }

  function quit() {
    reset('demo')
    report()
  }

  function reset(newPhase: RacePhase) {
    race = startStreetRace(route)
    phase = newPhase
    message = undefined
    skidMarks.clear()
    input.release()
    view.snapTo(race.car)
  }

  function pause(isPaused: boolean) {
    if (isPaused && (phase === 'ready' || phase === 'racing')) {
      resumedPhase = phase
      phase = 'paused'
      sound.setEngine(0, false)
    }
    if (!isPaused && phase === 'paused') phase = resumedPhase
    input.release()
    report()
  }

  function advance(seconds: number, time: number) {
    if (phase === 'ready') waitForPlayer(seconds)
    else if (phase === 'racing') driveOn(seconds)
    else if (phase === 'demo') driveDemo(seconds)
    else driveItself(race, route, streets, seconds)

    const { car } = race
    const isPlaying = phase === 'ready' || phase === 'racing'
    carModel.follow(car, seconds)
    skidMarks.update(car, isSliding(car) && streets.isRoad(car.position.x, car.position.z))
    smoke(car, seconds)
    puffs.update(seconds)
    if (message && (message.timeLeft -= seconds) < 0) message = undefined
    view.follow(car, isPlaying ? raceView : 'chase', seconds)
    checkpoints.update(race.passed, view.camera, time, seconds)
    showWay()
    // Standing still, the way the car points tells where the shadows are wanted.
    village.update(car.position, aheadOf(car).multiplyScalar(Math.max(1, forwardSpeed(car))), seconds)
    sound.setEngine(car.velocity.length(), isPlaying)
  }

  /** The car stands at the start, and the clock with it, until the player presses forward. */
  function waitForPlayer(seconds: number) {
    if (!input.isSettingOff()) return
    phase = 'racing'
    sound.play('chime')
    driveOn(seconds)
    report()
  }

  function driveOn(seconds: number) {
    const event = advanceStreetRace(race, route, streets, input.read(), seconds)
    if (!event) return
    if (event === 'crash') sound.play('crash')
    if (event === 'checkpoint') sound.play('chime')
    if (event === 'finish') {
      sound.play('finish')
      phase = 'finished'
      race.along = route.length
    }
    if (event === 'reset') {
      message = { isBack: true, timeLeft: MESSAGE_TIME }
      view.snapTo(race.car)
    }
    if (event === 'checkpoint' || event === 'finish') celebrate()
    report()
  }

  function driveDemo(seconds: number) {
    driveItself(race, route, streets, seconds)
    if (passCheckpoint(race, route)) celebrate()
    if (race.passed === route.checkpoints.length) race.passed = 0
  }

  function celebrate() {
    const checkpoint = route.checkpoints[race.passed - 1]
    if (!checkpoint) return
    checkpoints.burst(checkpoint)
    if (checkpoint.name) message = { place: checkpoint.name, isBack: false, timeLeft: MESSAGE_TIME }
  }

  /** The arrow above the car, for as long as the next checkpoint is hidden behind houses or behind the player. */
  function showWay() {
    const { car } = race
    const next = nextCheckpoint(race, route)
    waymark.object.visible = phase === 'racing' && next !== undefined && !isInView(car, next, streets)
    if (!next || !waymark.object.visible) return
    const { ahead, height } = WAYMARK[raceView]
    waymark.object.position.copy(car.position).addScaledVector(aheadOf(car), ahead).setY(height)
    waymark.pointTo(next.position.clone().sub(car.position).normalize(), view.camera)
  }

  /** The tyres smoke when they slide, and throw up dust where the road is not paved. */
  function smoke(car: Car, seconds: number) {
    sinceSmoke += seconds
    if (sinceSmoke < SMOKE_INTERVAL) return
    sinceSmoke = 0
    const surface = streets.surfaceAt(car.position.x, car.position.z)
    const isDusty = surface !== 'road' && car.velocity.length() > 5
    if (!isDusty && !isSliding(car)) return
    const colours = surface === 'road' ? SMOKE_COLOURS : DUST_COLOURS[surface]
    puffs.add({
      position: car.position.clone().addScaledVector(aheadOf(car), -1.5).add(new THREE.Vector3(Math.random() * 2 - 1, 0.3, Math.random() * 2 - 1)),
      velocity: new THREE.Vector3().randomDirection().multiplyScalar(0.8).add(new THREE.Vector3(0, 1, 0)),
      lifetime: 0.6 + Math.random() * 0.5,
      size: 0.3 + Math.random() * 0.4,
      colour: colours[Math.floor(Math.random() * colours.length)] ?? '#ffffff',
    })
  }

  function isSliding(car: Car) {
    return slideSpeed(car) > SLIDES_FROM
  }

  function report() {
    sinceReport = 0
    const { car, passed, elapsed } = race
    onReport({
      phase,
      checkpointsPassed: passed,
      place: message?.place,
      elapsed,
      speed: Math.round(car.velocity.length() * 3.6),
      isBack: message?.isBack ?? false,
      position: [Math.round(car.position.x), Math.round(-car.position.z)],
    })
  }

  /** The crown of a tree over the road would hide the view. */
  function isOverRoute({ x, z }: THREE.Vector3) {
    return route.points.some(point => Math.hypot(point.x - x, point.z - z) < 5)
  }

  function dispose() {
    sound.dispose()
    village.dispose()
  }
}
