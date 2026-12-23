import { animate, useInView } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { duration, ease } from '@/lib/motion'

interface CountUpProps {
  to: number
  decimals?: number
  className?: string
}

const format = (n: number, decimals: number) =>
  n.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

/**
 * Counts from zero to `to` once, when scrolled into view.
 * The final figure is what the server renders, so crawlers, no-JS and
 * reduced-motion visitors always read the real number.
 */
export function CountUp({ to, decimals = 0, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced) {
      el.textContent = format(to, decimals)
      return
    }
    // Wait at zero (off-screen) so the count never visibly jumps back.
    if (!inView) {
      el.textContent = format(0, decimals)
      return
    }
    const controls = animate(0, to, {
      duration: duration.countUp * 1.4,
      ease: ease.cinematic,
      onUpdate: (v) => {
        el.textContent = format(v, decimals)
      },
    })
    return () => controls.stop()
  }, [inView, reduced, to, decimals])

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {format(to, decimals)}
    </span>
  )
}
