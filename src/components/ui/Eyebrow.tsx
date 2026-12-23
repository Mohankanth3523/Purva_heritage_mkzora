import { m } from 'framer-motion'
import { cn } from '@/lib/cn'
import { ease } from '@/lib/motion'

interface EyebrowProps {
  /** Chapter number, rendered as "01". */
  index?: number
  children: React.ReactNode
  className?: string
}

/** Small uppercase label above headlines: "01 — Rare, by design". */
export function Eyebrow({ index, children, className }: EyebrowProps) {
  return (
    <p className={cn('label flex items-center gap-3 text-gold-700 [[data-tone=dark]_&]:text-gold-400', className)}>
      {index !== undefined && (
        <>
          <span>{String(index).padStart(2, '0')}</span>
          {/* The rule draws itself as the chapter arrives. */}
          <m.span
            aria-hidden
            data-reveal
            className="h-px w-8 origin-left bg-current opacity-60"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, delay: 0.15, ease: ease.cinematic }}
          />
        </>
      )}
      <span>{children}</span>
    </p>
  )
}
