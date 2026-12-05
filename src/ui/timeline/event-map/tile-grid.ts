import type { Coordinates } from '@/domains/shared/domain'

const TILE_SIZE = 256

/**
 * One tile of a static map, positioned relative to the map's top-left corner.
 */
export interface PlacedTile {
  readonly x: number
  readonly y: number
  readonly left: number
  readonly top: number
}

const worldPixel = (position: Coordinates, zoom: number) => {
  const scale = TILE_SIZE * 2 ** zoom
  const latRadians = position.lat * Math.PI / 180
  return {
    x: (position.lng + 180) / 360 * scale,
    y: (1 - Math.log(Math.tan(latRadians) + 1 / Math.cos(latRadians)) / Math.PI) / 2 * scale,
  }
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index)

/**
 * Works out which Web Mercator tiles cover a rectangle centred on a position, and where to place them.
 * @param center - The position in the middle of the map.
 * @param zoom - The tile zoom level.
 * @param width - Map width in pixels.
 * @param height - Map height in pixels.
 */
export const tileGrid = (center: Coordinates, zoom: number, width: number, height: number): PlacedTile[] => {
  const middle = worldPixel(center, zoom)
  const left = middle.x - width / 2
  const top = middle.y - height / 2
  const columns = range(Math.floor(left / TILE_SIZE), Math.floor((left + width) / TILE_SIZE))
  const rows = range(Math.floor(top / TILE_SIZE), Math.floor((top + height) / TILE_SIZE))
  return rows.flatMap(y => columns.map(x => ({ x, y, left: Math.round(x * TILE_SIZE - left), top: Math.round(y * TILE_SIZE - top) })))
}

/**
 * Fills in a tile URL template.
 * @param template - A template with {z}, {x} and {y}.
 * @param zoom - The zoom level.
 * @param tile - The tile.
 */
export const tileUrl = (template: string, zoom: number, tile: PlacedTile) =>
  template.replace('{z}', `${zoom}`).replace('{x}', `${tile.x}`).replace('{y}', `${tile.y}`)
