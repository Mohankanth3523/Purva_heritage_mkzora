import { m } from 'framer-motion'
import type { ReactNode } from 'react'
import { fadeUp, stagger } from '@/lib/motion'

interface RevealProps {
  children: ReactNode
  className?: string
  /** Stagger direct <RevealItem> children instead of animating as one block. */
  staggerChildren?: number
  as?: 'div' | 'ul' | 'ol'
}

/**
 * Fade + 24px rise, once, when the block enters the viewport.
 * Reduced motion is handled globally by <MotionConfig reducedMotion="user">.
 * The text is in the prerendered HTML (crawlable). The hidden start state is
 * rendered inline, so index.html carries a <noscript> rule on [data-reveal]
 * that forces it visible when JavaScript is unavailable.
 */
export function Reveal({ children, className, staggerChildren, as = 'div' }: RevealProps) {
  const Tag = m[as]
  return (
    <Tag
      data-reveal
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      variants={staggerChildren ? stagger(staggerChildren) : fadeUp}
    >
      {children}
    </Tag>
  )
}

export function RevealItem({
  children,
  className,
  as = 'div',
}: {
  children: ReactNode
  className?: string
  /** 'li' inside a <Reveal as="ul">. */
  as?: 'div' | 'li'
}) {
  const Tag = m[as]
  return (
    <Tag data-reveal className={className} variants={fadeUp}>
      {children}
    </Tag>
  )
}
