import { m } from 'framer-motion'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { ImpressionCaption, ResponsiveImage } from '@/components/media'
import { ImageReveal, Reveal, RevealItem } from '@/components/motion'
import { Container, Eyebrow, Heading, Section } from '@/components/ui'
import { specifications, type RoomId } from '@/content/introduction'
import { cn } from '@/lib/cn'
import { duration, ease } from '@/lib/motion'
import { SourceNote } from '@/sections/shared/SourceNote'
import type { Picture } from '@/types/picture'
import living from '@/assets/renders/interior-living.jpg?preset=half'
import bedroom from '@/assets/renders/interior-bedroom.jpg?preset=half'
import bath from '@/assets/renders/interior-bath.jpg?preset=half'
import kitchen from '@/assets/renders/interior-kitchen.jpg?preset=half'

const images: Record<RoomId, { picture: Picture; alt: string; focus: string }> = {
  living: { picture: living, alt: 'Living and dining room interior', focus: '45% 60%' },
  bedroom: { picture: bedroom, alt: 'Master bedroom with walk-in wardrobe and wooden flooring', focus: '55% 55%' },
  bath: { picture: bath, alt: 'Master bath with rain shower and glass partition', focus: '50% 60%' },
  kitchen: { picture: kitchen, alt: 'Kitchen with full-length counter', focus: '40% 55%' },
}

/**
 * 04 — In-home specifications (dark), quoted from Brochure pp.13–16.
 * A room selector drives a crossfading render and that room's features.
 * All four rooms' text is always in the HTML (inactive panels are `hidden`).
 */
export function SpecificationsSection() {
  const [active, setActiveState] = useState<RoomId>('living')
  const [switched, setSwitched] = useState(false)
  const setActive = (id: RoomId) => {
    setSwitched(true)
    setActiveState(id)
  }
  const baseId = useId()
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const rooms = specifications.rooms

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const forward = e.key === 'ArrowRight' || e.key === 'ArrowDown'
    const back = e.key === 'ArrowLeft' || e.key === 'ArrowUp'
    if (!forward && !back) return
    e.preventDefault()
    const next = (i + (forward ? 1 : -1) + rooms.length) % rooms.length
    setActive(rooms[next].id)
    tabs.current[next]?.focus()
  }

  return (
    <Section id="interiors" tone="dark" aria-labelledby="interiors-title">
      <Container grid className="gap-y-12 md:gap-y-16">
        <Reveal className="col-span-full max-w-3xl" staggerChildren={0.1}>
          <RevealItem>
            <Eyebrow index={4}>Project specifications</Eyebrow>
          </RevealItem>
          <RevealItem>
            <Heading id="interiors-title" size="h1" className="mt-8 font-light">
              {specifications.title}
            </Heading>
          </RevealItem>
        </Reveal>

        {/* Room selector */}
        <div className="col-span-full md:col-span-3 xl:col-span-4">
          <div
            role="tablist"
            aria-label="Rooms"
            aria-orientation="vertical"
            className="-mx-6 flex overflow-x-auto px-6 [scrollbar-width:none] md:mx-0 md:flex-col md:overflow-visible md:px-0"
          >
            {rooms.map((r, i) => {
              const selected = r.id === active
              return (
                <button
                  key={r.id}
                  ref={(el) => {
                    tabs.current[i] = el
                  }}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${r.id}`}
                  aria-selected={selected}
                  aria-controls={`${baseId}-panel-${r.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(r.id)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className={cn(
                    'group relative flex shrink-0 flex-col items-start gap-1 border-b border-ivory-50/10 py-4 pr-8 text-left transition-colors duration-300 md:py-6 md:pr-0',
                    selected ? 'text-ivory-50' : 'text-stone-300/70 hover:text-ivory-50',
                  )}
                >
                  <span className="flex items-baseline gap-4">
                    <span className="label text-gold-400">{String(i + 1).padStart(2, '0')}</span>
                    <span className="font-display text-h3 whitespace-nowrap md:text-h2">{r.name}</span>
                  </span>
                  <span className="label hidden pl-9 text-stone-300 md:block">{r.kicker}</span>
                  {selected && (
                    <m.span
                      layoutId={`${baseId}-rule`}
                      className="absolute inset-x-0 -bottom-px h-px bg-gold-400"
                      transition={{ duration: 0.6, ease: ease.cinematic }}
                    />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Render + features */}
        <div className="col-span-full md:col-span-5 xl:col-span-7 xl:col-start-6">
          <ImageReveal from="right" className="aspect-[4/3] bg-charcoal-700">
            {rooms.map((r) => {
              const img = images[r.id]
              const selected = r.id === active
              return (
                <m.div
                  key={r.id}
                  aria-hidden={!selected}
                  className="absolute inset-0"
                  initial={false}
                  animate={{ opacity: selected ? 1 : 0, scale: selected ? 1 : 1.04 }}
                  transition={{ duration: duration.crossfade * 1.3, ease: ease.cinematic }}
                >
                  <ResponsiveImage
                    picture={img.picture}
                    alt={selected ? img.alt : ''}
                    sizes="(min-width: 80rem) 52vw, (min-width: 48rem) 58vw, 100vw"
                    className="h-full"
                    focus={img.focus}
                  />
                </m.div>
              )
            })}
            <ImpressionCaption />
          </ImageReveal>

          {rooms.map((r) => (
            <div
              key={r.id}
              role="tabpanel"
              id={`${baseId}-panel-${r.id}`}
              aria-labelledby={`${baseId}-tab-${r.id}`}
              hidden={r.id !== active}
              className="mt-10"
            >
              <p className="label text-gold-400 md:hidden">{r.kicker}</p>
              {/* Remounts on selection so the features stagger in; static on first paint. */}
              <ul key={r.id === active && switched ? `${r.id}-on` : r.id} className="mt-6 grid gap-x-[var(--spacing-gutter)] gap-y-8 md:mt-0 xl:grid-cols-3">
                {r.features.map((f, i) => (
                  <m.li
                    key={`${r.id}-${f.name}`}
                    initial={switched ? { opacity: 0, y: 12 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.08 * i, ease: ease.cinematic }}
                    className="border-t border-ivory-50/15 pt-5"
                  >
                    <p className="label text-ivory-50">{f.name}</p>
                    <p className="mt-3 text-stone-300">{f.note}</p>
                  </m.li>
                ))}
              </ul>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
                <p className="font-display text-h3 font-light text-gold-400 italic">{r.closing}</p>
                <SourceNote>
                  {'footnote' in r && <span className="mr-3">{r.footnote}</span>}
                  Source: {r.source}
                </SourceNote>
              </div>
            </div>
          ))}
        </div>

        <SourceNote className="col-span-full">
          Specifications as described in the project brochure. The Puravankara Group reserves the right to add, delete,
          or alter any specifications.
        </SourceNote>
      </Container>
    </Section>
  )
}
