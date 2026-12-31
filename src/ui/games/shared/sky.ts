import * as THREE from 'three'

/** Also the colour of the haze, so that the land fades into the sky. */
export const HORIZON_COLOUR = '#d3e8f5'
const ZENITH_COLOUR = '#3f8fdc'
const SKY_RADIUS = 12_000
const CLOUDS = 46
const CLOUD_RANGE = 6500
const PUFFS_PER_CLOUD = 6

/**
 * The sky box: a dome that turns from haze to deep blue, with the glow of the sun. It has to move along with the camera.
 */
export function createSkyDome(sunDirection: THREE.Vector3) {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      horizon: { value: new THREE.Color(HORIZON_COLOUR) },
      zenith: { value: new THREE.Color(ZENITH_COLOUR) },
      sunDirection: { value: sunDirection },
    },
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 horizon;
      uniform vec3 zenith;
      uniform vec3 sunDirection;
      varying vec3 direction;
      void main() {
        vec3 view = normalize(direction);
        vec3 colour = mix(horizon, zenith, smoothstep(0.0, 0.55, view.y));
        float towardsSun = max(0.0, dot(view, sunDirection));
        colour += vec3(1.0, 0.85, 0.55) * (pow(towardsSun, 24.0) * 0.22 + smoothstep(0.9985, 0.9992, towardsSun));
        gl_FragColor = vec4(colour, 1.0);
        #include <colorspace_fragment>
      }
    `,
  })
  const dome = new THREE.Mesh(new THREE.SphereGeometry(SKY_RADIUS, 32, 16), material)
  dome.renderOrder = -1
  dome.frustumCulled = false
  return dome
}

/** Cartoon clouds, higher than the plane usually flies. Always in the same places. */
export function createClouds() {
  const material = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#aebfce', emissiveIntensity: 0.55 })
  const clouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), material, CLOUDS * PUFFS_PER_CLOUD)
  const matrix = new THREE.Matrix4()
  for (let cloud = 0; cloud < CLOUDS; cloud++) {
    const angle = scatter(cloud, 1) * Math.PI * 2
    const range = Math.sqrt(scatter(cloud, 2)) * CLOUD_RANGE
    const [x, y, z] = [Math.cos(angle) * range, 520 + scatter(cloud, 3) * 450, Math.sin(angle) * range]
    const size = 55 + scatter(cloud, 4) * 75
    for (let puff = 0; puff < PUFFS_PER_CLOUD; puff++) {
      const seed = cloud * PUFFS_PER_CLOUD + puff
      const offset = puff - (PUFFS_PER_CLOUD - 1) / 2
      const radius = size * (1.1 - Math.abs(offset) * 0.25)
      matrix.makeScale(radius * 1.15, radius * 0.62, radius)
        .setPosition(x + offset * size * 0.85, y + radius * 0.3, z + (scatter(seed, 5) - 0.5) * size)
      clouds.setMatrixAt(seed, matrix)
    }
  }
  return clouds
}

/** A number between 0 and 1 that looks random but is always the same. */
function scatter(index: number, salt: number) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453
  return value - Math.floor(value)
}
