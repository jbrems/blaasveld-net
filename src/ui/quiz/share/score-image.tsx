import { ImageResponse } from 'next/og'
import { rateResult, type QuizResult, type StreetMap } from '@/domains/quiz/domain'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'
import { ChurchSketch } from './church-sketch'
import { Headline, HEADLINE_DESCENT } from './headline'
import { BRICK, GOLD, INK, INK_SOFT, LEATHER, PAPER } from './image-colours'
import { SCORE_IMAGE_SIZE } from './share-links'
import { VillageOutline } from './village-outline'

const ONE_DAY_S = 60 * 60 * 24
const TEXT_WIDTH = 530

/**
 * The picture of a score, to share: the result next to a drawing that fits the quiz, and a call to do better.
 * @param result - The result to draw.
 * @param village - The map of Blaasveld, for the street quiz.
 */
export function renderScoreImage(result: QuizResult, village: StreetMap) {
  return new ImageResponse(<ScoreImage result={result} village={village} />, {
    ...SCORE_IMAGE_SIZE,
    headers: { 'Cache-Control': `public, max-age=${ONE_DAY_S}, s-maxage=${ONE_DAY_S * 30}` },
  })
}

function ScoreImage({ result, village }: { result: QuizResult, village: StreetMap }) {
  const { place, quiz } = COPY.quiz.share.image[result.quiz]
  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', padding: 24, background: LEATHER }}>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, border: `4px solid ${GOLD}`, borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'space-between', padding: '0 44px 0 52px', background: 'linear-gradient(135deg, #f6ecd4 0%, #eadab4 60%, #d6bd8a 100%)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', width: TEXT_WIDTH }}>
            <Headline text={place} size={112} maxWidth={TEXT_WIDTH} colour={INK} />
            <Headline text={quiz} size={46} colour={INK_SOFT} />
            <Score result={result} />
            <div style={{ display: 'flex', fontSize: 30, color: INK_SOFT }}>
              {COPY.quiz.share.ratings[rateResult(result.correct, result.total)]}
            </div>
          </div>
          {result.quiz === 'geschiedenis' ? <ChurchSketch width={490} /> : <VillagePicture village={village} />}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 52px', background: BRICK }}>
          <Headline text={COPY.quiz.share.challenge} size={44} colour={PAPER} />
          <div style={{ display: 'flex', fontSize: 34, color: PAPER }}>{COPY.quiz.share.address}</div>
        </div>
      </div>
    </div>
  )
}

function Score({ result }: { result: QuizResult }) {
  // Three digits need a smaller size to fit next to the drawing.
  const size = result.total < 100 ? 180 : 150
  const totalSize = size * 0.4
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', marginTop: 12 }}>
      <Headline text={`${result.correct}`} size={size} colour={BRICK} />
      <div style={{ display: 'flex', marginLeft: 22, marginBottom: (size - totalSize) * HEADLINE_DESCENT }}>
        <Headline text={fill(COPY.quiz.share.outOf, { total: result.total })} size={totalSize} colour={INK_SOFT} />
      </div>
    </div>
  )
}

function VillagePicture({ village }: { village: StreetMap }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginRight: 20 }}>
      <VillageOutline streetMap={village} height={425} />
      <div style={{ display: 'flex', fontSize: 15, color: INK_SOFT }}>{COPY.quiz.streets.attribution}</div>
    </div>
  )
}
