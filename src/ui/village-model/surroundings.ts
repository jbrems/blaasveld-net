import * as THREE from 'three'
import type { GroundPoint, RoofPoint, VillageModel } from '@/domains/village-model/domain'
import { counterClockwise, groupByTile, toMetres, toTriangles } from './ground-plan'
import { isOnEmbankment } from './railway'

const COLOURS = { grass: '#a3ad7c', road: '#b9b1a2', path: '#cdbb93', water: '#7fa3ad', railway: '#8f8272', trunk: '#6d5a45', boundary: '#9c3d26' }
const CROWN = new THREE.Color('#7d8f58')
const CROWN_TINTS = ['#74884f', '#84965c', '#90a066', '#6b7f4c'].map(colour => new THREE.Color(colour))

/** Each layer lies a little higher than the one below. */
const LAYER_HEIGHT = 0.06

/**
 * The ground with its roads, water, railway and trees.
 */
export function createSurroundings({ boundary, officialBoundary, roads, paths, water, railways, trees }: VillageModel) {
  const group = new THREE.Group()
  group.add(
    createGround(boundary),
    createFlatAreas(water, COLOURS.water, 1),
    createFlatAreas(railways.filter(area => !isOnEmbankment(area)), COLOURS.railway, 2),
    createFlatAreas(paths, COLOURS.path, 3),
    createFlatAreas(roads, COLOURS.road, 4),
    createBoundaryLine(officialBoundary),
    ...createTrees(trees),
  )
  return group
}

function createGround(boundary: readonly GroundPoint[]) {
  const thickness = 20
  const outline = new THREE.Shape(boundary.map(([east, north]) => new THREE.Vector2(east / 10, north / 10)))
  const geometry = new THREE.ExtrudeGeometry(outline, { depth: thickness, bevelEnabled: false })
    .rotateX(-Math.PI / 2)
    .translate(0, -thickness, 0)
  const ground = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: COLOURS.grass }))
  ground.receiveShadow = true
  return ground
}

/**
 * Areas on the ground, such as roads and water.
 * @param layer - Higher layers cover the ones below.
 * @param opacity - How much of the ground below it hides.
 */
export function createFlatAreas(areas: readonly (readonly GroundPoint[])[], color: string, layer: number, opacity = 1) {
  const corners = areas.flatMap(area => toTriangles(counterClockwise(area)).map(corner => corner.setY(layer * LAYER_HEIGHT)))
  const geometry = new THREE.BufferGeometry().setFromPoints(corners)
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color, opacity, transparent: opacity < 1, ...drawnOver(layer) }))
  mesh.receiveShadow = true
  return mesh
}

/** The thin red line of the official boundary, as on the other maps. */
function createBoundaryLine(boundary: readonly GroundPoint[]) {
  const geometry = new THREE.BufferGeometry().setFromPoints(boundary.map(point => toMetres(point).setY(0.6)))
  return new THREE.LineLoop(geometry, new THREE.LineBasicMaterial({ color: COLOURS.boundary }))
}

/** Lets a layer win from the ones below it, also from so far away that their heights can no longer be told apart. */
function drawnOver(layer: number) {
  return { polygonOffset: true, polygonOffsetFactor: -layer / 4, polygonOffsetUnits: -layer * 4 }
}

/**
 * The trees, in groves that stand near each other.
 * @param detail - How round the crowns are.
 */
export function createTrees(trees: readonly RoofPoint[], detail = 1) {
  const shapes = {
    crown: new THREE.IcosahedronGeometry(1, detail),
    trunk: new THREE.CylinderGeometry(0.6, 1, 1, 5, 1, true),
    crownMaterial: new THREE.MeshLambertMaterial({ flatShading: true }),
    trunkMaterial: new THREE.MeshLambertMaterial({ color: COLOURS.trunk }),
  }
  return groupByTile(trees, tree => tree).flatMap(group => createGrove(group, shapes))
}

interface TreeShapes {
  crown: THREE.BufferGeometry
  trunk: THREE.BufferGeometry
  crownMaterial: THREE.Material
  trunkMaterial: THREE.Material
}

function createGrove(trees: readonly RoofPoint[], { crown, trunk, crownMaterial, trunkMaterial }: TreeShapes) {
  const crowns = new THREE.InstancedMesh(crown, crownMaterial, trees.length)
  const trunks = new THREE.InstancedMesh(trunk, trunkMaterial, trees.length)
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
