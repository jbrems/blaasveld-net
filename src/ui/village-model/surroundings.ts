import * as THREE from 'three'
import type { GroundPoint, RoofPoint, VillageModel } from '@/domains/village-model/domain'
import { counterClockwise, toMetres, toTriangles } from './ground-plan'

const COLOURS = { grass: '#a3ad7c', road: '#b9b1a2', water: '#7fa3ad', railway: '#8f8272', trunk: '#6d5a45' }
const CROWN = new THREE.Color('#7d8f58')
const CROWN_TINTS = ['#74884f', '#84965c', '#90a066', '#6b7f4c'].map(colour => new THREE.Color(colour))

/**
 * The ground with its roads, water, railway and trees.
 */
export function createSurroundings({ halfSize, roads, water, railways, trees }: VillageModel) {
  const group = new THREE.Group()
  group.add(
    createGround(halfSize),
    // Each layer lies a little higher than the one below, so they never flicker through each other.
    createFlatAreas(water, COLOURS.water, 0.06),
    createFlatAreas(railways, COLOURS.railway, 0.12),
    createFlatAreas(roads, COLOURS.road, 0.18),
    ...createTrees(trees),
  )
  return group
}

function createGround(halfSize: number) {
  const thickness = 6
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(halfSize * 2, thickness, halfSize * 2),
    new THREE.MeshLambertMaterial({ color: COLOURS.grass }),
  )
  ground.position.y = -thickness / 2
  ground.receiveShadow = true
  return ground
}

function createFlatAreas(areas: readonly (readonly GroundPoint[])[], color: string, height: number) {
  const corners = areas.flatMap(area => toTriangles(counterClockwise(area)).map(corner => corner.setY(height)))
  const geometry = new THREE.BufferGeometry().setFromPoints(corners)
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color }))
  mesh.receiveShadow = true
  return mesh
}

function createTrees(trees: readonly RoofPoint[]) {
  const crowns = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 1),
    new THREE.MeshLambertMaterial({ flatShading: true }),
    trees.length,
  )
  const trunks = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.6, 1, 1, 6),
    new THREE.MeshLambertMaterial({ color: COLOURS.trunk }),
    trees.length,
  )
  const matrix = new THREE.Matrix4()
  trees.forEach((tree, index) => {
    const top = toMetres(tree)
    const width = THREE.MathUtils.clamp(top.y * 0.2, 1.2, 3.6)
    const crownHeight = top.y * 0.36
    matrix.makeScale(width, crownHeight, width).setPosition(top.x, top.y - crownHeight, top.z)
    crowns.setMatrixAt(index, matrix)
    crowns.setColorAt(index, CROWN_TINTS[index % CROWN_TINTS.length] ?? CROWN)
    const trunkHeight = top.y * 0.5
    matrix.makeScale(top.y * 0.018, trunkHeight, top.y * 0.018).setPosition(top.x, trunkHeight / 2, top.z)
    trunks.setMatrixAt(index, matrix)
  })
  crowns.castShadow = true
  crowns.receiveShadow = true
  trunks.castShadow = true
  return [crowns, trunks]
}
