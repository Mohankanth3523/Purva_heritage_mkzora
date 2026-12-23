import { useLocation } from 'react-router'
import { WhatsAppIcon } from '@/components/ui'
import { useScrolledPast } from '@/hooks/useScrolledPast'
import { cn } from '@/lib/cn'
import { contact, whatsappHref } from '@/content/contact'

/**
 * Floating WhatsApp button on every page. Opens a chat with the official
 * number and the standard enquiry message filled in; nothing is sent until
 * the visitor presses send in WhatsApp. On phones it sits above the
 * Call / Enquire bar; on desktop the label slides out on hover and focus.
 */
export function WhatsAppButton() {
  // Over the home hero (which has its own Enquire buttons) it waits until the
  // visitor starts scrolling, so it never sits on the hero's scroll cue.
  const { pathname } = useLocation()
  const scrolled = useScrolledPast(240)
  const hidden = pathname === '/' && !scrolled
  return (
    <a
      href={whatsappHref()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`WhatsApp ${contact.phone} (opens WhatsApp)`}
      tabIndex={hidden ? -1 : undefined}
      className={cn(
        "group fixed right-4 bottom-[calc(3.5rem+env(safe-area-inset-bottom)+1rem)] z-40 flex h-14 animate-fab-in items-center rounded-full border border-gold-400/50 bg-charcoal-900 text-ivory-50 shadow-[0_12px_32px_-12px_rgb(0_0_0/0.55)] hover:border-gold-400 hover:text-gold-400 focus-visible:border-gold-400 md:right-6 xl:right-8 xl:bottom-8",
        "transition-[opacity,translate,border-color,color] duration-500",
        hidden && "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <span className="flex size-14 shrink-0 items-center justify-center">
        <WhatsAppIcon className="size-6" />
      </span>
      {/* Hover/focus label on devices that can hover; the aria-label carries the name. */}
      <span
        aria-hidden
        className="label grid grid-cols-[0fr] overflow-hidden whitespace-nowrap transition-[grid-template-columns] duration-500 ease-[var(--ease-cinematic)] [@media(hover:hover)]:group-hover:grid-cols-[1fr] group-focus-visible:grid-cols-[1fr]"
      >
        <span className="min-w-0 overflow-hidden">
          <span className="block pr-6">WhatsApp</span>
        </span>
      </span>
    </a>
  )
}
