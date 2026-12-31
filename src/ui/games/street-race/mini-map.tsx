import { useEffect, useRef } from 'react'
import type { RaceRoute } from '@/domains/games/domain'
import type { VillageModel } from '@/domains/village-model/domain'

/** Around the route, in metres. */
const MARGIN = 70
/** The streets are drawn in this many pixels for every metre: enough for a sharp screen. */
const PIXELS_PER_METRE = 0.35
const STREET_COLOUR = 'rgb(255 255 255 / 0.5)'
/** Real streets would be too thin to see on so small a map: this is added to their width, in metres. */
const EXTRA_WIDTH = 5

interface MiniMapProps {
  route: RaceRoute
  roads: VillageModel['roads']
  checkpointsPassed: number
  position: readonly [east: number, north: number]
}

/**
 * The streets from above, with the route in gold, the checkpoints that are left and the player. What is driven already
 * fades.
 */
export function MiniMap({ route, roads, checkpointsPassed, position: [east, north] }: MiniMapProps) {
  const { points, checkpoints } = route
  const { west, top, width, height } = measureView(route)
  const reached = checkpoints[checkpointsPassed - 1]?.point ?? 0
  const next = points[checkpoints[checkpointsPassed]?.point ?? 0]
  return (
    <div
      className="absolute right-3 bottom-3 h-44 rounded-lg bg-black/60 p-1 pointer-coarse:top-20 pointer-coarse:bottom-auto pointer-coarse:h-28"
      style={{ aspectRatio: width / height }}
      aria-hidden
    >
      <StreetPicture route={route} roads={roads} />
      <svg viewBox={`${west} ${top} ${width} ${height}`} className="relative size-full" fill="none" strokeLinejoin="round" strokeLinecap="round">
        <polyline points={toLine(points.slice(0, reached + 1))} stroke="#ffc83d" strokeOpacity="0.35" strokeWidth="16" />
        <polyline points={toLine(points.slice(reached))} stroke="#2b1d08" strokeWidth="38" />
        <polyline points={toLine(points.slice(reached))} stroke="#ffc83d" strokeWidth="22" />
        {checkpoints.slice(checkpointsPassed).map(({ point }) => (
          <circle key={point} cx={points[point]?.[0]} cy={-(points[point]?.[1] ?? 0)} r="15" fill="#fff" />
        ))}
        {next && <circle cx={next[0]} cy={-next[1]} r="38" fill="#ff7043" stroke="#fff" strokeWidth="10" />}
        <circle cx={east} cy={-north} r="38" fill="#1f4fc4" stroke="#fff" strokeWidth="14" />
      </svg>
    </div>
  )
}

/** The streets never change, so they are drawn once, and not again every time the car moves. */
function StreetPicture({ route, roads }: Pick<MiniMapProps, 'route' | 'roads'>) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (canvasRef.current) drawStreets(canvasRef.current, route, roads)
  }, [route, roads])

  return <canvas ref={canvasRef} className="absolute inset-1 h-[calc(100%-0.5rem)] w-[calc(100%-0.5rem)]" />
}

function drawStreets(canvas: HTMLCanvasElement, route: RaceRoute, roads: VillageModel['roads']) {
  const { west, top, width, height } = measureView(route)
  canvas.width = Math.round(width * PIXELS_PER_METRE)
  canvas.height = Math.round(height * PIXELS_PER_METRE)
  const context = canvas.getContext('2d')
  if (!context) return
  context.scale(PIXELS_PER_METRE, PIXELS_PER_METRE)
  context.translate(-west, -top)
  // All in one go, so that streets that touch do not get lighter where they meet.
  const streets = new Path2D()
  for (const road of roads) {
    for (const [index, [east, north]] of road.entries()) {
      if (index === 0) streets.moveTo(east / 10, -north / 10)
      else streets.lineTo(east / 10, -north / 10)
    }
    streets.closePath()
  }
  context.fillStyle = '#fff'
  context.strokeStyle = '#fff'
  context.lineWidth = EXTRA_WIDTH
  context.lineJoin = 'round'
  context.fill(streets)
  context.stroke(streets)
  context.globalCompositeOperation = 'source-in'
  context.fillStyle = STREET_COLOUR
  context.fillRect(west, top, width, height)
}

function measureView({ points }: RaceRoute) {
  const easts = points.map(point => point[0])
  const norths = points.map(point => point[1])
  const [west, top] = [Math.min(...easts) - MARGIN, -Math.max(...norths) - MARGIN]
  return { west, top, width: Math.max(...easts) + MARGIN - west, height: -Math.min(...norths) + MARGIN - top }
}

function toLine(points: RaceRoute['points']) {
  return points.map(point => `${Math.round(point[0])},${Math.round(-point[1])}`).join(' ')
}
