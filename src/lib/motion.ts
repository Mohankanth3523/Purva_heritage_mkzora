/** Motion tokens — mirror the "Motion and interaction rules" table. */
import type { Transition, Variants } from 'framer-motion'

export const ease = {
  cinematic: [0.22, 1, 0.36, 1] as const,
  soft: [0.45, 0, 0.55, 1] as const,
}

export const duration = {
  hover: 0.25,
  crossfade: 0.7,
  reveal: 0.7,
  imageReveal: 1.1,
  countUp: 1.2,
  page: 0.5,
}

export const revealTransition: Transition = { duration: duration.reveal, ease: ease.cinematic }

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: revealTransition },
}

export const stagger = (step = 0.08): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: step } },
})
