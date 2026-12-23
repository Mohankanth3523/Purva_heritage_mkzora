/**
 * Copy for the homepage introduction chapters (01–05).
 *
 * Every string is quoted from the project documents; `source` records where.
 *   Brochure    = "Purva Heritage Brcohure.pdf"
 *   Floor plans = "Purva Heritage Floor Plan Brochure copy.pdf"
 *   Fact sheet  = "Details.txt"
 * Do not paraphrase into new claims. Do not add distances, awards or features.
 */
import { project } from './project'
import { units, type Configuration } from './units'

export type Source = string

/* ── 01 Introduction + architectural concept ───────────────────────────── */

export const introduction = {
  title: 'Rarity, at a glance',
  lead: 'A boutique high-rise of timeless elegance, home to only a few, by design.',
  body: 'An exclusive collection of 2 & 3 bed residences, each one a quiet expression of considered living. A life of ease, held gently in place by architecture that asks nothing of you - except to arrive.',
  source: 'Brochure p.10',
} as const

/** Concept principles: the brochure's ideas, each backed by a printed figure. */
export const concept = {
  title: 'Architectural concept',
  statement: 'Thoughtfully designed for abundant light, fresh air & complete privacy.',
  statementSource: 'Fact sheet',
  principles: [
    {
      title: 'One boutique tower',
      body: 'A single high-rise of G + 19 floors on a 1.68-acre site.',
      source: 'Brochure p.11',
    },
    {
      title: 'Home to only a few',
      body: '148 residences in all: 7 homes on the first floor, 8 on floors 2 to 18 and 5 on the nineteenth.',
      source: 'Brochure p.11 · Floor plans pp.11–19',
    },
    {
      title: 'Room to breathe',
      body: 'Around 76% of the site is open space, with a tree deck, paw park, children’s play area, outdoor gym and sports courts.',
      source: 'Brochure pp.9, 11',
    },
    {
      title: 'Light and air',
      body: 'Floor-to-ceiling windows, with permeable paving, preserved topsoil and one tree planted for every two homes.',
      source: 'Brochure pp.30–34',
    },
  ],
} as const

/* ── 02 Highlights ─────────────────────────────────────────────────────── */

export const highlights = {
  title: 'The measure of true rarity',
  source: 'Brochure p.11',
  /** Numeric part animates; `prefix`/`suffix` are static. */
  stats: [
    { to: 1.68, decimals: 2, suffix: '', label: 'Acres development' },
    { to: 148, label: 'Rare residences' },
    { to: 20, label: 'Levels · G + 19 floors' },
    { to: 76, prefix: '~', suffix: '%', label: 'Open space' },
    { to: 17000, prefix: '~', unit: 'sq ft', label: 'Expansive clubhouse' },
    { to: 20, suffix: '+', label: 'Curated amenities' },
  ],
} as const

/* ── 03 Location ───────────────────────────────────────────────────────── */

