import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { parseResult, resultPath } from '@/domains/quiz/domain'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'
import { SectionPlaceholder } from '@/ui/layout/section-placeholder'
import { ScorePicture } from '@/ui/quiz/share/score-picture'
import { SCORE_IMAGE_SIZE, scoreImagePath } from '@/ui/quiz/share/share-links'

type Props = PageProps<'/quiz/resultaat/[quiz]/[score]'>

/**
 * A shared score, streamed behind a placeholder: any score can be asked for, so it is not known at build time.
 */
export default function QuizResultPage(props: Props) {
  return (
    <Suspense fallback={<SectionPlaceholder section="games" />}>
      <SharedResult {...props} />
    </Suspense>
  )
}

/**
 * Makes WhatsApp, Facebook and others preview the link as the picture of the score.
 * @param props - The route props.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { quiz, score } = await params
  const result = parseResult(quiz, score)
  if (!result) {
    return {}
  }
  const title = fill(COPY.quiz.share.pageTitle, { correct: result.correct, total: result.total })
  const description = COPY.quiz.share.pageLead
  const images = [{ url: scoreImagePath(result), ...SCORE_IMAGE_SIZE, alt: title }]
  return {
    title,
    description,
    // One page per possible score is of no use to a search engine.
    robots: { index: false },
    alternates: { canonical: resultPath(result) },
    openGraph: { title, description, url: resultPath(result), siteName: 'Blaasveld', locale: 'nl_BE', type: 'website', images },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}

async function SharedResult({ params }: Props) {
  const { quiz, score } = await params
  const result = parseResult(quiz, score)
  if (!result) {
    notFound()
  }
  return (
    <section className="container-page max-w-3xl pt-14 sm:pt-20">
      <p className="text-sm font-semibold tracking-[0.2em] text-gold uppercase">{COPY.quiz.share.titles[result.quiz]}</p>
      <h1 className="mt-3 mb-8 text-4xl font-semibold sm:text-5xl">
        {fill(COPY.quiz.share.pageTitle, { correct: result.correct, total: result.total })}
      </h1>
      <ScorePicture result={result} />
      <p className="mt-8 text-lg text-ink-soft">{COPY.quiz.share.pageLead}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href={result.quiz === 'geschiedenis' ? '/quiz/geschiedenis' : '/quiz/straten'} className="rounded-full bg-brick px-8 py-3 text-lg font-semibold text-parchment shadow hover:bg-ink">
          {COPY.quiz.share.play}
        </Link>
        <Link href="/spellen" className="font-semibold text-brick hover:underline">{COPY.quiz.share.allGames}</Link>
      </div>
    </section>
  )
}
