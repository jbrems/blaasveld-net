const RADIANS = Math.PI / 180
const WGS84 = ellipsoid(6_378_137, 298.257223563)
const HAYFORD = ellipsoid(6_378_388, 297)

/** The shift from the Belgian datum to WGS84: metres, arc seconds and parts per million. */
const SHIFT = { x: -106.8686, y: 52.2978, z: -103.7239, rx: -0.3366, ry: 0.457, rz: -1.8422, scale: -1.2747 }

const FIRST_PARALLEL = (49 + 50 / 60 + 0.00204 / 3600) * RADIANS
const SECOND_PARALLEL = (51 + 10 / 60 + 0.00204 / 3600) * RADIANS
const CENTRAL_MERIDIAN = (4 + 22 / 60 + 2.952 / 3600) * RADIANS
const FALSE_EASTING = 150_000.013
const FALSE_NORTHING = 5_400_088.438

/**
 * Converts a WGS84 position to Belgian Lambert 72 (EPSG:31370), accurate to a few centimetres.
 * @param {readonly [number, number]} position - Latitude and longitude in degrees.
 * @returns {[number, number]} Easting and northing in metres.
 */
export function toLambert72([lat, lng]) {
  const [latitude, longitude] = toBelgianDatum(lat * RADIANS, lng * RADIANS)
  const cone = Math.log(parallelRadius(FIRST_PARALLEL) / parallelRadius(SECOND_PARALLEL))
    / Math.log(conformal(FIRST_PARALLEL) / conformal(SECOND_PARALLEL))
  const scale = HAYFORD.axis * parallelRadius(FIRST_PARALLEL) / (cone * conformal(FIRST_PARALLEL) ** cone)
  const radius = scale * conformal(latitude) ** cone
  const angle = cone * (longitude - CENTRAL_MERIDIAN)
  return [FALSE_EASTING + radius * Math.sin(angle), FALSE_NORTHING - radius * Math.cos(angle)]
}

function toBelgianDatum(latitude, longitude) {
  const normal = WGS84.axis / Math.sqrt(1 - WGS84.e2 * Math.sin(latitude) ** 2)
  const scale = 1 + SHIFT.scale * 1e-6
  const x = (normal * Math.cos(latitude) * Math.cos(longitude) - SHIFT.x) / scale
  const y = (normal * Math.cos(latitude) * Math.sin(longitude) - SHIFT.y) / scale
  const z = (normal * (1 - WGS84.e2) * Math.sin(latitude) - SHIFT.z) / scale
  const [rx, ry, rz] = [SHIFT.rx, SHIFT.ry, SHIFT.rz].map(seconds => seconds / 3600 * RADIANS)
  const turned = [x - rz * y + ry * z, rz * x + y - rx * z, -ry * x + rx * y + z]
  const distance = Math.hypot(turned[0], turned[1])
  let result = Math.atan2(turned[2], distance * (1 - HAYFORD.e2))
  for (let round = 0; round < 6; round++) {
    const curvature = HAYFORD.axis / Math.sqrt(1 - HAYFORD.e2 * Math.sin(result) ** 2)
    result = Math.atan2(turned[2] + HAYFORD.e2 * curvature * Math.sin(result), distance)
  }
  return [result, Math.atan2(turned[1], turned[0])]
}

function parallelRadius(latitude) {
  return Math.cos(latitude) / Math.sqrt(1 - HAYFORD.e2 * Math.sin(latitude) ** 2)
}

function conformal(latitude) {
  const e = Math.sqrt(HAYFORD.e2)
  const sine = e * Math.sin(latitude)
  return Math.tan(Math.PI / 4 - latitude / 2) / ((1 - sine) / (1 + sine)) ** (e / 2)
}

function ellipsoid(axis, inverseFlattening) {
  const flattening = 1 / inverseFlattening
  return { axis, e2: flattening * (2 - flattening) }
}
