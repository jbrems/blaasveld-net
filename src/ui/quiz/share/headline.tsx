import { HEADLINE_GLYPHS, UNITS_PER_EM } from './headline-glyphs.data'

const ASCENT = 0.8
const LINE_HEIGHT = 1.08

/** The space below the baseline, relative to the size. Needed to line up two sizes next to each other. */
export const HEADLINE_DESCENT = LINE_HEIGHT - ASCENT

interface HeadlineProps {
  text: string
  size: number
  colour: string
  /** Longer texts get smaller letters to fit this width. */
  maxWidth?: number
}

/**
 * A line of text in the headline font for the score image, drawn as shapes.
 */
export function Headline({ text, size: preferredSize, colour, maxWidth = Infinity }: HeadlineProps) {
  const letters = positionLetters(text)
  const units = letters.reduce((total, letter) => total + letter.advance, 0)
  const size = Math.min(preferredSize, maxWidth / units * UNITS_PER_EM)
  const scale = size / UNITS_PER_EM
  const width = units * scale
  const height = size * LINE_HEIGHT
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {letters.map(({ x, path }) => (
        <path key={x} d={path} fill={colour} transform={`translate(${x * scale} ${size * ASCENT}) scale(${scale} ${-scale})`} />
      ))}
    </svg>
  )
}

function positionLetters(text: string) {
  let x = 0
  return [...text].map((character) => {
    const glyph = HEADLINE_GLYPHS[character]
    if (!glyph) {
      throw new Error(`No outline for "${character}": add it to scripts/outline-headline-font.mjs`)
    }
    const letter = { ...glyph, x }
    x += glyph.advance
    return letter
  })
}
