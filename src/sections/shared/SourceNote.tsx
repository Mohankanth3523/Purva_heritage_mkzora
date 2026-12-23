import { cn } from '@/lib/cn'

/** Small provenance line under factual content, e.g. "Source: Brochure p.11". */
export function SourceNote({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        'text-[0.6875rem] tracking-wide text-stone-500 [[data-tone=dark]_&]:text-stone-300/80',
        className,
      )}
    >
      {children}
    </p>
  )
}
