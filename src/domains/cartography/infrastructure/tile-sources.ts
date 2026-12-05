import type { TileSource } from '../domain'

const FLEMISH_ATTRIBUTION = 'Historische kaarten &copy; <a href="https://www.vlaanderen.be/digitaal-vlaanderen">Digitaal Vlaanderen</a>'

const historicalLayerUrl = (layer: string) =>
  'https://geo.api.vlaanderen.be/HISTCART/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0'
  + `&LAYER=${layer}&STYLE=&FORMAT=image/png&TILEMATRIXSET=GoogleMapsVL`
  + '&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}'

/**
 * Builds a tile source for a layer of the Flemish historical map service (HISTCART).
 * @param layer - The HISTCART layer identifier.
 */
export const flemishHistoricalLayer = (layer: string): TileSource => ({
  urlTemplate: historicalLayerUrl(layer),
  attribution: FLEMISH_ATTRIBUTION,
  maxNativeZoom: 17,
})

export const OPENSTREETMAP: TileSource = {
  urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> bijdragers',
  maxNativeZoom: 19,
}
