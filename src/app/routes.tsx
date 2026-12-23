import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import { RootLayout } from '@/layouts/RootLayout'
import HomePage from '@/pages/HomePage'

// Home is eager (LCP); every other page is its own chunk.
const ResidencesPage = lazy(() => import('@/pages/ResidencesPage'))
const AmenitiesPage = lazy(() => import('@/pages/AmenitiesPage'))
const LocationPage = lazy(() => import('@/pages/LocationPage'))
const GalleryPage = lazy(() => import('@/pages/GalleryPage'))
const EnquirePage = lazy(() => import('@/pages/EnquirePage'))
const LegalPage = lazy(() => import('@/pages/LegalPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

/** Keep in sync with `routeMeta` in content/seo.ts (used for prerender + sitemap). */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="residences" element={<ResidencesPage />} />
        <Route path="amenities" element={<AmenitiesPage />} />
        <Route path="location" element={<LocationPage />} />
        <Route path="gallery" element={<GalleryPage />} />
        <Route path="enquire" element={<EnquirePage />} />
        <Route path="privacy" element={<LegalPage kind="privacy" />} />
        <Route path="terms" element={<LegalPage kind="terms" />} />
        <Route path="disclaimer" element={<LegalPage kind="disclaimer" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
