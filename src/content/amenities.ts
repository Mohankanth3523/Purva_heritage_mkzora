/**
 * Amenities: only what the project documents confirm.
 *
 * Sources
 * - Brochure p.18: amenities opener ("The life you choose / The moments that matter").
 * - Brochure pp.19–24: twelve photographed amenities (two per page, titles only).
 * - Brochure p.35: arrival / drop-off render.
 * - Brochure p.11: ~17,000 sq ft clubhouse, 20+ curated amenities, ~76% open space.
 * - Floor plan brochure p.8: site plan legend (12 items).
 * - Floor plan brochure p.9: ground-floor clubhouse plan, amenities list and room sizes.
 * - Lifestyle film: narration subtitles, quoted verbatim (timestamps noted).
 *
 * Room sizes are only attached where the plan labels that exact room.
 */

export type AmenityId =
  | 'business-centre'
  | 'indoor-gym'
  | 'badminton-court'
  | 'temperature-controlled-pool'
  | 'creche'
  | 'multi-purpose-hall'
  | 'mini-soccer-court'
  | 'pickleball-court'
  | 'childrens-play-area'
  | 'outdoor-gym'
  | 'elevated-treedeck'
  | 'paw-park'

export interface Amenity {
  id: AmenityId
  /** Title as printed in the brochure. */
  name: string
  setting: 'Clubhouse' | 'Landscape'
  /** Brochure page of the photograph. */
  page: number
  /** What the plans say about it (size as printed, W × L). */
  detail?: string
  /** A narration line from the lifestyle film, verbatim. */
  line?: string
}

export const amenitiesIntro = {
  kicker: 'Amenities',
  title: 'The life you choose',
  subtitle: 'The moments that matter',
  lead: 'Discover the world of amenities. Crafted for the rare few.',
  source: 'Brochure p.18',
}

export const amenityStats = [
  { value: '~17,000', unit: 'sq ft', label: 'Clubhouse', source: 'Brochure p.11' },
  { value: '20+', label: 'Curated amenities', source: 'Brochure p.11' },
  { value: '~76%', label: 'Open space', source: 'Brochure p.11' },
] as const

export const amenities: Record<AmenityId, Amenity> = {
  'business-centre': {
    id: 'business-centre',
    name: 'Business centre',
    setting: 'Clubhouse',
    page: 19,
    detail: 'Business centre, 70′0″ × 18′3″, on the clubhouse plan.',
    line: '…with spaces that inspire excellence.',
  },
  'indoor-gym': {
    id: 'indoor-gym',
    name: 'Indoor gym',
    setting: 'Clubhouse',
    page: 19,
    detail: 'Gym, 64′3″ × 24′0″, on the clubhouse plan.',
  },
  'badminton-court': {
    id: 'badminton-court',
    name: 'Badminton court',
    setting: 'Clubhouse',
    page: 20,
    detail: 'Badminton court, 55′4″ × 28′10″, on the clubhouse plan, beside a squash court.',
  },
  'temperature-controlled-pool': {
    id: 'temperature-controlled-pool',
    name: 'Temperature controlled pool',
    setting: 'Clubhouse',
    page: 20,
    detail: 'Swimming pool 25′2″ × 43′6″, with a kids’ pool of 22′3″ × 12′9″ alongside.',
    line: 'Soaking in abundance and quiet luxury…',
  },
  creche: {
    id: 'creche',
    name: 'Crèche',
    setting: 'Clubhouse',
    page: 21,
  },
  'multi-purpose-hall': {
    id: 'multi-purpose-hall',
    name: 'Multi-purpose hall',
    setting: 'Clubhouse',
    page: 21,
    detail: 'With a pre-function area and pantry, and a guest entry for the hall.',
    line: '…and indulge in a curated soirée.',
  },
  'mini-soccer-court': {
    id: 'mini-soccer-court',
    name: 'Mini soccer court',
    setting: 'Landscape',
    page: 22,
    detail: 'No. 09 on the site plan.',
    line: 'Inspiring an active lifestyle, that helps the champion in you, thrive.',
  },
  'pickleball-court': {
    id: 'pickleball-court',
    name: 'Pickleball court',
    setting: 'Landscape',
    page: 22,
    detail: 'No. 10 on the site plan.',
  },
  'childrens-play-area': {
    id: 'childrens-play-area',
    name: 'Children’s play area',
    setting: 'Landscape',
    page: 23,
    detail: 'No. 06 on the site plan.',
  },
  'outdoor-gym': {
    id: 'outdoor-gym',
    name: 'Outdoor gym',
    setting: 'Landscape',
    page: 23,
    detail: 'No. 08 on the site plan.',
  },
  'elevated-treedeck': {
    id: 'elevated-treedeck',
    name: 'Elevated treedeck',
    setting: 'Landscape',
    page: 24,
    detail: 'No. 07 on the site plan; the lifestyle film shows it with working pods.',
    line: 'Refresh and rejuvenate as you unwind amidst greenery',
  },
  'paw-park': {
    id: 'paw-park',
    name: 'Paw park',
    setting: 'Landscape',
    page: 24,
    detail: 'The pet zone, No. 05 on the site plan.',
  },
}

