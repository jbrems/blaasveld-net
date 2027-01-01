import type { Route } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { Game } from '@/domains/games/domain'
import { COPY } from '@/ui/copy'

/**
 * A game on the games page.
 */
export function GameCard({ game }: { game: Game }) {
  return (
    <Link href={`/spellen/${game.slug}` as Route} className="group flex h-full flex-col parchment-scroll rounded-sm px-6 py-9 transition hover:-translate-y-1">
      <Image src={game.picture} alt="" width={960} height={540} sizes="(min-width: 64rem) 32rem, (min-width: 40rem) 45vw, 90vw" className="aspect-video w-full rounded-sm object-cover" />
      <h2 className="mt-5 text-2xl font-semibold group-hover:text-brick">{game.title}</h2>
      <p className="mt-2 flex-1 text-ink-soft">{game.description}</p>
      <span className="mt-6 self-start rounded-full bg-brick px-5 py-2 font-semibold text-parchment group-hover:bg-ink">{COPY.games.play} →</span>
    </Link>
  )
}
