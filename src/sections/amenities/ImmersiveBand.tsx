import { ResponsiveImage } from '@/components/media'
import { ImageReveal, Parallax, Reveal, RevealItem } from '@/components/motion'
import { Container } from '@/components/ui'
import { amenities, type AmenityId } from '@/content/amenities'
import { amenityAlt, amenityCredit, amenityFocus, amenityPicture } from './media'

interface ImmersiveBandProps {
  amenity: AmenityId
  /** Small label above the title, e.g. "In the clubhouse". */
  kicker: string
}

/**
 * A single amenity at full bleed: the photograph unveils and drifts with the
 * scroll; title, film line and plan detail settle over a low scrim.
 */
export function ImmersiveBand({ amenity, kicker }: ImmersiveBandProps) {
  const a = amenities[amenity]
  const titleId = `band-${amenity}-title`
  return (
    <section
      id={amenity}
      data-tone="dark"
      aria-labelledby={titleId}
      className="relative isolate flex h-[100svh] min-h-[36rem] items-end overflow-hidden bg-charcoal-900 text-ivory-50"
    >
      <ImageReveal parallax={false} className="absolute inset-0 -z-10">
        <Parallax className="h-full w-full" speed={0.84}>
          <ResponsiveImage
            picture={amenityPicture(amenity)}
            alt={amenityAlt(amenity)}
            sizes="(max-aspect-ratio: 5/4) 125svh, 100vw"
            focus={amenityFocus[amenity]}
            className="h-full w-full"
          />
        </Parallax>
      </ImageReveal>
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-charcoal-900/90 via-charcoal-900/35 to-charcoal-900/10" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-charcoal-900/55 via-charcoal-900/15 to-transparent" />

      <Container className="pb-24 md:pb-20">
        <Reveal staggerChildren={0.12} className="max-w-3xl">
          <RevealItem>
            <p className="label text-gold-400">{kicker}</p>
          </RevealItem>
          <RevealItem>
            <h2 id={titleId} className="mt-5 font-display text-display font-light text-balance">
              {a.name}
            </h2>
          </RevealItem>
          {a.line && (
            <RevealItem>
              <p className="mt-5 font-display text-h3 font-light text-ivory-50/90 italic">“{a.line}”</p>
            </RevealItem>
          )}
          <RevealItem>
            {a.detail && <p className="mt-5 max-w-xl text-stone-300">{a.detail}</p>}
            <p className="mt-4 text-[0.6875rem] tracking-wide text-stone-300/80">
              {amenityCredit(amenity)}
              {a.line && ' · Line from the lifestyle film'}
            </p>
          </RevealItem>
        </Reveal>
      </Container>
    </section>
  )
}
