import { m } from 'framer-motion'
import { LazyVideo, ResponsiveImage } from '@/components/media'
import { Reveal, RevealItem } from '@/components/motion'
import { Button, Container, Eyebrow, Heading, Section } from '@/components/ui'
import { amenitiesIntro, amenityStats, filmLines, type AmenityId } from '@/content/amenities'
import { legal } from '@/content/project'
import { ease } from '@/lib/motion'
import { AmenityPlans, HorizontalGallery, ImmersiveBand } from '@/sections/amenities'
import { arrivalPicture } from '@/sections/amenities/media'
import { SourceNote } from '@/sections/shared/SourceNote'

const clubhouse: AmenityId[] = ['business-centre', 'indoor-gym', 'badminton-court', 'creche', 'multi-purpose-hall']
const landscape: AmenityId[] = ['mini-soccer-court', 'pickleball-court', 'childrens-play-area', 'outdoor-gym', 'paw-park']

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, delay, ease: ease.cinematic },
})

/**
 * /amenities: arrival → the clubhouse → the landscape → the plans → the film.
 * Photographs: brochure pp.19–24 and p.35. Lines in quotes: the lifestyle film.
 */
export default function AmenitiesPage() {
  return (
    <>
      {/* Arrival */}
      <section
        aria-labelledby="amenities-title"
        data-tone="dark"
        className="relative isolate flex h-[100svh] min-h-[36rem] items-end overflow-hidden bg-charcoal-900 text-ivory-50"
      >
        <m.div
          className="absolute inset-0 -z-10"
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.6, ease: ease.cinematic }}
        >
          <ResponsiveImage
            picture={arrivalPicture}
            alt="The arrival court and drop-off canopy at Purva Heritage, at dusk"
            sizes="(max-aspect-ratio: 2/1) 209svh, 100vw"
            priority
            focus="42% 60%"
            className="h-full w-full"
          />
        </m.div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-charcoal-900 via-charcoal-900/40 to-charcoal-900/20" />

        <Container className="pb-24 md:pb-20">
          <m.p data-reveal {...rise(0.2)} className="label text-gold-400">
            {amenitiesIntro.kicker}
          </m.p>
          <m.h1 data-reveal {...rise(0.35)} id="amenities-title" className="mt-6 font-display text-display font-light">
            {amenitiesIntro.title}
            <span className="block text-ivory-50/70 italic">{amenitiesIntro.subtitle}</span>
          </m.h1>
          <m.div data-reveal {...rise(0.6)} className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <p className="max-w-md text-lg text-ivory-50/85">{amenitiesIntro.lead}</p>
            <dl className="flex gap-6 sm:gap-8 md:gap-12">
              {amenityStats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse">
                  <dt className="label mt-2 text-stone-300">{s.label}</dt>
                  <dd className="font-display text-h3 font-light whitespace-nowrap sm:text-h2">
                    {s.value}
                    {'unit' in s && <span className="ml-1 font-sans text-xs text-stone-300">{s.unit}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </m.div>
          <SourceNote className="mt-8">
            {amenitiesIntro.source} · figures Brochure p.11 · Arrival court, Brochure p.35 · {legal.artisticImpression}
          </SourceNote>
        </Container>
      </section>

      <ImmersiveBand amenity="temperature-controlled-pool" kicker="In the clubhouse" />

      <HorizontalGallery id="clubhouse" labelledBy="clubhouse-title" tone="dark" items={clubhouse} label="Clubhouse">
        <Eyebrow>The clubhouse</Eyebrow>
        <Heading id="clubhouse-title" size="h1" className="mt-6 font-light">
          Indoors, all year
        </Heading>
        <p className="mt-6 text-stone-300">
          A clubhouse of about 17,000 sq ft on the ground floor, with a temperature controlled pool and kids’ pool, an
          indoor gymnasium, badminton and squash courts, a business centre, a multi-purpose hall and a cafe lounge.
        </p>
        <SourceNote className="mt-4">Brochure p.11 · Floor plan brochure p.9</SourceNote>
      </HorizontalGallery>

      <ImmersiveBand amenity="elevated-treedeck" kicker="In the landscape" />

      <HorizontalGallery id="landscape" labelledBy="landscape-title" tone="light" items={landscape} startAt={1} label="Landscape">
        <Eyebrow>The landscape</Eyebrow>
        <Heading id="landscape-title" size="h1" className="mt-6 font-light">
          Under open sky
        </Heading>
        <p className="mt-6 text-stone-500">
          Around 76% of the site is open space: courts for soccer and pickleball, an outdoor gym, a children’s play area,
          a pet zone, a tree deck and pathways.
        </p>
        <SourceNote className="mt-4">Brochure p.11 · Floor plan brochure p.8</SourceNote>
      </HorizontalGallery>

      <AmenityPlans />

      {/* The film */}
      <Section id="film" tone="light" aria-labelledby="film-title">
        <Container grid className="items-center gap-y-10">
          <Reveal staggerChildren={0.12} className="col-span-full xl:col-span-4">
            <RevealItem>
              <Eyebrow>The film</Eyebrow>
            </RevealItem>
            <RevealItem>
              <Heading id="film-title" size="h1" className="mt-6 font-light">
                A day at Purva Heritage
              </Heading>
            </RevealItem>
            <RevealItem>
              <p className="mt-6 font-display text-h3 font-light text-gold-700 italic">“{filmLines.closing}”</p>
              <SourceNote className="mt-4">{filmLines.source} · 2 min 48 s · with sound</SourceNote>
            </RevealItem>
          </Reveal>
          <Reveal className="col-span-full xl:col-span-7 xl:col-start-6">
            {/* 848 px master: shown at its native size at most. */}
            <div className="mx-auto max-w-[53rem]">
              <LazyVideo
                mode="film"
                sources={[{ src: '/media/video/lifestyle.mp4', type: 'video/mp4' }]}
                poster="/media/video/lifestyle-poster.jpg"
                label="Purva Heritage lifestyle film"
                className="aspect-video w-full bg-charcoal-900"
              />
              <SourceNote className="mt-3">Lifestyle film · {legal.artisticImpression}</SourceNote>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* Close */}
      <section data-tone="dark" className="bg-charcoal-900 py-section text-ivory-50">
        <Container className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="label text-gold-400">Private viewing</p>
            <p className="mt-6 max-w-2xl font-display text-h1 font-light">{filmLines.signoff}</p>
            <SourceNote className="mt-4">{filmLines.source}</SourceNote>
          </div>
          <Button to="/enquire">Enquire now</Button>
        </Container>
      </section>
    </>
  )
}
