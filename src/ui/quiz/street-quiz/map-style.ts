import type L from 'leaflet'

/**
 * The highlight a street can have on the map.
 * `named` marks the streets whose name is explained, `hovered` the one under the mouse, `focused` the one whose story is shown.
 */
export type StreetHighlight = 'selected' | 'correct' | 'wrong' | 'named' | 'hovered' | 'focused'

const PAPER = '#f1e6cc'
const NIGHT = '#1b1510'
const INK = '#4a3a2a'
const WATER = '#9cc2cf'
const WATERWAY = '#6f9fb0'

/** The ground outside Blaasveld, the same colour as the page. */
export const OUTSIDE_COLOUR = NIGHT

export const BOUNDARY_FILL: L.PolylineOptions = { stroke: false, fill: true, fillColor: PAPER, fillOpacity: 1 }
/** A fine line, thinner than any street, in a colour nothing else on the map has. */
export const OFFICIAL_BOUNDARY_STYLE: L.PolylineOptions = { color: '#b23a1f', weight: 1.5, opacity: 1 }
/** Dims everything outside Blaasveld, while letting the surroundings show through faintly. */
export const MASK: L.PolylineOptions = { stroke: false, fill: true, fillColor: NIGHT, fillOpacity: 0.72 }
/** Hides everything beyond the surroundings, where the data stops. */
export const EDGE_MASK: L.PolylineOptions = { stroke: false, fill: true, fillColor: NIGHT, fillOpacity: 1 }
export const SURROUNDING_FILL: L.PolylineOptions = { stroke: false, fill: true, fillColor: PAPER, fillOpacity: 1 }
export const SURROUNDING_ROAD_STYLE: L.PolylineOptions = { color: INK, weight: 2, opacity: 0.7 }
export const WATER_STYLE: L.PolylineOptions = { stroke: false, fill: true, fillColor: WATER, fillOpacity: 1 }
export const WATERWAY_STYLE: L.PolylineOptions = { color: WATERWAY, weight: 1.5, opacity: 0.9 }
export const PATH_STYLE: L.PolylineOptions = { color: '#b5a07a', weight: 1.25, opacity: 0.9, dashArray: '3 3' }
export const RAILWAY_STYLE: L.PolylineOptions = { color: '#6b5a48', weight: 2, opacity: 0.9, dashArray: '10 4' }

const STREET_STYLES: Record<StreetHighlight | 'plain', L.PolylineOptions> = {
  plain: { color: INK, weight: 3.5, opacity: 0.85 },
  selected: { color: '#c98a12', weight: 8, opacity: 1 },
  correct: { color: '#3f7a37', weight: 8, opacity: 1 },
  wrong: { color: '#b23a1f', weight: 8, opacity: 1 },
  named: { color: '#c99a3a', weight: 4.5, opacity: 0.95 },
  hovered: { color: '#d9774f', weight: 7, opacity: 1 },
  focused: { color: '#b8461f', weight: 9, opacity: 1 },
}

/**
 * The style of a street on the quiz map.
 * @param highlight - How the street is highlighted, if at all.
 */
export const streetStyle = (highlight?: StreetHighlight) => STREET_STYLES[highlight ?? 'plain']
