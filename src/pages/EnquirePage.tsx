import { m } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { Container, Eyebrow } from '@/components/ui'
import { contact } from '@/content/contact'
import { developer, project } from '@/content/project'
import { ease } from '@/lib/motion'
import { ContactChannels, EnquiryComposer } from '@/sections/enquire'

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, delay, ease: ease.cinematic },
})

/**
 * /enquire: call or WhatsApp straight away, or compose an enquiry that opens
 * in WhatsApp. There is no backend, so nothing here claims to receive,
 * store or confirm an enquiry.
 */
export default function EnquirePage() {
  return (
    <div data-tone="dark" className="bg-charcoal-900 text-ivory-50">
      <Container grid className="gap-y-16 pt-[calc(var(--spacing-nav)+4rem)] pb-section md:pt-[calc(var(--spacing-nav)+6rem)]">
        {/* Direct channels and project details */}
        <div className="col-span-full md:col-span-8 xl:col-span-5">
          <m.div data-reveal {...rise(0.1)}>
            <Eyebrow>Enquire · {project.status}</Eyebrow>
            <h1 className="mt-6 font-display text-display font-light">
              Speak to us
              <span className="block text-ivory-50/60 italic">about {project.name}</span>
            </h1>
            <p className="mt-8 max-w-md text-lg text-stone-300">
              For apartment details and pricing, call or WhatsApp {contact.phone}, or request a call back here and
              our sales team will ring you.
            </p>
          </m.div>

          <m.div data-reveal {...rise(0.3)}>
            <ContactChannels className="mt-12" />
          </m.div>

          <m.dl data-reveal {...rise(0.45)} className="mt-12 grid gap-8 sm:grid-cols-2 xl:grid-cols-1">
            <div>
              <dt className="label text-gold-400">The site</dt>
              <dd className="mt-3 text-stone-300">
                {project.addressLine}, {project.city}
                <a
                  href={project.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label mt-3 flex items-center gap-2 text-ivory-50 hover:text-gold-400"
                >
                  Open in Google Maps <ArrowUpRight aria-hidden size={14} strokeWidth={1.25} />
                </a>
              </dd>
            </div>
            <div>
              <dt className="label text-gold-400">Developer</dt>
              <dd className="mt-3 text-stone-300">
                {developer.name}
                <span className="block">{developer.corporateOffice}</span>
                <a href={`mailto:${developer.email}`} className="mt-3 block text-ivory-50 hover:text-gold-400">
                  {developer.email}
                </a>
              </dd>
            </div>
            <div className="sm:col-span-2 xl:col-span-1">
              <dt className="label text-gold-400">RERA</dt>
              <dd className="mt-3 text-sm break-all text-stone-300">{project.rera.number}</dd>
            </div>
          </m.dl>
        </div>

        {/* Composer */}
        <m.div data-reveal {...rise(0.35)} className="col-span-full md:col-span-8 xl:col-span-6 xl:col-start-7 xl:self-start xl:sticky xl:top-[calc(var(--spacing-nav)+2rem)]">
          <EnquiryComposer />
        </m.div>
      </Container>
    </div>
  )
}
