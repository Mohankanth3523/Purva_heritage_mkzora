import { AnimatePresence, m } from 'framer-motion'
import { ArrowUpRight, Maximize2 } from 'lucide-react'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { useLenis } from '@/app/providers/lenis-context'
import { Lightbox, type GalleryItem } from '@/components/gallery'
import { ResponsiveImage } from '@/components/media'
import { Reveal, RevealItem } from '@/components/motion'
import { Container, Eyebrow, Heading, Section } from '@/components/ui'
import { floorPlates, type PlateRow } from '@/content/floorPlates'
import { legal } from '@/content/project'
import { formatArea, units } from '@/content/units'
import { cn } from '@/lib/cn'
import { ease } from '@/lib/motion'
import type { Picture } from '@/types/picture'
import { SourceNote } from '@/sections/shared/SourceNote'
import { SELECT_UNIT_EVENT } from './FloorPlanExplorer'

/** The brochure's plan pages, rendered whole: title, series labels and north point untouched. */
const plates = import.meta.glob<Picture>('/src/assets/plates/*.jpg', { eager: true, query: { preset: 'plan' }, import: 'default' })
const plateFor = (id: string) => plates[`/src/assets/plates/${id}.jpg`]

const items: GalleryItem[] = floorPlates.map((p) => ({
  id: p.id,
  kind: 'image',
  picture: plateFor(p.id),
  alt: `${p.title} plan of Purva Heritage, with series 01 to 08 labelled`,
  caption: p.title,
  credit: `Floor plan brochure p.${p.planPage} · Indicative`,
}))

const unitOf = (r: PlateRow) => units.find((u) => u.id === r.unitId)!

/**
 * Floor by floor: each plan page as published, with the area table for that
 * floor beneath it. "View plan" hands the unit to the explorer above.
 */
