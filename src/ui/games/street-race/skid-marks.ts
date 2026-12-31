import * as THREE from 'three'
import { type Car, aheadOf } from './driving'
import { toRight } from './route'

/** The oldest marks make place for new ones. */
const MOST_MARKS = 700
const WIDTH = 0.24
/** A mark is as long as the car drove since the last one, but not shorter than this, in metres. */
const SHORTEST = 0.35
/** After a jump, such as back to a checkpoint, no mark is drawn, in metres. */
const LONGEST = 4
/** Just above the roadway, in metres. */
const HEIGHT = 0.21
const REAR_WHEELS = [[-0.76, -1.02], [0.76, -1.02]] as const

export interface SkidMarks {
  object: THREE.InstancedMesh
  update: (car: Car, isSliding: boolean) => void
  clear: () => void
}

/**
 * Black lines on the road, where the rear tyres slid.
 */
export function createSkidMarks(): SkidMarks {
  // Paint on the road has to win from the road, also from so far away that their heights look the same.
  const material = new THREE.MeshBasicMaterial({ color: '#1d1c1a', transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -40 })
  const object = new THREE.InstancedMesh(new THREE.PlaneGeometry(WIDTH, 1).rotateX(-Math.PI / 2), material, MOST_MARKS)
  object.frustumCulled = false
  let next = 0
  let last: THREE.Vector3[] | undefined
  clear()
  return { object, update, clear }

  function update(car: Car, isSliding: boolean) {
    const wheels = isSliding ? placeWheels(car) : undefined
    const [here, there] = [wheels?.[0], last?.[0]]
    if (here && there && here.distanceTo(there) < SHORTEST) return
    wheels?.forEach((wheel, index) => {
      const from = last?.[index]
      if (from && from.distanceTo(wheel) < LONGEST) draw(from, wheel)
    })
    last = wheels
  }

  function draw(from: THREE.Vector3, to: THREE.Vector3) {
    const way = to.clone().sub(from)
    const matrix = new THREE.Matrix4().makeRotationY(Math.atan2(way.x, way.z))
    matrix.scale(new THREE.Vector3(1, 1, way.length())).setPosition(from.clone().addScaledVector(way, 0.5))
    object.setMatrixAt(next, matrix)
    object.instanceMatrix.needsUpdate = true
    next = (next + 1) % MOST_MARKS
  }

  function clear() {
    const hidden = new THREE.Matrix4().makeScale(0, 0, 0)
    for (let index = 0; index < MOST_MARKS; index++) object.setMatrixAt(index, hidden)
    object.instanceMatrix.needsUpdate = true
    last = undefined
  }
}

function placeWheels(car: Car) {
  const ahead = aheadOf(car)
  const right = toRight(ahead)
  return REAR_WHEELS.map(([aside, along]) => car.position.clone().addScaledVector(right, aside).addScaledVector(ahead, along).setY(HEIGHT))
}
