import { ARGENT, HeraldicShield, OUTLINE } from './heraldic-shield'

// On the 1687 engraving, the only picture of the banner, the middle fish hangs lower than the other two.
const FISH_POSITIONS = [
  { x: 58, y: 34 },
  { x: 100, y: 62 },
  { x: 142, y: 34 },
]

/**
 * The arms of the Tencke family, lords of Blaasveld from 1371: azure, three fish palewise argent.
 */
export function TenckeArms({ label }: { label: string }) {
  return (
    <HeraldicShield label={label}>
      {FISH_POSITIONS.map(({ x, y }) => <Fish key={x} x={x} y={y} />)}
    </HeraldicShield>
  )
}

/**
 * One silver fish standing upright, head up, as the blazon's "palewise" asks.
 */
function Fish({ x, y }: { x: number, y: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(0.9)`} stroke={OUTLINE} strokeWidth="1.6" strokeLinejoin="round">
      <path d="M10,42 L19,54 L11,62 Z" fill={ARGENT} />
      <path d="M-10,58 L-18,69 L-10,76 Z" fill={ARGENT} />
      <path d="M0,106 L15,132 Q0,123 -15,132 Z" fill={ARGENT} />
      <path d="M0,0 C13,8 14,40 10,88 C8,98 4,106 0,110 C-4,106 -8,98 -10,88 C-14,40 -13,8 0,0 Z" fill={ARGENT} />
      <path d="M-8,24 Q0,31 8,24" fill="none" />
      <circle cx="4" cy="13" r="2.2" fill={OUTLINE} stroke="none" />
    </g>
  )
}
