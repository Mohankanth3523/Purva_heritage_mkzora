import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import type { ImageItem } from '@/components/gallery'
import { ImpressionCaption, LazyVideo, ResponsiveImage } from '@/components/media'
import { ImageReveal, Reveal, RevealItem } from '@/components/motion'
import { Button, Container, Eyebrow, Heading, Section } from '@/components/ui'
import { siteLegend } from '@/content/amenities'
import { developer, legal, project } from '@/content/project'
import { formatArea, units, type Configuration } from '@/content/units'
import { sitePlanPicture } from '@/sections/amenities/media'
import { catalogue } from '@/sections/gallery/catalogue'
import { SourceNote } from '@/sections/shared/SourceNote'
import livingDining from '@/assets/renders/interior-living-dining.jpg?preset=half'

/*
 * Home chapters 06, 07, 09, 10 and 11: short, factual chapters that hand off
 * to the full pages. Every figure is read from src/content.
 */

const stat = (label: string) => project.stats.find((s) => s.label === label)

/* ── 06 Master plan (dark) ────────────────────────────────────────────── */

export function MasterplanSection() {
  const acres = stat('Development')
  const open = stat('Open space')
  return (
    <Section id="masterplan" tone="dark" aria-labelledby="masterplan-title">
      <Container grid className="gap-y-14">
        <Reveal className="col-span-full md:col-span-8 xl:col-span-4" staggerChildren={0.1}>
          <RevealItem>
            <Eyebrow index={6}>Master plan</Eyebrow>
          </RevealItem>
          <Heading id="masterplan-title" size="h1" className="mt-8 font-light">
            Architecture &amp; master plan
          </Heading>
          <RevealItem>
            <p className="mt-8 max-w-md text-lg text-stone-300">
              A single G+19 tower on {acres?.value} acres: the clubhouse on the ground floor, nineteen residential floors
              above it, and landscaped grounds around it.
            </p>
          </RevealItem>
          <RevealItem>
            <dl className="mt-10 grid grid-cols-3 gap-6 border-t hairline pt-8">
              {[
                [acres?.value, 'Acres'],
                [`~${open?.value}%`, 'Open space'],
                ['G+19', 'Tower'],
              ].map(([v, l]) => (
                <div key={l} className="flex flex-col-reverse gap-2">
                  <dt className="label text-stone-300">{l}</dt>
                  <dd className="font-display text-h2 font-light whitespace-nowrap">{v}</dd>
                </div>
              ))}
            </dl>
          </RevealItem>
          <RevealItem>
            <Button to="/amenities#on-the-plans" variant="text" className="mt-10">
              Explore the plans
            </Button>
          </RevealItem>
        </Reveal>

        <div className="col-span-full xl:col-span-8">
          {/* The landscape plan as published: shown whole, never cropped or redrawn. */}
          <Link to="/amenities#on-the-plans" aria-label="Landscape site plan: explore the plans" className="group block">
            <ImageReveal from="right" parallax={false} className="aspect-[1.62] bg-white">
              <ResponsiveImage
                picture={sitePlanPicture}
                alt="Landscape site plan of Purva Heritage, with the numbered amenities around the tower"
                sizes="(min-width: 80rem) 62vw, 100vw"
                className="h-full"
                imgClassName="object-contain transition-transform duration-[1.4s] ease-[var(--ease-cinematic)] group-hover:scale-[1.02]"
              />
            </ImageReveal>
          </Link>
          <ol className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3 text-sm text-stone-300 md:grid-cols-3 xl:grid-cols-4">
            {siteLegend.map((l) => (
              <li key={l.no} className="flex gap-3">
                <span className="w-5 shrink-0 text-gold-400 tabular-nums">{String(l.no).padStart(2, '0')}</span>
                {l.name}
              </li>
            ))}
          </ol>
          <SourceNote className="mt-6">Landscape site plan: floor plan brochure p.8 · Indicative</SourceNote>
        </div>
      </Container>
    </Section>
  )
}

/* ── 07 Residences (light) ────────────────────────────────────────────── */

const range = (values: number[]) => {
  const lo = Math.min(...values)
  const hi = Math.max(...values)
  return lo === hi ? formatArea(lo) : `${formatArea(lo)} – ${formatArea(hi)}`
}

