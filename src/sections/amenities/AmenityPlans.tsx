import { Maximize2 } from 'lucide-react'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { Lightbox, type GalleryItem } from '@/components/gallery'
import { ResponsiveImage } from '@/components/media'
import { Reveal, RevealItem } from '@/components/motion'
import { Container, Eyebrow, Heading, Section } from '@/components/ui'
import { clubhouseAmenities, siteLegend, sitePlanPoint } from '@/content/amenities'
import { legal } from '@/content/project'
import { cn } from '@/lib/cn'
import { SourceNote } from '@/sections/shared/SourceNote'
import { clubhousePlanPicture, sitePlanPicture } from './media'

const tabs = [
  { id: 'site', tab: 'Landscape', title: 'Site plan', source: 'Floor plan brochure p.8' },
  { id: 'clubhouse', tab: 'Clubhouse', title: 'Ground floor clubhouse', source: 'Floor plan brochure p.9' },
] as const

const plans: GalleryItem[] = [
  {
    id: 'site-plan',
    kind: 'image',
    picture: sitePlanPicture,
    alt: 'Purva Heritage site plan with numbered landscape amenities',
    caption: 'Site plan',
    credit: `Floor plan brochure p.8 · ${legal.artisticImpression}`,
  },
  {
    id: 'clubhouse-plan',
    kind: 'image',
    picture: clubhousePlanPicture,
    alt: 'Ground floor clubhouse plan with room names and sizes',
    caption: 'Ground floor clubhouse',
    credit: 'Floor plan brochure p.9 · Indicative',
  },
]

/**
 * Everything the plans list, not only what was photographed: the site plan
 * legend (hover or focus an item to find it on the plan) and the clubhouse
 * amenities with room sizes as printed.
 */
export function AmenityPlans() {
  const [active, setActive] = useState(0)
  const [spot, setSpot] = useState<number | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const uid = useId()

  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const next = (active + d + tabs.length) % tabs.length
    setActive(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <Section id="on-the-plans" tone="dark" aria-labelledby="plans-title">
      <Container grid className="gap-y-12">
        <Reveal staggerChildren={0.1} className="col-span-full flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <RevealItem>
            <Eyebrow>On the plans</Eyebrow>
            <Heading id="plans-title" size="h1" className="mt-6 max-w-2xl font-light">
              Every amenity, as drawn
            </Heading>
          </RevealItem>
          <RevealItem>
            <div role="tablist" aria-label="Plan" className="inline-flex border border-ivory-50/25" onKeyDown={onKey}>
              {tabs.map((t, i) => (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabRefs.current[i] = el
                  }}
                  role="tab"
                  id={`${uid}-tab-${t.id}`}
                  aria-selected={active === i}
                  aria-controls={`${uid}-panel-${t.id}`}
                  tabIndex={active === i ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={cn(
                    'label min-h-11 px-5 transition-colors duration-300',
                    active === i ? 'bg-ivory-50 text-charcoal-900' : 'text-ivory-50 hover:bg-ivory-50/10',
                  )}
                >
                  {t.tab}
                </button>
              ))}
            </div>
          </RevealItem>
        </Reveal>

        {tabs.map((t, i) => (
          <div
            key={t.id}
            role="tabpanel"
            id={`${uid}-panel-${t.id}`}
            aria-labelledby={`${uid}-tab-${t.id}`}
            hidden={active !== i}
            className="col-span-full grid grid-cols-1 gap-10 xl:grid-cols-12 xl:gap-x-8"
          >
            {/* Plan */}
            <figure className="xl:col-span-8">
              <div className={cn('relative overflow-hidden', t.id === 'site' ? 'bg-ivory-200' : 'bg-black')}>
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-label={`View the ${t.title.toLowerCase()} fullscreen`}
                  className="group block w-full cursor-zoom-in"
                >
                  <ResponsiveImage
                    picture={t.id === 'site' ? sitePlanPicture : clubhousePlanPicture}
                    alt={plans[i].alt}
                    sizes="(min-width: 80rem) 62vw, 100vw"
                    className="w-full"
                    imgClassName="h-auto object-contain"
                  />
                  <span
                    aria-hidden
                    className="absolute top-4 right-4 flex size-10 items-center justify-center bg-charcoal-900/60 text-ivory-50 transition-colors group-hover:text-gold-400"
                  >
                    <Maximize2 strokeWidth={1.25} className="size-4" />
                  </span>
                </button>
                {t.id === 'site' &&
                  siteLegend.map((item) => (
                    <span
                      key={item.no}
                      aria-hidden
                      style={sitePlanPoint(item.at)}
                      className={cn(
                        'pointer-events-none absolute size-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-gold-400 transition-[opacity,scale] duration-500 md:size-16',
                        spot === item.no ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
                      )}
                    />
                  ))}
              </div>
              <figcaption className="mt-3">
                <SourceNote>
                  {t.source}. {t.id === 'site' ? legal.artisticImpression : 'Room sizes as printed; indicative'}.
                </SourceNote>
              </figcaption>
            </figure>

            {/* Legend */}
            <div className="xl:col-span-4">
              <p className="label text-gold-400">{t.title}</p>
              {t.id === 'site' ? (
                <ol className="mt-5 border-t border-ivory-50/15" onMouseLeave={() => setSpot(null)}>
                  {siteLegend.map((item) => (
                    <li key={item.no}>
                      <button
                        type="button"
                        onMouseEnter={() => setSpot(item.no)}
                        onFocus={() => setSpot(item.no)}
                        onBlur={() => setSpot(null)}
                        onClick={() => setSpot(item.no)}
                        aria-pressed={spot === item.no}
                        className="group flex w-full items-baseline gap-5 border-b border-ivory-50/10 py-3 text-left"
                      >
                        <span className="label w-6 text-gold-400 tabular-nums">{String(item.no).padStart(2, '0')}</span>
                        <span
                          className={cn(
                            'font-display text-xl transition-colors',
                            spot === item.no ? 'text-gold-400' : 'text-ivory-50 group-hover:text-gold-400',
                          )}
                        >
                          {item.name}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              ) : (
                <dl className="mt-5 border-t border-ivory-50/15 text-sm">
                  {clubhouseAmenities.map((c) => (
                    <div key={c.name} className="flex items-baseline justify-between gap-4 border-b border-ivory-50/10 py-2.5">
                      <dt className="text-ivory-50">{c.name}</dt>
                      <dd className="font-display text-base whitespace-nowrap text-stone-300">{c.size ?? ''}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <SourceNote className="mt-4">
                {t.id === 'site'
                  ? 'Legend as printed on the site plan. Hover or focus an item to find it.'
                  : 'Clubhouse amenities as listed on the plan; sizes where the plan labels that room (W × L).'}
              </SourceNote>
            </div>
          </div>
        ))}
      </Container>

      <Lightbox items={plans} index={open} onIndexChange={setOpen} onClose={() => setOpen(null)} label="Amenity plans" />
    </Section>
  )
}
