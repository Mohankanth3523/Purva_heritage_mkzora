import { JsonLd } from '@/components/seo'
import { residenceJsonLd } from '@/content/seo'
import { EnquireSection } from '@/sections/enquire'
import { AmenitiesSection } from '@/sections/home/AmenitiesSection'
import { HeroSection } from '@/sections/home/HeroSection'
import {
  FactSheetSection,
  HighlightsSection,
  IntroductionSection,
  LocationSection,
  SpecificationsSection,
} from '@/sections/home/intro'
import {
  DeveloperSection,
  GalleryTeaser,
  MasterplanSection,
  ResidencesTeaser,
  SustainabilitySection,
} from '@/sections/home/ProjectChapters'

/** The home page: thirteen chapters in design-plan order (see sections/home/chapters.ts). */
export default function HomePage() {
  return (
    <>
      <JsonLd data={residenceJsonLd} />
      <HeroSection />
      <IntroductionSection />
      <HighlightsSection />
      <LocationSection />
      <SpecificationsSection />
      <FactSheetSection />
      <MasterplanSection />
      <ResidencesTeaser />
      <AmenitiesSection />
      <SustainabilitySection />
      <GalleryTeaser />
      <DeveloperSection />
      <EnquireSection />
    </>
  )
}
