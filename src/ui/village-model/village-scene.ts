import * as THREE from 'three'
import type { VillageModel } from '@/domains/village-model/domain'
import { createBuildings } from './buildings'
import { type CameraControls, createCameraControls } from './camera-controls'
import { createChurch } from './church'
import { createRowingCourse } from './hazewinkel'
import { createRailway } from './railway'
import { createSurroundings } from './surroundings'
import { createVredesbrug } from './vredesbrug'

export type Viewpoint = 'village' | 'centre' | 'church' | 'hazewinkel' | 'canal' | 'above'

export interface VillageScene {
  show: (viewpoint: Viewpoint) => void
  steer: CameraControls['steer']
  stop: CameraControls['stop']
  dispose: () => void
}

/** In metres: x is east, y is up and z is south, with the church in the middle. */
const VIEWPOINTS: Record<Viewpoint, { camera: THREE.Vector3Tuple, target: THREE.Vector3Tuple, showsAll?: boolean }> = {
  village: { camera: [-400, 1800, 3250], target: [580, 0, 600], showsAll: true },
  centre: { camera: [-90, 125, 235], target: [0, 5, 10] },
  church: { camera: [-52, 24, 62], target: [-6, 13, 0] },
  hazewinkel: { camera: [610, 1100, 480], target: [1180, 0, -860], showsAll: true },
  canal: { camera: [-652, 24, -290], target: [-606, 20, -400] },
  // Not exactly overhead: there the camera would lose track of the north.
  above: { camera: [795, 4500, -22], target: [795, 0, -23], showsAll: true },
}

const SKY = '#e9dfc8'
const MAX_PIXEL_RATIO = 2
/** No tree or tower is higher than this. */
const HIGHEST_POINT = 50
/** After a pause, such as a hidden tab, the camera does not make up for the lost time. In seconds. */
const LONGEST_FRAME = 0.1
const FARTHEST_VIEW = 16_000
/** On a screen narrower than this, a view of the whole village or lake has to be taken from further away. */
const FULL_VIEW_ASPECT = 1.5
/** How far the shadows reach around the point the camera looks at, relative to its distance. */
const SHADOW_REACH = 1.6
const SUN_DIRECTION = new THREE.Vector3(-220, 330, 260).normalize()

/**
 * Draws the village in a container and lets the visitor move around in it.
 * @param container - The element to fill.
 * @param model - The village.
 */
export function createVillageScene(container: HTMLElement, model: VillageModel): VillageScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO))
  renderer.shadowMap.enabled = true
  container.append(renderer.domElement)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(SKY)
  const fog = new THREE.Fog(SKY)
  scene.fog = fog
  const sun = createSun()
  scene.add(
    sun,
    sun.target,
    new THREE.HemisphereLight('#f4f1ea', '#8d8a6a', 1.7),
    createSurroundings(model),
    ...createBuildings(model.buildings),
    createChurch(),
    createRowingCourse(),
    createVredesbrug(),
    createRailway(),
  )

  const camera = new THREE.PerspectiveCamera(45, 1, 1, FARTHEST_VIEW)
  const controls = createCameraControls(camera, container)
  let outdated = true
  let lastTime = 0

  const observer = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = container
    if (clientWidth === 0 || clientHeight === 0) return
    camera.aspect = clientWidth / clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(clientWidth, clientHeight)
    outdated = true
  })
  observer.observe(container)

  show('village')
  // Nothing moves by itself: a frame is only drawn when the view changed, and the shadows only when it changed a lot.
  renderer.shadowMap.autoUpdate = false
  renderer.setAnimationLoop((time) => {
    const isMoved = controls.update(Math.min((time - lastTime) / 1000, LONGEST_FRAME))
    lastTime = time
    if (!isMoved && !outdated) return
    outdated = false
    adjustToDistance()
    renderer.render(scene, camera)
  })

  return { show, steer: controls.steer, stop: controls.stop, dispose }

  function show(viewpoint: Viewpoint) {
    const { camera: position, target, showsAll } = VIEWPOINTS[viewpoint]
    const aspect = container.clientWidth / container.clientHeight || 1
    const stepsBack = showsAll ? Math.max(1, FULL_VIEW_ASPECT / aspect) : 1
    const centre = new THREE.Vector3(...target)
    controls.place(new THREE.Vector3(...position).sub(centre).multiplyScalar(stepsBack).add(centre), centre)
  }

  /** From high up the depths are measured from further away, which keeps the roads from flickering through the grass. */
  function adjustToDistance() {
    const focus = controls.focus()
    const distance = camera.position.distanceTo(focus)
    camera.near = Math.max(1, (camera.position.y - HIGHEST_POINT) / 2)
    camera.updateProjectionMatrix()
    fog.near = distance + 700
    fog.far = distance + 4500
    if (aimSun(sun, focus, distance * SHADOW_REACH)) renderer.shadowMap.needsUpdate = true
  }

  function dispose() {
    renderer.setAnimationLoop(null)
    observer.disconnect()
    controls.dispose()
    disposeMeshes(scene)
    renderer.dispose()
    renderer.domElement.remove()
  }
}

function createSun() {
  const sun = new THREE.DirectionalLight('#fff1d6', 2.6)
  sun.castShadow = true
  sun.shadow.mapSize.set(4096, 4096)
  return sun
}

/**
 * Points the shadows at the part of the village that is in view, so that they are sharp from nearby.
 * @returns Whether the shadows have to be drawn again.
 */
function aimSun(sun: THREE.DirectionalLight, target: THREE.Vector3, wantedReach: number) {
  const { camera: view } = sun.shadow
  const reach = THREE.MathUtils.clamp(wantedReach, 150, 2600)
  const isStillRight = view.right / reach < 1.3 && reach / view.right < 1.3 && sun.target.position.distanceTo(target) < reach * 0.2
  if (isStillRight) return false
  const height = reach + 200
  sun.target.position.copy(target)
  sun.position.copy(target).addScaledVector(SUN_DIRECTION, height)
  Object.assign(view, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: height * 2 })
  view.updateProjectionMatrix()
  sun.shadow.normalBias = reach / 1500
  return true
}

function disposeMeshes(scene: THREE.Scene) {
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    if (object instanceof THREE.InstancedMesh) object.dispose()
    object.geometry.dispose()
    for (const material of [object.material].flat()) material.dispose()
  })
}
