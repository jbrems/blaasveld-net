import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { fetchTimelineChapter } from '@/composition/timeline'
import { ERA_IDS } from '@/domains/shared/domain'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { formatRange } from '@/ui/format'
import { SectionPlaceholder } from '@/ui/layout/section-placeholder'
import { eraIdForSlug } from '@/ui/timeline/era-slug'
import { TimelineChapter } from '@/ui/timeline/timeline-chapter'
import { TimelineLayout } from '@/ui/timeline/timeline-layout'

type Props = PageProps<'/tijdlijn/[tijdperk]'>

/**
 * Every era is rendered at build time.
 */
export const generateStaticParams = () => ERA_IDS.map(id => ({ tijdperk: COPY.eras[id].slug }))

/**
 * Titles the page after its era.
 * @param props - The route props.
 */
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const eraId = eraIdForSlug((await params).tijdperk)
  if (!eraId) {
    return {}
  }
  return {
    title: `${COPY.eras[eraId].name} · ${COPY.timeline.eyebrow}`,
    description: COPY.eras[eraId].tagline,
    alternates: { canonical: `/tijdlijn/${COPY.eras[eraId].slug}` },
  }
}

async function EraContent({ params }: Props) {
  const eraId = eraIdForSlug((await params).tijdperk)
  const chapter = eraId ? await fetchTimelineChapter(eraId) : undefined
  if (!chapter) {
    notFound()
  }
  const texts = COPY.eras[chapter.era.id]
  return (
    <>
      <PageIntro eyebrow={`${COPY.timeline.eyebrow} · ${formatRange(chapter.era.period)}`} title={texts.name}>
        <p>{texts.tagline}.</p>
      </PageIntro>
      <TimelineLayout currentEraId={chapter.era.id}>
        <TimelineChapter chapter={chapter} showHeader={false} />
      </TimelineLayout>
    </>
  )
}

/**
 * The timeline of a single era, streamed behind a placeholder so navigation stays instant.
 */
export default function EraPage(props: Props) {
  return (
    <Suspense fallback={<SectionPlaceholder section="timeline" />}>
      <EraContent {...props} />
    </Suspense>
  )
}
