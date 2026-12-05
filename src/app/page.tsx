import { EraRibbon } from '@/ui/home/era-ribbon'
import { ExploreGrid } from '@/ui/home/explore-grid'
import { FactTeaser } from '@/ui/home/fact-teaser'
import { FeaturedStories } from '@/ui/home/featured-stories'
import { Hero } from '@/ui/home/hero'
import { KeyFigures } from '@/ui/home/key-figures'

/**
 * The home page.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <KeyFigures />
      <ExploreGrid />
      <EraRibbon />
      <FeaturedStories />
      <FactTeaser />
    </>
  )
}
