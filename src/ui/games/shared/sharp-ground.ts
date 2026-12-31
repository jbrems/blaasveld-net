import * as THREE from 'three'
import type { GroundMaterials } from './ground-material'
import { SHARP_TILE_WIDTH, SHARP_TILES } from './sharp-tiles.data'

const FOLDER = '/images/spellen/scherp'
const PARALLEL_DOWNLOADS = 3
/** Tiles are asked for where the plane will be in this many seconds. */
const LOOK_AHEAD = 2
/** Tiles are only dropped well outside the reach, or they would come and go on its edge. */
const DROP_MARGIN = 1.4
/** From higher than this, in metres, the difference cannot be seen. */
const HIGHEST_USE = 220
const FADE_TIME = 0.5
/** Just above the photo of the village, and below the streets that are drawn over it. */
const HEIGHT = 0.03

interface Tile {
  centre: THREE.Vector3
  url: string
  status: 'away' | 'loading' | 'shown' | 'failed'
  mesh?: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshLambertMaterial>
}

export interface SharpGround {
  object: THREE.Group
  /** Loads the tiles around the plane and drops the ones it left behind. */
  update: (position: THREE.Vector3, velocity: THREE.Vector3, seconds: number) => void
  /** Drops all tiles, until the next update. */
  clear: () => void
  dispose: () => void
}

/**
 * Small, sharp photos of the ground along the low parts of the course.
 * @param northWest - The corner of the first tile.
 * @param reach - How far from the plane tiles are shown, in metres.
 */
export function createSharpGround(northWest: THREE.Vector3, reach: number, anisotropy: number, materials: GroundMaterials): SharpGround {
  const object = new THREE.Group()
  const geometry = new THREE.PlaneGeometry(SHARP_TILE_WIDTH, SHARP_TILE_WIDTH).rotateX(-Math.PI / 2)
  const loader = new THREE.ImageBitmapLoader()
  // A bitmap is unpacked in the background, so that the game does not stutter.
  loader.setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
  const tiles = SHARP_TILES.map(([row, column]): Tile => ({
    centre: new THREE.Vector3(column + 0.5, 0, row + 0.5).multiplyScalar(SHARP_TILE_WIDTH).add(northWest).setY(HEIGHT),
    url: `${FOLDER}/${row}-${column}.webp`,
    status: 'away',
  }))
  let isDisposed = false
  return { object, update, clear, dispose }

  function update(position: THREE.Vector3, velocity: THREE.Vector3, seconds: number) {
    const focus = position.clone().addScaledVector(velocity, LOOK_AHEAD).setY(0)
    const distanceTo = ({ centre }: Tile) => Math.min(centre.distanceTo(focus), Math.hypot(centre.x - position.x, centre.z - position.z))
    for (const tile of tiles) {
      if (tile.status !== 'shown') continue
      fadeIn(tile, seconds)
      if (distanceTo(tile) > reach * DROP_MARGIN) drop(tile)
    }
    if (position.y > HIGHEST_USE) return
    const room = PARALLEL_DOWNLOADS - tiles.filter(({ status }) => status === 'loading').length
    if (room <= 0) return
    const wanted = tiles.filter(tile => tile.status === 'away' && distanceTo(tile) < reach)
    for (const tile of wanted.sort((a, b) => distanceTo(a) - distanceTo(b)).slice(0, room)) void load(tile)
  }

  async function load(tile: Tile) {
    tile.status = 'loading'
    try {
      const picture = await loader.loadAsync(tile.url)
      if (isDisposed) {
        picture.close()
        return
      }
      show(tile, picture)
    } catch (error) {
      // The photo of the whole village lies below it, so nobody misses the tile.
      console.log('A sharp piece of the ground could not be loaded', error)
      tile.status = 'failed'
    }
  }

  function show(tile: Tile, picture: ImageBitmap) {
    const texture = new THREE.Texture(picture)
    texture.flipY = false
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = anisotropy
    texture.needsUpdate = true
    const material = materials.create(texture)
    Object.assign(material, { transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -0.1, polygonOffsetUnits: -2 })
    tile.mesh = new THREE.Mesh(geometry, material)
    tile.mesh.position.copy(tile.centre)
    tile.mesh.receiveShadow = true
    // Streets and water are see-through as well, and have to be drawn later.
    tile.mesh.renderOrder = -0.5
    object.add(tile.mesh)
    tile.status = 'shown'
  }

  function fadeIn({ mesh }: Tile, seconds: number) {
    if (mesh) mesh.material.opacity = Math.min(1, mesh.material.opacity + seconds / FADE_TIME)
  }

  function drop(tile: Tile) {
    const { mesh } = tile
    tile.status = 'away'
    tile.mesh = undefined
    if (!mesh) return
    object.remove(mesh)
    const { map } = mesh.material
    if (map?.image instanceof ImageBitmap) map.image.close()
    map?.dispose()
    mesh.material.dispose()
  }

  function clear() {
    for (const tile of tiles) {
      if (tile.status === 'shown') drop(tile)
    }
  }

  function dispose() {
    isDisposed = true
    clear()
    geometry.dispose()
  }
}
