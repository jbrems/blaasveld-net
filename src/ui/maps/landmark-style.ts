import type { CircleMarkerOptions } from 'leaflet'
import type { LandmarkStatus } from '@/domains/cartography/domain'

export type VisibleStatus = Exclude<LandmarkStatus, 'not-yet'>

const STYLES: Record<VisibleStatus, CircleMarkerOptions> = {
  standing: { radius: 9, color: '#2b2118', weight: 2, fillColor: '#9c3d26', fillOpacity: 0.9 },
  lost: { radius: 8, color: '#5c4b3b', weight: 2, dashArray: '3 3', fillColor: '#f6f0e4', fillOpacity: 0.85 },
}

/**
 * The marker style for a landmark, depending on whether it still stood at the time of the map.
 * @param status - The landmark status.
 */
export const markerStyleFor = (status: VisibleStatus) => STYLES[status]
