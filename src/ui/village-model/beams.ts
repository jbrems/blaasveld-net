import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

/** In metres: x is east, y is up and z is south. */
export type Position = readonly [x: number, y: number, z: number]

export interface Beam {
  from: Position
  to: Position
  /** The side of the square cross-section. */
  thickness: number
}

/**
 * Joins straight beams into a single mesh, for lattice work with hundreds of them.
 */
export function createBeams(beams: readonly Beam[], material: THREE.Material) {
  const parts = beams.map(createBeam)
  const mesh = new THREE.Mesh(mergeGeometries(parts), material)
  for (const part of parts) part.dispose()
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

export function between([from, to]: readonly [Position, Position], share: number): Position {
  return [
    from[0] + (to[0] - from[0]) * share,
    from[1] + (to[1] - from[1]) * share,
    from[2] + (to[2] - from[2]) * share,
  ]
}

function createBeam({ from, to, thickness }: Beam) {
  const [start, end] = [new THREE.Vector3(...from), new THREE.Vector3(...to)]
  const direction = end.clone().sub(start)
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize())
  return new THREE.BoxGeometry(thickness, direction.length(), thickness)
    .applyQuaternion(turn)
    .translate(...start.add(end).multiplyScalar(0.5).toArray())
}
