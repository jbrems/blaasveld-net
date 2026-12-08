import { ARGENT, HeraldicShield, OUTLINE } from './heraldic-shield'

// Two lilies in chief and one in base, the usual way three charges are placed on a shield.
const LILY_POSITIONS = [
  { x: 62, y: 78 },
  { x: 138, y: 78 },
  { x: 100, y: 176 },
]

/**
 * The arms of the Pipenpoy family, lords of Blaasveld around 1300: azure, three fleurs-de-lis cut off at the foot, argent.
 */
export function PipenpoyArms({ label }: { label: string }) {
  return (
    <HeraldicShield label={label}>
      {LILY_POSITIONS.map(({ x, y }) => <CutOffLily key={`${x}-${y}`} x={x} y={y} />)}
    </HeraldicShield>
  )
}

/**
 * A fleur-de-lis "au pied coupé": the band is there, but the foot below it is cut away.
 */
function CutOffLily({ x, y }: { x: number, y: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(1.3)`} fill={ARGENT} stroke={OUTLINE} strokeWidth="1.1" strokeLinejoin="round">
      <path d="M2,4 C12,-6 24,-6 27,2 C29,10 21,15 16,10 C20,9 22,4 19,1 C15,-2 9,2 5,8 Z" />
      <path d="M-2,4 C-12,-6 -24,-6 -27,2 C-29,10 -21,15 -16,10 C-20,9 -22,4 -19,1 C-15,-2 -9,2 -5,8 Z" />
      <path d="M0,-38 C11,-26 12,-10 5,8 L-5,8 C-12,-10 -11,-26 0,-38 Z" />
      <rect x="-12" y="7" width="24" height="7" rx="1" />
    </g>
  )
}
