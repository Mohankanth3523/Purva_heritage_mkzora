import { lazy, type ComponentType } from 'react'

/**
 * Declare scenes at module level so the lazy component is created once:
 *   const MassingScene = defineScene(() => import('./scenes/MassingScene'))
 *   <LazyScene scene={MassingScene} fallback={<ResponsiveImage ... />} />
 */
export const defineScene = (load: () => Promise<{ default: ComponentType }>) => lazy(load)
