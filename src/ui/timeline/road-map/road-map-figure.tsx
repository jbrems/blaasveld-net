import { COPY } from '../../copy'
import { FERRARIS_ROAD_VIEW, FULL_ROAD_VIEW, renderRoadMapSvg, roadMapHeight, type RoadMapView } from './render-road-map'

/**
 * The old road Mechelen – Dendermonde along which Blaasveld grew, drawn on the server as inline SVG.
 * Phones get a smaller map with only the stretch named on the Ferraris map.
 */
export function RoadMapFigure() {
  const copy = COPY.timeline.roadMap
  return (
    <figure className="container-page pb-12">
      <RoadMap view={FERRARIS_ROAD_VIEW} title={copy.title} className="md:hidden" />
      <RoadMap view={FULL_ROAD_VIEW} title={copy.title} className="hidden md:block" />
      <figcaption className="mt-3 text-sm text-ink-soft">
        <span className="font-serif font-semibold text-ink">{copy.title}</span>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-2">
          <LegendItem dashed={false}>{copy.onFerraris}</LegendItem>
          <span className="hidden md:inline"><LegendItem dashed>{copy.presumed}</LegendItem></span>
        </div>
      </figcaption>
    </figure>
  )
}

function RoadMap({ view, title, className }: { view: RoadMapView, title: string, className: string }) {
  return (
    <div className={`rounded-sm border border-ink/15 shadow-sm overflow-hidden ${className}`}>
      <div
        className="[&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
        style={{ aspectRatio: `${view.width} / ${roadMapHeight(view)}` }}
        dangerouslySetInnerHTML={{ __html: renderRoadMapSvg(title, view) }}
      />
    </div>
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
