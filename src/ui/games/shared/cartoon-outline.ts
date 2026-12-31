import * as THREE from 'three'

const OUTLINE_WIDTH = 0.055
export const OUTLINE_COLOUR = '#2a2018'

/**
 * A shape in flat cartoon shades with a dark line around it: the same shape, a little bigger and inside out.
 * @param width - Of the line, in metres.
 */
export function outlined(geometry: THREE.BufferGeometry, paint: string | THREE.Material, width = OUTLINE_WIDTH) {
  const mesh = new THREE.Mesh(geometry, typeof paint === 'string' ? new THREE.MeshToonMaterial({ color: paint }) : paint)
  const swollen = geometry.clone()
  const position = swollen.getAttribute('position')
  const normal = swollen.getAttribute('normal')
  for (let index = 0; index < position.count; index++) {
    position.setXYZ(
      index,
      position.getX(index) + normal.getX(index) * width,
      position.getY(index) + normal.getY(index) * width,
      position.getZ(index) + normal.getZ(index) * width,
    )
  }
  mesh.add(new THREE.Mesh(swollen, new THREE.MeshBasicMaterial({ color: OUTLINE_COLOUR, side: THREE.BackSide })))
  return mesh
}
