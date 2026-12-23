import { ImpressionCaption, ResponsiveImage } from '@/components/media'
import { ImageReveal, Reveal, RevealItem } from '@/components/motion'
import { Container, Eyebrow, Heading, Section } from '@/components/ui'
import { contact } from '@/content/contact'
import { project } from '@/content/project'
import { SourceNote } from '@/sections/shared/SourceNote'
import tower from '@/assets/details/tower-dusk-portrait.jpg?preset=half'
import { ContactChannels } from './ContactChannels'

/**
 * 12 — Enquire (dark), the closing chapter of the home page: the tower at
 * dusk beside the ways to reach the sales team.
 */
export function EnquireSection() {
  return (
    <Section id="enquire" tone="dark" aria-labelledby="enquire-title">
      <Container grid className="items-center gap-y-14">
        <div className="col-span-full md:col-span-3 xl:col-span-5">
          <ImageReveal from="left" className="relative aspect-[4/5] md:aspect-[3/4]">
            <ResponsiveImage
              picture={tower}
              alt="The Purva Heritage tower at dusk"
              sizes="(min-width: 80rem) 38vw, (min-width: 48rem) 36vw, 100vw"
              className="h-full"
              focus="60% 30%"
            />
            <ImpressionCaption />
          </ImageReveal>
        </div>

        <Reveal className="col-span-full md:col-span-5 xl:col-span-6 xl:col-start-7">
          <RevealItem>
            <Eyebrow index={12}>Enquire</Eyebrow>
            <Heading id="enquire-title" size="h1" className="mt-6 max-w-xl">
              The exceptional, reserved for you
            </Heading>
            <SourceNote className="mt-4">Brochure p.8</SourceNote>
          </RevealItem>
          <RevealItem>
            <p className="mt-8 max-w-lg text-lg text-stone-300">
              {project.name} is in {project.status.toLowerCase()}. Call or WhatsApp {contact.phone} for apartment
              details and pricing.
            </p>
          </RevealItem>
          <RevealItem>
            <ContactChannels form className="mt-12" />
          </RevealItem>
        </Reveal>
      </Container>
    </Section>
  )
}
