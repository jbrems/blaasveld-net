import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { outlined } from '../shared/cartoon-outline'
import { type Car, forwardSpeed } from './driving'
import { loft, type Slice, topOf } from './loft'

const COLOURS = {
  body: '#1f4fc4', stripe: '#fbfaf4', chrome: '#dfe3e6', dark: '#1f1e1c', leather: '#6b3f26', tyre: '#2b2a28',
  lamp: '#fff4c9', signal: '#ff9a2e', tail: '#e0301e', glass: '#cfe8f2', skin: '#f0b98d', helmet: '#fbf3df', shirt: '#b3402f',
}
const LINE_WIDTH = 0.02
/** The roadway lies a little above the ground, in metres. */
const ROAD_HEIGHT = 0.18
const WHEEL = { radius: 0.32, width: 0.24, aside: 0.76, front: -1.04, back: 1.02 }
/** In radians: how far the front wheels turn. */
const WHEEL_TURN = 0.5
/** How far the body leans out of a bend, in radians. */
const LEAN = 0.06
/** The driver sits on the left. */
const SEAT = 0.27

/** From the nose to the tail: long in front, and short behind the seats. */
const BODY: readonly Slice[] = [
  [-1.72, 0.36, 0.3, 0.5], [-1.66, 0.5, 0.24, 0.59], [-1.42, 0.64, 0.19, 0.69], [-1, 0.71, 0.17, 0.77], [-0.4, 0.73, 0.16, 0.82],
  [0.1, 0.73, 0.16, 0.8], [0.6, 0.74, 0.16, 0.8], [1.05, 0.72, 0.18, 0.79], [1.42, 0.62, 0.25, 0.7], [1.62, 0.45, 0.34, 0.57],
]
/** The opening with the seats. */
const COCKPIT: readonly Slice[] = [[-0.2, 0.3, 0.6, 0.79], [-0.08, 0.5, 0.6, 0.835], [0.3, 0.54, 0.6, 0.835], [0.62, 0.5, 0.6, 0.835], [0.76, 0.3, 0.6, 0.79]]
const STRIPE = { aside: 0.14, width: 0.17 }

type Position = readonly [x: number, y: number, z: number]

export interface CarModel {
  object: THREE.Group
  follow: (car: Car, seconds: number) => void
}

/**
 * A small open roadster from the sixties, blue with white stripes: a wink at the cheat car of a famous strategy game.
 * The nose points to the north.
 */
export function createCarModel(): CarModel {
  const object = new THREE.Group()
  const body = createBody()
  const wheels = [-1, 1].flatMap(side => [WHEEL.front, WHEEL.back].map(z => ({ object: createWheel(side, z), isFront: z < 0 })))
  object.add(body, ...wheels.map(wheel => wheel.object))
  object.rotation.order = 'YXZ'
  for (const { object: wheel } of wheels) wheel.rotation.order = 'YXZ'
  object.traverse(part => part.castShadow = part instanceof THREE.Mesh && !(part.material instanceof THREE.MeshBasicMaterial))
  let lastSpeed = 0
  return { object, follow }

  function follow(car: Car, seconds: number) {
    const { damp, clamp } = THREE.MathUtils
    const speed = forwardSpeed(car)
    object.position.copy(car.position).setY(ROAD_HEIGHT)
    object.rotation.y = -car.heading
    const push = seconds > 0 ? clamp((speed - lastSpeed) / seconds / 40, -1, 1) : 0
    lastSpeed = speed
    // The body hangs back when the car speeds up, dives when it brakes and leans out of a bend.
    body.rotation.x = damp(body.rotation.x, push * 0.07, 8, seconds)
    body.rotation.z = damp(body.rotation.z, clamp(car.spin, -1.5, 1.5) * Math.min(1, Math.abs(speed) / 15) * LEAN, 8, seconds)
    for (const { object: wheel, isFront } of wheels) {
      wheel.rotation.x -= speed / WHEEL.radius * seconds
      if (isFront) wheel.rotation.y = -car.steering * WHEEL_TURN
    }
  }
}

function createBody() {
  const body = new THREE.Group()
  body.add(
    outlined(loft(BODY), shiny(COLOURS.body), LINE_WIDTH),
    ...createStripes(),
    ...createScoop(),
    ...createFront(),
    ...createBack(),
    ...createCockpit(),
    ...createDriver(),
    ...[-1, 1].flatMap(createSide),
  )
  return body
}

