import Lenis from 'lenis'
import { useEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { hasFinePointer, prefersReducedMotion } from '@/lib/env'
import { LenisContext } from './lenis-context'

/**
 * Light inertial smooth scrolling on desktop only, driven by GSAP's ticker so
 * ScrollTrigger stays in sync. Native scrolling is used on touch devices and
 * when the user prefers reduced motion. No scroll-jacking: Lenis only smooths.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (prefersReducedMotion() || !hasFinePointer()) return

    const instance = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: true })
    const raf = (time: number) => instance.raf(time * 1000)

    instance.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    // Publishing an external instance to React is the intended use of this effect.
    // oxlint-disable-next-line react/set-state-in-effect
    setLenis(instance)

    return () => {
      gsap.ticker.remove(raf)
      instance.destroy()
      setLenis(null)
    }
  }, [])

  // Route changes: jump to top (or to the #hash target) without smoothing.
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        if (lenis) lenis.scrollTo(target, { immediate: true })
        else target.scrollIntoView()
        return
      }
    }
    if (lenis) lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
    ScrollTrigger.refresh()
  }, [pathname, hash, lenis])

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
}
