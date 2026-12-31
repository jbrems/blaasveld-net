import * as THREE from 'three'
import type { VillageModel } from '@/domains/village-model/domain'
import { createBuildings } from '@/ui/village-model/buildings'
import { createChurch } from '@/ui/village-model/church'
import { disposeMeshes } from '@/ui/village-model/dispose-meshes'
import { createRowingCourse } from '@/ui/village-model/hazewinkel'
import { createRailway } from '@/ui/village-model/railway'
import { createTrees } from '@/ui/village-model/surroundings'
import { createVredesbrug } from '@/ui/village-model/vredesbrug'
import { createGroundMaterials } from './ground-material'
import { createLandscape, VILLAGE_CORNER } from './landscape'
import { createSharpGround } from './sharp-ground'
import { createClouds, createSkyDome, HORIZON_COLOUR } from './sky'

/** After a pause, such as a hidden tab, the game does not make up for the lost time. In seconds. */
const LONGEST_FRAME = 0.05
/** From Blaasveld the far end of the village is still clear; behind it the land fades into the sky. */
const HAZE = { from: 3200, to: 9500 }
/** In metres. */
export const FARTHEST_VIEW = 14_000
/** How far around the player the sharpest photos of the ground are kept, in metres. */
const SHARP_REACH = { handheld: 320, desktop: 520 }
const SUN_DIRECTION = new THREE.Vector3(-220, 330, 260).normalize()

export interface VillageWorld {
  scene: THREE.Scene
  /** What stands in the village besides the houses: the church and the bridges. */
  structures: readonly THREE.Object3D[]
  /** Calls the game for every frame, and draws the result. */
  run: (onFrame: (seconds: number, time: number) => void) => void
  /**
   * Keeps the world around the player up to date.
   * @param velocity - In metres per second.
   */
  update: (position: THREE.Vector3, velocity: THREE.Vector3, seconds: number) => void
  /** Lies satellite photos on the ground, or drawn fields instead. */
  showPhotos: (isShown: boolean) => void
  dispose: () => void
}

interface WorldOptions {
  camera: THREE.PerspectiveCamera
  /** The rest of the trees is left out. */
  keepsTree: (tree: VillageModel['trees'][number]) => boolean
  /** In metres. */
  treesVisibleWithin: number
  /** The half width of the square around the player that has shadows, in metres. */
  shadowReach: number
}

/**
 * The 3D model of the village with its surroundings and the sky, as the scenery of a game.
 */
export function createVillageWorld(container: HTMLElement, model: VillageModel, { camera, keepsTree, treesVisibleWithin, shadowReach }: WorldOptions): VillageWorld {
  // Phones get a lighter version: smaller shadows and fewer pixels.
  const isHandheld = window.matchMedia('(pointer: coarse)').matches
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isHandheld ? 1.5 : 2))
  renderer.shadowMap.enabled = true

  const groundMaterials = createGroundMaterials()
  const landscape = createLandscape(renderer, groundMaterials, model)
  const sharpGround = createSharpGround(VILLAGE_CORNER, isHandheld ? SHARP_REACH.handheld : SHARP_REACH.desktop, renderer.capabilities.getMaxAnisotropy(), groundMaterials)
  const structures = [createChurch(), createVredesbrug(), createRailway()]
  const trees = createTrees(model.trees.filter(keepsTree), isHandheld ? 0 : 1)
  const sky = createSkyDome(SUN_DIRECTION)
  const sun = createSun(isHandheld ? shadowReach * 0.6 : shadowReach, isHandheld)

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(HORIZON_COLOUR, HAZE.from, HAZE.to)
  scene.add(
    sky,
    createClouds(),
    sun,
    sun.target,
    new THREE.HemisphereLight('#f4f8ff', '#a5a184', 1.8),
    landscape.object,
    sharpGround.object,
    ...createBuildings(model.buildings),
    ...structures,
    createRowingCourse(),
    ...trees,
  )
  for (const grove of trees) grove.computeBoundingSphere()
  for (const structure of structures) structure.updateMatrixWorld(true)

  let hasPhotos = false
  let lastTime = 0
  sharpGround.object.visible = false
  container.append(renderer.domElement)
  const observer = new ResizeObserver(resize)
  observer.observe(container)
  resize()

  return { scene, structures, run, update, showPhotos, dispose }

  function run(onFrame: (seconds: number, time: number) => void) {
    renderer.setAnimationLoop((time) => {
      const seconds = Math.min((time - lastTime) / 1000, LONGEST_FRAME)
      lastTime = time
      onFrame(seconds, time / 1000)
      renderer.render(scene, camera)
    })
  }

  function update(position: THREE.Vector3, velocity: THREE.Vector3, seconds: number) {
    if (hasPhotos) sharpGround.update(position, velocity, seconds)
    sky.position.copy(camera.position)
    for (const grove of trees) {
      const { center } = grove.boundingSphere ?? { center: position }
      grove.visible = center.distanceTo(camera.position) < treesVisibleWithin
    }
    // Most of the shadows are wanted in front of the player.
    aimSun(sun, position.clone().add(velocity.clone().normalize().multiplyScalar(sun.shadow.camera.right * 0.6)))
  }

  function showPhotos(isShown: boolean) {
    if (isShown === hasPhotos) return
    hasPhotos = isShown
    sharpGround.object.visible = isShown
    if (!isShown) sharpGround.clear()
    // Phones do not have the memory for the sharper photo of the whole village.
    landscape.showPhotos(isShown, !isHandheld).catch(error => console.log('The photos of the ground could not be loaded', error))
  }

  function resize() {
    const { clientWidth, clientHeight } = container
    if (clientWidth === 0 || clientHeight === 0) return
    camera.aspect = clientWidth / clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(clientWidth, clientHeight)
  }

  function dispose() {
    renderer.setAnimationLoop(null)
    observer.disconnect()
    sharpGround.dispose()
    landscape.dispose()
    disposeMeshes(scene)
    groundMaterials.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}

function createSun(reach: number, isHandheld: boolean) {
  const sun = new THREE.DirectionalLight('#fff4de', 2.5)
  const { shadow } = sun
  sun.castShadow = true
  shadow.mapSize.setScalar(isHandheld ? 1024 : 2048)
  Object.assign(shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 1600 })
  shadow.normalBias = 0.3
  return sun
}

/** Moves the shadows along with the player, in steps, because they would shimmer otherwise. */
function aimSun(sun: THREE.DirectionalLight, target: THREE.Vector3) {
  const step = 8
  sun.target.position.set(Math.round(target.x / step) * step, 0, Math.round(target.z / step) * step)
  sun.position.copy(sun.target.position).addScaledVector(SUN_DIRECTION, 900)
}
