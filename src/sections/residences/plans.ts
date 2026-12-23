import type { Picture } from '@/types/picture'

/**
 * Floor plan drawings (Floor Plan Brochure pp.20–35), flattened to white JPEG.
 * Keyed "<unit id>-2d" / "<unit id>-3d", e.g. "3bhk-t4-3d".
 */
const modules = import.meta.glob<Picture>('/src/assets/plans/*.jpg', {
  eager: true,
  query: { preset: 'plan' },
  import: 'default',
})

export const planPictures: Record<string, Picture> = Object.fromEntries(
  Object.entries(modules).map(([path, picture]) => [path.split('/').pop()!.replace('.jpg', ''), picture]),
)

export const planFor = (unitId: string, view: '2d' | '3d'): Picture | undefined => planPictures[`${unitId}-${view}`]
