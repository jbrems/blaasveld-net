/**
 * The marker in the middle of a mini map.
 */
export function MapPin() {
  return (
    <svg aria-hidden viewBox="-12 -30 24 32" className="pointer-events-none absolute top-1/2 left-1/2 h-8 w-6 -translate-x-1/2 -translate-y-full drop-shadow">
      <path d="M0 0 C-10 -12 -10 -26 0 -26 C10 -26 10 -12 0 0 Z" fill="#9c3d26" stroke="#2b2118" strokeWidth="1.5" />
      <circle cy="-17" r="4" fill="#f6f0e4" />
    </svg>
  )
}
