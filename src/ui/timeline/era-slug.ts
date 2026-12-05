import { ERA_IDS, type EraId } from '@/domains/shared/domain'
import { COPY } from '@/ui/copy'

/**
 * Finds the era whose URL segment matches.
 * @param slug - The URL segment.
 */
export const eraIdForSlug = (slug: string): EraId | undefined => ERA_IDS.find(id => COPY.eras[id].slug === slug)