function createFront() {
  return [
    at(outlined(new THREE.SphereGeometry(1, 28, 14).scale(0.31, 0.125, 0.07), COLOURS.chrome, LINE_WIDTH), [0, 0.42, -1.69]),
    at(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14).scale(0.27, 0.09, 0.07), flat(COLOURS.dark)), [0, 0.42, -1.715]),
    ...[-1, 1].flatMap(side => [
      at(outlined(new THREE.CylinderGeometry(0.115, 0.115, 0.14, 24).rotateX(Math.PI / 2), COLOURS.chrome, LINE_WIDTH), [side * 0.57, 0.6, -1.53]),
      at(new THREE.Mesh(new THREE.SphereGeometry(0.098, 20, 12).scale(1, 1, 0.45), flat(COLOURS.lamp)), [side * 0.57, 0.6, -1.6]),
      at(new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), flat(COLOURS.signal)), [side * 0.52, 0.42, -1.6]),
      // Instead of a bumper.
      at(outlined(new THREE.CapsuleGeometry(0.03, 0.2, 4, 10), COLOURS.chrome, LINE_WIDTH / 2), [side * 0.36, 0.4, -1.74]),
    ]),
  ]
}

function createBack() {
  return [
    at(outlined(new RoundedBoxGeometry(0.4, 0.12, 0.04, 2, 0.015), COLOURS.stripe, LINE_WIDTH), [0, 0.42, 1.63]),
    ...[-1, 1].flatMap(side => [
      at(outlined(new THREE.SphereGeometry(0.065, 16, 10).scale(1, 1, 0.6), COLOURS.tail, LINE_WIDTH), [side * 0.5, 0.56, 1.55]),
      at(outlined(new THREE.CapsuleGeometry(0.03, 0.2, 4, 10), COLOURS.chrome, LINE_WIDTH / 2), [side * 0.3, 0.42, 1.65]),
    ]),
  ]
}

/** The air intake on the bonnet. */
function createScoop() {
  return [
    at(outlined(new RoundedBoxGeometry(0.46, 0.13, 0.5, 4, 0.06), shiny(COLOURS.body), LINE_WIDTH), [0, 0.81, -0.85]),
    at(new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.06, 0.04, 2, 0.02), flat(COLOURS.dark)), [0, 0.83, -1.09]),
    ...[-1, 1].map(side => at(new THREE.Mesh(new THREE.BoxGeometry(STRIPE.width, 0.01, 0.4), shiny(COLOURS.stripe)), [side * STRIPE.aside, 0.877, -0.85])),
  ]
}

function createCockpit() {
  const frame = new THREE.Group()
  const glass = new THREE.MeshPhongMaterial({ color: COLOURS.glass, transparent: true, opacity: 0.35, shininess: 90, side: THREE.DoubleSide })
  frame.add(
    at(new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.25), glass), [0, 0.125, 0]),
    bar([-0.55, 0.25, 0], [0.55, 0.25, 0], 0.018, COLOURS.chrome),
    ...[-1, 1].map(side => bar([side * 0.55, -0.03, 0], [side * 0.55, 0.25, 0], 0.02, COLOURS.chrome)),
  )
  frame.position.set(0, 0.81, -0.27)
  frame.rotation.x = 0.45
  const hoop = new THREE.TorusGeometry(0.19, 0.028, 10, 24, Math.PI)
  const wheel = at(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 8, 24), flat(COLOURS.leather)), [-SEAT, 0.88, 0.02])
  wheel.rotation.x = -0.45
  return [
    outlined(loft(COCKPIT), COLOURS.dark, LINE_WIDTH),
    frame,
    wheel,
    ...[-1, 1].map(side => at(outlined(new RoundedBoxGeometry(0.38, 0.32, 0.13, 4, 0.06), COLOURS.leather, LINE_WIDTH), [side * SEAT, 0.88, 0.6])),
    at(outlined(hoop, COLOURS.chrome, LINE_WIDTH / 2), [-SEAT, 0.95, 0.74]),
    ...[-1, 1].map(side => bar([-SEAT + side * 0.19, 0.74, 0.74], [-SEAT + side * 0.19, 0.95, 0.74], 0.028, COLOURS.chrome)),
  ]
}

function createDriver() {
  return [
    at(outlined(new THREE.CapsuleGeometry(0.15, 0.14, 6, 16), COLOURS.shirt, LINE_WIDTH), [-SEAT, 0.86, 0.42]),
    at(outlined(new THREE.SphereGeometry(0.135, 20, 14), COLOURS.skin, LINE_WIDTH), [-SEAT, 1.18, 0.4]),
    at(outlined(new THREE.SphereGeometry(0.155, 20, 12, 0, Math.PI * 2, 0, Math.PI / 1.9), COLOURS.helmet, LINE_WIDTH), [-SEAT, 1.2, 0.42]),
    at(new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.07, 0.06, 3, 0.025), flat(COLOURS.dark)), [-SEAT, 1.19, 0.275]),
    ...[-1, 1].map(side => bar([-SEAT + side * 0.15, 0.95, 0.38], [-SEAT + side * 0.11, 0.89, 0.05], 0.04, COLOURS.shirt)),
  ]
}

