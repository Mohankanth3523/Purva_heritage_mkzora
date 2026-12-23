import { useRef, type ReactNode } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { hasFinePointer, prefersReducedMotion } from '@/lib/env'
import { cn } from '@/lib/cn'

interface ParallaxProps {
  children: ReactNode
  /** 0.85 = content moves at 85% of scroll speed (design plan: 0.85–0.9). */
  speed?: number
  className?: string
}

/**
 * Scroll-linked parallax for full-bleed imagery only — never text.
 * Disabled on touch devices and with reduced motion.
 */
export function Parallax({ children, speed = 0.88, className }: ParallaxProps) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion() || !hasFinePointer() || !inner.current) return
      const travel = (1 - speed) * 100
      gsap.fromTo(
        inner.current,
        { yPercent: -travel / 2 },
        {
          yPercent: travel / 2,
          ease: 'none',
          scrollTrigger: { trigger: outer.current, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
      return () => ScrollTrigger.refresh()
    },
    { scope: outer, dependencies: [speed] },
  )

  return (
    <div ref={outer} className={cn('relative overflow-hidden', className)}>
      {/* Oversize so edges never show while moving. */}
      <div ref={inner} className="absolute -inset-y-[8%] inset-x-0 will-change-transform">
        {children}
      </div>
    </div>
  )
}
