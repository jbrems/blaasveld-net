import * as THREE from 'three'
import type { VillageModel } from '@/domains/village-model/domain'
import { isOnEmbankment } from '@/ui/village-model/railway'
import { createFlatAreas } from '@/ui/village-model/surroundings'
import type { GroundMaterials } from './ground-material'

/** The middle of the aerial pictures, as in scripts/build-satellite-ground.mjs. In metres from the church. */
const MIDDLE = { east: 780, north: 20 }
/** The squares of the aerial pictures, in metres: each lies around the one before. */
const VILLAGE_WIDTH = 4096
const SURROUNDINGS_WIDTH = 10_240
const HORIZON_WIDTH = 32_768
/** The size of the pieces that the land around the village is made of, so that it can bend. */
const PIECE = 512
/** The village itself is flat. From this far from the middle the land curves down towards the horizon. */
const CURVES_FROM = 3000
/** Much smaller than the real earth, so that the horizon is nearby. */
const EARTH_RADIUS = 60_000

const FOLDER = '/images/spellen'
const QUARTERS = [0, 1].flatMap(row => [0, 1].map(column => ({ row, column, name: `${row}-${column}.webp` })))

/** The corner of the picture of the village, where the sharp tiles start. */
export const VILLAGE_CORNER = new THREE.Vector3(MIDDLE.east - VILLAGE_WIDTH / 2, 0, -MIDDLE.north - VILLAGE_WIDTH / 2)

/** Away from the course the photo is blurred from close by: the outlines of streets and banks are drawn over it, thin enough to let it through. */
const OVERLAYS = {
  water: { colour: '#2f6d86', opacity: 0.55 },
  path: { colour: '#c9b58c', opacity: 0.6 },
  road: { colour: '#7d7f84', opacity: 0.4 },
} as const
/** The photo shows the railway by itself. */
const RAILWAY_COLOUR = '#8f8272'

export interface Landscape {
  object: THREE.Group
  /**
   * Lies satellite photos on the ground, or drawn fields instead. The photos are only loaded when they are wanted.
   * @param isSharp - Whether the photo of the village is replaced by one that is twice as sharp, one quarter at a time.
   */
  showPhotos: (isShown: boolean, isSharp: boolean) => Promise<void>
  dispose: () => void
}

interface Ground {
  mesh: THREE.Mesh
  url: string
  /** The same photo in more detail. */
  sharpUrl?: string
  photo?: THREE.MeshLambertMaterial
  isSharp?: boolean
}

/**
 * The ground up to the horizon, with the streets and the water of the village.
 */
export function createLandscape(renderer: THREE.WebGLRenderer, materials: GroundMaterials, model: VillageModel): Landscape {
  const drawn = materials.createDrawn()
  const streets = createStreets(model)
  const grounds: Ground[] = [
    ...QUARTERS.map(({ row, column, name }) => ({ mesh: createVillageQuarter(row, column), url: `${FOLDER}/dorp-${name}`, sharpUrl: `${FOLDER}/dorp-fijn-${name}` })),
    { mesh: createSurroundingLand(SURROUNDINGS_WIDTH, VILLAGE_WIDTH), url: `${FOLDER}/omgeving.webp` },
    { mesh: createSurroundingLand(HORIZON_WIDTH, SURROUNDINGS_WIDTH), url: `${FOLDER}/horizon.webp` },
  ]
  let hasPhotos = false
  let isDisposed = false
  const land = new THREE.Group()
  land.position.set(MIDDLE.east, 0, -MIDDLE.north)
  land.add(...grounds.map(({ mesh }) => mesh))
  const object = new THREE.Group()
  object.add(land, streets.object)
  lieDown()
  return { object, showPhotos, dispose }

  async function showPhotos(isShown: boolean, isSharp: boolean) {
    hasPhotos = isShown
    if (isShown) await Promise.all(grounds.map(loadPhoto))
    // The player may have changed their mind while the photos were loading.
    if (isDisposed || hasPhotos !== isShown) return
    lieDown()
    if (!isShown || !isSharp) return
    for (const ground of grounds) {
      if (isDisposed || !hasPhotos) return
      await sharpen(ground)
    }
  }

  function lieDown() {
    for (const { mesh, photo } of grounds) mesh.material = hasPhotos && photo ? photo : drawn
    streets.showPhotos(hasPhotos)
  }

  async function loadPhoto(ground: Ground) {
    if (ground.photo) return
    const picture = await loadPicture(ground.url)
    if (isDisposed || ground.photo) {
      picture.dispose()
      return
    }
    ground.photo = materials.create(picture)
  }

  async function sharpen(ground: Ground) {
    if (!ground.sharpUrl || ground.isSharp) return
    ground.isSharp = true
    try {
      const picture = await loadPicture(ground.sharpUrl)
      // Unpacked and sent to the graphics card beforehand, so that the change itself costs no time.
      await picture.image.decode()
      if (isDisposed || !ground.photo) return
      renderer.initTexture(picture)
      ground.photo.map?.dispose()
      ground.photo.map = picture
    } catch (error) {
      ground.isSharp = false
      throw error
    }
  }

  async function loadPicture(url: string) {
    const picture = await new THREE.TextureLoader().loadAsync(url)
    picture.colorSpace = THREE.SRGBColorSpace
    picture.anisotropy = renderer.capabilities.getMaxAnisotropy()
    return picture
  }

  /** The materials that are not in use are not in the scene, so nobody else cleans them up. */
  function dispose() {
    isDisposed = true
    drawn.dispose()
    for (const { photo } of grounds) {
      photo?.map?.dispose()
      photo?.dispose()
    }
  }
}

