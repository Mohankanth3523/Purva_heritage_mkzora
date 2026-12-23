/**
 * Residences showcase content.
 *
 * Room dimensions are transcribed from the 2D plan drawings in the Floor Plan
 * Brochure (pp.20, 22, 24, 26, 28, 30, 32, 34) exactly as printed (W × L, feet
 * and inches). 2 BHK T3 has no plan drawing in the brochure, so it has no room
 * schedule. Room copy is quoted from the Brochure (pp.13–16).
 */
import { specifications } from './introduction'
import type { UnitType } from './units'

export type RoomKey =
  | 'living'
  | 'dining'
  | 'kitchen'
  | 'master'
  | 'wardrobe'
  | 'bed1'
  | 'bed2'
  | 'masterBath'
  | 'bath2'
  | 'bath3'
  | 'balcony1'
  | 'balcony2'
  | 'foyer'

export interface RoomDim {
  key: RoomKey
  /** Label as printed on the plan. */
  label: string
  size: string
}

const r = (key: RoomKey, label: string, size: string): RoomDim => ({ key, label, size })

/** Room schedules by unit id (see units.ts). Labels follow the drawing. */
export const roomSchedules: Partial<Record<UnitType['id'], RoomDim[]>> = {
  '2bhk-t1': [
    r('living', 'Living', '11′0″ × 12′4″'),
    r('dining', 'Dining', '8′0″ × 12′10″'),
    r('kitchen', 'Kitchen / Utility', '8′0″ × 12′0″'),
    r('master', 'Master bedroom', '11′0″ × 12′4″'),
    r('bed1', 'Bedroom 1', '10′0″ × 12′0″'),
    r('masterBath', 'A. Toilet', '8′0″ × 5′0″'),
    r('bath2', 'C. Toilet', '5′0″ × 8′8″'),
    r('balcony1', 'Balcony', '11′0″ × 4′0″'),
    r('balcony2', 'Balcony', '11′0″ × 4′0″'),
    r('foyer', 'Foyer', '5′0″ × 4′8″'),
  ],
  '2bhk-t2': [
    r('living', 'Living', '11′0″ × 13′0″'),
    r('dining', 'Dining', '8′0″ × 12′2″'),
    r('kitchen', 'Kitchen / Utility', '8′0″ × 12′0″'),
    r('master', 'Master bedroom', '11′0″ × 13′0″'),
    r('bed1', 'Bedroom 1', '10′0″ × 12′0″'),
    r('masterBath', 'A. Toilet', '8′0″ × 5′0″'),
    r('bath2', 'C. Toilet', '5′0″ × 8′0″'),
    r('balcony1', 'Balcony', '11′0″ × 4′0″'),
    r('balcony2', 'Balcony', '11′0″ × 4′0″'),
    r('foyer', 'Foyer', '5′0″ × 4′0″'),
  ],
  '3bhk-t1': [
    r('living', 'Living / Dining', '21′0″ × 14′0″'),
    r('kitchen', 'Kitchen / Utility', '13′11″ × 8′0″'),
    r('master', 'Master bedroom', '12′0″ × 13′0″'),
    r('wardrobe', 'Walk-in wardrobe', '5′0″ × 8′7″'),
    r('bed1', 'Bedroom 1', '10′0″ × 12′0″'),
    r('bed2', 'Bedroom 2', '11′0″ × 12′0″'),
    r('masterBath', 'A. Toilet (master)', '10′0″ × 8′0″'),
    r('bath2', 'A. Toilet', '5′0″ × 8′0″'),
    r('bath3', 'C. Toilet', '8′0″ × 5′0″'),
    r('balcony1', 'Balcony', '21′0″ × 4′0″'),
    r('balcony2', 'Balcony', '12′0″ × 4′0″'),
    r('foyer', 'Foyer', '5′0″ × 6′8″'),
  ],
  '3bhk-t2': [
    r('living', 'Living / Dining', '21′0″ × 14′0″'),
    r('kitchen', 'Kitchen / Utility', '8′6″ × 13′7″'),
    r('master', 'Master bedroom', '12′0″ × 13′0″'),
    r('wardrobe', 'Walk-in wardrobe', '5′0″ × 8′7″'),
    r('bed1', 'Bedroom 1', '10′0″ × 12′0″'),
    r('bed2', 'Bedroom 2', '11′0″ × 12′0″'),
    r('masterBath', 'A. Toilet (master)', '10′0″ × 8′0″'),
    r('bath2', 'A. Toilet', '5′0″ × 8′0″'),
    r('bath3', 'C. Toilet', '5′0″ × 8′0″'),
    r('balcony1', 'Balcony', '21′0″ × 4′0″'),
    r('balcony2', 'Balcony', '12′0″ × 4′0″'),
    r('foyer', 'Foyer', '5′0″ × 8′7″'),
  ],
  '3bhk-t3': [
    r('living', 'Living / Dining', '21′0″ × 14′0″'),
    r('kitchen', 'Kitchen / Utility', '14′0″ × 8′0″'),
    r('master', 'Master bedroom', '12′0″ × 13′0″'),
    r('wardrobe', 'Walk-in wardrobe', '5′5″ × 8′7″'),
    r('bed1', 'Bedroom 1', '10′0″ × 12′0″'),
    r('bed2', 'Bedroom 2', '11′0″ × 12′0″'),
    r('masterBath', 'A. Toilet (master)', '10′0″ × 8′0″'),
    r('bath2', 'A. Toilet', '5′0″ × 8′0″'),
    r('bath3', 'C. Toilet', '5′0″ × 8′0″'),
    r('balcony1', 'Balcony', '21′0″ × 4′0″'),
    r('balcony2', 'Balcony', '7′6″ × 4′0″'),
    r('foyer', 'Foyer', '5′0″ × 8′7″'),
  ],
  '3bhk-t4': [
    r('living', 'Living / Dining', '21′0″ × 14′0″'),
    r('kitchen', 'Kitchen / Utility', '8′0″ × 14′7″'),
    r('master', 'Master bedroom', '12′11″ × 13′0″'),
    r('wardrobe', 'Walk-in wardrobe', '8′11″ × 5′7″'),
    r('bed1', 'Bedroom 1', '12′0″ × 10′3″'),
    r('bed2', 'Bedroom 2', '11′0″ × 11′0″'),
    r('masterBath', 'A. Toilet (master)', '10′0″ × 8′0″'),
    r('bath2', 'A. Toilet', '8′0″ × 5′0″'),
    r('bath3', 'C. Toilet', '8′0″ × 5′0″'),
    r('balcony1', 'Balcony', '21′0″ × 4′0″'),
    r('balcony2', 'Balcony', '12′11″ × 4′0″'),
    r('foyer', 'Foyer', '5′0″ × 8′7″'),
  ],
  '3bhk-t5': [
    r('living', 'Living / Dining', '21′0″ × 14′0″'),
    r('kitchen', 'Kitchen / Utility', '8′0″ × 14′7″'),
    r('master', 'Master bedroom', '12′0″ × 13′0″'),
    r('wardrobe', 'Walk-in wardrobe', '7′5″ × 5′7″'),
    r('bed1', 'Bedroom 1', '12′0″ × 10′0″'),
    r('bed2', 'Bedroom 2', '11′0″ × 11′3″'),
    r('masterBath', 'A. Toilet (master)', '10′0″ × 8′0″'),
    r('bath2', 'C. Toilet', '5′0″ × 8′0″'),
    r('bath3', 'C. Toilet', '8′0″ × 5′0″'),
    r('balcony1', 'Balcony', '21′0″ × 4′0″'),
    r('balcony2', 'Balcony', '7′6″ × 4′0″'),
    r('foyer', 'Foyer', '5′0″ × 6′1″'),
  ],
  '3bhk-t6': [
    r('living', 'Living / Dining', '21′0″ × 14′0″'),
    r('kitchen', 'Kitchen / Utility', '8′0″ × 13′8″'),
    r('master', 'Master bedroom', '12′0″ × 13′0″'),
    r('wardrobe', 'Walk-in wardrobe', '5′0″ × 8′7″'),
    r('bed1', 'Bedroom 1', '10′0″ × 12′0″'),
    r('bed2', 'Bedroom 2', '11′0″ × 12′0″'),
    r('masterBath', 'A. Toilet (master)', '10′0″ × 8′0″'),
    r('bath2', 'A. Toilet', '5′0″ × 8′0″'),
    r('bath3', 'C. Toilet', '8′0″ × 5′0″'),
    r('balcony1', 'Balcony', '21′0″ × 4′0″'),
    r('balcony2', 'Balcony', '12′0″ × 4′0″'),
    r('foyer', 'Foyer', '5′0″ × 6′1″'),
  ],
}

