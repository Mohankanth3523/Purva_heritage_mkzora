import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { Footer, Header, Loader, MobileActionBar, SkipLink, WhatsAppButton } from '@/components/layout'
import { Seo } from '@/components/seo'
import { RouteVeil } from './RouteVeil'

export function RootLayout() {
  return (
    <>
      <Seo />
      <SkipLink />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        {/* Lazy pages resolve before prerender; on the client this only shows on slow navigations. */}
        <Suspense fallback={<div className="min-h-screen bg-charcoal-900" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <WhatsAppButton />
      <MobileActionBar />
      <RouteVeil />
      <Loader />
    </>
  )
}
