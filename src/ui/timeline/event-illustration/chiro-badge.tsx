// The badge colours are fixed, like heraldic tinctures: black and golden yellow in light and dark mode alike.
const BLACK = '#1d1b18'
const GOLDEN_YELLOW = '#e0a91f'

/**
 * The old Chiro sign as worn on the promise badge: a golden-yellow Chi-Rho on a black diamond-shaped shield.
 * Drawn after the monogram the Chiro used around 1955, in a 200 × 240 coordinate space.
 */
export function ChiroBadge({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 200 240" className="h-[184px] w-auto" role="img" aria-label={label}>
      <path d="M100,8 L192,120 L100,232 L8,120 Z" fill={BLACK} stroke={GOLDEN_YELLOW} strokeWidth="4" strokeLinejoin="round" />
      <g fill="none" stroke={GOLDEN_YELLOW} strokeWidth="12">
        <path d="M100,54 V194" />
        <path d="M94,54 H112 A19,19 0 0 1 112,92 H100" strokeWidth="10" />
        <path d="M70,110 L130,170 M130,110 L70,170" strokeLinecap="square" />
      </g>
    </svg>
  )
}
