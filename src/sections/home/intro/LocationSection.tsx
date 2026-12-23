import { m } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { ImpressionCaption, ResponsiveImage } from '@/components/media'
import { ImageReveal, Reveal, RevealItem } from '@/components/motion'
import { Container, Eyebrow, Heading, Section } from '@/components/ui'
import { location } from '@/content/introduction'
import { project } from '@/content/project'
import { cn } from '@/lib/cn'
import { ease } from '@/lib/motion'
import { SourceNote } from '@/sections/shared/SourceNote'
import aerial from '@/assets/renders/aerial-night.jpg?preset=half'

type CategoryId = (typeof location.categories)[number]['id']

/**
 * 03 — Location advantages (light).
 * Desktop: the aerial render (tower beside the metro line) is sticky on the
 * left while the copy and distance tables scroll on the right.
 */
/** `chapter={false}` drops the home-page chapter number (used on /location). */
export function LocationSection({ chapter = true }: { chapter?: boolean }) {
  const [active, setActiveState] = useState<CategoryId>('commute')
  const [switched, setSwitched] = useState(false)
  const setActive = (id: CategoryId) => {
    setSwitched(true)
    setActiveState(id)
  }
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const baseId = useId()

  // Arrow-key navigation between tabs (WAI-ARIA tabs pattern).
  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const n = location.categories.length
    const next = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : -1
    if (next < 0) return
    e.preventDefault()
    setActive(location.categories[next].id)
    tabs.current[next]?.focus()
  }

  return (
    <Section id="location" tone="light" aria-labelledby="location-title">
      <Container grid className="gap-y-14">
        {/* Sticky render */}
        <div className="col-span-full md:col-span-4 xl:col-span-5">
          <figure className="md:sticky md:top-[calc(var(--spacing-nav)+2rem)]">
            <ImageReveal from="left" className="aspect-[4/5] md:aspect-auto md:h-[calc(100svh-var(--spacing-nav)-4rem)]">
              <ResponsiveImage
                picture={aerial}
                alt="Night aerial view of the Purva Heritage tower beside the metro line on Hosur Road"
                sizes="(min-width: 80rem) 38vw, (min-width: 48rem) 48vw, 100vw"
                className="h-full"
                focus="38% 50%"
              />
              <ImpressionCaption />
            </ImageReveal>
          </figure>
        </div>

        {/* Copy */}
        <div className="col-span-full md:col-span-4 xl:col-span-6 xl:col-start-7">
          <Reveal staggerChildren={0.1}>
            <RevealItem>
              <Eyebrow index={chapter ? 3 : undefined}>Location advantages</Eyebrow>
            </RevealItem>
            <RevealItem>
              <Heading id="location-title" size="h1" className="mt-8 font-light">
                {location.title}
              </Heading>
            </RevealItem>
            {location.body.map((para, i) => (
              <RevealItem key={i}>
                <p className={cn('mt-6 text-stone-500', i === 0 && 'mt-8 font-display text-h3 font-light text-charcoal-900 italic')}>
                  {para}
                </p>
              </RevealItem>
            ))}
            <RevealItem>
              <SourceNote className="mt-6">Source: {location.source}</SourceNote>
            </RevealItem>
          </Reveal>

          {/* Distance tables */}
          <Reveal className="mt-16">
            <div
              role="tablist"
              aria-label="Nearby places by category"
              className="-mx-6 flex gap-7 overflow-x-auto border-b hairline px-6 [scrollbar-width:none] md:mx-0 md:px-0 xl:justify-between xl:gap-0"
            >
              {location.categories.map((c, i) => {
                const selected = c.id === active
                return (
                  <button
                    key={c.id}
                    ref={(el) => {
                      tabs.current[i] = el
                    }}
                    role="tab"
                    type="button"
                    id={`${baseId}-tab-${c.id}`}
                    aria-selected={selected}
                    aria-controls={`${baseId}-panel-${c.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActive(c.id)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                    className={cn(
                      'label relative shrink-0 py-4 whitespace-nowrap transition-colors duration-300',
                      selected ? 'text-charcoal-900' : 'text-stone-500 hover:text-charcoal-900',
                    )}
                  >
                    {c.tab}
                    {selected && (
                      <m.span
                        layoutId={`${baseId}-underline`}
                        className="absolute inset-x-0 -bottom-px h-px bg-gold-700"
                        transition={{ duration: 0.5, ease: ease.cinematic }}
                      />
                    )}
                  </button>
                )
              })}
            </div>

            {location.categories.map((c) => {
              const selected = c.id === active
              return (
                <div
                  key={c.id}
                  role="tabpanel"
                  id={`${baseId}-panel-${c.id}`}
                  aria-labelledby={`${baseId}-tab-${c.id}`}
                  hidden={!selected}
                >
                  <p className="label mt-8 mb-2 text-gold-700">{c.label}</p>
                  {/* Every list is in the HTML; only a tab switch animates. */}
                  <m.ul
                    key={selected && switched ? `${c.id}-shown` : c.id}
                    initial={switched ? 'hidden' : false}
                    animate="visible"
                    variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04 } } }}
                  >
                    {c.places.map((p) => (
                      <m.li
                        key={p.name}
                        variants={{
                          hidden: { opacity: 0, y: 10 },
                          visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: ease.cinematic } },
                        }}
                        className="flex items-baseline justify-between gap-6 border-b hairline py-4"
                      >
                        <span>{p.name}</span>
                        <span className="font-display text-h3 leading-none whitespace-nowrap text-gold-700">
                          {p.distance}
                        </span>
                      </m.li>
                    ))}
                  </m.ul>
                </div>
              )
            })}

            <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <SourceNote>Distances as published in the project brochure ({location.categoriesSource}).</SourceNote>
              <a
                href={project.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="label group inline-flex items-center gap-2 text-charcoal-900 transition-colors hover:text-gold-700"
              >
                View on Google Maps
                <ArrowUpRight
                  aria-hidden
                  strokeWidth={1.25}
                  className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </Reveal>
        </div>
      </Container>
    </Section>
  )
}
