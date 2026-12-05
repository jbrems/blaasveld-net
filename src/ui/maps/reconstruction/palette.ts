import type { AreaStyle, LineStyle } from '@/domains/cartography/domain'

export const LAND = '#f1e7cf'
export const INK = '#2b2118'
export const WATER = '#a9cdd8'
export const WATER_DARK = '#6f9aa8'
export const ROAD = '#b08a5a'
export const BRICK = '#9c3d26'

/**
 * Fill of each kind of area; a pattern adds texture on top.
 */
export const AREA_FILLS: Record<AreaStyle, { fill: string, pattern?: string }> = {
  'water': { fill: WATER, pattern: 'waves' },
  'tidal-flat': { fill: '#ddd3b0', pattern: 'mud' },
  'marsh': { fill: '#c6d5ae', pattern: 'reeds' },
  'dune': { fill: '#ecdba9' },
  'forest': { fill: '#a9c191', pattern: 'trees' },
  'heath': { fill: '#dcc8cc', pattern: 'mud' },
  'moat': { fill: WATER },
  'settlement': { fill: '#e8d3b6' },
}

/**
 * Stroke of each kind of line, with widths in meters so they scale with the map.
 */
export const LINE_STROKES: Record<LineStyle, { color: string, widthMeters: number, dash?: string, casing?: string }> = {
  river: { color: WATER, widthMeters: 120 },
  stream: { color: WATER_DARK, widthMeters: 9 },
  road: { color: '#f7f0df', widthMeters: 12, casing: ROAD },
  track: { color: ROAD, widthMeters: 8, dash: '5 4' },
  dyke: { color: '#7c6c48', widthMeters: 14, dash: '2 2' },
  canal: { color: WATER, widthMeters: 28, casing: WATER_DARK },
}
