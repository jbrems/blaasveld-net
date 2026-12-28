import * as THREE from 'three'

interface Jetty {
  /** Metres east and north of the church. */
  from: readonly [east: number, north: number]
  to: readonly [east: number, north: number]
  width: number
}

/** Traced from the orthophoto: the GRB has no jetties. */
const JETTIES: readonly Jetty[] = [
  // The landing stages at the finish.
  { from: [2192.5, 739.5], to: [2213.7, 753], width: 2 },
  { from: [2220, 712.5], to: [2246, 701.7], width: 4 },
  { from: [2226.5, 680], to: [2262.5, 665.7], width: 4 },
  { from: [2234.5, 647], to: [2271, 632.5], width: 6 },
  { from: [2236, 618], to: [2269.5, 603.7], width: 6 },
  { from: [2234, 590.5], to: [2269.5, 575], width: 6 },
  // The start, with a finger for each of the eight lanes and a walkway to the starter's tower.
  { from: [255, 1518.2], to: [216.5, 1418], width: 2.2 },
  { from: [241, 1516.7], to: [257.7, 1510.2], width: 0.8 },
  { from: [237, 1503.7], to: [253.7, 1497.5], width: 0.8 },
  { from: [232.2, 1491], to: [249, 1484.7], width: 0.8 },
  { from: [225.2, 1479.2], to: [242, 1473], width: 0.8 },
  { from: [222, 1466.5], to: [238.7, 1460], width: 0.8 },
  { from: [216.7, 1453.7], to: [233.5, 1447.5], width: 0.8 },
  { from: [209.2, 1442.5], to: [226, 1435.7], width: 0.8 },
  { from: [204.2, 1429.7], to: [220.7, 1423.2], width: 0.8 },
  { from: [208.7, 1483.5], to: [234.5, 1470], width: 1.5 },
  // The landing stage on the peninsula.
  { from: [1002.7, 1338.5], to: [1023.2, 1353.7], width: 2 },
  { from: [1017, 1347.5], to: [1031, 1328.7], width: 2 },
  { from: [1022.5, 1339], to: [1031, 1345], width: 1.5 },
]

/** The starter's tower: its place comes from the orthophoto, its height from the LiDAR measurements. */
const TOWER = { position: [207.5, 1477], width: 4.5, height: 6.5 } as const

/**
 * The jetties of the rowing course on Hazewinkel.
 */
export function createRowingCourse() {
  const group = new THREE.Group()
  const wood = new THREE.MeshLambertMaterial({ color: '#d5cec0' })
  const { position: [east, north], width, height } = TOWER
  const tower = new THREE.Mesh(new THREE.BoxGeometry(width, height, width), wood)
  tower.position.set(east, height / 2, -north)
  group.add(...JETTIES.map(jetty => createJetty(jetty, wood)), tower)
  for (const mesh of group.children) {
    mesh.castShadow = true
    mesh.receiveShadow = true
  }
  return group
}

function createJetty({ from, to, width }: Jetty, material: THREE.Material) {
  const [east, north] = [to[0] - from[0], to[1] - from[1]]
  const jetty = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(east, north), 0.7, width), material)
  jetty.position.set((from[0] + to[0]) / 2, 0.35, -(from[1] + to[1]) / 2)
  jetty.rotation.y = Math.atan2(north, east)
  return jetty
}
