import { m, type Variants } from 'framer-motion'
import { ease } from '@/lib/motion'
import { cn } from '@/lib/cn'

interface SplitRevealProps {
  text: string
  /** Seconds before the first letter moves. */
  delay?: number
  /** Seconds between letters. */
  step?: number
  className?: string
}

const letter: Variants = {
  hidden: { y: '105%' },
  visible: { y: '0%', transition: { duration: 1.1, ease: ease.cinematic } },
}

/**
 * Letters rise out of a masked line, one after another. Screen readers get the
 * whole word once (the parent heading carries it); the letters are aria-hidden.
 * Driven by the parent's `animate` state ("hidden" → "visible").
 */
export function SplitReveal({ text, delay = 0, step = 0.045, className }: SplitRevealProps) {
  return (
    <m.span
      aria-hidden
      className={cn('flex overflow-hidden pb-[0.08em]', className)}
      variants={{ hidden: {}, visible: { transition: { delayChildren: delay, staggerChildren: step } } }}
    >
      {Array.from(text).map((char, i) => (
        <m.span key={`${char}-${i}`} data-reveal variants={letter} className="inline-block will-change-transform">
          {char === ' ' ? '\u00A0' : char}
        </m.span>
      ))}
    </m.span>
  )
}