/** Lifestyle-film narration used as section epigraphs (verbatim). */
export const filmLines = {
  closing: 'Choose a life that feels just the way you are.',
  signoff: 'Rare. Just like you.',
  source: 'Lifestyle film',
}

/** Floor plan brochure p.9: "Clubhouse amenities", with sizes where the plan labels that room. */
export const clubhouseAmenities: { name: string; size?: string }[] = [
  { name: 'Multi purpose hall' },
  { name: 'Pre function area with pantry' },
  { name: 'Guest entry for hall' },
  { name: 'Cafe lounge' },
  { name: 'Double height reception lobby', size: '30′0″ × 17′8″' },
  { name: 'Reception desk' },
  { name: 'Kids’ activity center', size: '19′7″ × 23′6″' },
  { name: 'Business center', size: '70′0″ × 18′3″' },
  { name: 'Temperature controlled swimming pool', size: '25′2″ × 43′6″' },
  { name: 'Kids’ pool', size: '22′3″ × 12′9″' },
  { name: 'Male & female changing rooms' },
  { name: 'Outdoor court with seating' },
  { name: 'Lift lobby', size: '8′0″ × 16′3″' },
  { name: 'Indoor gymnasium', size: '64′3″ × 24′0″' },
  { name: 'Indoor games room: carrom, table tennis & more', size: '31′0″ × 24′0″' },
  { name: 'Badminton court', size: '55′4″ × 28′10″' },
  { name: 'Squash court', size: '42′2″ × 22′4″' },
]

/**
 * Floor plan brochure p.8 legend. `at` is the marker's position on the full
 * page (0–1); `sitePlanPoint` maps it into the cropped site-plan image.
 */
export const siteLegend: { no: number; name: string; at: [number, number] }[] = [
  { no: 1, name: 'Entry & exit', at: [0.7217, 0.3048] },
  { no: 2, name: 'Driveway', at: [0.6742, 0.3153] },
  { no: 3, name: 'Pathway', at: [0.2165, 0.2709] },
  { no: 4, name: 'Drop off', at: [0.527, 0.2654] },
  { no: 5, name: 'Petzone', at: [0.1729, 0.2888] },
  { no: 6, name: 'Children’s play area', at: [0.1498, 0.5936] },
  { no: 7, name: 'Tree deck', at: [0.2239, 0.665] },
  { no: 8, name: 'Outdoor gym', at: [0.4068, 0.641] },
  { no: 9, name: 'Mini soccer court', at: [0.7648, 0.5831] },
  { no: 10, name: 'Pickleball court', at: [0.8336, 0.5825] },
  { no: 11, name: 'Gallery seating', at: [0.8929, 0.6034] },
  { no: 12, name: 'Bus bay', at: [0.8319, 0.444] },
]

/** Crop applied to the site plan image (page fractions): x 0.06–1, y 0.08–0.76. */
export const sitePlanPoint = ([x, y]: [number, number]) => ({
  left: `${(((x - 0.06) / 0.94) * 100).toFixed(2)}%`,
  top: `${(((y - 0.08) / 0.68) * 100).toFixed(2)}%`,
})
