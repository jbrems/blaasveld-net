import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { VillageModel } from '@/domains/village-model/domain'
import { createBuildings } from './buildings'
import { createChurch } from './church'
import { createSurroundings } from './surroundings'

export type Viewpoint = 'village' | 'church' | 'above'

export interface VillageScene {
  show: (viewpoint: Viewpoint) => void
  dispose: () => void
}

/** In metres: x is east, y is up and z is south, with the church in the middle. */
const VIEWPOINTS: Record<Viewpoint, { camera: THREE.Vector3Tuple, target: THREE.Vector3Tuple }> = {
  village: { camera: [-90, 125, 235], target: [0, 5, 10] },
  church: { camera: [-52, 24, 62], target: [-6, 13, 0] },
  // Not exactly overhead: there the camera would lose track of the north.
  above: { camera: [0, 560, 1], target: [0, 0, 0] },
}

const SKY = '#e9dfc8'
const MAX_PIXEL_RATIO = 2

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
  scene.fog = new THREE.Fog(SKY, 500, 1100)
  scene.add(
    ...createLights(model.halfSize),
    createSurroundings(model),
    createBuildings(model.buildings),
    createChurch(),
  )

  const camera = new THREE.PerspectiveCamera(45, 1, 1, 2000)
  const controls = createControls(camera, container, model.halfSize)
  let outdated = true
  const invalidate = () => {
    outdated = true
  }
  controls.addEventListener('change', invalidate)

  const observer = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = container
    if (clientWidth === 0 || clientHeight === 0) return
    camera.aspect = clientWidth / clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(clientWidth, clientHeight)
    invalidate()
  })
  observer.observe(container)

  show('village')
  // Nothing moves by itself, so the shadows are drawn once and a frame only when the view changed.
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  renderer.setAnimationLoop(() => {
    controls.update()
    if (!outdated) return
    outdated = false
    renderer.render(scene, camera)
  })

  return { show, dispose }

  function show(viewpoint: Viewpoint) {
    camera.position.set(...VIEWPOINTS[viewpoint].camera)
    controls.target.set(...VIEWPOINTS[viewpoint].target)
    controls.update()
    invalidate()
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

function createControls(camera: THREE.Camera, container: HTMLElement, halfSize: number) {
  const controls = new OrbitControls(camera, container)
  controls.enableDamping = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  controls.minDistance = 15
  controls.maxDistance = 650
  controls.maxPolarAngle = Math.PI / 2 - 0.03
  // Dragging with two fingers or the right button moves over the ground instead of up into the sky.
  controls.screenSpacePanning = false
  controls.maxTargetRadius = halfSize
  controls.listenToKeyEvents(container)
  return controls
}

function createLights(halfSize: number) {
  const sun = new THREE.DirectionalLight('#fff1d6', 2.6)
  sun.position.set(-220, 330, 260)
  sun.castShadow = true
  sun.shadow.mapSize.set(4096, 4096)
  sun.shadow.normalBias = 0.3
  const reach = halfSize * 1.45
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 1100 })
  return [sun, new THREE.HemisphereLight('#f4f1ea', '#8d8a6a', 1.7)]
}

function disposeMeshes(scene: THREE.Scene) {
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    if (object instanceof THREE.InstancedMesh) object.dispose()
    object.geometry.dispose()
    for (const material of [object.material].flat()) material.dispose()
  })
}