/** The streets, paths and water of the village, with sharp edges. */
function createStreets({ roads, paths, water, railways }: VillageModel) {
  const overlays = [
    { mesh: createFlatAreas(water, OVERLAYS.water.colour, 1, OVERLAYS.water.opacity), opacity: OVERLAYS.water.opacity },
    { mesh: createFlatAreas(paths, OVERLAYS.path.colour, 2, OVERLAYS.path.opacity), opacity: OVERLAYS.path.opacity },
    { mesh: createFlatAreas(roads, OVERLAYS.road.colour, 3, OVERLAYS.road.opacity), opacity: OVERLAYS.road.opacity },
  ]
  const railway = createFlatAreas(railways.filter(area => !isOnEmbankment(area)), RAILWAY_COLOUR, 1)
  const object = new THREE.Group()
  object.add(railway, ...overlays.map(({ mesh }) => mesh))
  return { object, showPhotos }

  /** Over photos the streets let the ground through, over drawn fields they do not. */
  function showPhotos(isShown: boolean) {
    railway.visible = !isShown
    for (const { mesh, opacity } of overlays) mesh.material.opacity = isShown ? opacity : 1
  }
}

function createVillageQuarter(row: number, column: number) {
  const width = VILLAGE_WIDTH / 2
  const geometry = new THREE.PlaneGeometry(width, width).rotateX(-Math.PI / 2)
  const quarter: THREE.Mesh = new THREE.Mesh(geometry)
  quarter.position.set((column - 0.5) * width, 0, (row - 0.5) * width)
  quarter.receiveShadow = true
  return quarter
}

/** A square with a hole for the sharper picture in the middle. */
function createSurroundingLand(width: number, holeWidth: number) {
  const pieces = width / PIECE
  const geometry = new THREE.PlaneGeometry(width, width, pieces, pieces).rotateX(-Math.PI / 2)
  const position = geometry.getAttribute('position')
  for (let index = 0; index < position.count; index++) {
    const beyond = Math.max(0, Math.hypot(position.getX(index), position.getZ(index)) - CURVES_FROM)
    position.setY(index, -(beyond ** 2) / (2 * EARTH_RADIUS))
  }
  const corners = [...geometry.getIndex()?.array ?? []]
  const isInHole = (corner: number) => Math.max(Math.abs(position.getX(corner)), Math.abs(position.getZ(corner))) <= holeWidth / 2
  const kept = corners.filter((_, index) => {
    const first = index - index % 3
    return !corners.slice(first, first + 3).every(isInHole)
  })
  geometry.setIndex(kept)
  geometry.computeVertexNormals()
  return new THREE.Mesh(geometry)
}
