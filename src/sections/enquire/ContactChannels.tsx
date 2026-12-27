import { ArrowUpRight, Phone } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { WhatsAppIcon } from '@/components/ui'
import { contact, whatsappHref } from '@/content/contact'
import { cn } from '@/lib/cn'

interface Channel {
  key: string
  label: string
  value: string
  hint: string
  icon: ReactNode
  href?: string
  to?: string
  external?: boolean
}

const channels: Channel[] = [
  {
    key: 'call',
    label: 'Call',
    value: contact.phone,
    hint: 'Speak to us directly',
    icon: <Phone aria-hidden strokeWidth={1.25} className="size-5" />,
    href: contact.telHref,
  },
  {
    key: 'whatsapp',
    label: 'WhatsApp',
    value: 'Message us',
    hint: 'Opens WhatsApp with your enquiry written for you',
    icon: <WhatsAppIcon className="size-5" />,
    href: whatsappHref(),
    external: true,
  },
  {
    key: 'form',
    label: 'Enquiry',
    value: 'Request a call back',
    hint: 'Leave your number and a good time to call; our sales team rings you back',
    icon: <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-5" />,
    to: '/enquire',
  },
]

/**
 * The three ways to reach the sales team, as large hairline rows. `form`
 * adds the link to the /enquire page (omit it on that page).
 */
export function ContactChannels({ form = false, className }: { form?: boolean; className?: string }) {
  const list = form ? channels : channels.filter((c) => c.key !== 'form')
  return (
    <ul className={cn('hairline border-t', className)}>
      {list.map((c) => {
        const body = (
          <>
            <span className="label w-full shrink-0 text-gold-400 sm:w-24">{c.label}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-h3 font-light whitespace-nowrap sm:text-h2">{c.value}</span>
              <span className="mt-1 block text-sm text-stone-300">{c.hint}</span>
            </span>
            <span className="flex size-12 shrink-0 items-center justify-center border border-ivory-50/20 transition-colors duration-300 group-hover:border-gold-400 group-hover:bg-gold-400 group-hover:text-charcoal-900 group-focus-visible:border-gold-400">
              {c.icon}
            </span>
          </>
        )
        const rowClass =
          'group flex flex-wrap items-center gap-x-6 gap-y-3 py-6 transition-colors duration-300 hover:text-gold-400 sm:flex-nowrap md:py-8'
        return (
          <li key={c.key} className="hairline border-b">
            {c.to ? (
              <Link to={c.to} className={rowClass}>
                {body}
              </Link>
            ) : (
              <a
                href={c.href}
                className={rowClass}
                {...(c.external && { target: '_blank', rel: 'noopener noreferrer' })}
                aria-label={c.key === 'whatsapp' ? `WhatsApp ${contact.phone} (opens WhatsApp)` : `Call ${contact.phone}`}
              >
                {body}
              </a>
            )}
          </li>
        )
      })}
    </ul>
  )
}
