import type { SymbolKind } from '@/domains/cartography/domain'
import { BRICK, INK } from './palette'

type SymbolDrawer = (x: number, y: number, size: number) => string

const house: SymbolDrawer = (x, y, s) =>
  `<path d="M${x - s / 2} ${y + s / 2} v${-s / 2} l${s / 2} ${-s / 2} l${s / 2} ${s / 2} v${s / 2} z" fill="${BRICK}" stroke="${INK}" stroke-width="${s / 10}"/>`

const hut: SymbolDrawer = (x, y, s) =>
  `<path d="M${x - s / 2} ${y + s / 3} L${x} ${y - s / 2} L${x + s / 2} ${y + s / 3} z" fill="#a0784a" stroke="${INK}" stroke-width="${s / 10}"/>`

const barrow: SymbolDrawer = (x, y, s) =>
  `<circle cx="${x}" cy="${y}" r="${s / 2}" fill="none" stroke="${INK}" stroke-width="${s / 8}"/><circle cx="${x}" cy="${y}" r="${s / 6}" fill="${INK}"/>`

const tree: SymbolDrawer = (x, y, s) =>
  `<circle cx="${x}" cy="${y - s / 4}" r="${s / 2.5}" fill="#6f8f59"/><path d="M${x} ${y} v${s / 2}" stroke="${INK}" stroke-width="${s / 10}"/>`

const church: SymbolDrawer = (x, y, s) => [
  `<rect x="${x - s / 2}" y="${y - s / 5}" width="${s * 0.75}" height="${s / 2}" fill="${BRICK}" stroke="${INK}" stroke-width="${s / 14}"/>`,
  `<rect x="${x + s / 4}" y="${y - s / 1.6}" width="${s / 4}" height="${s * 0.92}" fill="${BRICK}" stroke="${INK}" stroke-width="${s / 14}"/>`,
  `<path d="M${x + s * 0.375} ${y - s / 1.6} v${-s / 3} M${x + s * 0.27} ${y - s * 0.8} h${s / 5}" stroke="${INK}" stroke-width="${s / 14}"/>`,
].join('')

const chapel: SymbolDrawer = (x, y, s) => church(x, y, s * 0.7)

const castle: SymbolDrawer = (x, y, s) => {
  const top = y - s / 2
  const merlons = [0, 1, 2, 3].map(i => `<rect x="${x - s / 2 + i * s / 3.5}" y="${top - s / 6}" width="${s / 7}" height="${s / 6}" fill="${BRICK}" stroke="${INK}" stroke-width="${s / 18}"/>`).join('')
  return `<rect x="${x - s / 2}" y="${top}" width="${s}" height="${s}" fill="${BRICK}" stroke="${INK}" stroke-width="${s / 14}"/>${merlons}<rect x="${x - s / 10}" y="${y + s / 6}" width="${s / 5}" height="${s / 3}" fill="${INK}"/>`
}

const motte: SymbolDrawer = (x, y, s) =>
  `<path d="M${x - s / 1.5} ${y + s / 2} q${s / 1.5} ${-s} ${s * 1.33} 0 z" fill="#c9b27c" stroke="${INK}" stroke-width="${s / 14}"/><rect x="${x - s / 6}" y="${y - s / 2}" width="${s / 3}" height="${s / 2.5}" fill="#a0784a" stroke="${INK}" stroke-width="${s / 14}"/>`

const DRAWERS: Record<SymbolKind, SymbolDrawer> = { house, hut, barrow, tree, church, chapel, castle, motte }

const SIZES_IN_METERS: Record<SymbolKind, number> = {
  house: 28, hut: 24, barrow: 26, tree: 30, church: 60, chapel: 40, castle: 75, motte: 60,
}

/**
 * Draws a map symbol at a point.
 * @param kind - What to draw.
 * @param x - Horizontal position in drawing units.
 * @param y - Vertical position in drawing units.
 * @param unitsPerMeter - Scale of the drawing.
 * @param scale - Extra enlargement, so symbols stay legible when zoomed out.
 */
export const renderSymbol = (kind: SymbolKind, x: number, y: number, unitsPerMeter: number, scale: number) =>
  DRAWERS[kind](x, y, SIZES_IN_METERS[kind] * unitsPerMeter * scale)
