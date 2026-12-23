import type { GalleryItem } from '@/components/gallery'
import type { ShowcaseRoomId } from '@/content/residences'
import { legal } from '@/content/project'
import livingDining from '@/assets/renders/interior-living-dining.jpg?preset=full'
import living from '@/assets/renders/interior-living.jpg?preset=full'
import bedroom from '@/assets/renders/interior-bedroom.jpg?preset=full'
import kitchen from '@/assets/renders/interior-kitchen.jpg?preset=full'
import bath from '@/assets/renders/interior-bath.jpg?preset=full'
import balcony from '@/assets/renders/balcony-sunset.jpg?preset=full'
import { planFor } from './plans'

const render = legal.artisticImpression
const film = 'From the walk-through film · Artistic impression'
const plan = 'Floor plan brochure'
const clip = (room: string) => ({ src: `/media/video/showcase-${room}.mp4`, poster: `/media/video/showcase-${room}.jpg` })

export { livingDining as residencesHeroPicture }

/**
 * Gallery items per room. Only project renders, the project walk-through film
 * and the floor-plan drawings are used. Captions describe what is shown and
 * never name a room the source does not name.
 */
export const roomMedia: Record<ShowcaseRoomId, GalleryItem[]> = {
  living: [
    { id: 'living-dining', kind: 'image', picture: livingDining, alt: 'Living and dining room with a glass dining table and full-height curtains', caption: 'Living & dining', credit: `Brochure p.17 · ${render}`, focus: '45% 55%' },
    { id: 'living-room', kind: 'image', picture: living, alt: 'Living room with sectional sofa and dining beyond', caption: 'The living room', credit: `Brochure p.13 · ${render}`, focus: '50% 60%' },
    { id: 'living-film', kind: 'video', ...clip('living'), alt: 'Walk-through of the living and dining room toward the balcony', caption: 'Living & dining, in motion', credit: film },
  ],
  master: [
    { id: 'master-render', kind: 'image', picture: bedroom, alt: 'Master bedroom with wooden flooring and a lit walk-in wardrobe', caption: 'Master bedroom', credit: `Brochure p.14 · ${render}`, focus: '55% 55%' },
    { id: 'bedroom-film', kind: 'video', ...clip('bedroom'), alt: 'Walk-through of a bedroom with a balcony door', caption: 'A bedroom, in motion', credit: film },
  ],
  bedrooms: [
    { id: 'plan-3bhk-3d', kind: 'image', picture: planFor('3bhk-t1', '3d')!, alt: '3D floor plan of 3 BHK type T1 showing all three bedrooms', caption: '3 BHK · Type T1, in 3D', credit: `${plan} p.25`, contain: true },
    { id: 'plan-3bhk-2d', kind: 'image', picture: planFor('3bhk-t1', '2d')!, alt: 'Floor plan of 3 BHK type T1 with Bedroom 1 and Bedroom 2 dimensions', caption: '3 BHK · Type T1, plan', credit: `${plan} p.24`, contain: true },
    { id: 'plan-2bhk-3d', kind: 'image', picture: planFor('2bhk-t1', '3d')!, alt: '3D floor plan of 2 BHK type T1', caption: '2 BHK · Type T1, in 3D', credit: `${plan} p.21`, contain: true },
  ],
  kitchen: [
    { id: 'kitchen-render', kind: 'image', picture: kitchen, alt: 'Kitchen with a long counter, under-cabinet lighting and a window', caption: 'Kitchen', credit: `Brochure p.16 · ${render}`, focus: '40% 55%' },
    { id: 'kitchen-film', kind: 'video', ...clip('kitchen'), alt: 'Walk-through of the kitchen, from the hob to the window', caption: 'The kitchen, in motion', credit: film },
  ],
  bath: [
    { id: 'bath-render', kind: 'image', picture: bath, alt: 'Master bath with stone walls, rain shower and glass partition', caption: 'Master bath', credit: `Brochure p.15 · ${render}`, focus: '50% 60%' },
    { id: 'bath-film', kind: 'video', ...clip('bath'), alt: 'Walk-through of the master bath and bathtub', caption: 'Master bath, in motion', credit: film },
  ],
  balcony: [
    { id: 'balcony-render', kind: 'image', picture: balcony, alt: 'Tower balconies at sunset with residents and planters', caption: 'Balconies at dusk', credit: `Floor plan brochure p.7 · ${render}`, focus: '72% 50%' },
    { id: 'balcony-film', kind: 'video', ...clip('balcony'), alt: 'Walk-through out to a balcony, then the balcony seen from outside at night', caption: 'Out to the balcony', credit: film },
  ],
}
