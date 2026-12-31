import * as THREE from 'three'
import { OUTLINE_COLOUR } from './cartoon-outline'

const COLOUR = '#ffb300'
/** Half of the arrow, from its point back to its tail, in metres. */
const HALF_OUTLINE = [[0, 1.9], [1.25, 0.35], [0.5, 0.35], [0.5, -1.6]] as const
const THICKNESS = 0.5
const EDGE_WIDTH = 0.09
/** How much of its length the arrow shows at least, from 0 to 1. */
const LEAST_VISIBLE = 0.75
/** Settles which way the arrow tips over when its target is exactly behind or ahead. */
const TIPS_OVER = 0.2

export interface Pointer {
  /** 3.5 metres long. */
  object: THREE.Group
  /** Turns the arrow, once it is in its place. */
  pointTo: (direction: THREE.Vector3, camera: THREE.Camera) => void
}

/**
 * A flat, thick arrow that points in any direction, also up or down, and always shows the player its flat side.
 */
export function createPointer(): Pointer {
  const object = createArrow()
  return { object, pointTo }

  function pointTo(direction: THREE.Vector3, camera: THREE.Camera) {
    // Its flat side is turned to the player as far as possible, and up a little, so that its thickness shows.
    object.up.set(0, 0.5, 1).applyQuaternion(camera.quaternion)
    object.lookAt(keepReadable(direction, camera).add(object.getWorldPosition(new THREE.Vector3())))
  }
}

/** Straight towards or away from the player, the arrow would be no more than a dot: it tips over a little, towards the side it already points to. */
function keepReadable(direction: THREE.Vector3, camera: THREE.Camera) {
  const seen = direction.clone().applyQuaternion(camera.quaternion.clone().invert())
  const visible = Math.hypot(seen.x, seen.y)
  if (visible >= LEAST_VISIBLE) return direction
  const isBehind = seen.z > 0
  const tip = (isBehind ? -TIPS_OVER : TIPS_OVER) * (1 - visible / LEAST_VISIBLE)
  const side = new THREE.Vector2(seen.x, seen.y + tip).normalize().multiplyScalar(LEAST_VISIBLE)
  const depth = Math.sqrt(1 - LEAST_VISIBLE ** 2)
  return seen.set(side.x, side.y, isBehind ? depth : -depth).applyQuaternion(camera.quaternion)
}

/** Points along z, the side that lookAt turns to its target, and lies flat. */
function createArrow() {
  const mirrored = HALF_OUTLINE.map(([x, y]) => [-x, y] as const).slice(1).reverse()
  const outline = new THREE.Shape([...HALF_OUTLINE, ...mirrored].map(([x, y]) => new THREE.Vector2(x, y)))
  const edge = { bevelEnabled: true, bevelSize: EDGE_WIDTH, bevelThickness: EDGE_WIDTH, bevelSegments: 1 }
  const arrow = new THREE.Group()
  arrow.add(
    new THREE.Mesh(layFlat({ bevelEnabled: false }), new THREE.MeshToonMaterial({ color: COLOUR, emissive: COLOUR, emissiveIntensity: 0.2 })),
    // A little bigger and inside out, which leaves a dark line around the arrow.
    new THREE.Mesh(layFlat(edge), new THREE.MeshBasicMaterial({ color: OUTLINE_COLOUR, side: THREE.BackSide })),
  )
  return arrow

  function layFlat(options: THREE.ExtrudeGeometryOptions) {
    return new THREE.ExtrudeGeometry(outline, { ...options, depth: THICKNESS }).translate(0, 0, -THICKNESS / 2).rotateX(Math.PI / 2)
  }
}
