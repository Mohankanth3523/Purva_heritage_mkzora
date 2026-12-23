/**
 * Per-route metadata. Single source of truth for:
 * - the build-time prerender (scripts/prerender.mjs injects it into <head>)
 * - the client-side <Seo /> component on navigation
 * - sitemap.xml generation
 */
import { contact } from './contact'
import { project } from './project'

/** Set at build time from SITE_URL / CF_PAGES_URL (see vite.config.ts). */
export const SITE_URL: string = __SITE_URL__

/** Social share image (public/og-image.jpg), 1200 × 675. */
export const OG_IMAGE = { path: '/og-image.jpg', width: 1200, height: 675, alt: 'Purva Heritage luxury apartments' }

export interface RouteMeta {
  path: string
  title: string
  description: string
  /** Absolute or root-relative image for Open Graph; defaults to /og-image.jpg */
  image?: string
  noindex?: boolean
}

const suffix = `${project.name} by Puravankara`

export const routeMeta: RouteMeta[] = [
  {
    path: '/',
    title: `${project.name} | Luxury 2 & 3 BHK Apartments on Hosur Road, Kudlu Gate`,
    description:
      'Luxury 2 & 3 BHK apartments by Puravankara: a boutique G+19 tower of only 148 homes on 1.68 acres, next to Kudlu Gate Metro Station, Hosur Road, Bengaluru.',
  },
  {
    path: '/residences',
    title: `Residences & Floor Plans | ${suffix}`,
    description:
      'Explore 2 BHK and 3 BHK floor plans at Purva Heritage: RERA carpet areas, balconies, facing and floor availability for every unit type.',
  },
  {
    path: '/amenities',
    title: `Amenities & Clubhouse | ${suffix}`,
    description:
      'A ~17,000 sq ft clubhouse with temperature-controlled pool, indoor gym, badminton and squash, plus an elevated tree deck, mini soccer and pickleball courts.',
  },
  {
    path: '/location',
    title: `Location: Hosur Road, Kudlu Gate | ${suffix}`,
    description:
      'Next to Kudlu Gate Metro Station on Hosur Road, with Electronic City, HSR Layout, Koramangala and Silk Board within easy reach.',
  },
  {
    path: '/gallery',
    title: `Gallery & Films | ${suffix}`,
    description: 'Renders and films of Purva Heritage. All images are artistic impressions.',
  },
  {
    path: '/enquire',
    title: `Enquire | ${suffix}`,
    description: `Call or WhatsApp ${contact.phone} for Purva Heritage apartment details and pricing. Hosur Road, Kudlu Gate, Bengaluru. Pre-launch.`,
  },
  { path: '/privacy', title: `Privacy Policy | ${suffix}`, description: 'Privacy policy.', noindex: true },
  { path: '/terms', title: `Terms of Use | ${suffix}`, description: 'Terms of use.', noindex: true },
  { path: '/disclaimer', title: `Disclaimer | ${suffix}`, description: 'RERA and legal disclaimer.', noindex: true },
]

export const notFoundMeta: RouteMeta = {
  path: '/404',
  title: `Page not found | ${suffix}`,
  description: 'The page you are looking for does not exist.',
  noindex: true,
}

export function getRouteMeta(pathname: string): RouteMeta {
  const clean = pathname.replace(/\/+$/, '') || '/'
  return routeMeta.find((r) => r.path === clean) ?? notFoundMeta
}

/** schema.org structured data for the home page. */
export const residenceJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ApartmentComplex',
  name: project.name,
  description: routeMeta[0]!.description,
  numberOfAccommodationUnits: 148,
  telephone: contact.phoneE164,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Hosur Road, Kudlu Gate',
    addressLocality: 'Bengaluru',
    addressRegion: 'Karnataka',
    addressCountry: 'IN',
  },
  url: SITE_URL,
}
