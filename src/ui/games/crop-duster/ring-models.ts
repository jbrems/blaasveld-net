import * as THREE from 'three'
import type { Ring } from './rings'

const NEXT_COLOUR = new THREE.Color('#ffb300')
const OTHER_COLOUR = new THREE.Color('#ff7043')
/** Rings further away are fainter, between these distances in metres, so that the sky does not get crowded. */
const FADES = { from: 500, until: 2200, opacity: 0.25 }
const OTHER_OPACITY = 0.85
/** The thickness of a ring, relative to its radius. */
const TUBE = 0.075
/** Seconds in which a ring that was flown through bursts open. */
const BURST_TIME = 0.5

export interface RingModels {
  object: THREE.Group
  /**
   * Shows the rings that are left.
   * @param next - The ring to draw attention to.
   */
  update: (remaining: readonly Ring[], next: Ring | undefined, viewer: THREE.Vector3, time: number, seconds: number) => void
  /** Lets a ring burst open. */
  burst: (ring: Ring) => void
}

export function createRingModels(rings: readonly Ring[]): RingModels {
  const object = new THREE.Group()
  const models = rings.map(ring => ({ ring, model: createRing() }))
  const bursting = createRing()
  bursting.material.color.set('#fff3b0')
  let burstAge = BURST_TIME
  object.add(...models.map(({ model }) => model), bursting)
  for (const { ring, model } of models) place(model, ring)
  return { object, update, burst }

  function update(remaining: readonly Ring[], next: Ring | undefined, viewer: THREE.Vector3, time: number, seconds: number) {
    for (const { ring, model } of models) {
      const isNext = ring === next
      model.visible = remaining.includes(ring)
      model.scale.setScalar(ring.radius * (isNext ? 1 + Math.sin(time * 5) * 0.025 : 1))
      model.material.color.copy(isNext ? NEXT_COLOUR : OTHER_COLOUR)
      model.material.opacity = isNext ? 1 : opacityAt(viewer.distanceTo(ring.position))
    }
    burstAge += seconds
    bursting.visible = burstAge < BURST_TIME
    const progress = Math.min(1, burstAge / BURST_TIME)
    bursting.scale.setScalar(bursting.userData.radius * (1 + progress * 0.7))
    bursting.material.opacity = 1 - progress
  }

  function burst(ring: Ring) {
    place(bursting, ring)
    bursting.userData.radius = ring.radius
    burstAge = 0
  }
}

function opacityAt(distance: number) {
  return THREE.MathUtils.lerp(OTHER_OPACITY, FADES.opacity, THREE.MathUtils.smoothstep(distance, FADES.from, FADES.until))
}

function createRing() {
  // The haze would hide a ring just when it has to show the way.
  const material = new THREE.MeshBasicMaterial({ transparent: true, fog: false })
  return new THREE.Mesh(new THREE.TorusGeometry(1, TUBE, 12, 56), material)
}

function place(model: THREE.Mesh, { position, direction, radius }: Ring) {
  model.position.copy(position)
  model.lookAt(position.clone().add(direction))
  model.scale.setScalar(radius)
}
