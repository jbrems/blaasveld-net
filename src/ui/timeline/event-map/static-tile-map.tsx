import type { TileSource } from '@/domains/cartography/domain'
import type { Coordinates } from '@/domains/shared/domain'
import { MapPin } from './map-pin'
import { MINI_MAP } from './mini-map-size'
import { tileGrid, tileUrl } from './tile-grid'

interface StaticTileMapProps {
  tiles: TileSource
  center: Coordinates
  label: string
}

/**
 * A small, non-interactive map assembled from tiles on the server. No JavaScript, images load lazily.
 */
export function StaticTileMap({ tiles, center, label }: StaticTileMapProps) {
  const grid = tileGrid(center, MINI_MAP.zoom, MINI_MAP.width, MINI_MAP.height)
  return (
    <div role="img" aria-label={label} className="relative overflow-hidden bg-parchment-deep" style={{ width: MINI_MAP.width, height: MINI_MAP.height }}>
      {grid.map(tile => (
        // eslint-disable-next-line @next/next/no-img-element -- third-party map tiles, already sized and cached by the tile servers
        <img
          key={`${tile.x}-${tile.y}`}
          src={tileUrl(tiles.urlTemplate, MINI_MAP.zoom, tile)}
          alt=""
          width={256}
          height={256}
          loading="lazy"
          decoding="async"
          className="absolute max-w-none"
          style={{ left: tile.left, top: tile.top }}
        />
      ))}
      <MapPin />
    </div>
  )
}
