// The old road Mechelen – Dendermonde and its surroundings, in [latitude, longitude].
// Sources and open questions: docs/research/road-mechelen-dendermonde.md

export type LatLng = readonly [number, number]

export type VillageSize = 'village' | 'city' | 'focus'

export type Village = {
  name: string
  at: LatLng
  size?: VillageSize
  labelOffset: readonly [number, number]
}

export type Bounds = { south: number, west: number, north: number, east: number }

// The whole road, from Mechelen to Dendermonde.
export const BOUNDS: Bounds = { south: 50.990, west: 4.062, north: 51.100, east: 4.522 }

// Only the stretch named on the Ferraris map, from Mechelen to the bridge at Willebroek.
export const FERRARIS_BOUNDS: Bounds = { south: 51.006, west: 4.334, north: 51.086, east: 4.508 }

export const RIVERS: readonly { width: number, points: readonly LatLng[] }[] = [
  { width: 10, points: [[51.012, 4.080], [51.026, 4.092], [51.036, 4.104], [51.040, 4.130], [51.042, 4.160], [51.048, 4.185], [51.058, 4.205], [51.072, 4.222], [51.086, 4.240], [51.100, 4.252]] },
  { width: 8, points: [[51.100, 4.318], [51.094, 4.332], [51.090, 4.348], [51.088, 4.370], [51.084, 4.400], [51.080, 4.425]] },
  { width: 6, points: [[51.080, 4.425], [51.068, 4.436], [51.060, 4.443], [51.048, 4.466], [51.036, 4.478], [51.026, 4.486], [51.012, 4.505]] },
  { width: 3.5, points: [[50.990, 4.447], [51.010, 4.441], [51.030, 4.434], [51.045, 4.430], [51.060, 4.443]] },
  { width: 4.5, points: [[50.990, 4.082], [51.008, 4.090], [51.024, 4.097], [51.034, 4.102]] },
]

export const CANAL: readonly LatLng[] = [[50.990, 4.365], [51.010, 4.362], [51.035, 4.359], [51.060, 4.361], [51.075, 4.352], [51.089, 4.339]]

// Named on the Ferraris map: "Chemin de Dendermonde a Malines" from the Porte de Gand in Mechelen along the
// Leuven canal to Heffen, then "Grand chemin de Dendermonde" through Blaasveld to the bridge at Willebroek.
export const ROAD_ON_FERRARIS: readonly LatLng[] = [
  [51.0275, 4.4775], [51.0296, 4.4713], [51.0313, 4.4661], [51.0356, 4.4553], [51.0397, 4.444], [51.0433, 4.4263],
  [51.0475, 4.424], [51.0473, 4.405], [51.047, 4.3952], [51.052, 4.384], [51.0563, 4.373], [51.0575, 4.369], [51.059, 4.361],
]

// Roughly after the Fricx map (1712); the course west of Willebroek is not confirmed.
export const ROAD_PRESUMED: readonly LatLng[] = [
  [51.059, 4.361], [51.056, 4.332], [51.050, 4.300], [51.047, 4.268], [51.0435, 4.2475], [51.0295, 4.2175],
  [51.032, 4.190], [51.0355, 4.162], [51.034, 4.130], [51.0295, 4.1015],
]

export const AREAS: readonly { fill: string, center: LatLng, radii: readonly [number, number], seed: number }[] = [
  { fill: '#c6d5ae', center: [51.069, 4.395], radii: [1100, 2600], seed: 1 },
  { fill: '#c6d5ae', center: [51.066, 4.452], radii: [900, 1100], seed: 2 },
  { fill: '#a9c191', center: [51.004, 4.196], radii: [1100, 1700], seed: 3 },
  { fill: '#a9c191', center: [51.000, 4.330], radii: [900, 1900], seed: 4 },
  { fill: '#a9c191', center: [51.018, 4.395], radii: [700, 1300], seed: 5 },
  { fill: '#dcc8cc', center: [51.038, 4.390], radii: [450, 800], seed: 6 },
]

const below: readonly [number, number] = [0, 20]
const above: readonly [number, number] = [0, -12]

export const VILLAGES: readonly Village[] = [
  { name: 'Mechelen', at: [51.0275, 4.4775], size: 'city', labelOffset: [-12, 34] },
  { name: 'Dendermonde', at: [51.0295, 4.1015], size: 'city', labelOffset: [0, 30] },
  { name: 'Blaasveld', at: [51.0563, 4.373], size: 'focus', labelOffset: [34, -22] },
  { name: 'Heffen', at: [51.0475, 4.424], labelOffset: [0, 22] },
  { name: 'Leest', at: [51.031, 4.421], labelOffset: below },
  { name: 'Hombeek', at: [51.0055, 4.4375], labelOffset: below },
  { name: 'Rumst', at: [51.0815, 4.4235], labelOffset: below },
  { name: 'Willebroek', at: [51.0645, 4.3585], labelOffset: above },
  { name: 'Tisselt', at: [51.0345, 4.359], labelOffset: below },
  { name: 'Kapelle-op-den-Bos', at: [51.0105, 4.362], labelOffset: below },
  { name: 'Ramsdonk', at: [51.034, 4.309], labelOffset: below },
  { name: 'Puurs', at: [51.0755, 4.288], labelOffset: below },
  { name: 'Lippelo', at: [51.0435, 4.2475], labelOffset: above },
  { name: 'Malderen', at: [51.0145, 4.241], labelOffset: below },
  { name: 'Opdorp', at: [51.0295, 4.2175], labelOffset: below },
  { name: 'Buggenhout', at: [51.015, 4.2015], labelOffset: below },
  { name: 'Sint-Amands', at: [51.0565, 4.208], labelOffset: above },
  { name: 'Baasrode', at: [51.0355, 4.162], labelOffset: below },
  { name: 'Lebbeke', at: [50.999, 4.135], labelOffset: below },
]

export const LANDSCAPE_LABELS: readonly { text: string, at: LatLng, anchor?: 'start' }[] = [
  { text: 'Schelde', at: [51.064, 4.190] },
  { text: 'Rupel', at: [51.094, 4.365] },
  { text: 'Dijle', at: [51.060, 4.468] },
  { text: 'Zenne', at: [51.004, 4.456] },
  { text: 'Dender', at: [51.004, 4.098] },
  { text: 'vaart (1561)', at: [51.022, 4.372], anchor: 'start' },
  { text: 'Het Broek', at: [51.071, 4.395] },
  { text: 'Buggenhoutbos', at: [51.004, 4.196] },
  { text: 'heide', at: [51.0375, 4.390] },
]

export const ROAD_LABELS: readonly { lines: readonly string[], at: LatLng, offsetY: number }[] = [
  { lines: ['« Grand chemin de Dendermonde »'], at: [51.0473, 4.401], offsetY: -10 },
  { lines: ['« Chemin de Dendermonde', 'a Malines »'], at: [51.0428, 4.468], offsetY: 0 },
]
