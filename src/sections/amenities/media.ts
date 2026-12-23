import type { GalleryItem } from '@/components/gallery'
import { legal } from '@/content/project'
import { amenities, type AmenityId } from '@/content/amenities'
import type { Picture } from '@/types/picture'
import arrival from '@/assets/amenities/arrival.jpg?preset=hero'
import clubhousePlan from '@/assets/amenities/clubhouse-plan.jpg?preset=plan'
import sitePlan from '@/assets/amenities/site-plan.jpg?preset=plan'

/** Brochure pp.19–24 renders, cropped clear of their printed titles. */
const pictures = import.meta.glob<Picture>(['/src/assets/amenities/*.jpg', '!**/arrival.jpg', '!**/*-plan.jpg'], {
  eager: true,
  query: { preset: 'amenity' },
  import: 'default',
})

export const amenityPicture = (id: AmenityId): Picture => pictures[`/src/assets/amenities/${id}.jpg`]

/** object-position for cover crops, so faces and the subject stay in frame. */
export const amenityFocus: Partial<Record<AmenityId, string>> = {
  'badminton-court': '50% 60%',
  'mini-soccer-court': '65% 55%',
  'outdoor-gym': '45% 50%',
  'paw-park': '55% 65%',
  'temperature-controlled-pool': '50% 70%',
  'elevated-treedeck': '40% 55%',
}

export const amenityAlt = (id: AmenityId) => `${amenities[id].name} at Purva Heritage`

export const amenityCredit = (id: AmenityId) => `Brochure p.${amenities[id].page} · ${legal.artisticImpression}`

export const toGalleryItems = (ids: AmenityId[]): GalleryItem[] =>
  ids.map((id) => ({
    id,
    kind: 'image',
    picture: amenityPicture(id),
    alt: amenityAlt(id),
    caption: amenities[id].name,
    credit: amenityCredit(id),
  }))

export { arrival as arrivalPicture, clubhousePlan as clubhousePlanPicture, sitePlan as sitePlanPicture }
