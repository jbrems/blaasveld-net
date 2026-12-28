import * as THREE from 'three'

/**
 * The Sint-Amanduskerk, modelled by hand. The outline follows the GRB and the heights follow the LiDAR measurements;
 * windows, buttresses and turrets follow the pen drawing of the history quiz and are approximate.
 *
 * In metres, seen from the middle of the tower: x runs along the nave to the choir, y up and z to the south aisle.
 */
const POSITION = { east: -19.5, north: 1.55 }
/** The church points a little north of due east. */
const BEARING = 0.028

const TOWER = { width: 5.4, height: 25, spire: 16 }
const NAVE = { from: 2, to: 28, halfWidth: 4.5, eaves: 12.6, ridge: 18.2 }
const TRANSEPT = { x: 20.6, halfWidth: 3.6, halfLength: 5.4, eaves: 13, ridge: 18.4 }
const CHOIR = { from: 28, to: 35.6, halfWidth: 4.7, eaves: 9.2, ridge: 15.2 }
const APSE_END = 39.2
const AISLE = { from: 2, to: 27.6, inner: 4.4, outer: 9.4, high: 8.4, low: 6.9 }
const SACRISTY = { from: 28, to: 31.5, inner: 4.6, outer: 9.8, height: 4.2 }

const BAYS = [5, 8.6, 12.2, 15.8, 24.6]
const ROOF_THICKNESS = 0.25

type Profile = readonly (readonly [across: number, up: number])[]

export function createChurch() {
  const materials = {
    wall: new THREE.MeshLambertMaterial({ color: '#b98a6c', flatShading: true }),
    stone: new THREE.MeshLambertMaterial({ color: '#d8cbb0', flatShading: true }),
    slate: new THREE.MeshLambertMaterial({ color: '#66707a', flatShading: true, side: THREE.DoubleSide }),
    glass: new THREE.MeshLambertMaterial({ color: '#3b4148' }),
    gold: new THREE.MeshLambertMaterial({ color: '#d6a84a' }),
  }
  const church = new THREE.Group()
  addTower()
  addGabled(NAVE.from, NAVE.to, NAVE)
  addTransept()
  addAisles()
  addChoir()

  church.position.set(POSITION.east, 0, -POSITION.north)
  church.rotation.y = BEARING
  church.traverse((object) => {
    object.castShadow = true
    object.receiveShadow = true
  })
  return church

  function add(geometry: THREE.BufferGeometry, material: keyof typeof materials, x = 0, y = 0, z = 0) {
    const mesh = new THREE.Mesh(geometry, materials[material])
    mesh.position.set(x, y, z)
    church.add(mesh)
    return mesh
  }

  function addTower() {
    const { width, height, spire } = TOWER
    const half = width / 2
    add(new THREE.BoxGeometry(width, height, width), 'wall', 0, height / 2)
    for (const level of [11, 18, height]) add(new THREE.BoxGeometry(width + 0.4, 0.4, width + 0.4), 'stone', 0, level)
    // The lower stair and side bays that flank the tower.
    for (const south of [-1, 1]) {
      add(new THREE.BoxGeometry(3.6, 9.5, 2.1), 'wall', 0.6, 4.75, south * (half + 1))
      add(pyramid(1.9, 3), 'slate', 0.6, 11, south * (half + 0.8))
    }
    add(new THREE.ConeGeometry(half * 0.98, spire, 8).rotateY(Math.PI / 8), 'slate', 0, height + 0.2 + spire / 2)
    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) {
        add(new THREE.CylinderGeometry(0.55, 0.55, 2.4, 8), 'wall', x * (half - 0.4), height + 0.6, z * (half - 0.4))
        add(new THREE.ConeGeometry(0.7, 2.8, 8), 'slate', x * (half - 0.4), height + 3.2, z * (half - 0.4))
      }
    }
    const top = height + spire
    add(new THREE.BoxGeometry(0.12, 2.4, 0.12), 'gold', 0, top + 1)
    add(new THREE.BoxGeometry(0.12, 0.12, 1.3), 'gold', 0, top + 1.3)
    // The belfry windows on all sides, and the west door.
    for (let quarter = 0; quarter < 4; quarter++) {
      const turn = quarter * Math.PI / 2
      for (const across of [-1.1, 1.1]) {
        const window = add(lancet(1, 4), 'glass')
        window.rotation.y = turn
        window.position.set(across, 19.5, half + 0.05).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn)
      }
    }
    add(lancet(1.9, 3.8), 'glass', -half - 0.05, 0, 0).rotation.y = -Math.PI / 2
    add(lancet(1.5, 4.5), 'glass', -half - 0.05, 5.8, 0).rotation.y = -Math.PI / 2
  }

  function addTransept() {
    const { x, halfWidth, halfLength, eaves, ridge } = TRANSEPT
    const gable: Profile = [[-halfWidth, 0], [halfWidth, 0], [halfWidth, eaves], [0, ridge], [-halfWidth, eaves]]
    // Extruded along the nave and then turned a quarter, so that the gables look north and south.
    const walls = add(alongNave(gable, -halfLength, halfLength), 'wall', x)
    const roof = add(alongNave(saddle(halfWidth, eaves, ridge), -halfLength - 0.2, halfLength + 0.2), 'slate', x)
    walls.rotation.y = Math.PI / 2
    roof.rotation.y = Math.PI / 2
    for (const south of [-1, 1]) {
      const window = add(lancet(1.8, 4.2), 'glass', x, 9.2, south * (halfLength + 0.05))
      if (south < 0) window.rotation.y = Math.PI
    }
  }

  function addAisles() {
    const { from, to, inner, outer, high, low } = AISLE
    for (const south of [-1, 1]) {
      const mirrored = (profile: Profile): Profile => profile.map(([across, up]) => [across * south, up] as const)
      add(alongNave(mirrored([[inner, 0], [outer, 0], [outer, low], [inner, high]]), from, to), 'wall')
      add(alongNave(mirrored([
        [inner, high], [outer + 0.3, low - 0.1], [outer + 0.3, low + ROOF_THICKNESS], [inner, high + ROOF_THICKNESS],
      ]), from - 0.2, to + 0.2), 'slate')
      for (const bay of [...BAYS, TRANSEPT.x]) addWindow(bay, 2, outer + 0.05, south, 1.5, 3.8)
      for (const buttress of [3, 6.8, 10.4, 14, 17.6, 22.8, 26.8]) {
        add(new THREE.BoxGeometry(0.7, 5.6, 0.9), 'stone', buttress, 2.8, south * (outer + 0.4))
      }
      for (const bay of BAYS) addWindow(bay, 9.6, NAVE.halfWidth + 0.05, south, 1.1, 2)
      add(new THREE.BoxGeometry(SACRISTY.to - SACRISTY.from, SACRISTY.height, SACRISTY.outer - SACRISTY.inner), 'wall',
        (SACRISTY.from + SACRISTY.to) / 2, SACRISTY.height / 2, south * (SACRISTY.outer + SACRISTY.inner) / 2)
    }
  }

  function addChoir() {
    const { from, to, halfWidth, eaves, ridge } = CHOIR
    addGabled(from, to, CHOIR)
    const plan = [[to, -halfWidth], [APSE_END, -2.3], [APSE_END, 2.3], [to, halfWidth]].map(([x, z]) => new THREE.Vector3(x, eaves, z))
    const apse = new THREE.Shape(plan.map(({ x, z }) => new THREE.Vector2(x, -z)))
    add(new THREE.ExtrudeGeometry(apse, { depth: eaves, bevelEnabled: false }).rotateX(-Math.PI / 2), 'wall')
    const roof = plan.slice(1).flatMap((corner, index) => [
      new THREE.Vector3(to, ridge + ROOF_THICKNESS, 0),
      corner,
      plan[index] ?? corner,
    ])
    const roofGeometry = new THREE.BufferGeometry().setFromPoints(roof)
    roofGeometry.computeVertexNormals()
    add(roofGeometry, 'slate')
    for (const south of [-1, 1]) addWindow(33.6, 3, halfWidth + 0.05, south, 1.3, 4.6)
  }

  function addGabled(from: number, to: number, { halfWidth, eaves, ridge }: { halfWidth: number, eaves: number, ridge: number }) {
    add(alongNave([[-halfWidth, 0], [halfWidth, 0], [halfWidth, eaves], [0, ridge], [-halfWidth, eaves]], from, to), 'wall')
    add(alongNave(saddle(halfWidth, eaves, ridge), from, to + 0.2), 'slate')
  }

  function addWindow(x: number, sill: number, distance: number, south: number, width: number, height: number) {
    const window = add(lancet(width, height), 'glass', x, sill, south * distance)
    if (south < 0) window.rotation.y = Math.PI
  }
}

