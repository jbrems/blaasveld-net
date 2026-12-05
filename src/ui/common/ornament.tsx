/**
 * A small printer's flourish between two rules, used under headings.
 */
export function Ornament() {
  return (
    <div aria-hidden className="mt-3 flex items-center gap-3 text-gold">
      <span className="h-px w-10 bg-gold/50" />
      <span className="font-serif text-lg leading-none">❦</span>
      <span className="h-px w-10 bg-gold/50" />
    </div>
  )
}
