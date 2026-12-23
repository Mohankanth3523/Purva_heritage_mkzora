/**
 * The one official contact number for Purva Heritage, as supplied by the
 * client. Every call and WhatsApp link on the site reads from here, so the
 * number cannot drift between pages.
 *
 * There is no enquiry backend: the site never sends or stores a visitor's
 * details. The enquiry form only composes a WhatsApp message that the visitor
 * reviews and sends themselves. Do not add copy that says otherwise until a
 * real backend exists.
 */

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

export const enquiryOptions = {
  interest: ['2 BHK', '3 BHK', '2 or 3 BHK'],
  time: ['Morning', 'Afternoon', 'Evening'],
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
