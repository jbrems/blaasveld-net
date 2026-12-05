import { INK, WATER_DARK } from './palette'

const pattern = (id: string, size: number, body: string) =>
  `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">${body}</pattern>`

/**
 * Textures used to fill areas. Ids are prefixed so several maps can share a page.
 * @param prefix - Unique prefix for this drawing.
 */
export const renderPatterns = (prefix: string) => [
  pattern(`${prefix}-waves`, 14, `<path d="M0 7 q3.5 -3 7 0 t7 0" fill="none" stroke="${WATER_DARK}" stroke-width="0.8" opacity="0.6"/>`),
  pattern(`${prefix}-mud`, 9, `<circle cx="2" cy="2" r="0.9" fill="${INK}" opacity="0.18"/><circle cx="6.5" cy="6" r="0.7" fill="${INK}" opacity="0.14"/>`),
  pattern(`${prefix}-reeds`, 12, '<path d="M3 10 v-5 M5 10 l1.5 -4 M1 10 l-1 -3.5 M9 6 v-4 M11 6 l1 -3" stroke="#5f7b4b" stroke-width="0.8" opacity="0.7"/>'),
  pattern(`${prefix}-trees`, 14, '<circle cx="4" cy="4" r="2.6" fill="#7f9c69"/><circle cx="11" cy="10" r="2.2" fill="#7f9c69"/>'),
].join('')
