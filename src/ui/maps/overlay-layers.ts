import L from 'leaflet'
import type { ElevationImage, ExplorableMap, TileSource } from '@/domains/cartography/domain'

export type OverlayImagery = ExplorableMap['imagery']

export type OverlayLayer = L.TileLayer | L.ImageOverlay

const MAX_ZOOM = 19

const tileOverlay = (tiles: TileSource, opacity: number) => L.tileLayer(tiles.urlTemplate, {
  attribution: tiles.attribution,
  maxNativeZoom: tiles.maxNativeZoom,
  maxZoom: MAX_ZOOM,
  opacity,
})

const elevationOverlay = ({ url, attribution, bounds }: ElevationImage, opacity: number) =>
  L.imageOverlay(url, [[bounds.south, bounds.west], [bounds.north, bounds.east]], { opacity, attribution })

/**
 * Creates the Leaflet layer for a map's imagery: tiles for surveyed maps, a picture for the elevation map.
 * @param imagery - The imagery of the map.
 * @param opacity - Initial opacity between 0 and 1.
 */
export const createOverlayLayer = (imagery: OverlayImagery, opacity: number): OverlayLayer =>
  imagery.type === 'tiles' ? tileOverlay(imagery.tiles, opacity) : elevationOverlay(imagery.elevation, opacity)
