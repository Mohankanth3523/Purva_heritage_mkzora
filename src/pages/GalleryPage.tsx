import { m } from 'framer-motion'
import { Play } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useLenis } from '@/app/providers/lenis-context'
import { Lightbox } from '@/components/gallery'
import { ResponsiveImage } from '@/components/media'
import { Button, Container, Eyebrow } from '@/components/ui'
import { legal } from '@/content/project'
import { cn } from '@/lib/cn'
import { ease } from '@/lib/motion'
import { categories, catalogue, type Category, type Entry } from '@/sections/gallery/catalogue'
import { SourceNote } from '@/sections/shared/SourceNote'

type Filter = Category | 'all'

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, delay, ease: ease.cinematic },
})

const countOf = (c: Filter) => (c === 'all' ? catalogue.length : catalogue.filter((e) => e.category === c).length)

/** One photograph: natural proportions, caption beneath, opens fullscreen. */
function Tile({ entry, onOpen, order }: { entry: Entry; onOpen: () => void; order: number }) {
  const { item } = entry
  const isFilm = item.kind === 'video'
  return (
    <m.li
      data-reveal
      className={cn('mb-8 break-inside-avoid md:mb-10', isFilm && 'mb-0 md:mb-0')}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, delay: (order % 3) * 0.08, ease: ease.cinematic }}
    >
      <button type="button" onClick={onOpen} className="group block w-full cursor-zoom-in text-left" aria-label={`Open ${item.caption} fullscreen`}>
        <span
          className={cn('relative block overflow-hidden bg-charcoal-700', item.kind === 'image' && item.contain && 'bg-white')}
          style={{ aspectRatio: String(entry.ratio) }}
        >
          {item.kind === 'image' ? (
            <ResponsiveImage
              picture={item.picture}
              alt={item.alt}
              sizes="(min-width: 80rem) 30vw, (min-width: 40rem) 48vw, 100vw"
              className="h-full w-full"
              imgClassName={cn(
                'transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]',
                item.contain && 'object-contain p-3',
              )}
            />
          ) : (
            <>
              <img
                src={item.poster}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
              />
              <span aria-hidden className="absolute inset-0 bg-linear-to-t from-charcoal-900/70 via-transparent to-transparent" />
              <span
                aria-hidden
                className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ivory-50/60 text-ivory-50 backdrop-blur-sm transition-colors duration-500 group-hover:border-gold-400 group-hover:text-gold-400 md:size-20"
              >
                <Play strokeWidth={1.25} className="ml-1 size-6" />
              </span>
              {item.duration && (
                <span className="label absolute right-4 bottom-4 text-ivory-50">{item.duration}</span>
              )}
            </>
          )}
        </span>
        <span className="mt-4 block">
          <span className="block font-display text-xl transition-colors duration-300 group-hover:text-gold-400 md:text-2xl">
            {item.caption}
          </span>
          <span className="mt-1 block text-[0.6875rem] tracking-wide text-stone-300">{item.credit}</span>
        </span>
      </button>
    </m.li>
  )
}

/**
 * /gallery: every project image and film, by chapter. Filters narrow the
 * view; the fullscreen viewer moves through whatever is showing.
 */
