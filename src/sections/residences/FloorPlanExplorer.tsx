import { AnimatePresence, m } from 'framer-motion'
import { Maximize2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Lightbox, type GalleryItem } from '@/components/gallery'
import { ResponsiveImage } from '@/components/media'
import { Reveal, RevealItem } from '@/components/motion'
import { Button, Container, Eyebrow, Heading, Section, WhatsAppIcon } from '@/components/ui'
import { composeEnquiry, whatsappHref } from '@/content/contact'
import { legal } from '@/content/project'
import { roomSchedules } from '@/content/residences'
import { formatArea, units, type Configuration, type UnitType } from '@/content/units'
import { cn } from '@/lib/cn'
import { ease } from '@/lib/motion'
import { SourceNote } from '@/sections/shared/SourceNote'
import { planFor } from './plans'

type View = '2d' | '3d'

const configs: Configuration[] = ['2 BHK', '3 BHK']

/** Window event (detail: unit id) that selects a unit in the explorer. */
export const SELECT_UNIT_EVENT = 'ph:select-unit'

/** Segmented control: hairline frame, gold fill for the selected option. */
function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
  disabled?: boolean
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex border border-charcoal-900/20">
      {options.map((o) => {
        const selected = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={selected}
            disabled={disabled}
            onClick={() => onChange(o.value)}
            className={cn(
              'label min-h-11 px-4 whitespace-nowrap transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-40 sm:px-5',
              selected ? 'bg-charcoal-900 text-ivory-50' : 'text-charcoal-900 hover:bg-charcoal-900/5',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

const areaRows = (u: UnitType) => [
  { label: 'RERA carpet area', value: u.reraCarpet },
  { label: 'Balcony area', value: u.balcony },
  { label: 'Usable carpet area', value: u.usableCarpet },
  { label: 'Super built-up area', value: u.superBuiltUp },
]

/**
 * Configurations & floor plans: choose 2/3 BHK, then a unit type; view its
 * 2D or 3D plan (fullscreen available) beside its area statement and room
 * schedule. Data: units.ts (area tables) + residences.ts (plan dimensions).
 */
export function FloorPlanExplorer() {
  const [config, setConfig] = useState<Configuration>('3 BHK')
  const typesFor = (c: Configuration) => units.filter((u) => u.config === c)
  const [unitId, setUnitId] = useState(typesFor('3 BHK')[0].id)
  const [view, setView] = useState<View>('2d')
  const [fullscreen, setFullscreen] = useState<number | null>(null)

  // The floor plates below can ask for a unit: "View plan" on a table row.
  useEffect(() => {
    const onSelect = (e: Event) => {
      const u = units.find((x) => x.id === (e as CustomEvent<string>).detail)
      if (!u) return
      setConfig(u.config)
      setUnitId(u.id)
      setView('2d')
    }
    window.addEventListener(SELECT_UNIT_EVENT, onSelect)
    return () => window.removeEventListener(SELECT_UNIT_EVENT, onSelect)
  }, [])

  const unit = units.find((u) => u.id === unitId)!
  const hasPlan = unit.planPages !== null
  const schedule = roomSchedules[unit.id]

  const lightboxItems = useMemo<GalleryItem[]>(() => {
    if (!unit.planPages) return []
    return (['2d', '3d'] as const).map((v) => ({
      id: `${unit.id}-${v}`,
      kind: 'image',
      picture: planFor(unit.id, v)!,
      alt: `${unit.config} ${unit.type} ${v === '2d' ? 'floor plan' : '3D floor plan'}`,
      caption: `${unit.config} · Type ${unit.type} · ${v === '2d' ? 'Plan' : '3D view'}`,
      credit: `Floor plan brochure p.${v === '2d' ? unit.planPages!.plan2d : unit.planPages!.plan3d} · Indicative`,
      contain: true,
    }))
  }, [unit])

  const chooseConfig = (c: Configuration) => {
    setConfig(c)
    setUnitId(typesFor(c)[0].id)
  }

  const picture = hasPlan ? planFor(unit.id, view) : undefined

  return (
    <Section id="floor-plans" tone="light" aria-labelledby="floor-plans-title" className="scroll-mt-[calc(var(--spacing-nav)+3.25rem)]">
      <Container grid className="gap-y-12">
        <Reveal className="col-span-full flex flex-col gap-8 md:flex-row md:items-end md:justify-between" staggerChildren={0.1}>
          <RevealItem>
            <Eyebrow index={7}>Configurations</Eyebrow>
            <Heading id="floor-plans-title" size="h1" className="mt-6 font-light">
              Floor plans
            </Heading>
          </RevealItem>
          <RevealItem>
            <Segmented label="Configuration" options={configs.map((c) => ({ value: c, label: c }))} value={config} onChange={chooseConfig} />
          </RevealItem>
        </Reveal>

        {/* Unit types */}
        <div className="col-span-full xl:col-span-3">
          <p className="label text-stone-500">Unit type</p>
          <ul className="mt-4 flex gap-2 overflow-x-auto [scrollbar-width:none] xl:flex-col xl:gap-0 xl:border-t xl:hairline">
            {typesFor(config).map((u) => {
              const selected = u.id === unitId
              return (
                <li key={u.id} className="shrink-0">
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setUnitId(u.id)}
                    className={cn(
                      'group relative flex w-full items-baseline justify-between gap-4 border px-4 py-3 text-left transition-colors duration-300 xl:border-0 xl:border-b xl:px-0 xl:py-4',
                      selected
                        ? 'border-charcoal-900 xl:border-[color-mix(in_srgb,var(--color-gold-400)_40%,transparent)]'
                        : 'border-charcoal-900/15 xl:border-[color-mix(in_srgb,var(--color-gold-400)_40%,transparent)]',
                    )}
                  >
                    <span className="flex items-baseline gap-3">
                      <span className={cn('font-display text-h3 transition-colors', selected ? 'text-charcoal-900' : 'text-stone-500 group-hover:text-charcoal-900')}>
                        Type {u.type}
                      </span>
                      <span className="label hidden text-stone-500 sm:inline">{u.facing}</span>
                    </span>
                    <span className="hidden text-sm text-stone-500 xl:inline">{formatArea(u.superBuiltUp)} sq ft</span>
                    <span
                      aria-hidden
                      className={cn(
                        'absolute bottom-[-1px] left-0 hidden h-px w-full origin-left bg-gold-700 transition-transform duration-500 xl:block',
                        selected ? 'scale-x-100' : 'scale-x-0',
                      )}
                    />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Plan */}
        <div className="col-span-full xl:col-span-6">
          <div className="flex items-center justify-between gap-4">
            <Segmented
              label="Plan view"
              options={[
                { value: '2d', label: '2D plan' },
                { value: '3d', label: '3D view' },
              ]}
              value={view}
              onChange={setView}
              disabled={!hasPlan}
            />
            {hasPlan && (
              <button
                type="button"
                onClick={() => setFullscreen(view === '2d' ? 0 : 1)}
                className="label inline-flex min-h-11 items-center gap-2 transition-colors hover:text-gold-700"
              >
                <Maximize2 aria-hidden strokeWidth={1.25} className="size-4" />
                Fullscreen
              </button>
            )}
          </div>

          <div className="relative mt-4 aspect-[4/3] overflow-hidden sm:aspect-[3/2] border border-charcoal-900/10 bg-white">
            <AnimatePresence initial={false} mode="popLayout">
              {picture ? (
                <m.button
                  key={`${unit.id}-${view}`}
                  type="button"
                  onClick={() => setFullscreen(view === '2d' ? 0 : 1)}
                  aria-label={`View ${unit.config} Type ${unit.type} ${view === '2d' ? 'plan' : '3D view'} fullscreen`}
                  className="absolute inset-0 cursor-zoom-in"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: ease.cinematic }}
                >
                  <ResponsiveImage
                    picture={picture}
                    alt={`${unit.config} Type ${unit.type} ${view === '2d' ? 'floor plan with room dimensions' : '3D floor plan'}`}
                    sizes="(min-width: 80rem) 50vw, 100vw"
                    className="h-full w-full"
                    imgClassName="object-contain p-4 md:p-8"
                  />
                </m.button>
              ) : (
                <m.div
                  key={`${unit.id}-none`}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <p className="font-display text-h3">Plan drawing not published</p>
                  <p className="max-w-sm text-sm text-stone-500">
                    The floor-plan brochure lists this unit type in its area tables but does not include a drawing for it.
                    Ask our team for the plan.
                  </p>
                </m.div>
              )}
            </AnimatePresence>
          </div>
          <SourceNote className="mt-3">
            {unit.planPages
              ? `Floor plan brochure p.${unit.planPages.plan2d} (plan) and p.${unit.planPages.plan3d} (3D). ${legal.artisticImpression}; furniture is indicative.`
              : 'Floor plan brochure, area tables pp.11–19.'}
          </SourceNote>
        </div>

        {/* Details */}
        <div className="col-span-full xl:col-span-3">
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={unit.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: ease.cinematic }}
            >
              <p className="label text-gold-700">
                {unit.config} · Type {unit.type}
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm xl:grid-cols-1">
                {[
                  ['Facing', unit.facing],
                  ['Floors', unit.floors],
                  ['Homes', String(unit.homes)],
                  ['Series', unit.series],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-charcoal-900/10 pb-2">
                    <dt className="text-stone-500">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>

              <dl className="mt-8 border-t border-charcoal-900">
                {areaRows(unit).map((row) => (
                  <div key={row.label} className="flex items-baseline justify-between gap-4 border-b hairline py-3">
                    <dt className="text-sm text-stone-500">{row.label}</dt>
                    <dd className="font-display text-h3 whitespace-nowrap">
                      {formatArea(row.value)} <span className="font-sans text-xs text-stone-500">sq ft</span>
                    </dd>
                  </div>
                ))}
              </dl>
              {unit.terraceVariant && (
                <p className="mt-4 text-sm text-stone-500">
                  Type {unit.terraceVariant.name} on floor {unit.terraceVariant.floor} adds a private terrace of{' '}
                  {formatArea(unit.terraceVariant.terrace)} sq ft.
                </p>
              )}

              {/* Standard enquiry plus this home type; the visitor sends it from WhatsApp. */}
              <Button
                href={whatsappHref(
                  composeEnquiry({ name: '', interest: `${unit.config}, Type ${unit.type} (${unit.facing} facing)`, time: '', note: '' }),
                )}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                icon={<WhatsAppIcon className="size-4" />}
                className="mt-8 w-full"
              >
                Ask about this home
              </Button>

              {schedule && (
                <details className="group mt-8 border-t hairline">
                  <summary className="label flex min-h-11 cursor-pointer list-none items-center justify-between py-3 [&::-webkit-details-marker]:hidden">
                    Room dimensions
                    <span aria-hidden className="text-gold-700 transition-transform duration-300 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <dl className="pb-2 text-sm">
                    {schedule.map((room, i) => (
                      <div key={`${room.key}-${i}`} className="flex justify-between gap-4 border-b border-charcoal-900/10 py-2">
                        <dt className="text-stone-500">{room.label}</dt>
                        <dd className="whitespace-nowrap">{room.size}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              )}
            </m.div>
          </AnimatePresence>
        </div>

        <SourceNote className="col-span-full">
          Areas from the floor plan brochure area tables (pp.11–19); super built-up area excludes private terrace.{' '}
          {legal.floorPlanNote}
        </SourceNote>
      </Container>

      <Lightbox
        items={lightboxItems}
        index={fullscreen}
        onIndexChange={setFullscreen}
        onClose={() => setFullscreen(null)}
        label={`${unit.config} Type ${unit.type}`}
      />
    </Section>
  )
}
