/**
 * Where the map imagery for a period comes from.
 */
export interface TileSource {
  readonly urlTemplate: string
  readonly attribution: string
  readonly maxNativeZoom: number
}
