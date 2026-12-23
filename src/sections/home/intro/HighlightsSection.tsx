import { CountUp, Reveal, RevealItem } from '@/components/motion'
import { Container, Eyebrow, Heading, Section } from '@/components/ui'
import { highlights } from '@/content/introduction'
import { SourceNote } from '@/sections/shared/SourceNote'
import { cn } from '@/lib/cn'

/** Vertical hairlines + inner padding: 2 columns below xl, 3 at xl. */
const cellRules = (i: number) => {
  const two = i % 2 === 0 ? 'border-r pr-4 pl-0 md:pr-10' : 'border-r-0 pl-4 pr-0 md:pl-10'
  const three = ['xl:border-r xl:pl-0 xl:pr-10', 'xl:border-r xl:pl-10 xl:pr-10', 'xl:border-r-0 xl:pl-10 xl:pr-0'][i % 3]
  return `${two} ${three}`
}

/**
 * 02 — Project highlights (dark). The brochure's six figures, set large,
 * counting up once on entry. Hairline grid, no cards.
 */
export function HighlightsSection() {
  return (
    <Section id="numbers" tone="dark" aria-labelledby="numbers-title">
      <Container grid className="gap-y-14 md:gap-y-20">
        <Reveal className="col-span-full max-w-2xl" staggerChildren={0.1}>
          <RevealItem>
            <Eyebrow index={2}>Project highlights</Eyebrow>
          </RevealItem>
          <RevealItem>
            <Heading id="numbers-title" size="h1" className="mt-8 font-light">
              {highlights.title}
            </Heading>
          </RevealItem>
        </Reveal>

        <Reveal
          as="ul"
          staggerChildren={0.09}
          className="col-span-full grid grid-cols-2 border-t hairline xl:grid-cols-3"
        >
          {highlights.stats.map((s, i) => (
            <li
              key={s.label}
              className={cn('border-b hairline py-10 md:py-14', cellRules(i))}
            >
              <RevealItem>
                <p className="font-display text-[2.6rem] leading-none font-light text-ivory-50 sm:text-stat">
                  {'prefix' in s && <span className="mr-1 align-[0.35em] text-h3 text-gold-400">{s.prefix}</span>}
                  <CountUp to={s.to} decimals={'decimals' in s ? s.decimals : 0} />
                  {'suffix' in s && s.suffix && <span className="text-gold-400">{s.suffix}</span>}
                  {'unit' in s && <span className="mt-2 block font-sans text-label tracking-[0.18em] text-stone-300 uppercase sm:mt-0 sm:ml-2 sm:inline">{s.unit}</span>}
                </p>
                <p className="label mt-4 text-stone-300">{s.label}</p>
              </RevealItem>
            </li>
          ))}
        </Reveal>

        <SourceNote className="col-span-full -mt-6 md:-mt-12">Source: {highlights.source}</SourceNote>
      </Container>
    </Section>
  )
}
