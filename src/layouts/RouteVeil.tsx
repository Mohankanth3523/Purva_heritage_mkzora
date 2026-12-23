import { m } from 'framer-motion'
import { useState } from 'react'
import { useLocation } from 'react-router'
import { ease } from '@/lib/motion'

/**
 * Section-to-page transition: on every client-side route change the new page
 * rises out of charcoal. The veil is keyed by pathname, so each navigation
 * replays it; the first load is left to the <Loader />. It sits under the
 * header (z-50), so the navigation itself never flickers, and it is
 * opacity-only, so it never moves layout or breaks pinned sections.
 */
export function RouteVeil() {
  const { pathname } = useLocation()
  // "Adjust state while rendering": remember that a navigation has happened.
  const [prev, setPrev] = useState(pathname)
  const [navigated, setNavigated] = useState(false)
  if (pathname !== prev) {
    setPrev(pathname)
    setNavigated(true)
  }
  if (!navigated) return null

  return (
    <m.div
      key={pathname}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-30 bg-charcoal-900"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.9, delay: 0.08, ease: ease.soft }}
    />
  )
}
