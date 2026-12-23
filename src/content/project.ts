/**
 * Project facts. Every value is taken from the source files in the asset
 * report (brochure / floor-plan brochure / Details.txt). Do not add figures
 * that are not in those sources. Items still awaiting confirmation from the
 * developer are listed in `pendingConfirmation` and must not be displayed.
 */

export const project = {
  name: 'Purva Heritage',
  developer: 'Puravankara',
  tagline: 'Rare, just like you.',
  concept: 'Rare, by design',
  addressLine: 'On Hosur Road, Kudlu Gate',
  city: 'Bengaluru',
  region: 'Karnataka',
  mapUrl: 'https://maps.app.goo.gl/ni2EoSj2ixe9399x8',
  rera: {
    number: 'PRM/KA/RERA/1251/310/PR/090726/008801',
    url: 'https://rera.karnataka.gov.in',
  },
  status: 'Pre-launch',
  stats: [
    { value: '1.68', unit: 'Acres', label: 'Development' },
    { value: '148', unit: '', label: 'Rare residences' },
    { value: 'G+19', unit: '', label: 'Floors' },
    { value: '76', unit: '%', label: 'Open space', approx: true },
    { value: '17,000', unit: 'sq ft', label: 'Clubhouse', approx: true },
    { value: '20', unit: '+', label: 'Curated amenities' },
  ],
  /** Metro distance differs between sources (10 m vs 100 m) — use this wording. */
  metroLine: 'Next to Kudlu Gate Metro Station',
} as const

export const developer = {
  name: 'Puravankara',
  website: 'https://www.puravankara.com',
  email: 'sales@puravankara.com',
  corporateOffice: '130/1 Yellappa Chetty Layout, Ulsoor Road, Bangalore, Karnataka - 560042',
  credentials: [
    { value: '50', label: 'Years of building better' },
    { value: '9', label: 'Indian cities' },
    { value: '95', label: 'Completed projects' },
    { value: '57+', label: 'Million sq ft delivered' },
    { value: '2,00,000+', label: 'Residents' },
    { value: '200+', label: 'Awards' },
  ],
} as const

export const legal = {
  brochureDisclaimer:
    'This website is purely conceptual and does not constitute a legal document. Visual representations and artistic impressions are not to be taken as facts and do not form part of an offer or a contract. Photographs of the surrounding views and location may have been digitally enhanced or altered and do not represent actual views or surroundings. These images are indicative only. No photographs have been shot on site. The management of the Puravankara Group reserves the right to add, delete, or alter any specifications mentioned herein.',
  floorPlanNote:
    'Floor plans are in accordance with the last approved sanctioned plan and may be subject to change mandated by governmental authorities and/or applicable law. Visual representations and artistic impressions are not to be taken as facts and do not form part of an offer or a contract. These images are indicative only.',
  artisticImpression: 'Artistic impression',
} as const

/** Open questions from the asset report. Nothing here may be rendered. */
export const pendingConfirmation = [
  'Metro distance: 10 m (brochure) vs 100 m (floor-plan brochure)',
  '3 BHK price range in Details.txt ("3.12 Cr to 3.12 Cr")',
  'Whether prices may be shown on the website',
  'Possession date, payment plan, parking details',
  'Lead routing endpoint (CRM / webhook): until one exists, enquiries go by phone or WhatsApp only',
] as const
