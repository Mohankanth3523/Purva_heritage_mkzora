import { cn } from '@/lib/cn'

/**
 * "Scroll" label over a hairline with a gold segment travelling down it.
 * Pure CSS (keyframes `scroll-cue` in styles/index.css); stops for reduced motion.
 */
export function ScrollCue({ onClick, className }: { onClick?: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Scroll to explore"
      className={cn('group flex flex-col items-center gap-3 text-ivory-50/80 transition-colors hover:text-gold-400', className)}
    >
      <span className="label text-[0.625rem]">Scroll</span>
      <span aria-hidden className="relative block h-14 w-px overflow-hidden bg-ivory-50/20 md:h-20">
        <span className="absolute inset-x-0 top-0 h-1/2 animate-scroll-cue bg-gold-400" />
      </span>
    </button>
  )
}
