import * as THREE from 'three'
import { createPointer } from '../shared/pointer'
import type { Checkpoint } from './route'

const COLOURS = { next: '#ffb300', following: '#ff7043', finish: '#3ecf6b', burst: '#fff3b0' }
/** For a checkpoint with a radius of a metre: they are all the same shape. */
const ARROW = { height: 0.46, size: 0.215 }
const EDGE_WIDTH = 0.023
/** Just above the roadway, in metres. */
const GROUND = 0.25
/** Seconds in which a checkpoint that was driven through bursts open. */
const BURST_TIME = 0.5

export interface CheckpointModels {
  object: THREE.Group
  /** @param passed - The number of checkpoints that were driven through. */
  update: (passed: number, camera: THREE.Camera, time: number, seconds: number) => void
  /** Lets a checkpoint burst open. */
  burst: (checkpoint: Checkpoint) => void
}

/**
 * Half balls on the road, with an arrow in them that points at the checkpoint after it. Only the next two are shown.
 */
export function createCheckpointModels(checkpoints: readonly Checkpoint[]): CheckpointModels {
  const object = new THREE.Group()
  const models = [createDome(), createDome()]
  const bursting = createDome()
  bursting.arrow.object.visible = false
  let burstAge = BURST_TIME
  let burstRadius = 1
  object.add(...models.map(model => model.object), bursting.object)
  return { object, update, burst }

  function update(passed: number, camera: THREE.Camera, time: number, seconds: number) {
    models.forEach((model, index) => show(model, passed + index, index === 0, camera, time))
    burstAge += seconds
    const progress = Math.min(1, burstAge / BURST_TIME)
    bursting.object.visible = progress < 1
    bursting.object.scale.setScalar(burstRadius * (1 + progress * 0.8))
    bursting.paint(COLOURS.burst, 1 - progress)
  }

  function show({ object: model, arrow, paint }: Dome, number: number, isNext: boolean, camera: THREE.Camera, time: number) {
    const checkpoint = checkpoints[number]
    const target = checkpoints[number + 1]
    model.visible = checkpoint !== undefined
    if (!checkpoint) return
    model.position.copy(checkpoint.position).setY(GROUND)
    model.scale.setScalar(checkpoint.radius * (isNext ? 1 - (1 + Math.sin(time * 5)) * 0.02 : 1))
    const colour = isNext ? COLOURS.next : COLOURS.following
    paint(target ? colour : COLOURS.finish, isNext ? 1 : 0.55)
    arrow.object.visible = target !== undefined
    if (target) arrow.pointTo(target.position.clone().sub(checkpoint.position).normalize(), camera)
  }

  function burst(checkpoint: Checkpoint) {
    bursting.object.position.copy(checkpoint.position).setY(GROUND)
    burstRadius = checkpoint.radius
    burstAge = 0
  }
}

type Dome = ReturnType<typeof createDome>

function createDome() {
  const object = new THREE.Group()
  const skin = createSkin()
  const half = new THREE.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2)
  const edge = new THREE.MeshBasicMaterial({ transparent: true })
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1 - EDGE_WIDTH, EDGE_WIDTH, 8, 64).rotateX(Math.PI / 2), edge)
  const arrow = createPointer()
  arrow.object.position.y = ARROW.height
  arrow.object.scale.setScalar(ARROW.size)
  object.add(new THREE.Mesh(half, skin), ring, arrow.object)
  return { object, arrow, paint }

  function paint(colour: string, opacity: number) {
    skin.uniforms.colour?.value.set(colour)
    if (skin.uniforms.opacity) skin.uniforms.opacity.value = opacity
    edge.color.set(colour)
    edge.opacity = opacity
  }
}

/** Like a soap bubble: clear in the middle, so that the road and the arrow stay visible, and brighter towards its outline. */
function createSkin() {
  return new THREE.ShaderMaterial({
    uniforms: { colour: { value: new THREE.Color() }, opacity: { value: 1 } },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vToCamera;
      void main() {
        vec4 place = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalMatrix * normal;
        vToCamera = -place.xyz;
        gl_Position = projectionMatrix * place;
      }`,
    fragmentShader: `
      uniform vec3 colour;
      uniform float opacity;
      varying vec3 vNormal;
      varying vec3 vToCamera;
      void main() {
        float outline = 1.0 - abs(dot(normalize(vNormal), normalize(vToCamera)));
        gl_FragColor = vec4(colour, opacity * mix(0.16, 0.75, outline * outline));
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
}
