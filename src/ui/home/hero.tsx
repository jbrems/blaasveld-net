import Link from 'next/link'
import { COPY } from '@/ui/copy'

/**
 * The opening of the home page.
 */
export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-ink/10">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgb(214_168_74/0.16),transparent_45%),radial-gradient(circle_at_10%_90%,rgb(217_119_79/0.10),transparent_40%)]" />
      <div className="container-page relative py-20 sm:py-28">
        <p className="text-sm font-semibold tracking-[0.2em] text-gold uppercase">{COPY.home.eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-5xl leading-[1.05] font-semibold sm:text-7xl">{COPY.home.title}</h1>
        <p className="mt-6 max-w-2xl text-lg text-ink-soft">{COPY.home.lead}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/kaarten" className="rounded-full bg-gold px-6 py-3 font-semibold text-parchment hover:bg-ink">{COPY.home.exploreMaps}</Link>
          <Link href="/tijdlijn" className="rounded-full border border-ink/30 px-6 py-3 font-semibold hover:border-brick hover:text-brick">{COPY.home.followTimeline}</Link>
        </div>
      </div>
    </section>
  )
}
