import type { Metadata } from 'next'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { VillageExplorer } from '@/ui/village-model/village-explorer'

export const metadata: Metadata = {
  title: COPY.villageModel.title,
  description: COPY.villageModel.description,
  alternates: { canonical: '/dorp-in-3d' },
  // A trial version: reachable by its address, but not linked or listed yet.
  robots: { index: false },
}

/**
 * Groot Blaasveld as a 3D model.
 */
export default function VillageModelPage() {
  return (
    <>
      <PageIntro eyebrow={COPY.villageModel.eyebrow} title={COPY.villageModel.title}>
        <p>{COPY.villageModel.lead}</p>
      </PageIntro>
      <VillageExplorer />
      <p className="container-page mt-6 text-sm text-ink-soft">{COPY.villageModel.sources}</p>
    </>
  )
}
