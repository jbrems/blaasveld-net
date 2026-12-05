/**
 * Every mini map has the same frame and scale, so maps from different periods compare easily.
 */
export const MINI_MAP = {
  width: 320,
  height: 200,
  zoom: 14,
  metersPerPixel: 6.0,
} as const

export const MINI_MAP_METERS = {
  width: MINI_MAP.width * MINI_MAP.metersPerPixel,
  height: MINI_MAP.height * MINI_MAP.metersPerPixel,
} as const
