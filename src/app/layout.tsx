import '@fontsource-variable/fraunces'
import '@fontsource-variable/inter'
import './globals.css'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { COPY } from '@/ui/copy'
import { SiteFooter } from '@/ui/layout/site-footer'
import { SiteHeader } from '@/ui/layout/site-header'
import { SkipLink } from '@/ui/layout/skip-link'

export const metadata: Metadata = {
  metadataBase: new URL('https://blaasveld.net'),
  title: { default: COPY.meta.title, template: '%s · Blaasveld' },
  description: COPY.meta.description,
  alternates: { canonical: '/' },
}

/**
 * The shell around every page.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="nl" data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <SkipLink />
        <SiteHeader />
        <main id="content" className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}
