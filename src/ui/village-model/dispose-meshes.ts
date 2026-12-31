import * as THREE from 'three'

/**
 * Frees the memory of the graphics card that everything in a scene takes up.
 */
export function disposeMeshes(scene: THREE.Scene) {
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    if (object instanceof THREE.InstancedMesh) object.dispose()
    object.geometry.dispose()
    for (const material of [object.material].flat()) {
      material.map?.dispose()
      material.dispose()
    }
  })
}
