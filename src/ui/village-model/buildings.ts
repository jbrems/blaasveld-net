import * as THREE from 'three'
import type { Building, RoofPoint } from '@/domains/village-model/domain'
import { counterClockwise, groupByTile, toMetres, toTriangles } from './ground-plan'

/** The colours of the walls are invented: no open data describes them. */
const WALL_COLOURS = ['#a8674c', '#b37a5c', '#94573f', '#c9a584', '#d9cdb8', '#e6dfd0', '#a3705a'].map(colour => new THREE.Color(colour))
const OUTBUILDING_WALL = new THREE.Color('#b8a48c')
/** The orthophoto was taken in winter light. */
const ROOF_BRIGHTNESS = 0.92

/**
 * The buildings, with everything in the same part of the village in a single mesh.
 */
export function createBuildings(buildings: readonly Building[]) {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true })
  return groupByTile(buildings, building => building.roofs[0]?.[0]).map(group => createMesh(group, material))
}

function createMesh(buildings: readonly Building[], material: THREE.Material) {
  const positions: number[] = []
  const colours: number[] = []

  for (const building of buildings) {
    const wall = wallColour(building)
    const roof = new THREE.Color(building.colour).multiplyScalar(ROOF_BRIGHTNESS)
    for (const part of building.roofs) {
      const ring = counterClockwise(part)
      add(toTriangles(ring), roof)
      add(wallTriangles(ring), wall)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3))
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(geometry, material)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh

  function add(corners: readonly THREE.Vector3[], colour: THREE.Color) {
    for (const corner of corners) {
      positions.push(corner.x, corner.y, corner.z)
      colours.push(colour.r, colour.g, colour.b)
    }
  }
}

function wallTriangles(ring: readonly RoofPoint[]) {
  return ring.flatMap((from, index) => {
    const to = ring[index + 1] ?? ring[0] ?? from
    const [topFrom, topTo] = [toMetres(from), toMetres(to)]
    const [bottomFrom, bottomTo] = [topFrom.clone().setY(0), topTo.clone().setY(0)]
    return [bottomFrom, bottomTo, topTo, bottomFrom, topTo, topFrom]
  })
}

function wallColour({ id, kind }: Building) {
  return kind === 'house' ? WALL_COLOURS[id % WALL_COLOURS.length] ?? OUTBUILDING_WALL : OUTBUILDING_WALL
}
