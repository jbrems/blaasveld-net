import { useState } from 'react'
import type { QuizResult } from '@/domains/quiz/domain'
import { COPY } from '@/ui/copy'
import { ScorePicture } from './score-picture'
import { facebookUrl, scoreImagePath, whatsAppUrl } from './share-links'

type CopyStatus = 'idle' | 'copying' | 'copied' | 'failed'

const BUTTON = 'rounded-full px-5 py-2.5 font-semibold shadow'

/**
 * The picture of the score at the end of a quiz, with the ways to share it.
 * Phones and tablets get WhatsApp and Facebook as well.
 */
export function SharePanel({ result }: { result: QuizResult }) {
  const [status, setStatus] = useState<CopyStatus>('idle')

  const copy = async () => {
    setStatus('copying')
    try {
      await copyImage(scoreImagePath(result))
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <section aria-labelledby="share-title" className="max-w-xl border-t border-ink/15 pt-5">
      <h3 id="share-title" className="mb-3 text-lg font-semibold">{COPY.quiz.share.title}</h3>
      <ScorePicture result={result} />
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={whatsAppUrl(result)} target="_blank" rel="noreferrer" className={`${BUTTON} hidden bg-[#0f6e5c] text-white hover:bg-ink pointer-coarse:block`}>
          {COPY.quiz.share.whatsApp}
        </a>
        <a href={facebookUrl(result)} target="_blank" rel="noreferrer" className={`${BUTTON} hidden bg-[#1660c4] text-white hover:bg-ink pointer-coarse:block`}>
          {COPY.quiz.share.facebook}
        </a>
        <button type="button" onClick={copy} disabled={status === 'copying'} className={`${BUTTON} bg-ink text-parchment hover:bg-brick`}>
          {COPY.quiz.share.copy}
        </button>
      </div>
      <p role="status" className="mt-2 min-h-5 text-sm text-ink-soft">
        {status === 'copied' && COPY.quiz.share.copied}
        {status === 'failed' && COPY.quiz.share.copyFailed}
      </p>
    </section>
  )
}

async function copyImage(path: string) {
  // Safari only allows copying during the click itself, so the clipboard gets the promise of a picture, not the picture.
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': fetchImage(path) })])
}

async function fetchImage(path: string) {
  const response = await fetch(path)
  if (!response.ok) {
    throw new Error(`Score image failed to load: ${response.status}`)
  }
  return response.blob()
}
