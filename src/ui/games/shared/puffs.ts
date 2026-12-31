import * as THREE from 'three'

const MOST_PUFFS = 420

interface Puff {
  position: THREE.Vector3
  velocity: THREE.Vector3
  age: number
  lifetime: number
  size: number
}

export interface Puffs {
  object: THREE.InstancedMesh
  add: (puff: Omit<Puff, 'age'> & { colour: string }) => void
  update: (seconds: number) => void
}

/**
 * Cartoon puffs that swell up and vanish: spray, dust and smoke.
 */
export function createPuffs(): Puffs {
  const material = new THREE.MeshLambertMaterial({ emissive: '#ffffff', emissiveIntensity: 0.12 })
  const object = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), material, MOST_PUFFS)
  object.frustumCulled = false
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0)
  const matrix = new THREE.Matrix4()
  const puffs: (Puff | undefined)[] = Array.from({ length: MOST_PUFFS })
  let next = 0
  for (let index = 0; index < MOST_PUFFS; index++) {
    object.setMatrixAt(index, hidden)
    object.setColorAt(index, new THREE.Color('#ffffff'))
  }
  return { object, add, update }

  /** The newest puff takes the place of the oldest one. */
  function add({ colour, ...puff }: Omit<Puff, 'age'> & { colour: string }) {
    puffs[next] = { ...puff, age: 0 }
    object.setColorAt(next, new THREE.Color(colour))
    if (object.instanceColor) object.instanceColor.needsUpdate = true
    next = (next + 1) % MOST_PUFFS
  }

  function update(seconds: number) {
    puffs.forEach((puff, index) => {
      if (!puff) return
      puff.age += seconds
      if (puff.age >= puff.lifetime) {
        puffs[index] = undefined
        object.setMatrixAt(index, hidden)
        return
      }
      puff.position.addScaledVector(puff.velocity, seconds)
      const size = puff.size * Math.sin(Math.PI * Math.sqrt(puff.age / puff.lifetime))
      object.setMatrixAt(index, matrix.makeScale(size, size, size).setPosition(puff.position))
    })
    object.instanceMatrix.needsUpdate = true
  }
}