export default function GalleryPage() {
  const [filter, setFilter] = useState<Filter>('all')
  const [open, setOpen] = useState<number | null>(null)
  const lenis = useLenis()

  // Changing the filter from further down: bring the top of the grid back into view.
  const choose = (f: Filter) => {
    setFilter(f)
    const grid = document.getElementById('gallery-grid')
    if (!grid || grid.getBoundingClientRect().top > 0) return
    if (lenis) lenis.scrollTo(grid, { offset: -140, duration: 0.9 })
    else grid.scrollIntoView()
  }

  const visible = useMemo(() => (filter === 'all' ? catalogue : catalogue.filter((e) => e.category === filter)), [filter])
  const lightboxItems = useMemo(() => visible.map((e) => e.item), [visible])
  const indexOf = (e: Entry) => visible.indexOf(e)

  const photos = catalogue.filter((e) => e.item.kind === 'image').length
  const films = catalogue.length - photos

  const filters: { id: Filter; label: string }[] = [{ id: 'all', label: 'All' }, ...categories]

  return (
    <div data-tone="dark" className="bg-charcoal-900 text-ivory-50">
      {/* Header */}
      <section aria-labelledby="gallery-title" className="pt-[calc(var(--spacing-nav)+4rem)] pb-10 md:pt-[calc(var(--spacing-nav)+6rem)] md:pb-14">
        <Container>
          <m.div data-reveal {...rise(0.1)}>
            <Eyebrow>Gallery</Eyebrow>
          </m.div>
          <m.h1 data-reveal {...rise(0.25)} id="gallery-title" className="mt-6 font-display text-display font-light">
            Gallery &amp; films
          </m.h1>
          <m.p data-reveal {...rise(0.4)} className="mt-6 max-w-xl text-lg text-stone-300">
            {photos} images and {films} films, all from the project’s own brochures and films. Open any of them full
            screen; zoom in on the plans.
          </m.p>
        </Container>
      </section>

      {/* Filters */}
      <div className="sticky top-[var(--spacing-nav)] z-30 border-y border-ivory-50/10 bg-charcoal-900/90 backdrop-blur-md">
        <Container>
          <div role="group" aria-label="Show" className="-mx-1 flex gap-1 overflow-x-auto py-3 [scrollbar-width:none]">
            {filters.map((f) => {
              const on = filter === f.id
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => choose(f.id)}
                  className={cn(
                    'label flex min-h-11 shrink-0 items-center gap-2 px-4 whitespace-nowrap transition-colors duration-300',
                    on ? 'bg-ivory-50 text-charcoal-900' : 'text-ivory-50 hover:bg-ivory-50/10',
                  )}
                >
                  {f.label}
                  <span className={cn('tabular-nums', on ? 'text-charcoal-900/50' : 'text-ivory-50/40')}>{countOf(f.id)}</span>
                </button>
              )
            })}
          </div>
        </Container>
      </div>

      {/* Chapters */}
      <div id="gallery-grid" className="pt-14 pb-section md:pt-20">
        {categories.map((c, ci) => {
          const entries = catalogue.filter((e) => e.category === c.id)
          const shown = filter === 'all' || filter === c.id
          return (
            <section
              key={c.id}
              id={`gallery-${c.id}`}
              aria-labelledby={`gallery-${c.id}-title`}
              hidden={!shown}
              className="mb-16 md:mb-24"
            >
              <Container>
                <div className="mb-8 flex items-baseline justify-between gap-6 border-t border-ivory-50/15 pt-6 md:mb-12">
                  <h2 id={`gallery-${c.id}-title`} className="font-display text-h2 font-light">
                    <span className="label mr-4 align-middle text-gold-400">{String(ci + 1).padStart(2, '0')}</span>
                    {c.label}
                  </h2>
                  <p className="label text-stone-300">{entries.length}</p>
                </div>
                <ul className={cn(c.id === 'films' ? 'grid gap-x-6 gap-y-12 md:grid-cols-2 md:gap-x-10' : 'gap-6 sm:columns-2 md:gap-10 xl:columns-3')}>
                  {entries.map((e, i) => (
                    <Tile key={e.item.id} entry={e} order={i} onOpen={() => setOpen(indexOf(e))} />
                  ))}
                </ul>
                {c.id === 'films' && (
                  <SourceNote className="mt-8">
                    Films play with sound. The walk-through, lifestyle and sustainability films are supplied at 848 px wide.
                  </SourceNote>
                )}
              </Container>
            </section>
          )
        })}

        <Container>
          <div className="flex flex-col gap-6 border-t border-ivory-50/15 pt-10 md:flex-row md:items-center md:justify-between">
            <SourceNote className="max-w-3xl">{legal.brochureDisclaimer}</SourceNote>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Button to="/residences#floor-plans" variant="secondary">
                Floor plans
              </Button>
              <Button to="/enquire">Enquire now</Button>
            </div>
          </div>
        </Container>
      </div>

      <Lightbox
        items={lightboxItems}
        index={open}
        onIndexChange={setOpen}
        onClose={() => setOpen(null)}
        label={filter === 'all' ? 'Gallery' : categories.find((c) => c.id === filter)!.label}
      />
    </div>
  )
}
