import { m } from 'framer-motion'
import { ResponsiveImage } from '@/components/media'
import { Button, Container } from '@/components/ui'
import { legal } from '@/content/project'
import { residencesIntro, showcaseRooms } from '@/content/residences'
import { units } from '@/content/units'
import { ease } from '@/lib/motion'
import { FloorPlanExplorer } from '@/sections/residences/FloorPlanExplorer'
import { FloorPlates } from '@/sections/residences/FloorPlates'
import { RoomChapter } from '@/sections/residences/RoomChapter'
import { RoomNav } from '@/sections/residences/RoomNav'
import { residencesHeroPicture } from '@/sections/residences/roomMedia'
import { SourceNote } from '@/sections/shared/SourceNote'

const navItems = [
  ...showcaseRooms.map((r) => ({ id: r.id, label: r.name })),
  { id: 'floor-plans', label: 'Floor plans' },
  { id: 'floor-plates', label: 'Floor plates' },
]

const layouts = (c: '2 BHK' | '3 BHK') => units.filter((u) => u.config === c).length

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, delay, ease: ease.cinematic },
})

/** /residences — the apartment, room by room, then configurations & plans. */
export default function ResidencesPage() {
  return (
    <>
      {/* Hero */}
      <section
        aria-labelledby="residences-title"
        data-tone="dark"
        className="relative isolate flex h-[88svh] min-h-[34rem] items-end overflow-hidden bg-charcoal-900 text-ivory-50"
      >
        <m.div
          className="absolute inset-0 -z-10"
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.4, ease: ease.cinematic }}
        >
          <ResponsiveImage
            picture={residencesHeroPicture}
            alt="Living and dining room of a Purva Heritage residence"
            sizes="(max-aspect-ratio: 2/1) 185svh, 100vw"
            priority
            className="h-full w-full"
            focus="45% 55%"
          />
        </m.div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-charcoal-900 via-charcoal-900/45 to-charcoal-900/30" />

        <Container className="pb-14 md:pb-20">
          <m.p data-reveal {...rise(0.2)} className="label text-gold-400">
            Residences
          </m.p>
          <m.h1 data-reveal {...rise(0.35)} id="residences-title" className="mt-6 font-display text-display font-light">
            {residencesIntro.title}
          </m.h1>
          <m.div data-reveal {...rise(0.55)} className="mt-6 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <p className="max-w-xl font-display text-h3 font-light text-ivory-50/90 italic">{residencesIntro.lead}</p>
            <ul className="label flex gap-6 text-stone-300">
              <li>{layouts('2 BHK')} × 2 BHK layouts</li>
              <li>{layouts('3 BHK')} × 3 BHK layouts</li>
            </ul>
          </m.div>
          <SourceNote className="mt-6 text-stone-300/80">
            {residencesIntro.source} · {legal.artisticImpression}
          </SourceNote>
        </Container>
      </section>

      <RoomNav items={navItems} />

      {showcaseRooms.map((room, i) => (
        <RoomChapter key={room.id} room={room} index={i} />
      ))}

      <FloorPlanExplorer />
      <FloorPlates />

      {/* Close */}
      <section data-tone="dark" className="bg-charcoal-900 py-section text-ivory-50">
        <Container className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="label text-gold-400">Private viewing</p>
            <p className="mt-6 max-w-2xl font-display text-h1 font-light">The exceptional, reserved for you</p>
            <SourceNote className="mt-4">Brochure p.8</SourceNote>
          </div>
          <Button to="/enquire">Enquire now</Button>
        </Container>
      </section>
    </>
  )
}
