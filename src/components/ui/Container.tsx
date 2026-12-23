import type { ComponentPropsWithoutRef, ElementType } from 'react'
import { cn } from '@/lib/cn'

type ContainerProps<T extends ElementType> = {
  as?: T
  /** Apply the 4/8/12-column editorial grid to children. */
  grid?: boolean
} & ComponentPropsWithoutRef<T>

/** Max 1440px content width with the site's outer margins. */
export function Container<T extends ElementType = 'div'>({
  as,
  grid,
  className,
  ...props
}: ContainerProps<T>) {
  const Tag = as ?? 'div'
  return (
    <Tag
      className={cn(
        'mx-auto w-full max-w-site px-6 md:px-12 xl:px-30',
        grid && 'grid-editorial',
        className,
      )}
      {...props}
    />
  )
}
