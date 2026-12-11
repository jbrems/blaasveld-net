import type { PlacedLandmark } from '@/domains/cartography/domain'
import { splitMentions, type MentionTarget } from '@/domains/people/domain'
import { COPY } from '@/ui/copy'
import { formatRange } from '@/ui/format'

const element = (tag: string, className: string, text: string) => {
  const node = document.createElement(tag)
  node.className = className
  node.textContent = text
  return node
}

/** A paragraph in which people's names link to their pages, built from text nodes so no HTML is injected. */
const linkedParagraph = (className: string, text: string, targets: readonly MentionTarget[]) => {
  const node = document.createElement('p')
  node.className = className
  for (const segment of splitMentions(text, targets)) {
    if (!segment.slug) {
      node.append(segment.text)
      continue
    }
    const link = element('a', 'underline hover:text-brick', segment.text) as HTMLAnchorElement
    link.href = `/wie-is-wie/${segment.slug}`
    node.append(link)
  }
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
 * @param targets - People whose names link to their pages.
 */
export const createLandmarkPopup = (placed: PlacedLandmark, targets: readonly MentionTarget[]) => {
  const container = document.createElement('div')
  container.append(
    element('strong', 'block font-serif text-base', placed.landmark.name),
    element('span', 'block text-xs text-ink-soft', summaryLine(placed)),
    linkedParagraph('mt-1 text-sm', placed.landmark.description, targets),
  )
  return container
}
