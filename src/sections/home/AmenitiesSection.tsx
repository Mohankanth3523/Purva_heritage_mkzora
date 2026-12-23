import { Button, Eyebrow, Heading } from '@/components/ui'
import { amenitiesIntro, type AmenityId } from '@/content/amenities'
import { HorizontalGallery } from '@/sections/amenities'
import { SourceNote } from '@/sections/shared/SourceNote'

/** All twelve photographed amenities, brochure order (pp.19–24). */
const all: AmenityId[] = [
  'business-centre',
  'indoor-gym',
  'badminton-court',
  'temperature-controlled-pool',
  'creche',
  'multi-purpose-hall',
  'mini-soccer-court',
  'pickleball-court',
  'childrens-play-area',
  'outdoor-gym',
  'elevated-treedeck',
  'paw-park',
]

/** Home chapter 08: the amenities as one horizontal run, leading to /amenities. */
export function AmenitiesSection() {
  return (
    <HorizontalGallery id="amenities" labelledBy="amenities-home-title" tone="dark" items={all} label="Amenities">
      <Eyebrow index={8}>Amenities</Eyebrow>
      <Heading id="amenities-home-title" size="h1" className="mt-6 font-light">
        {amenitiesIntro.title}
      </Heading>
      <p className="mt-4 font-display text-h3 font-light text-ivory-50/80 italic">{amenitiesIntro.subtitle}</p>
      <p className="mt-6 text-stone-300">
        A clubhouse of about 17,000 sq ft and more than twenty curated amenities, set in a site that is around 76% open.
      </p>
      <SourceNote className="mt-4">{amenitiesIntro.source} · Brochure p.11</SourceNote>
      <div className="mt-8">
        <Button to="/amenities" variant="secondary">
          Explore the amenities
        </Button>
      </div>
    </HorizontalGallery>
  )
}
