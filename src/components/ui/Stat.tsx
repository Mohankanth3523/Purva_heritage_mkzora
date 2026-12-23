import { cn } from '@/lib/cn'

interface StatProps {
  value: string
  unit?: string
  label: string
  approx?: boolean
  className?: string
}

/** Large serif figure with an uppercase label beneath (no card, no box). */
export function Stat({ value, unit, label, approx, className }: StatProps) {
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <p className="font-display text-stat font-light">
        {approx && <span className="mr-1 align-top text-h3">~</span>}
        <span>{value}</span>
        {unit && <span className="ml-2 text-h3">{unit}</span>}
      </p>
      <p className="label text-stone-500 [[data-tone=dark]_&]:text-stone-300">{label}</p>
    </div>
  )
}
