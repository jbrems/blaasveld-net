import L from 'leaflet'
import type { MapImagery, Reconstruction, TileSource } from '@/domains/cartography/domain'
import { renderReconstructionSvg } from './reconstruction/render-reconstruction'

const MAX_ZOOM = 19

const OVERLAY_SCALE = { symbols: 1.6, labelSize: 11 }

const tileOverlay = (tiles: TileSource, opacity: number) => L.tileLayer(tiles.urlTemplate, {
  attribution: tiles.attribution,
  maxNativeZoom: tiles.maxNativeZoom,
  maxZoom: MAX_ZOOM,
  opacity,
})

const svgElement = (markup: string) =>
  new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement as unknown as SVGElement

const reconstructionOverlay = (reconstruction: Reconstruction, opacity: number) => {
  const { south, west, north, east } = reconstruction.bounds
  const markup = renderReconstructionSvg(reconstruction, { idPrefix: 'overlay', title: 'Reconstructie', scale: OVERLAY_SCALE })
  return L.svgOverlay(svgElement(markup), [[south, west], [north, east]], { opacity, attribution: 'Reconstructie: blaasveld.net' })
}

/**
 * Creates the Leaflet layer for a map's imagery: tiles for surveyed maps, an SVG overlay for reconstructions.
 * @param imagery - The imagery of the map.
 * @param opacity - Initial opacity between 0 and 1.
 */
export const createOverlayLayer = (imagery: MapImagery, opacity: number): L.TileLayer | L.SVGOverlay =>
  imagery.type === 'tiles' ? tileOverlay(imagery.tiles, opacity) : reconstructionOverlay(imagery.reconstruction, opacity)