export function FloorPlates() {
  const [active, setActive] = useState(2)
  const [open, setOpen] = useState<number | null>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const lenis = useLenis()
  const uid = useId()
  const plate = floorPlates[active]

  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const next = (active + d + floorPlates.length) % floorPlates.length
    setActive(next)
    tabRefs.current[next]?.focus()
  }

  const viewPlan = (unitId: string) => {
    window.dispatchEvent(new CustomEvent(SELECT_UNIT_EVENT, { detail: unitId }))
    const target = document.getElementById('floor-plans')
    if (!target) return
    if (lenis) lenis.scrollTo(target, { offset: -(72 + 52), duration: 1.4 })
    else target.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <Section
      id="floor-plates"
      tone="dark"
      aria-labelledby="floor-plates-title"
      className="scroll-mt-[calc(var(--spacing-nav)+3.25rem)]"
    >
      <Container grid className="gap-y-10">
        <Reveal staggerChildren={0.1} className="col-span-full flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
          <RevealItem>
            <Eyebrow index={8}>Floor plates</Eyebrow>
            <Heading id="floor-plates-title" size="h1" className="mt-6 font-light">
              Floor by floor
            </Heading>
            <p className="mt-6 max-w-xl text-stone-300">
              Nineteen residential floors above the ground-floor clubhouse: seven homes on the first floor, eight on each
              floor from the second to the eighteenth, and five on the nineteenth, beside its terraces.
            </p>
          </RevealItem>
          <RevealItem>
            <div
              role="tablist"
              aria-label="Floor"
              onKeyDown={onKey}
              className="flex max-w-full overflow-x-auto border border-ivory-50/25 [scrollbar-width:none]"
            >
              {floorPlates.map((p, i) => (
                <button
                  key={p.id}
                  ref={(el) => {
                    tabRefs.current[i] = el
                  }}
                  role="tab"
                  id={`${uid}-tab-${p.id}`}
                  aria-selected={active === i}
                  aria-controls={`${uid}-panel`}
                  tabIndex={active === i ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={cn(
                    'label min-h-11 shrink-0 px-4 whitespace-nowrap transition-colors duration-300 sm:px-5',
                    active === i ? 'bg-ivory-50 text-charcoal-900' : 'text-ivory-50 hover:bg-ivory-50/10',
                  )}
                >
                  {p.short}
                </button>
              ))}
            </div>
          </RevealItem>
        </Reveal>

        <div
          role="tabpanel"
          id={`${uid}-panel`}
          aria-labelledby={`${uid}-tab-${plate.id}`}
          className="col-span-full"
        >
          {/* Plate */}
          <div className="relative aspect-[3600/2546] overflow-hidden bg-[#1d1230]">
            <AnimatePresence initial={false} mode="popLayout">
              <m.button
                key={plate.id}
                type="button"
                onClick={() => setOpen(active)}
                aria-label={`View the ${plate.title.toLowerCase()} plan fullscreen`}
                className="group absolute inset-0 cursor-zoom-in"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: ease.cinematic }}
              >
                <ResponsiveImage
                  picture={plateFor(plate.id)}
                  alt={`${plate.title} plan`}
                  sizes="(min-width: 90rem) 84rem, 100vw"
                  className="h-full w-full"
                  imgClassName="object-contain"
                />
                <span className="label absolute right-2 bottom-2 flex items-center gap-2 bg-charcoal-900/70 px-3 py-2 sm:right-4 sm:bottom-4 text-ivory-50 transition-colors group-hover:text-gold-400">
                  <Maximize2 aria-hidden strokeWidth={1.25} className="size-4" />
                  <span className="hidden sm:inline">Fullscreen &amp; zoom</span>
                </span>
              </m.button>
            </AnimatePresence>
          </div>
          <SourceNote className="mt-3">
            Floor plan brochure p.{plate.planPage} (plan) and p.{plate.tablePage} (areas).{' '}
            {plate.repeats > 1 ? `One plan for ${plate.repeats} floors.` : ''}
          </SourceNote>

          {/* Area table */}
          <div className="mt-10 flex items-baseline justify-between gap-6">
            <p className="label text-gold-400">
              {plate.title} · {plate.rows.length} homes{plate.repeats > 1 ? ' per floor' : ''}
            </p>
            <p className="hidden text-[0.6875rem] tracking-wide text-stone-300 md:block">Areas in sq ft</p>
          </div>

          {/* Desktop table */}
          <table className="mt-4 hidden w-full border-t border-ivory-50/25 text-sm md:table">
            <caption className="sr-only">Areas for each home on the {plate.title.toLowerCase()}, in square feet</caption>
            <thead>
              <tr className="text-left text-[0.6875rem] tracking-[0.12em] text-stone-300 uppercase">
                {['Series', 'Unit type', 'Facing', 'RERA carpet', 'Balcony', 'Usable carpet', 'Super built-up*', 'Private terrace', ''].map((h, i) => (
                  <th key={h || i} scope="col" className={cn('py-3 pr-4 font-normal', i >= 3 && i <= 7 && 'text-right')}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {plate.rows.map((r) => {
                const u = unitOf(r)
                return (
                  <tr key={r.series} className="border-t border-ivory-50/10">
                    <td className="py-3 pr-4 text-gold-400 tabular-nums">{r.series}</td>
                    <th scope="row" className="py-3 pr-4 text-left font-display text-lg font-normal">
                      {u.config} · {r.variant?.name ?? u.type}
                    </th>
                    <td className="py-3 pr-4 text-stone-300">{u.facing}</td>
                    <td className="py-3 pr-4 text-right tabular-nums">{formatArea(u.reraCarpet)}</td>
                    <td className="py-3 pr-4 text-right tabular-nums">{formatArea(u.balcony)}</td>
                    <td className="py-3 pr-4 text-right tabular-nums">{formatArea(u.usableCarpet)}</td>
                    <td className="py-3 pr-4 text-right tabular-nums">{formatArea(u.superBuiltUp)}</td>
                    <td className="py-3 pr-4 text-right tabular-nums">{r.variant ? formatArea(r.variant.terrace) : '–'}</td>
                    <td className="py-3 text-right">
                      {u.planPages ? (
                        <button
                          type="button"
                          onClick={() => viewPlan(u.id)}
                          className="label inline-flex min-h-11 items-center gap-1 text-ivory-50 transition-colors hover:text-gold-400"
                        >
                          Plan <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-4" />
                        </button>
                      ) : (
                        <span className="text-[0.6875rem] text-stone-300">No drawing published</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {/* Mobile list */}
          <ul className="mt-4 border-t border-ivory-50/25 md:hidden">
            {plate.rows.map((r) => {
              const u = unitOf(r)
              return (
                <li key={r.series} className="border-b border-ivory-50/10 py-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="font-display text-xl">
                      <span className="mr-3 font-sans text-xs text-gold-400">{r.series}</span>
                      {u.config} · {r.variant?.name ?? u.type}
                    </p>
                    <p className="label text-stone-300">{u.facing}</p>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
                    {(
                      [
                        ['RERA carpet', u.reraCarpet],
                        ['Balcony', u.balcony],
                        ['Usable carpet', u.usableCarpet],
                        ['Super built-up*', u.superBuiltUp],
                        ...(r.variant ? ([['Private terrace', r.variant.terrace]] as const) : []),
                      ] as const
                    ).map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-2">
                        <dt className="text-stone-300">{k}</dt>
                        <dd className="tabular-nums">{formatArea(v)}</dd>
                      </div>
                    ))}
                  </dl>
                  {u.planPages && (
                    <button
                      type="button"
                      onClick={() => viewPlan(u.id)}
                      className="label mt-2 inline-flex min-h-11 items-center gap-1 text-gold-400"
                    >
                      View plan <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-4" />
                    </button>
                  )}
                </li>
              )
            })}
          </ul>

          <SourceNote className="mt-4">
            Areas in sq ft, from the floor plan brochure p.{plate.tablePage}. *Super built-up area excludes the private
            terrace area. {legal.floorPlanNote}
          </SourceNote>
        </div>
      </Container>

      <Lightbox items={items} index={open} onIndexChange={setOpen} onClose={() => setOpen(null)} label="Floor plates" />
    </Section>
  )
}
