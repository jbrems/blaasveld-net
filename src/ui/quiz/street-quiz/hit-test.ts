import type L from 'leaflet'
import type { Street } from '@/domains/quiz/domain'

const distanceToSegment = (p: L.Point, a: L.Point, b: L.Point) => {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const lengthSquared = dx * dx + dy * dy
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSquared))
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
}

const distanceToStreet = (map: L.Map, street: Street, point: L.Point) => {
  let nearest = Infinity
  for (const line of street.lines) {
    const projected = line.map(position => map.latLngToContainerPoint(position as [number, number]))
    for (let i = 0; i < projected.length - 1; i++) {
      nearest = Math.min(nearest, distanceToSegment(point, projected[i]!, projected[i + 1]!))
    }
  }
  return nearest
}

/**
 * Finds the street closest to a point on the screen, so the player does not have to hit a thin line exactly.
 * @param map - The Leaflet map.
 * @param streets - The streets to choose from.
 * @param point - The tapped point, in container pixels.
 * @param tolerance - The farthest a street may be from the point, in pixels.
 */
export const findNearestStreet = (map: L.Map, streets: readonly Street[], point: L.Point, tolerance: number) => {
  let best: { street: Street, distance: number } | undefined
  for (const street of streets) {
    const distance = distanceToStreet(map, street, point)
    if (distance <= tolerance && (!best || distance < best.distance)) {
      best = { street, distance }
    }
  }
  return best?.street
}
