import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
  // The timeline used to be split into six eras, each on its own page; old links land on the single timeline.
  // Street names and place names used to have a page each; both now share one map. The query (?straat=, ?plek=) is kept.
  redirects: async () => [
    { source: '/tijdlijn/:tijdperk', destination: '/tijdlijn', permanent: true },
    { source: '/straatnamen', destination: '/kaart', permanent: true },
    { source: '/plaatsnamen', destination: '/kaart', permanent: true },
    // The quizzes used to have a landing page of their own; each quiz still has its own address below /quiz.
    { source: '/quiz', destination: '/spellen', permanent: true },
    // The reconstructions of the time before 1712 used to have a page each; they now only illustrate the timeline.
    { source: '/kaarten/:kaart(oerlandschap|vroege-middeleeuwen|heerlijkheid)', destination: '/kaarten', permanent: true },
  ],
  images: {
    formats: ['image/avif', 'image/webp'],
    // Old engravings and photos on the timeline are shown straight from Wikimedia Commons, with their credits.
    remotePatterns: [new URL('https://upload.wikimedia.org/wikipedia/commons/**')],
  },
}

export default nextConfig
