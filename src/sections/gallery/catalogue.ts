import type { GalleryItem } from '@/components/gallery'
import { amenities, type AmenityId } from '@/content/amenities'
import { legal } from '@/content/project'
import { amenityPicture } from '@/sections/amenities/media'
import type { Picture } from '@/types/picture'
import towerDusk from '@/assets/details/tower-dusk-portrait.jpg?preset=full'
import aerialNight from '@/assets/renders/aerial-night.jpg?preset=full'
import arrival from '@/assets/amenities/arrival.jpg?preset=full'
import balcony from '@/assets/renders/balcony-sunset.jpg?preset=full'
import crown from '@/assets/details/facade-crown.jpg?preset=amenity'
import canopy from '@/assets/details/arrival-canopy.jpg?preset=amenity'
import sitePlan from '@/assets/amenities/site-plan.jpg?preset=plan'
import clubhousePlan from '@/assets/amenities/clubhouse-plan.jpg?preset=plan'
import living from '@/assets/renders/interior-living.jpg?preset=full'
import livingDining from '@/assets/renders/interior-living-dining.jpg?preset=full'
import bedroom from '@/assets/renders/interior-bedroom.jpg?preset=full'
import bath from '@/assets/renders/interior-bath.jpg?preset=full'
import kitchen from '@/assets/renders/interior-kitchen.jpg?preset=full'

export type Category = 'exteriors' | 'interiors' | 'amenities' | 'architecture' | 'films'

export const categories: { id: Category; label: string }[] = [
  { id: 'exteriors', label: 'Exteriors' },
  { id: 'interiors', label: 'Interiors' },
  { id: 'amenities', label: 'Amenities' },
  { id: 'architecture', label: 'Architectural details' },
  { id: 'films', label: 'Films' },
]

export interface Entry {
  category: Category
  item: GalleryItem
  /** Tile width ÷ height, so the grid reserves space before images load. */
  ratio: number
  /** Featured tiles span two columns on wide screens. */
  wide?: boolean
}

const ai = legal.artisticImpression
const ratioOf = (p: Picture) => p.img.w / p.img.h

const image = (
  category: Category,
  id: string,
  picture: Picture,
  caption: string,
  credit: string,
  alt: string,
  extra: Partial<Entry> & { contain?: boolean } = {},
): Entry => ({
  category,
  ratio: ratioOf(picture),
  wide: extra.wide,
  item: { id, kind: 'image', picture, caption, credit, alt, contain: extra.contain },
})

const amenity = (id: AmenityId): Entry =>
  image('amenities', `amenity-${id}`, amenityPicture(id), amenities[id].name, `Brochure p.${amenities[id].page} · ${ai}`, `${amenities[id].name} at Purva Heritage`)

const film = (id: string, caption: string, duration: string, credit: string, alt: string, mobile?: boolean): Entry => ({
  category: 'films',
  ratio: 16 / 9,
  item: {
    id: `film-${id}`,
    kind: 'video',
    film: true,
    src: `/media/video/${id}.mp4`,
    srcMobile: mobile ? `/media/video/${id}-960.mp4` : undefined,
    poster: `/media/video/${id}-poster.jpg`,
    caption,
    duration,
    credit,
    alt,
  },
})

/** Everything in the gallery, in reading order. Only project-supplied media. */
export const catalogue: Entry[] = [
  // Exteriors
  image('exteriors', 'tower-dusk', towerDusk, 'The tower at dusk', `Floor plan brochure p.1 (cropped) · ${ai}`, 'Purva Heritage tower at dusk beside Hosur Road', { wide: true }),
  image('exteriors', 'aerial-night', aerialNight, 'From above, by night', `Brochure p.11 · ${ai}`, 'Aerial view of the lit tower and its grounds at night'),
  image('exteriors', 'arrival', arrival, 'The arrival court', `Brochure p.35 · ${ai}`, 'Entrance, drop-off canopy and arrival court at dusk', { wide: true }),

  // Interiors
  image('interiors', 'living-dining', livingDining, 'Living & dining', `Brochure p.17 · ${ai}`, 'Living and dining room with a pendant light over the table', { wide: true }),
  image('interiors', 'living', living, 'Living room', `Brochure p.13 · ${ai}`, 'Living room with a sectional sofa and a low table'),
  image('interiors', 'master-bedroom', bedroom, 'Master bedroom', `Brochure p.14 · ${ai}`, 'Master bedroom with walk-in wardrobe'),
  image('interiors', 'master-bath', bath, 'Master bath', `Brochure p.15 · ${ai}`, 'Master bathroom with glass shower'),
  image('interiors', 'kitchen', kitchen, 'Kitchen', `Brochure p.16 · ${ai}`, 'Kitchen with a long counter and a window'),

  // Amenities (brochure pp.19–24)
  amenity('temperature-controlled-pool'),
  amenity('elevated-treedeck'),
  amenity('business-centre'),
  amenity('indoor-gym'),
  amenity('badminton-court'),
  amenity('creche'),
  amenity('multi-purpose-hall'),
  amenity('mini-soccer-court'),
  amenity('pickleball-court'),
  amenity('childrens-play-area'),
  amenity('outdoor-gym'),
  amenity('paw-park'),

  // Architectural details
  image('architecture', 'facade-crown', crown, 'The crown', `Detail of floor plan brochure p.1 · ${ai}`, 'Upper floors of the tower: brick-red fins, balconies and the roof edge'),
  image('architecture', 'balconies', balcony, 'Balconies at sunset', `Floor plan brochure p.7 · ${ai}`, 'Stacked balconies on the facade at sunset', { wide: true }),
  image('architecture', 'arrival-canopy', canopy, 'The entrance canopy', `Detail of brochure p.35 · ${ai}`, 'Cantilevered entrance canopy with a planted ledge'),
  image('architecture', 'site-plan', sitePlan, 'Site plan', `Floor plan brochure p.8 · ${ai}`, 'Site plan with numbered landscape amenities', { wide: true }),
  image('architecture', 'clubhouse-plan', clubhousePlan, 'Ground floor clubhouse', 'Floor plan brochure p.9 · Indicative', 'Ground floor clubhouse plan with room names and sizes', { wide: true }),

  // Films
  film('location-film', 'Location film', '4:14', 'Purva Heritage location film · with sound', 'Purva Heritage location film', true),
  film('walkthrough', 'Walk-through film', '3:11', `Walk-through film · with sound · ${ai}`, 'Walk-through of a Purva Heritage home'),
  film('lifestyle', 'Lifestyle film', '2:48', `Lifestyle film · with sound · ${ai}`, 'Purva Heritage lifestyle film'),
  film('sustainability', 'Sustainability film', '3:53', `Sustainability film · with sound · ${ai}`, 'Purva Heritage sustainability film'),
]
