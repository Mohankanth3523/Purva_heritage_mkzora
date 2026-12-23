import { m, type Variants } from 'framer-motion'
import { useRef, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { duration, ease } from '@/lib/motion'
import { cn } from '@/lib/cn'
import { hasFinePointer, prefersReducedMotion } from '@/lib/env'
import { gsap, useGSAP } from '@/lib/gsap'

interface ImageRevealProps {
  children: ReactNode
  /** Sizing classes (aspect ratio / height) for the frame. */
  className?: string
  /** Edge the image is unveiled from. */
  from?: 'bottom' | 'left' | 'right'
  delay?: number
  /** Subtle scrubbed drift inside the frame (desktop pointers only). Off for frames that already sit in a <Parallax>. */
  parallax?: boolean
}

const hiddenClip = {
  bottom: 'inset(100% 0% 0% 0%)',
  left: 'inset(0% 100% 0% 0%)',
  right: 'inset(0% 0% 0% 100%)',
} as const

/**
 * Architectural image entrance: a clean wipe (clip-path) while the image
 * settles from a slight zoom. Once, on entering the viewport.
 *
 * The in-view trigger sits on the unclipped outer frame: Chrome treats an
 * element hidden by its own clip-path as not intersecting, so observing the
 * clipped layer would never fire.
 * Reduced motion: shown immediately. No JS: <noscript> rule clears clip-path.
 */
export function ImageReveal({ children, className, from = 'bottom', delay = 0, parallax = true }: ImageRevealProps) {
  const reduced = usePrefersReducedMotion()
  const frame = useRef<HTMLDivElement>(null)

  // The image travels ~6% of its height against the scroll: depth, not motion.
  useGSAP(
    () => {
      // Only the picture drifts; captions and overlays stay pinned to the frame.
      const picture = frame.current?.querySelector('picture')
      if (!parallax || prefersReducedMotion() || !hasFinePointer() || !picture) return
      gsap.fromTo(
        picture,
        { yPercent: -3, scale: 1.08 },
        {
          yPercent: 3,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: { trigger: frame.current, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
    },
    { scope: frame, dependencies: [parallax] },
  )
  const t = duration.imageReveal * 1.2

  const clip: Variants = {
    hidden: { clipPath: hiddenClip[from] },
    visible: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: t, delay, ease: ease.cinematic } },
  }
  const settle: Variants = {
    hidden: { scale: 1.14 },
    visible: { scale: 1, transition: { duration: t * 1.4, delay, ease: ease.cinematic } },
  }

  return (
    <m.div
      ref={frame}
      className={cn('relative', className)}
      initial={reduced ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
    >
      <m.div data-reveal variants={clip} className="absolute inset-0 overflow-hidden">
        <m.div data-reveal variants={settle} className="relative h-full w-full">
          {children}
        </m.div>
      </m.div>
    </m.div>
  )
}
