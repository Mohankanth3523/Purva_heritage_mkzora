import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion'
import type { ReactNode } from 'react'
import { ease } from '@/lib/motion'

/**
 * LazyMotion + `m` components keep Framer Motion's footprint small.
 * `reducedMotion="user"` disables transform animations for users who ask.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user" transition={{ ease: ease.cinematic }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  )
}
