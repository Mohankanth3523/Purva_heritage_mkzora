import { Suspense, type ComponentType, type LazyExoticComponent, type ReactNode } from 'react'
import { useInViewOnce } from '@/hooks/useInViewOnce'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/cn'

interface LazySceneProps {
  scene: LazyExoticComponent<ComponentType>
  /** Static fallback (e.g. a render) shown on the server, before load, and with reduced motion. */
  fallback: ReactNode
  className?: string
  /** Skip 3D entirely when the user prefers reduced motion. Default true. */
  respectReducedMotion?: boolean
}

/**
 * Policy: use 3D only where it adds real value (e.g. a site-massing or
 * floor-plate explorer). Never in the hero, never as decoration.
 * The scene's JS (and Three.js) is fetched only when the block nears the viewport.
 */
export function LazyScene({ scene: Scene, fallback, className, respectReducedMotion = true }: LazySceneProps) {
  const { ref, inView } = useInViewOnce<HTMLDivElement>('400px')
  const reduceMotion = usePrefersReducedMotion()
  const enabled = inView && !(respectReducedMotion && reduceMotion)

  return (
    <div ref={ref} className={cn('relative', className)}>
      {enabled ? <Suspense fallback={fallback}><Scene /></Suspense> : fallback}
    </div>
  )
}
