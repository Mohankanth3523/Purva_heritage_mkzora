import { m } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { LazyVideo } from '@/components/media'
import { Reveal } from '@/components/motion'
import { Button, Container, Eyebrow } from '@/components/ui'
import { legal, project } from '@/content/project'
import { ease } from '@/lib/motion'
import { LocationSection } from '@/sections/home/intro'
import { SourceNote } from '@/sections/shared/SourceNote'

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, delay, ease: ease.cinematic },
})

/** /location: the address and the location film, then the connectivity chapter. */
export default function LocationPage() {
  return (
    <>
      <section data-tone="dark" aria-labelledby="location-page-title" className="bg-charcoal-900 text-ivory-50">
        <Container grid className="gap-y-14 pt-[calc(var(--spacing-nav)+4rem)] pb-section md:pt-[calc(var(--spacing-nav)+6rem)]">
          <div className="col-span-full xl:col-span-5">
            <m.div data-reveal {...rise(0.1)}>
              <Eyebrow>Location</Eyebrow>
              <h1 id="location-page-title" className="mt-6 font-display text-display font-light">
                Hosur Road,
                <span className="block text-ivory-50/60 italic">Kudlu Gate</span>
              </h1>
            </m.div>
            <m.div data-reveal {...rise(0.3)}>
              <p className="mt-8 max-w-md text-lg text-stone-300">
                {project.metroLine}, on Hosur Road in {project.city}.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <Button
                  href={project.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  icon={<ArrowUpRight aria-hidden size={16} strokeWidth={1.25} />}
                >
                  Open in Google Maps
                </Button>
                <Button to="/enquire">Enquire now</Button>
              </div>
            </m.div>
          </div>

          <Reveal className="col-span-full xl:col-span-7">
            {/* 960 px web encode (under the host's 25 MiB per-file limit): shown at native size. */}
            <div className="mx-auto max-w-[60rem]">
              <LazyVideo
                mode="film"
                sources={[{ src: '/media/video/location-film.mp4', type: 'video/mp4' }]}
                poster="/media/video/location-film-poster.jpg"
                label="Purva Heritage location film"
                className="aspect-video w-full bg-charcoal-700"
              />
              <SourceNote className="mt-3">Location film · 4 min 14 s · with sound · {legal.artisticImpression}</SourceNote>
            </div>
          </Reveal>
        </Container>
      </section>

      <LocationSection chapter={false} />
    </>
  )
}
