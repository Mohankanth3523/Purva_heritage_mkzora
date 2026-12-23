import { MediaGallery } from '@/components/gallery'
import { Reveal, RevealItem } from '@/components/motion'
import { Container, Eyebrow, Heading, Section } from '@/components/ui'
import type { ShowcaseRoom } from '@/content/residences'
import { cn } from '@/lib/cn'
import { SourceNote } from '@/sections/shared/SourceNote'
import { roomMedia } from './roomMedia'

interface RoomChapterProps {
  room: ShowcaseRoom
  index: number
}

/**
 * One room of the apartment: large gallery (8 cols) beside an editorial
 * caption column (4 cols); sides alternate down the page.
 */
export function RoomChapter({ room, index }: RoomChapterProps) {
  const flipped = index % 2 === 1
  const titleId = `room-${room.id}-title`

  return (
    <Section
      id={room.id}
      tone="dark"
      aria-labelledby={titleId}
      className="scroll-mt-[calc(var(--spacing-nav)+3.25rem)] border-t border-ivory-50/10 first-of-type:border-t-0"
    >
      <Container grid className="items-start gap-y-10">
        {/* Gallery */}
        <Reveal
          className={cn(
            'col-span-full xl:col-span-8',
            flipped ? 'xl:col-start-5 xl:row-start-1' : 'xl:col-start-1',
          )}
        >
          <MediaGallery items={roomMedia[room.id]} label={room.name} />
        </Reveal>

        {/* Caption column */}
        <Reveal
          staggerChildren={0.08}
          className={cn(
            'col-span-full md:col-span-6 xl:sticky xl:top-[calc(var(--spacing-nav)+5rem)] xl:col-span-4 xl:row-start-1',
            flipped ? 'xl:col-start-1' : 'xl:col-start-9',
          )}
        >
          <RevealItem>
            <Eyebrow index={index + 1}>{room.kicker ?? 'From the floor plans'}</Eyebrow>
          </RevealItem>
          <RevealItem>
            <Heading id={titleId} size="h1" className="mt-6 font-light">
              {room.name}
            </Heading>
          </RevealItem>

          {room.features && (
            <RevealItem>
              <ul className="mt-8 space-y-5">
                {room.features.map((f) => (
                  <li key={f.name} className="border-t border-ivory-50/15 pt-4">
                    <p className="label text-ivory-50">{f.name}</p>
                    <p className="mt-2 text-stone-300">{f.note}</p>
                  </li>
                ))}
              </ul>
            </RevealItem>
          )}
          {room.closing && (
            <RevealItem>
              <p className="mt-8 font-display text-h3 font-light text-gold-400 italic">{room.closing}</p>
            </RevealItem>
          )}
          {room.facts.map((fact) => (
            <RevealItem key={fact}>
              <p className="mt-6 text-stone-300">{fact}</p>
            </RevealItem>
          ))}

          <RevealItem>
            <dl className="mt-8 border-t hairline">
              {room.sizes.map((s) => (
                <div key={s.label} className="grid gap-1 border-b border-ivory-50/10 py-3 sm:grid-cols-[9rem_1fr] sm:gap-6">
                  <dt className="pt-1 text-[0.6875rem] tracking-[0.14em] text-stone-300 uppercase">{s.label}</dt>
                  <dd className="flex flex-wrap gap-x-4 gap-y-1 font-display text-lg text-ivory-50 sm:justify-end">
                    {s.values.map((v) => (
                      <span key={v} className="whitespace-nowrap">
                        {v}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </RevealItem>
          <RevealItem>
            <SourceNote className="mt-4">
              {room.footnote && <span className="mr-3">{room.footnote}</span>}
              Sizes as printed on the floor plans (W × L). Source: {room.source}
            </SourceNote>
          </RevealItem>
        </Reveal>
      </Container>
    </Section>
  )
}
