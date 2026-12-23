import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

export type Tone = 'dark' | 'light'

interface SectionProps extends ComponentPropsWithoutRef<'section'> {
  tone?: Tone
  /** Removes vertical padding, for full-bleed image bands. */
  bleed?: boolean
}

/**
 * A homepage chapter. Alternating tones create the light/dark rhythm.
 * Give every chapter an `id` so the nav and chapter index can link to it,
 * and an `aria-labelledby` pointing at its heading.
 */
export function Section({ tone = 'light', bleed, className, ...props }: SectionProps) {
  return (
    <section
      data-tone={tone}
      className={cn(
        'relative isolate',
        tone === 'dark' ? 'bg-charcoal-900 text-ivory-50' : 'bg-ivory-50 text-charcoal-900',
        !bleed && 'py-section',
        className,
      )}
      {...props}
    />
  )
}
