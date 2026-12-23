/**
 * Floor plates — Floor plan brochure pp.10–19: one plan page per floor group,
 * followed by its area table. Each row names the series (stack position) and
 * the unit type; areas come from units.ts, which matches every table.
 * Terrace variants (suffix "A") carry their private terrace from the table.
 *
 * Homes: 7 (floor 1) + 8 (floor 2) + 8 × 15 (floors 3–17) + 8 (floor 18) + 5 (floor 19) = 148.
 */

export interface PlateRow {
  series: string
  unitId: string
  /** Terrace variant name, e.g. "T2A", with its private terrace (sq ft). */
  variant?: { name: string; terrace: number }
}

export interface FloorPlate {
  id: string
  /** Title as printed on the plan page. */
  title: string
  short: string
  /** Number of floors sharing this plate. */
  repeats: number
  planPage: number
  tablePage: number
  rows: PlateRow[]
}

const stack = (seven: string, eight?: string): PlateRow[] => [
  { series: '01', unitId: '3bhk-t2' },
  { series: '02', unitId: '2bhk-t1' },
  { series: '03', unitId: '3bhk-t3' },
  { series: '04', unitId: '3bhk-t4' },
  { series: '05', unitId: '3bhk-t5' },
  { series: '06', unitId: '2bhk-t2' },
  { series: '07', unitId: seven },
  ...(eight ? [{ series: '08', unitId: eight }] : []),
]

export const floorPlates: FloorPlate[] = [
  {
    id: 'floor-01',
    title: 'First floor',
    short: 'Floor 1',
    repeats: 1,
    planPage: 10,
    tablePage: 11,
    rows: [
      { series: '01', unitId: '3bhk-t2', variant: { name: 'T2A', terrace: 111.84 } },
      { series: '02', unitId: '2bhk-t1' },
      { series: '03', unitId: '3bhk-t3', variant: { name: 'T3A', terrace: 440.57 } },
      { series: '04', unitId: '3bhk-t4', variant: { name: 'T4A', terrace: 1103.74 } },
      { series: '05', unitId: '3bhk-t5', variant: { name: 'T5A', terrace: 26.26 } },
      { series: '06', unitId: '2bhk-t2' },
      { series: '07', unitId: '3bhk-t6', variant: { name: 'T6A', terrace: 314.31 } },
    ],
  },
  {
    id: 'floor-02',
    title: 'Second floor',
    short: 'Floor 2',
    repeats: 1,
    planPage: 12,
    tablePage: 13,
    rows: [...stack('3bhk-t6'), { series: '08', unitId: '3bhk-t1', variant: { name: 'T1A', terrace: 1518.91 } }],
  },
  {
    id: 'floor-03-17',
    title: 'Typical floor 3rd – 17th',
    short: 'Floors 3–17',
    repeats: 15,
    planPage: 14,
    tablePage: 15,
    rows: stack('3bhk-t6', '3bhk-t1'),
  },
  {
    id: 'floor-18',
    title: 'Eighteenth floor',
    short: 'Floor 18',
    repeats: 1,
    planPage: 16,
    tablePage: 17,
    rows: stack('2bhk-t3', '3bhk-t1'),
  },
  {
    id: 'floor-19',
    title: 'Nineteenth floor',
    short: 'Floor 19',
    repeats: 1,
    planPage: 18,
    tablePage: 19,
    rows: stack('3bhk-t6').filter((r) => ['02', '03', '04', '05', '06'].includes(r.series)),
  },
]