/** Distinct printed sizes for some rooms across a configuration's plans. */
export function sizesFor(config: '2 BHK' | '3 BHK', keys: RoomKey[]): string[] {
  const prefix = config === '2 BHK' ? '2bhk' : '3bhk'
  const out = new Set<string>()
  for (const [id, rooms] of Object.entries(roomSchedules)) {
    if (!id.startsWith(prefix) || !rooms) continue
    for (const room of rooms) if (keys.includes(room.key)) out.add(room.size)
  }
  return [...out]
}

/* ── Room chapters ─────────────────────────────────────────────────────── */

const spec = Object.fromEntries(specifications.rooms.map((room) => [room.id, room])) as Record<
  (typeof specifications.rooms)[number]['id'],
  (typeof specifications.rooms)[number]
>

export type ShowcaseRoomId = 'living' | 'master' | 'bedrooms' | 'kitchen' | 'bath' | 'balcony'

export interface ShowcaseRoom {
  id: ShowcaseRoomId
  name: string
  kicker?: string
  /** Brochure feature lines, where the brochure has a page for this room. */
  features?: readonly { name: string; note: string }[]
  closing?: string
  footnote?: string
  /** Plain statements drawn from the plans/area tables. */
  facts: string[]
  /** Printed room sizes, per configuration. */
  sizes: { label: string; values: string[] }[]
  source: string
}

