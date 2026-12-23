import { cn } from '@/lib/cn'

/**
 * Typeset stand-in for the PURVA HERITAGE wordmark (bold serif over light sans),
 * used until the official vector logo is supplied. Swap for the SVG then.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex flex-col items-start leading-none', className)}>
      <span className="font-display text-[1.375rem] font-normal tracking-[0.06em]">PURVA</span>
      <span className="mt-0.5 font-sans text-[0.6875rem] font-light tracking-[0.42em]">HERITAGE</span>
    </span>
  )
}
