import { ArrowLink } from '@/ui/common/arrow-link'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'

/**
 * Shown for pages that do not exist.
 */
export default function NotFound() {
  return (
    <PageIntro eyebrow={COPY.notFound.eyebrow} title={COPY.notFound.title}>
      <p>{COPY.notFound.text}</p>
      <p className="mt-6"><ArrowLink href="/">{COPY.notFound.back}</ArrowLink></p>
    </PageIntro>
  )
}
