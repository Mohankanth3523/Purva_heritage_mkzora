import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { Reveal, RevealItem } from '@/components/motion'
import { Container, Eyebrow, Heading, Section } from '@/components/ui'
import { factSheet, factSheetNotes } from '@/content/introduction'
import { project } from '@/content/project'

/**
 * 05 — Verified project information (light).
 * A ledger of the project's published facts, each with its source document.
 * Prices, possession date and anything in `pendingConfirmation` are excluded.
 */
export function FactSheetSection() {
  return (
    <Section id="facts" tone="light" aria-labelledby="facts-title" className="bg-ivory-200/40">
      <Container grid className="gap-y-12 md:gap-y-16">
        <Reveal className="col-span-full self-start xl:sticky xl:top-[calc(var(--spacing-nav)+3rem)] xl:col-span-4" staggerChildren={0.1}>
          <RevealItem>
            <Eyebrow index={5}>Verified information</Eyebrow>
          </RevealItem>
          <RevealItem>
            <Heading id="facts-title" size="h1" className="mt-8 font-light">
              The project, on record
            </Heading>
          </RevealItem>
          <RevealItem>
            <p className="mt-6 text-stone-500">
              Each figure below is taken from Puravankara’s published project brochure, floor-plan brochure and project
              fact sheet. The source is noted against every line.
            </p>
          </RevealItem>
          <RevealItem>
            <a
              href={project.rera.url}
              target="_blank"
              rel="noopener noreferrer"
              className="label group mt-8 inline-flex items-center gap-2 transition-colors hover:text-gold-700"
            >
              Verify on Karnataka RERA
              <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </RevealItem>
        </Reveal>

        <div className="col-span-full xl:col-span-7 xl:col-start-6">
          <Reveal as="div" staggerChildren={0.05}>
            <dl className="border-t border-charcoal-900/80">
              {factSheet.map((row) => (
                <RevealItem
                  key={row.label}
                  className="grid grid-cols-1 gap-x-6 gap-y-1 border-b hairline py-5 sm:grid-cols-[11rem_1fr] md:py-6 lg:grid-cols-[11rem_1fr_auto]"
                >
                  <dt className="label pt-1 text-stone-500">{row.label}</dt>
                  <dd className="min-w-0">
                    <span
                      className={
                        row.compact
                          ? 'block pt-1 font-sans text-base font-normal tracking-wide break-all sm:break-normal'
                          : 'font-display text-h3'
                      }
                    >
                      {row.value}
                    </span>
                    {row.detail && <span className="mt-1 block text-sm text-stone-500">{row.detail}</span>}
                  </dd>
                  <dd className="pt-1 text-[0.6875rem] tracking-wide text-stone-500 sm:col-start-2 lg:col-start-auto lg:text-right">
                    <span className="sr-only">Source: </span>
                    {row.source}
                  </dd>
                </RevealItem>
              ))}
            </dl>
          </Reveal>

          <Reveal className="mt-10 space-y-3 text-[0.75rem] leading-relaxed text-stone-500">
            {factSheetNotes.map((n) => (
              <p key={n}>{n}</p>
            ))}
            <p>
              Visuals are artistic impressions.{' '}
              <Link to="/disclaimer" className="underline decoration-gold-700/50 underline-offset-4 hover:text-charcoal-900">
                Read the full disclaimer
              </Link>
              .
            </p>
          </Reveal>
        </div>
      </Container>
    </Section>
  )
}