function createSide(side: number) {
  const pipe = new THREE.CapsuleGeometry(0.055, 1.05, 6, 14).rotateX(Math.PI / 2)
  return [
    // The round haunches over the wheels.
    at(outlined(new THREE.SphereGeometry(1, 36, 22).scale(0.25, 0.4, 0.62), shiny(COLOURS.body), LINE_WIDTH), [side * 0.6, 0.45, -1.02]),
    at(outlined(new THREE.SphereGeometry(1, 36, 22).scale(0.28, 0.44, 0.6), shiny(COLOURS.body), LINE_WIDTH), [side * 0.6, 0.45, 1]),
    ...[WHEEL.front, WHEEL.back].map(z => at(new THREE.Mesh(new THREE.CylinderGeometry(WHEEL.radius + 0.05, WHEEL.radius + 0.05, 0.2, 32).rotateZ(Math.PI / 2), flat(COLOURS.dark)), [side * 0.77, WHEEL.radius, z])),
    // The air outlet behind the front wheel, with the exhaust pipes that come out below it.
    at(new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.17, 0.2, 2, 0.02), flat(COLOURS.dark)), [side * 0.72, 0.53, -0.32]),
    at(outlined(pipe, COLOURS.chrome, LINE_WIDTH), [side * 0.8, 0.22, 0.02]),
    ...[0, 1, 2, 3].map(index => bar([side * 0.7, 0.38, -0.46 + index * 0.1], [side * 0.8, 0.24, -0.38 + index * 0.1], 0.028, COLOURS.chrome)),
    at(outlined(new THREE.SphereGeometry(0.06, 14, 10).scale(1, 0.8, 0.6), COLOURS.chrome, LINE_WIDTH / 2), [side * 0.68, 0.93, -0.22]),
  ]
}

/** Two stripes from the nose to the seats, and on over the tail. */
function createStripes() {
  return [-STRIPE.aside, STRIPE.aside].flatMap(x => [[-1.68, -0.2], [0.72, 1.6]].map(([from = 0, to = 0]) => {
    const [left, right] = [topOf(BODY, x - STRIPE.width / 2), topOf(BODY, x + STRIPE.width / 2)]
    const positions = left.flatMap(([z, leftHeight], index) => {
      if (z < from || z > to) return []
      return [x - STRIPE.width / 2, leftHeight + 0.01, z, x + STRIPE.width / 2, (right[index]?.[1] ?? leftHeight) + 0.01, z]
    })
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.setIndex(Array.from({ length: positions.length / 6 - 1 }, (_, index) => [0, 2, 1, 1, 2, 3].map(corner => corner + index * 2)).flat())
    geometry.computeVertexNormals()
    return new THREE.Mesh(geometry, shiny(COLOURS.stripe))
  }))
}

function createWheel(side: number, z: number) {
  const wheel = new THREE.Group()
  const rim = new THREE.CylinderGeometry(0.2, 0.2, 0.03, 24).rotateZ(Math.PI / 2)
  const spokes = [0, 1, 2, 3, 4, 5].map((index) => {
    const angle = index / 6 * Math.PI * 2
    const outside = side * (WHEEL.width / 2 + 0.02)
    return bar([outside, 0, 0], [outside, Math.sin(angle) * 0.19, Math.cos(angle) * 0.19], 0.022, COLOURS.chrome)
  })
  wheel.add(
    outlined(new THREE.CylinderGeometry(WHEEL.radius, WHEEL.radius, WHEEL.width, 32).rotateZ(Math.PI / 2), COLOURS.tyre, LINE_WIDTH),
    at(new THREE.Mesh(rim, flat('#55585c')), [side * WHEEL.width / 2, 0, 0]),
    ...spokes,
    at(new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), flat(COLOURS.chrome)), [side * (WHEEL.width / 2 + 0.02), 0, 0]),
  )
  return at(wheel, [side * WHEEL.aside, WHEEL.radius, z])
}

/** A straight round bar between two places. */
function bar(from: Position, to: Position, radius: number, color: string) {
  const [start, end] = [new THREE.Vector3(...from), new THREE.Vector3(...to)]
  const way = end.clone().sub(start)
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, way.length(), 10), flat(color))
  mesh.position.copy(start).addScaledVector(way, 0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize())
  return mesh
}

function shiny(color: string) {
  return new THREE.MeshPhongMaterial({ color, shininess: 70, specular: '#8a8a8a' })
}

function flat(color: string) {
  return new THREE.MeshToonMaterial({ color })
}

function at<Part extends THREE.Object3D>(part: Part, [x, y, z]: Position) {
  part.position.set(x, y, z)
  return part
}