export const location = {
  title: 'The gem of Hosur Road',
  body: [
    'Set in Kudlu Gate, along the thriving Hosur Road corridor, this is where life finds its place between movement and stillness.',
    'Moments from Silk Board and Electronic City, with HSR Layout and Koramangala close at hand, and doorstep access to the Kudlu Gate Metro Station, NH-44, Outer Ring Road, and Sarjapur Road, this is a location that places Bengaluru’s most sought-after corridors and established neighbourhoods effortlessly within your reach.',
  ],
  source: 'Brochure p.6',
  /** Brochure p.7 and floor plans pp.4–5. Metro distance conflicts (10 m / 100 m), so no figure is shown. */
  categories: [
    {
      id: 'commute',
      tab: 'Commute',
      label: 'Commute & connectivity',
      places: [
        { name: 'Kudlu Gate Metro Station', distance: 'Doorstep' },
        { name: 'Kudlu Gate Bus Stop', distance: '1.0 km' },
        { name: 'Silk Board Junction', distance: '3.6 km' },
        { name: 'NICE Road New Toll', distance: '6.5 km' },
        { name: 'Intermediate Ring Road', distance: '7.0 km' },
      ],
    },
    {
      id: 'work',
      tab: 'IT parks',
      label: 'IT parks',
      places: [
        { name: 'Ozone Manay Technology Park', distance: '170 m' },
        { name: 'AMR Tech Park', distance: '1.7 km' },
        { name: 'Toshiba Software', distance: '5.8 km' },
        { name: 'Infosys Limited', distance: '7.0 km' },
        { name: 'Golf Links Business Park', distance: '11.5 km' },
        { name: 'Bagmane Tech Park', distance: '17.0 km' },
      ],
    },
    {
      id: 'schools',
      tab: 'Schools',
      label: 'Schools & colleges',
      places: [
        { name: 'Dayananda Sagar University', distance: '1.4 km' },
        { name: 'MS Dhoni Global School', distance: '2.3 km' },
        { name: 'Sri Chaitanya School', distance: '3.2 km' },
        { name: 'Francis School', distance: '4.3 km' },
        { name: 'Cambridge Public School', distance: '4.7 km' },
        { name: 'National Public School', distance: '5.2 km' },
        { name: 'PES University Electronic City', distance: '5.2 km' },
        { name: 'Jain University', distance: '7.0 km' },
        { name: 'Christ University', distance: '7.6 km' },
      ],
    },
    {
      id: 'health',
      tab: 'Hospitals',
      label: 'Hospitals',
      places: [
        { name: 'Prashanth Hospital', distance: '2.0 km' },
        { name: 'OliveCare Wellness & Diagnostics', distance: '3.0 km' },
        { name: 'Narayana Hospital', distance: '3.4 km' },
        { name: 'Marvel Multi Speciality Hospital', distance: '5.5 km' },
        { name: 'Anuragha Multi Speciality Clinic', distance: '5.8 km' },
        { name: 'Jayadeva Hospital Bengaluru', distance: '6.7 km' },
        { name: 'Apollo Cradle & Children’s Hospital', distance: '7.0 km' },
        { name: 'KIMS Hospital & Research Centre', distance: '11.0 km' },
      ],
    },
    {
      id: 'leisure',
      tab: 'Entertainment',
      label: 'Entertainment',
      places: [
        { name: 'Nexus Mall Koramangala', distance: '6.5 km' },
        { name: 'Royal Meenakshi Mall', distance: '6.9 km' },
        { name: 'Gopalan Innovation Mall', distance: '7.0 km' },
        { name: 'M5 Mall E City', distance: '8.0 km' },
        { name: 'UB City', distance: '12.0 km' },
        { name: 'Forum South Mall', distance: '12.0 km' },
      ],
    },
  ],
  categoriesSource: 'Brochure p.7',
} as const

/* ── 04 Specifications (Brochure pp.13–16) ─────────────────────────────── */

export const specifications = {
  title: 'Rare homes, rarer features',
  rooms: [
    {
      id: 'living',
      name: 'Living room',
      kicker: 'The centrepiece of everyday life',
      features: [
        { name: 'Integrated Home Automation', note: 'Lighting, climate and curtains, thoughtfully connected.' },
        { name: 'Voice Assistant', note: 'Control that responds naturally.' },
        { name: 'Video Door Phone', note: 'A discreet layer of reassurance.' },
      ],
      closing: 'Intelligent comfort, beautifully integrated.',
      source: 'Brochure p.13',
    },
    {
      id: 'bedroom',
      name: 'Master bedroom',
      kicker: 'A private sanctuary',
      features: [
        { name: 'Laminated Wooden Flooring', note: 'Warmth beneath every step.' },
        { name: 'VRV / VRF Air Conditioning', note: 'Climate, perfectly composed.' },
        { name: 'Walk-in Wardrobe', note: 'Designed around daily rituals.' },
      ],
      closing: 'Rest, uninterrupted.',
      source: 'Brochure p.14',
    },
    {
      id: 'bath',
      name: 'Master bath',
      kicker: 'Designed for downtime',
      features: [
        { name: 'The Soak Ritual', note: 'Full-sized bathtub*, for days that deserve a leisurely soak.' },
        { name: 'Rainfall, Reserved', note: 'Rain showers that complement the weather outside.' },
        { name: 'The Clear Divide', note: 'Toughened glass partition, for a seamless enclosure.' },
      ],
      closing: 'Rare homes, rarer features.',
      footnote: '*Standard for 3 BHK residences.',
      source: 'Brochure p.15',
    },
    {
      id: 'kitchen',
      name: 'Kitchen',
      kicker: 'Crafted for effortless preparation',
      features: [
        { name: 'Smoke + Gas Leak Detectors', note: 'Enhanced safety for complete peace of mind.' },
        { name: 'Ergonomic Layout', note: 'Designed for an intuitive cooking experience.' },
        { name: 'Intelligent Airflow', note: 'Creating a kitchen that feels as fresh as it looks.' },
      ],
      closing: 'Safety. Efficiency. Elegance.',
      source: 'Brochure p.16',
    },
  ],
} as const

