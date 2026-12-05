import type { PlacedLandmark } from '@/domains/cartography/domain'
import { COPY } from '@/ui/copy'
import { formatRange } from '@/ui/format'

const element = (tag: string, className: string, text: string) => {
  const node = document.createElement(tag)
  node.className = className
  node.textContent = text
  return node
}

const summaryLine = (placed: PlacedLandmark) => [
  COPY.maps[placed.status],
  formatRange(placed.landmark.existence),
  ...placed.landmark.approximatePosition ? [COPY.maps.approximate] : [],
].join(' · ')

/**
 * Builds the popup content for a landmark marker as DOM nodes, so no HTML is ever injected.
 * @param placed - The landmark and its status on the current map.
 */
export const createLandmarkPopup = (placed: PlacedLandmark) => {
  const container = document.createElement('div')
  container.append(
    element('strong', 'block font-serif text-base', placed.landmark.name),
    element('span', 'block text-xs text-ink-soft', summaryLine(placed)),
    element('p', 'mt-1 text-sm', placed.landmark.description),
  )
  return container
}
