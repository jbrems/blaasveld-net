import * as THREE from 'three'

const DETAIL_PIXELS = 256
/** Between these distances from the camera, in metres, the texture fades away. */
const FADES_FROM = 40
const FADES_UNTIL = 240

export interface GroundMaterials {
  /** A photo on the ground, with a texture of grass or asphalt over it from close by. */
  create: (picture: THREE.Texture) => THREE.MeshLambertMaterial
  /** A patchwork of fields, for flying without photos. */
  createDrawn: () => THREE.MeshLambertMaterial
  dispose: () => void
}

/**
 * From just above the ground even a sharp photo is blurred. A fine texture hides that: blades where the photo is green,
 * grains where it is grey, and nothing on water.
 */
export function createGroundMaterials(): GroundMaterials {
  const detail = createDetailTexture()
  return { create, createDrawn, dispose: () => detail.dispose() }

  function create(picture: THREE.Texture) {
    return withDetail(new THREE.MeshLambertMaterial({ map: picture }))
  }

  function createDrawn() {
    const material = withDetail(new THREE.MeshLambertMaterial(), FIELDS_SHADER)
    material.customProgramCacheKey = () => 'drawn-ground'
    return material
  }

  function withDetail(material: THREE.MeshLambertMaterial, colourShader = '') {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.groundDetail = { value: detail }
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 groundPosition;')
        .replace('#include <project_vertex>', '#include <project_vertex>\ngroundPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;')
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D groundDetail;\nvarying vec3 groundPosition;')
        .replace('#include <map_fragment>', `#include <map_fragment>\n${colourShader}\n${DETAIL_SHADER}`)
    }
    return material
  }
}

/**
 * Every field is the area around a point that is shifted at random within its square, with a hedge along its edges.
 * Far away the differences fade, or the fields would flicker.
 */
const FIELDS_SHADER = `
  {
    vec2 place = groundPosition.xz / vec2(210.0, 150.0);
    vec2 square = floor(place);
    vec2 fieldSquare = square;
    float nearest = 9.0;
    float second = 9.0;
    for (int row = -1; row <= 1; row++) {
      for (int column = -1; column <= 1; column++) {
        vec2 candidate = square + vec2(float(column), float(row));
        vec2 shift = fract(sin(vec2(dot(candidate, vec2(12.7, 31.1)), dot(candidate, vec2(26.9, 18.3)))) * 437.58);
        float away = distance(place, candidate + 0.15 + 0.7 * shift);
        if (away < nearest) {
          second = nearest;
          nearest = away;
          fieldSquare = candidate;
        } else if (away < second) {
          second = away;
        }
      }
    }
    float kind = fract(sin(dot(fieldSquare, vec2(41.3, 28.9))) * 951.35);
    vec3 meadow = vec3(0.235, 0.40, 0.11);
    vec3 field = kind < 0.35 ? vec3(0.29, 0.46, 0.13) : kind < 0.65 ? vec3(0.19, 0.34, 0.10) : kind < 0.85 ? vec3(0.36, 0.45, 0.16) : vec3(0.50, 0.43, 0.19);
    float blur = max(fwidth(place.x), fwidth(place.y));
    float hedge = (1.0 - smoothstep(0.012, 0.022 + blur, second - nearest)) * (1.0 - smoothstep(0.02, 0.12, blur));
    diffuseColor.rgb = mix(field, meadow, smoothstep(0.15, 0.8, blur));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.10, 0.20, 0.06), hedge * 0.7);
  }
`

/** Two sizes of the same texture over each other keep the repetition out of sight. */
const DETAIL_SHADER = `
  {
    vec3 photo = diffuseColor.rgb;
    float nearness = 1.0 - smoothstep(${FADES_FROM.toFixed(1)}, ${FADES_UNTIL.toFixed(1)}, distance(cameraPosition, groundPosition));
    vec3 fine = texture2D(groundDetail, groundPosition.xz / 5.3).rgb - 0.5;
    vec3 coarse = texture2D(groundDetail, groundPosition.zx / 23.0).rgb - 0.5;
    float green = smoothstep(0.02, 0.2, (photo.g - (photo.r + photo.b) * 0.5) / (photo.g + 0.01));
    float dry = 1.0 - smoothstep(0.1, 0.45, (photo.b - photo.r) / (photo.b + 0.01));
    float blades = fine.r * 1.1 + coarse.r * 0.8;
    float grains = fine.g * 0.55 + coarse.g * 0.35;
    diffuseColor.rgb *= 1.0 + mix(grains, blades, green) * dry * nearness;
  }
`

/** Blades of grass in red and the grain of asphalt in green, both 0.5 on average. */
function createDetailTexture() {
  const blades = stretchContrast(blur(createNoise(), 1, 4))
  const grains = stretchContrast(blur(createNoise(), 1, 1))
  const pixels = new Uint8Array(DETAIL_PIXELS ** 2 * 4)
  for (let index = 0; index < DETAIL_PIXELS ** 2; index++) {
    pixels.set([(blades[index] ?? 0.5) * 255, (grains[index] ?? 0.5) * 255, 128, 255], index * 4)
  }
  const texture = new THREE.DataTexture(pixels, DETAIL_PIXELS, DETAIL_PIXELS)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.magFilter = THREE.LinearFilter
  // Far away the smallest version is an even grey, so that nothing flickers.
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

function createNoise() {
  return Float32Array.from({ length: DETAIL_PIXELS ** 2 }, () => Math.random())
}

/** Averages every pixel with its neighbours, across the edges, so that the texture can be repeated. */
function blur(values: Float32Array, reachX: number, reachY: number) {
  const wrap = (value: number) => (value + DETAIL_PIXELS) % DETAIL_PIXELS
  const count = (reachX * 2 + 1) * (reachY * 2 + 1)
  return values.map((_, index) => {
    const [x, y] = [index % DETAIL_PIXELS, Math.floor(index / DETAIL_PIXELS)]
    let sum = 0
    for (let dy = -reachY; dy <= reachY; dy++) {
      for (let dx = -reachX; dx <= reachX; dx++) sum += values[wrap(y + dy) * DETAIL_PIXELS + wrap(x + dx)] ?? 0
    }
    return sum / count
  })
}

/** Blurring takes the contrast away: this brings it back around 0.5. */
function stretchContrast(values: Float32Array) {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length
  const spread = Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length)
  return values.map(value => THREE.MathUtils.clamp(0.5 + (value - mean) / spread * 0.18, 0, 1))
}
