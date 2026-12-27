import { fetchStreetMap } from '@/composition/quiz'
import { parseResult } from '@/domains/quiz/domain'
import { renderScoreImage } from '@/ui/quiz/share/score-image'

/**
 * The picture of a quiz score, shown in the quiz and in link previews.
 */
export async function GET(_request: Request, { params }: RouteContext<'/quiz/resultaat/[quiz]/[score]/afbeelding.png'>) {
  const { quiz, score } = await params
  const result = parseResult(quiz, score)
  if (!result) {
    return new Response(null, { status: 404 })
  }
  return renderScoreImage(result, await fetchStreetMap('blaasveld'))
}
