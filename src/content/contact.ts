/**
 * The one official contact number for Purva Heritage, as supplied by the
 * client. Every call and WhatsApp link on the site reads from here, so the
 * number cannot drift between pages.
 *
 * The enquiry form saves submissions to the sales CRM (functions/api/enquiry,
 * stored in Cloudflare D1) only after the visitor ticks the consent box; the
 * privacy policy describes this. WhatsApp and phone remain direct alternatives.
 */
import { BUDGETS, CALL_TIMES, INTERESTS } from '@/crm/constants'

export const contact = {
  /** As displayed everywhere on the site. */
  phone: '99627 70114',
  /** E.164, for schema.org and the tel: link. */
  phoneE164: '+919962770114',
  telHref: 'tel:+919962770114',
  whatsappBase: 'https://wa.me/919962770114',
  /** Prefilled WhatsApp message (client-supplied wording). */
  whatsappMessage: 'Hello, I am interested in Purva Heritage.\nPlease share the apartment details and pricing.',
} as const

/** wa.me link with a prefilled message; defaults to the standard enquiry text. */
export function whatsappHref(message: string = contact.whatsappMessage): string {
  return `${contact.whatsappBase}?text=${encodeURIComponent(message)}`
}

/** Shared with the CRM API, which accepts exactly these values. */
export const enquiryOptions = {
  interest: INTERESTS,
  budget: BUDGETS,
  time: CALL_TIMES,
} as const

export interface EnquiryDraft {
  name: string
  interest: string
  time: string
  note: string
}

/** The standard message, followed by whatever the visitor chose to add. */
export function composeEnquiry({ name, interest, time, note }: EnquiryDraft): string {
  const lines = [
    name.trim() && `Name: ${name.trim()}`,
    interest && `Interested in: ${interest}`,
    time && `Best time to call: ${time}`,
    note.trim(),
  ].filter(Boolean)
  return lines.length ? `${contact.whatsappMessage}\n\n${lines.join('\n')}` : contact.whatsappMessage
}
