import { COPY } from '../../copy'
import { renderRoadMapSvg, ROAD_MAP_HEIGHT, ROAD_MAP_WIDTH } from './render-road-map'

/**
 * The old road Mechelen – Dendermonde along which Blaasveld grew, drawn on the server as inline SVG.
 */
export function RoadMapFigure() {
  const copy = COPY.timeline.roadMap
  return (
    <figure className="container-page pb-12">
      {/* On narrow screens the map keeps a readable size and scrolls sideways instead of shrinking. */}
      <div className="overflow-x-auto rounded-sm border border-ink/15 shadow-sm">
        <div
          className="[&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
          style={{ aspectRatio: `${ROAD_MAP_WIDTH} / ${ROAD_MAP_HEIGHT}` }}
          dangerouslySetInnerHTML={{ __html: renderRoadMapSvg(copy.title) }}
        />
      </div>
      <figcaption className="mt-3 text-sm text-ink-soft">
        <span className="font-serif font-semibold text-ink">{copy.title}</span>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-2">
          <LegendItem dashed={false}>{copy.onFerraris}</LegendItem>
          <LegendItem dashed>{copy.presumed}</LegendItem>
        </div>
      </figcaption>
    </figure>
  )
}

function LegendItem({ dashed, children }: { dashed: boolean, children: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="36" height="10" viewBox="0 0 36 10" aria-hidden="true">
        {dashed
          ? <path d="M2 5 H34" stroke="#b08a5a" strokeWidth="3" strokeDasharray="6 4" strokeLinecap="round" />
          : (
            <>
              <path d="M2 5 H34" stroke="#b08a5a" strokeWidth="6" strokeLinecap="round" />
              <path d="M2 5 H34" stroke="#f7f0df" strokeWidth="3" strokeLinecap="round" />
            </>
          )}
      </svg>
      {children}
    </span>
  )
}
