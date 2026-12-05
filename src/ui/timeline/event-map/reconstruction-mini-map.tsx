import type { Reconstruction } from '@/domains/cartography/domain'
import type { Coordinates } from '@/domains/shared/domain'
import { renderReconstructionSvg } from '@/ui/maps/reconstruction/render-reconstruction'
import { MINI_MAP, MINI_MAP_METERS } from './mini-map-size'

interface ReconstructionMiniMapProps {
  id: string
  reconstruction: Reconstruction
  center: Coordinates
  label: string
}

const MINI_SCALE = { symbols: 1.7, labelSize: 12 }

/**
 * A crop of a reconstructed map around a place, rendered as inline SVG on the server.
 */
export function ReconstructionMiniMap({ id, reconstruction, center, label }: ReconstructionMiniMapProps) {
  const svg = renderReconstructionSvg(reconstruction, {
    idPrefix: `mini-${id}`,
    title: label,
    scale: MINI_SCALE,
    crop: { center, widthMeters: MINI_MAP_METERS.width, heightMeters: MINI_MAP_METERS.height },
    marker: center,
  })
  return (
    <div
      className="overflow-hidden bg-parchment-deep [&>svg]:size-full"
      style={{ width: MINI_MAP.width, height: MINI_MAP.height }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
