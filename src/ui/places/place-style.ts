import type L from 'leaflet'

/**
 * How a place is shown on the map: picked, under the mouse (on the map or in the list), or neither.
 */
export type PlaceHighlight = 'focused' | 'hovered' | 'plain'

const BASE: L.CircleMarkerOptions = { color: '#4a3a2a', weight: 2, fillOpacity: 1, bubblingMouseEvents: false }

const STYLES: Record<PlaceHighlight, L.CircleMarkerOptions> = {
  plain: { ...BASE, radius: 8, fillColor: '#c99a3a' },
  hovered: { ...BASE, radius: 11, fillColor: '#d9774f', weight: 3 },
  focused: { ...BASE, radius: 12, fillColor: '#b8461f', color: '#f1e6cc', weight: 3 },
}

/**
 * The style of a place marker. A place whose position is only roughly known gets a dashed outline.
 * @param highlight - How the place is highlighted.
 * @param approximate - Whether the position is approximate.
 */
export function placeStyle(highlight: PlaceHighlight, approximate: boolean): L.CircleMarkerOptions {
  return { ...STYLES[highlight], dashArray: approximate ? '3 3' : undefined }
}
