/**
 * Unit types — Floor Plan Brochure, area tables pp.11–19 and plan pages pp.20–35.
 * Areas in sq ft. Super built-up area excludes private terrace.
 * Prices are intentionally absent until approved by the developer.
 */

export type Configuration = '2 BHK' | '3 BHK'
export type Facing = 'East' | 'West' | 'North'

export interface UnitType {
  id: string // URL slug, e.g. "3bhk-t4"
  config: Configuration
  type: string // "T1"…"T6"
  facing: Facing
  series: string
  floors: string
  homes: number
  reraCarpet: number
  balcony: number
  usableCarpet: number
  superBuiltUp: number
  /** Source pages in the floor-plan brochure; null = no plan drawing supplied. */
  planPages: { plan2d: number; plan3d: number } | null
  /** Floor-1/2 variants with a private terrace (same internal areas). */
  terraceVariant?: { name: string; floor: number; terrace: number }
}

export const units: UnitType[] = [
  { id: '2bhk-t1', config: '2 BHK', type: 'T1', facing: 'East', series: '02', floors: '1–19', homes: 19, reraCarpet: 801.06, balcony: 86.97, usableCarpet: 849.6, superBuiltUp: 1335.58, planPages: { plan2d: 20, plan3d: 21 } },
  { id: '2bhk-t2', config: '2 BHK', type: 'T2', facing: 'North', series: '06', floors: '1–19', homes: 19, reraCarpet: 789.97, balcony: 86.97, usableCarpet: 839.7, superBuiltUp: 1315.47, planPages: { plan2d: 22, plan3d: 23 } },
  { id: '2bhk-t3', config: '2 BHK', type: 'T3', facing: 'North', series: '07', floors: '18', homes: 1, reraCarpet: 831.2, balcony: 81.7, usableCarpet: 887.17, superBuiltUp: 1396.66, planPages: null },
  { id: '3bhk-t1', config: '3 BHK', type: 'T1', facing: 'North', series: '08', floors: '2–18', homes: 17, reraCarpet: 1157.35, balcony: 128.52, usableCarpet: 1230.86, superBuiltUp: 1923.53, planPages: { plan2d: 24, plan3d: 25 }, terraceVariant: { name: 'T1A', floor: 2, terrace: 1518.91 } },
  { id: '3bhk-t2', config: '3 BHK', type: 'T2', facing: 'East', series: '01', floors: '1–18', homes: 18, reraCarpet: 1162.3, balcony: 128.52, usableCarpet: 1247.33, superBuiltUp: 1954.73, planPages: { plan2d: 26, plan3d: 27 }, terraceVariant: { name: 'T2A', floor: 1, terrace: 111.84 } },
  { id: '3bhk-t3', config: '3 BHK', type: 'T3', facing: 'West', series: '03', floors: '1–19', homes: 19, reraCarpet: 1188.13, balcony: 113.24, usableCarpet: 1251.1, superBuiltUp: 1964.63, planPages: { plan2d: 28, plan3d: 29 }, terraceVariant: { name: 'T3A', floor: 1, terrace: 440.57 } },
  { id: '3bhk-t4', config: '3 BHK', type: 'T4', facing: 'West', series: '04', floors: '1–19', homes: 19, reraCarpet: 1238.51, balcony: 131.11, usableCarpet: 1320.96, superBuiltUp: 2065.78, planPages: { plan2d: 30, plan3d: 31 }, terraceVariant: { name: 'T4A', floor: 1, terrace: 1103.74 } },
  { id: '3bhk-t5', config: '3 BHK', type: 'T5', facing: 'North', series: '05', floors: '1–19', homes: 19, reraCarpet: 1192.65, balcony: 113.24, usableCarpet: 1262.19, superBuiltUp: 1972.77, planPages: { plan2d: 32, plan3d: 33 }, terraceVariant: { name: 'T5A', floor: 1, terrace: 26.26 } },
  { id: '3bhk-t6', config: '3 BHK', type: 'T6', facing: 'North', series: '07', floors: '1–17', homes: 17, reraCarpet: 1143.86, balcony: 128.52, usableCarpet: 1228.28, superBuiltUp: 1926.63, planPages: { plan2d: 34, plan3d: 35 }, terraceVariant: { name: 'T6A', floor: 1, terrace: 314.31 } },
]

export const formatArea = (n: number) =>
  n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