function summary(config: Configuration) {
  const list = units.filter((u) => u.config === config)
  return {
    config,
    types: list.length,
    homes: list.reduce((n, u) => n + u.homes, 0),
    carpet: range(list.map((u) => u.reraCarpet)),
    superBuiltUp: range(list.map((u) => u.superBuiltUp)),
    facing: [...new Set(list.map((u) => u.facing))].join(', '),
  }
}

export function ResidencesTeaser() {
  const configs = [summary('2 BHK'), summary('3 BHK')]
  return (
    <Section id="residences" tone="light" aria-labelledby="residences-title">
      <Container grid className="items-center gap-y-14">
        <div className="col-span-full md:col-span-4 xl:col-span-5">
          <ImageReveal from="left" className="aspect-[4/5]">
            <ResponsiveImage
              picture={livingDining}
              alt="Living and dining room in a Purva Heritage residence"
              sizes="(min-width: 80rem) 38vw, (min-width: 48rem) 48vw, 100vw"
              className="h-full"
            />
            <ImpressionCaption />
          </ImageReveal>
        </div>

        <Reveal className="col-span-full md:col-span-4 xl:col-span-6 xl:col-start-7" staggerChildren={0.1}>
          <RevealItem>
            <Eyebrow index={7}>Residences</Eyebrow>
          </RevealItem>
          <Heading id="residences-title" size="h1" className="mt-8 font-light">
            Two and three bedrooms
          </Heading>
          <RevealItem>
            <p className="mt-8 max-w-md text-lg text-stone-500">
              {configs[0]!.homes + configs[1]!.homes} homes in {units.length} plan types, eight to a floor from the
              second floor to the eighteenth.
            </p>
          </RevealItem>

          <div className="mt-12 grid gap-10 sm:grid-cols-2">
            {configs.map((c) => (
              <RevealItem key={c.config}>
                <div className="border-t border-charcoal-900 pt-6">
                  <p className="font-display text-h2">{c.config}</p>
                  <p className="label mt-2 text-gold-700">
                    {c.homes} homes · {c.types} types
                  </p>
                  <dl className="mt-6 space-y-3 text-sm">
                    {[
                      ['RERA carpet', `${c.carpet} sq ft`],
                      ['Super built-up', `${c.superBuiltUp} sq ft`],
                      ['Facing', c.facing],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4 border-b border-charcoal-900/10 pb-3">
                        <dt className="text-stone-500">{k}</dt>
                        <dd className="text-right">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </RevealItem>
            ))}
          </div>

          <RevealItem>
            <div className="mt-12 flex flex-wrap items-center gap-6">
              <Button to="/residences">Residences &amp; floor plans</Button>
              <SourceNote>Floor plan brochure pp.11–19</SourceNote>
            </div>
          </RevealItem>
        </Reveal>
      </Container>
    </Section>
  )
}

/* ── 09 Sustainability (light) ────────────────────────────────────────── */

export function SustainabilitySection() {
  return (
    <Section id="sustainability" tone="light" aria-labelledby="sustainability-title">
      <Container grid className="items-end gap-y-12">
        <Reveal className="col-span-full xl:col-span-4" staggerChildren={0.1}>
          <RevealItem>
            <Eyebrow index={9}>Sustainability</Eyebrow>
          </RevealItem>
          <Heading id="sustainability-title" size="h1" className="mt-8 font-light">
            Built responsibly
          </Heading>
          <RevealItem>
            <p className="mt-8 max-w-sm text-lg text-stone-500">
              The project&rsquo;s sustainability film, as supplied with the project materials.
            </p>
          </RevealItem>
        </Reveal>
        <Reveal className="col-span-full xl:col-span-7 xl:col-start-6">
          {/* 848 px master: shown at its native size at most. */}
          <div className="mx-auto max-w-[53rem]">
            <LazyVideo
              mode="film"
              sources={[{ src: '/media/video/sustainability.mp4', type: 'video/mp4' }]}
              poster="/media/video/sustainability-poster.jpg"
              label="Purva Heritage sustainability film"
              className="aspect-video w-full bg-charcoal-900"
            />
            <SourceNote className="mt-3">Sustainability film · 3 min 53 s · with sound · {legal.artisticImpression}</SourceNote>
          </div>
        </Reveal>
      </Container>
    </Section>
  )
}

/* ── 10 Gallery (dark) ────────────────────────────────────────────────── */

const featured = ['tower-dusk', 'living-dining', 'amenity-temperature-controlled-pool', 'aerial-night', 'amenity-elevated-treedeck']
const pick = (id: string) => catalogue.find((e) => e.item.id === id)!.item as ImageItem
/* Mosaic: a tall feature on the left, four tiles on the right. */
const tileClass = [
  // The tall tile fills the two rows the others define, instead of sizing them.
  'relative col-span-2 row-span-2 aspect-[4/5] md:aspect-auto',
  'aspect-[4/3]',
  'aspect-[4/3]',
  'aspect-[4/3]',
  'aspect-[4/3]',
]

export function GalleryTeaser() {
  const images = catalogue.filter((e) => e.item.kind === 'image').length
  const films = catalogue.length - images
  return (
    <Section id="gallery" tone="dark" aria-labelledby="gallery-title">
      <Container className="flex flex-col gap-12">
        <Reveal className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between" staggerChildren={0.1}>
          <div>
            <RevealItem>
              <Eyebrow index={10}>Gallery</Eyebrow>
            </RevealItem>
            <Heading id="gallery-title" size="h1" className="mt-8 font-light">
              Gallery &amp; films
            </Heading>
          </div>
          <RevealItem>
            <Button to="/gallery" variant="secondary">
              {images} images · {films} films
            </Button>
          </RevealItem>
        </Reveal>

        <Reveal as="ul" staggerChildren={0.08} className="grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2 md:gap-4">
          {featured.map((id, i) => {
            const item = pick(id)
            return (
              <RevealItem as="li" key={id} className={tileClass[i]}>
                  <Link
                    to="/gallery"
                    className={`group relative block h-full overflow-hidden bg-charcoal-700 ${i === 0 ? 'md:absolute md:inset-0' : ''}`}
                  >
                    <ResponsiveImage
                      picture={item.picture}
                      alt={item.alt}
                      sizes={i === 0 ? '(min-width: 48rem) 50vw, 100vw' : '(min-width: 48rem) 25vw, 50vw'}
                      className="h-full"
                      imgClassName="transition-transform duration-[1.4s] ease-[var(--ease-cinematic)] group-hover:scale-[1.05]"
                      focus={id === 'tower-dusk' ? '55% 40%' : undefined}
                    />
                    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-charcoal-900/80 to-transparent p-4 pt-12">
                      <span className="label text-ivory-50">{item.caption}</span>
                      <ArrowUpRight aria-hidden size={16} strokeWidth={1.25} className="shrink-0 text-gold-400 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    </span>
                  </Link>
              </RevealItem>
            )
          })}
        </Reveal>
        <SourceNote>Renders from the project brochures · {legal.artisticImpression}</SourceNote>
      </Container>
    </Section>
  )
}

/* ── 11 Developer (light) ─────────────────────────────────────────────── */

export function DeveloperSection() {
  return (
    <Section id="developer" tone="light" aria-labelledby="developer-title">
      <Container grid className="gap-y-14">
        <Reveal className="col-span-full xl:col-span-5" staggerChildren={0.1}>
          <RevealItem>
            <Eyebrow index={11}>The developer</Eyebrow>
          </RevealItem>
          <Heading id="developer-title" size="h1" className="mt-8 font-light">
            50 years of building better
          </Heading>
          <RevealItem>
            <p className="mt-8 max-w-md text-lg text-stone-500">
              {project.name} is developed by {developer.name}.
            </p>
            <a
              href={developer.website}
              target="_blank"
              rel="noopener noreferrer"
              className="label mt-8 inline-flex items-center gap-2 text-charcoal-900 hover:text-gold-700"
            >
              puravankara.com <ArrowUpRight aria-hidden size={14} strokeWidth={1.25} />
            </a>
          </RevealItem>
        </Reveal>

        <Reveal as="ul" staggerChildren={0.07} className="col-span-full grid grid-cols-2 border-t border-charcoal-900 md:grid-cols-3 xl:col-span-7">
          {developer.credentials.map((c) => (
            <RevealItem as="li" key={c.label} className="border-b border-charcoal-900/15 py-8 pr-4">
              <p className="font-display text-[2.4rem] leading-none font-light sm:text-[3rem]">{c.value}</p>
              <p className="label mt-3 text-stone-500">{c.label}</p>
            </RevealItem>
          ))}
        </Reveal>
        <SourceNote className="col-span-full xl:col-start-6 xl:col-span-7 -mt-8">Source: project brochure</SourceNote>
      </Container>
    </Section>
  )
}