export type RoomId = (typeof specifications.rooms)[number]['id']

/* ── 05 Verified project information ───────────────────────────────────── */

const round = (n: number) => Math.round(n).toLocaleString('en-IN')

function sizeRange(config: Configuration) {
  const list = units.filter((u) => u.config === config)
  const sba = list.map((u) => u.superBuiltUp)
  const carpet = list.map((u) => u.reraCarpet)
  return {
    layouts: list.length,
    homes: list.reduce((sum, u) => sum + u.homes, 0),
    superBuiltUp: `${round(Math.min(...sba))} – ${round(Math.max(...sba))} sq ft`,
    reraCarpet: `${round(Math.min(...carpet))} – ${round(Math.max(...carpet))} sq ft`,
  }
}

const two = sizeRange('2 BHK')
const three = sizeRange('3 BHK')

export const factSheet: { label: string; value: string; detail?: string; source: Source; compact?: boolean }[] = [
  { label: 'Project', value: `${project.name} by ${project.developer}`, source: 'Brochure pp.1, 36' },
  { label: 'Address', value: 'Hosur Road, Kudlu Gate, Bengaluru', source: 'Brochure p.36' },
  { label: 'RERA registration', value: project.rera.number, detail: 'rera.karnataka.gov.in', source: 'Brochure p.36', compact: true },
  { label: 'Land parcel', value: '1.68 acres', source: 'Brochure p.11' },
  { label: 'Tower', value: 'Single tower, G + 19 floors', source: 'Brochure p.11' },
  { label: 'Residences', value: '148 homes', detail: '2 & 3 BHK', source: 'Brochure pp.10–11' },
  { label: 'Homes per floor', value: '7 · 8 · 5', detail: 'Floor 1 · floors 2–18 · floor 19', source: 'Floor plans pp.11–19' },
  {
    label: '2 BHK',
    value: two.superBuiltUp,
    detail: `Super built-up · RERA carpet ${two.reraCarpet} · ${two.layouts} layouts, ${two.homes} homes`,
    source: 'Floor plans pp.11–23',
  },
  {
    label: '3 BHK',
    value: three.superBuiltUp,
    detail: `Super built-up · RERA carpet ${three.reraCarpet} · ${three.layouts} layouts, ${three.homes} homes`,
    source: 'Floor plans pp.11–35',
  },
  { label: 'Open space', value: '~76%', source: 'Brochure p.11' },
  { label: 'Clubhouse', value: '~17,000 sq ft', detail: 'Ground floor', source: 'Brochure p.11 · Floor plans p.9' },
  { label: 'Amenities', value: '20+', source: 'Brochure p.11' },
  { label: 'Status', value: project.status, source: 'Fact sheet' },
]

export const factSheetNotes = [
  'Super built-up area excludes private terrace. Floor-1 and floor-2 variants carry an additional private terrace.',
  'Floor plans are in accordance with the last approved sanctioned plan and may be subject to change mandated by governmental authorities and/or applicable law.',
] as const