/** A cross-section, seen from the west, stretched out along the nave. */
function alongNave(profile: Profile, from: number, to: number) {
  const shape = new THREE.Shape(profile.map(([across, up]) => new THREE.Vector2(-across, up)))
  return new THREE.ExtrudeGeometry(shape, { depth: to - from, bevelEnabled: false })
    .rotateY(Math.PI / 2)
    .translate(from, 0, 0)
}

/** The cross-section of a pitched roof that sticks out a little over the walls. */
function saddle(halfWidth: number, eaves: number, ridge: number): Profile {
  const overhang = 0.35
  const drop = overhang * (ridge - eaves) / halfWidth
  const edge = halfWidth + overhang
  return [
    [-edge, eaves - drop], [0, ridge], [edge, eaves - drop],
    [edge, eaves - drop + ROOF_THICKNESS], [0, ridge + ROOF_THICKNESS], [-edge, eaves - drop + ROOF_THICKNESS],
  ]
}

function pyramid(halfWidth: number, height: number) {
  return new THREE.ConeGeometry(halfWidth * Math.SQRT2 * 0.8, height, 4).rotateY(Math.PI / 4)
}

/** A flat, pointed window that faces south, standing on its sill. */
function lancet(width: number, height: number) {
  const half = width / 2
  const spring = height - width
  const shape = new THREE.Shape()
  shape.moveTo(-half, 0)
  shape.lineTo(half, 0)
  shape.lineTo(half, spring)
  shape.quadraticCurveTo(half, spring + width * 0.6, 0, height)
  shape.quadraticCurveTo(-half, spring + width * 0.6, -half, spring)
  return new THREE.ShapeGeometry(shape)
}
