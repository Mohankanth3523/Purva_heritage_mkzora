import { Link } from 'react-router'
import { Container } from '@/components/ui'
import { legalNav, primaryNav } from '@/content/navigation'
import { contact, whatsappHref } from '@/content/contact'
import { developer, legal, project } from '@/content/project'
import { Wordmark } from './Wordmark'

/** Footer carries the RERA number and full disclaimer on every page. */
export function Footer() {
  return (
    <footer data-tone="dark" className="bg-charcoal-900 pt-24 pb-32 text-ivory-50 xl:pb-12">
      <Container grid className="gap-y-12">
        <div className="col-span-4 md:col-span-8 xl:col-span-4">
          <Wordmark />
          <p className="mt-6 max-w-xs text-stone-300">{project.addressLine}, {project.city}</p>
          <div className="mt-8 flex flex-col gap-2">
            <p className="label text-gold-400">Enquiries</p>
            <a href={contact.telHref} className="font-display text-h3 font-light hover:text-gold-400">
              {contact.phone}
            </a>
            <p className="flex flex-wrap gap-x-6 gap-y-2">
              <a href={contact.telHref} className="label hover:text-gold-400">Call</a>
              <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="label hover:text-gold-400">
                WhatsApp
              </a>
              <Link to="/enquire" className="label hover:text-gold-400">Enquire</Link>
            </p>
          </div>
        </div>

        <nav aria-label="Footer" className="col-span-2 md:col-span-3 xl:col-span-2">
          <ul className="flex flex-col gap-3">
            {primaryNav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="label hover:text-gold-400">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <address className="col-span-2 not-italic md:col-span-5 xl:col-span-6">
          <p className="label text-gold-400">{developer.name}</p>
          <p className="mt-4 text-stone-300">{developer.corporateOffice}</p>
          <p className="mt-4 flex flex-col gap-1">
            <a href={`mailto:${developer.email}`} className="hover:text-gold-400">{developer.email}</a>
          </p>
        </address>

        <div className="hairline col-span-full border-t pt-8 text-[0.75rem] leading-relaxed text-stone-300">
          <p>
            RERA: {project.rera.number} ·{' '}
            <a href={project.rera.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-gold-400">
              rera.karnataka.gov.in
            </a>
          </p>
          <p className="mt-4 max-w-5xl">{legal.brochureDisclaimer}</p>
          <ul className="mt-6 flex flex-wrap gap-6">
            {legalNav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="hover:text-gold-400">{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  )
}
