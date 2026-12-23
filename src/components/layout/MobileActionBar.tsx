import { Phone } from 'lucide-react'
import { Link } from 'react-router'
import { contact } from '@/content/contact'

/** Persistent Call / Enquire bar on phones and tablets (design plan: Navigation). */
export function MobileActionBar() {
  return (
    <div
      data-tone="dark"
      className="hairline fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t bg-charcoal-900 pb-[env(safe-area-inset-bottom)] text-ivory-50 xl:hidden"
    >
      <a
        href={contact.telHref}
        aria-label={`Call ${contact.phone}`}
        className="label flex min-h-14 items-center justify-center gap-2"
      >
        <Phone size={16} strokeWidth={1.25} aria-hidden />
        Call
      </a>
      <Link
        to="/enquire"
        className="label flex min-h-14 items-center justify-center bg-gold-400 text-charcoal-900"
      >
        Enquire
      </Link>
    </div>
  )
}
