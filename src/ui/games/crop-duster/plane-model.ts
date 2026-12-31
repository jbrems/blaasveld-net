import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { outlined } from '../shared/cartoon-outline'
import type { Flight } from './flight-physics'

const COLOURS = { body: '#ffc21f', trim: '#d8402b', metal: '#c9d1d6', dark: '#33312f', skin: '#f2b98f', leather: '#7a4a2a' }
const PROPELLER_SPEED = 32

/** The radius of the fuselage from the tail to the nose, in metres. */
const FUSELAGE = [[0, -4], [0.2, -3.95], [0.5, -2.4], [0.88, -0.6], [1.02, 0.8], [1.04, 1.7]] as const
const COWLING = [[0, 1.6], [1.14, 1.6], [1.24, 2], [1.18, 2.6], [0.8, 2.85], [0, 2.85]] as const

type Position = readonly [x: number, y: number, z: number]

export interface PlaneModel {
  object: THREE.Group
  /** Where the spray comes out, on both wings. */
  nozzles: readonly THREE.Object3D[]
  follow: (flight: Flight, seconds: number) => void
}

/**
 * A chubby yellow biplane with spray bars under its wings. The nose points to the north.
 */
export function createPlaneModel(): PlaneModel {
  const object = new THREE.Group()
  const propeller = createPropeller()
  const nozzles = [-2.6, 2.6].map(x => at(new THREE.Object3D(), [x, -1, 0.9]))
  object.add(
    outlined(lathe(FUSELAGE), COLOURS.body),
    outlined(lathe(COWLING), COLOURS.trim),
    ...createWings(),
    ...createTail(),
    ...createLandingGear(),
    ...createPilot(),
    at(outlined(new RoundedBoxGeometry(6.4, 0.09, 0.09, 2, 0.04), COLOURS.metal), [0, -1, 0.75]),
    propeller,
    ...nozzles,
  )
  object.traverse(part => part.castShadow = part instanceof THREE.Mesh && part.material instanceof THREE.MeshToonMaterial)
  return { object, nozzles, follow }

  function follow({ position, orientation }: Flight, seconds: number) {
    object.position.copy(position)
    object.quaternion.copy(orientation)
    propeller.rotation.z += PROPELLER_SPEED * seconds
  }
}

function createWings() {
  const lower = at(outlined(new RoundedBoxGeometry(7, 0.2, 1.5, 3, 0.09), COLOURS.body), [0, -0.55, -0.4])
  const upper = at(outlined(new RoundedBoxGeometry(8, 0.2, 1.6, 3, 0.09), COLOURS.body), [0, 1.45, -0.75])
  const tips = [-1, 1].flatMap(side => [
    at(outlined(new RoundedBoxGeometry(0.9, 0.24, 1.64, 3, 0.1), COLOURS.trim), [side * 3.6, 1.45, -0.75]),
    at(outlined(new RoundedBoxGeometry(0.7, 0.24, 1.54, 3, 0.1), COLOURS.trim), [side * 3.2, -0.55, -0.4]),
  ])
  const struts = [-2.7, -0.6, 0.6, 2.7].flatMap(x => [-1.05, -0.15].map(z =>
    at(outlined(new THREE.CylinderGeometry(0.05, 0.05, 2, 6), COLOURS.metal), [x, 0.45, z])))
  return [lower, upper, ...tips, ...struts]
}

function createTail() {
  return [
    at(outlined(new RoundedBoxGeometry(3, 0.16, 0.95, 3, 0.07), COLOURS.body), [0, 0.12, 3.4]),
    at(outlined(new RoundedBoxGeometry(0.18, 1.5, 1.05, 3, 0.08), COLOURS.trim), [0, 0.8, 3.5]),
  ]
}

function createLandingGear() {
  return [-1, 1].flatMap((side) => {
    const wheel = outlined(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 18).rotateZ(Math.PI / 2), COLOURS.dark)
    const leg = outlined(new THREE.CylinderGeometry(0.08, 0.08, 1, 6).rotateZ(side * 0.5), COLOURS.metal)
    return [at(wheel, [side * 1.05, -1.6, -1.2]), at(leg, [side * 0.8, -1.15, -1.2])]
  })
}

function createPilot() {
  return [
    at(outlined(new THREE.SphereGeometry(0.4, 18, 12), COLOURS.skin), [0, 1.05, 0.85]),
    at(outlined(new THREE.SphereGeometry(0.44, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), COLOURS.leather), [0, 1.1, 0.88]),
    at(outlined(new THREE.TorusGeometry(0.27, 0.12, 8, 16).rotateX(Math.PI / 2), COLOURS.trim), [0, 0.72, 0.87]),
    at(outlined(new RoundedBoxGeometry(0.2, 0.1, 1.1, 2, 0.04).rotateX(-0.25), COLOURS.trim), [0.15, 0.85, 1.6]),
  ]
}

function createPropeller() {
  const propeller = at(new THREE.Group(), [0, 0, -2.95])
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(1.75, 28),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }),
  )
  propeller.add(
    outlined(new RoundedBoxGeometry(0.26, 3.4, 0.08, 2, 0.03), COLOURS.dark),
    outlined(new THREE.ConeGeometry(0.32, 0.6, 14).rotateX(-Math.PI / 2), COLOURS.metal),
    disc,
  )
  return propeller
}


/** A round body around the axis from the tail to the nose. */
function lathe(outline: readonly (readonly [radius: number, ahead: number])[]) {
  return new THREE.LatheGeometry(outline.map(([radius, ahead]) => new THREE.Vector2(radius, ahead)), 24).rotateX(-Math.PI / 2)
}

function at<Part extends THREE.Object3D>(part: Part, position: Position) {
  part.position.set(...position)
  return part
}
