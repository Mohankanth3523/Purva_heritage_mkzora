import { legal } from '@/content/project'
import { cn } from '@/lib/cn'

/** Required on every render: "Artistic impression". */
export function ImpressionCaption({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'pointer-events-none absolute bottom-3 left-4 z-10 text-[0.6875rem] tracking-wide text-stone-300',
        className,
      )}
    >
      {legal.artisticImpression}
    </span>
  )
}
