import { ImpressionCaption, ResponsiveImage } from '@/components/media'
import { ImageReveal, Parallax, Reveal, RevealItem } from '@/components/motion'
import { Container, Eyebrow, Heading, Section } from '@/components/ui'
import { concept, introduction } from '@/content/introduction'
import { SourceNote } from '@/sections/shared/SourceNote'
import balcony from '@/assets/renders/balcony-sunset.jpg?preset=full'

/**
 * 01 — Introduction & architectural concept (light).
 * Desktop: tall render left (7 cols), copy right; concept band beneath.
 */
export function IntroductionSection() {
  return (
    <Section id="manifesto" tone="light" aria-labelledby="manifesto-title">
      <Container grid className="gap-y-14 md:gap-y-20">
        {/* Heading row */}
        <Reveal className="col-span-full xl:col-span-9" staggerChildren={0.1}>
          <RevealItem>
            <Eyebrow index={1}>Introduction</Eyebrow>
          </RevealItem>
          <RevealItem>
            <Heading id="manifesto-title" size="display" className="mt-8">
              {introduction.title}
            </Heading>
          </RevealItem>
        </Reveal>

        {/* Render */}
        <figure className="relative col-span-full md:col-span-5 xl:col-span-7">
          <ImageReveal className="aspect-[4/5] md:aspect-[3/4] xl:aspect-[7/8]">
            <Parallax className="h-full" speed={0.86}>
              <ResponsiveImage
                picture={balcony}
                alt="Purva Heritage balconies at sunset, looking over the city"
                sizes="(min-width: 80rem) 52vw, (min-width: 48rem) 58vw, 100vw"
                className="h-full"
                focus="72% 50%"
              />
            </Parallax>
            <ImpressionCaption />
          </ImageReveal>
        </figure>

        {/* Copy */}
        <Reveal
          staggerChildren={0.12}
          className="col-span-full flex flex-col justify-end md:col-span-3 xl:col-span-4 xl:col-start-9"
        >
          <RevealItem>
            <span aria-hidden className="block h-px w-16 bg-gold-400" />
          </RevealItem>
          <RevealItem>
            <p className="mt-8 font-display text-h3 font-light italic">{introduction.lead}</p>
          </RevealItem>
          <RevealItem>
            <p className="mt-6 text-stone-500">{introduction.body}</p>
          </RevealItem>
          <RevealItem>
            <SourceNote className="mt-8">Source: {introduction.source}</SourceNote>
          </RevealItem>
        </Reveal>

        {/* Architectural concept */}
        <div className="col-span-full border-t hairline pt-14 md:pt-20">
          <div className="grid-editorial gap-y-12">
            <Reveal className="col-span-full xl:col-span-4" staggerChildren={0.1}>
              <RevealItem>
                <p className="label text-gold-700">{concept.title}</p>
              </RevealItem>
              <RevealItem>
                <blockquote className="mt-6 font-display text-h2 font-light text-balance">
                  “{concept.statement}”
                </blockquote>
              </RevealItem>
              <RevealItem>
                <SourceNote className="mt-6">Source: {concept.statementSource}</SourceNote>
              </RevealItem>
            </Reveal>

            <Reveal
              as="ol"
              staggerChildren={0.1}
              className="col-span-full grid gap-x-[var(--spacing-gutter)] gap-y-10 md:grid-cols-2 xl:col-span-7 xl:col-start-6"
            >
              {concept.principles.map((p, i) => (
                <li key={p.title}>
                  <RevealItem className="border-t hairline pt-6">
                    <p className="flex items-baseline gap-4">
                      <span className="font-display text-h3 text-gold-700">{String(i + 1).padStart(2, '0')}</span>
                      <span className="label">{p.title}</span>
                    </p>
                    <p className="mt-4 text-stone-500">{p.body}</p>
                    <SourceNote className="mt-4">{p.source}</SourceNote>
                  </RevealItem>
                </li>
              ))}
            </Reveal>
          </div>
        </div>
      </Container>
    </Section>
  )
}
