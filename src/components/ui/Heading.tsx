import { m, type Variants } from 'framer-motion'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'
import { ease } from '@/lib/motion'

type Level = 1 | 2 | 3
type Size = 'display' | 'h1' | 'h2' | 'h3'

interface HeadingProps extends ComponentPropsWithoutRef<'h2'> {
  /** Semantic level (document outline). */
  level?: Level
  /** Visual size, independent of level. */
  size?: Size
  /** Skip the word-by-word entrance. */
  still?: boolean
}

const sizeClass: Record<Size, string> = {
  display: 'text-display font-light tracking-[-0.01em]',
  h1: 'text-h1 font-normal',
  h2: 'text-h2 font-normal',
  h3: 'text-h3 font-normal',
}

const line: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } } }
const word: Variants = {
  hidden: { y: '110%' },
  visible: { y: '0%', transition: { duration: 1.1, ease: ease.cinematic } },
}

/**
 * Serif heading. Plain-text headings enter word by word, each word rising out
 * of its own mask, once, as the heading scrolls into view. Transform-only, so
 * nothing reflows; the words stay real text (spaces between them are text
 * nodes), so crawlers and screen readers read the heading normally.
 * Reduced motion: MotionConfig skips the transforms and the words just appear.
 */
export function Heading({ level = 2, size = 'h1', still, className, children, ...props }: HeadingProps) {
  const Tag = `h${level}` as const
  const classes = cn('font-display text-balance', sizeClass[size], className)

  if (still || typeof children !== 'string') {
    return (
      <Tag className={classes} {...props}>
        {children}
      </Tag>
    )
  }

  const words = children.split(' ')
  return (
    <Tag className={classes} {...props}>
      <m.span initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.6 }} variants={line}>
        {words.map((w, i) => (
          <span key={i}>
            {/* Mask with room for descenders; the negative margin keeps line height unchanged. */}
            <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
              <m.span data-reveal variants={word} className="inline-block">
                {w}
              </m.span>
            </span>
            {i < words.length - 1 && ' '}
          </span>
        ))}
      </m.span>
    </Tag>
  )
}
