import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
  // The timeline used to be split into six eras, each on its own page; old links land on the single timeline.
  redirects: async () => [{ source: '/tijdlijn/:tijdperk', destination: '/tijdlijn', permanent: true }],
  images: {
    formats: ['image/avif', 'image/webp'],
    // Old engravings and photos on the timeline are shown straight from Wikimedia Commons, with their credits.
    remotePatterns: [new URL('https://upload.wikimedia.org/wikipedia/commons/**')],
  },
}

export default nextConfig