export const showcaseRooms: ShowcaseRoom[] = [
  {
    id: 'living',
    name: 'Living room',
    kicker: spec.living.kicker,
    features: spec.living.features,
    closing: spec.living.closing,
    facts: ['3 BHK homes open into a single living and dining room of 21′0″ × 14′0″ in every published layout, with a balcony along its length.'],
    sizes: [
      { label: '3 BHK living / dining', values: sizesFor('3 BHK', ['living']) },
      { label: '2 BHK living', values: sizesFor('2 BHK', ['living']) },
      { label: '2 BHK dining', values: sizesFor('2 BHK', ['dining']) },
    ],
    source: 'Brochure p.13 · Floor plans pp.20–34',
  },
  {
    id: 'master',
    name: 'Master bedroom',
    kicker: spec.bedroom.kicker,
    features: spec.bedroom.features,
    closing: spec.bedroom.closing,
    facts: ['In every published 3 BHK layout, the master bedroom has its own balcony and a walk-in wardrobe.'],
    sizes: [
      { label: '3 BHK', values: sizesFor('3 BHK', ['master']) },
      { label: '3 BHK walk-in wardrobe', values: sizesFor('3 BHK', ['wardrobe']) },
      { label: '2 BHK', values: sizesFor('2 BHK', ['master']) },
    ],
    source: 'Brochure p.14 · Floor plans pp.20–34',
  },
  {
    id: 'bedrooms',
    name: 'Additional bedrooms',
    facts: [
      '2 BHK homes have one further bedroom; 3 BHK homes have two.',
      'The published renders do not include the secondary bedrooms, so they are shown here from the floor plans.',
    ],
    sizes: [
      { label: '3 BHK · Bedroom 1', values: sizesFor('3 BHK', ['bed1']) },
      { label: '3 BHK · Bedroom 2', values: sizesFor('3 BHK', ['bed2']) },
      { label: '2 BHK · Bedroom 1', values: sizesFor('2 BHK', ['bed1']) },
    ],
    source: 'Floor plans pp.20–35',
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    kicker: spec.kitchen.kicker,
    features: spec.kitchen.features,
    closing: spec.kitchen.closing,
    facts: ['Every published layout pairs the kitchen with a utility area.'],
    sizes: [
      { label: '3 BHK kitchen / utility', values: sizesFor('3 BHK', ['kitchen']) },
      { label: '2 BHK kitchen / utility', values: sizesFor('2 BHK', ['kitchen']) },
    ],
    source: 'Brochure p.16 · Floor plans pp.20–34',
  },
  {
    id: 'bath',
    name: 'Bathrooms',
    kicker: spec.bath.kicker,
    features: spec.bath.features,
    closing: spec.bath.closing,
    footnote: 'footnote' in spec.bath ? spec.bath.footnote : undefined,
    facts: ['In the published plans, 3 BHK homes have three bathrooms and 2 BHK homes two.'],
    sizes: [
      { label: '3 BHK master bath', values: sizesFor('3 BHK', ['masterBath']) },
      { label: '3 BHK other bathrooms', values: sizesFor('3 BHK', ['bath2', 'bath3']) },
      { label: '2 BHK bathrooms', values: sizesFor('2 BHK', ['masterBath', 'bath2']) },
    ],
    source: 'Brochure p.15 · Floor plans pp.20–34',
  },
  {
    id: 'balcony',
    name: 'Balcony',
    facts: [
      'Every published layout has two balconies.',
      'Balcony areas range from 81.70 to 131.11 sq ft by unit type. Selected first- and second-floor homes add a private terrace.',
    ],
    sizes: [
      { label: '3 BHK', values: sizesFor('3 BHK', ['balcony1', 'balcony2']) },
      { label: '2 BHK', values: sizesFor('2 BHK', ['balcony1', 'balcony2']) },
    ],
    source: 'Floor plans pp.11–34',
  },
]

export const residencesIntro = {
  title: '2 & 3 BHK residences',
  lead: 'An exclusive collection of 2 & 3 bed residences, each one a quiet expression of considered living.',
  source: 'Brochure p.10',
} as const
