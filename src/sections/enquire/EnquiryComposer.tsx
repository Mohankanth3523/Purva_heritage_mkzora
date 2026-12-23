import { Phone } from 'lucide-react'
import { useId, useState } from 'react'
import { Button, WhatsAppIcon } from '@/components/ui'
import {
  composeEnquiry,
  contact,
  enquiryOptions,
  whatsappHref,
  type EnquiryDraft,
} from '@/content/contact'
import { cn } from '@/lib/cn'

const empty: EnquiryDraft = { name: '', interest: '', time: '', note: '' }

/** Single-choice chips; pressing the chosen one again clears it (every field is optional). */
function Chips({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly string[]
  value: string
  onChange: (next: string) => void
}) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="label text-stone-300">
        {label} <span className="normal-case tracking-normal text-stone-500">(optional)</span>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === o}
            onClick={() => onChange(value === o ? '' : o)}
            className={cn(
              'label min-h-11 border px-4 transition-colors duration-300',
              value === o
                ? 'border-gold-400 bg-gold-400 text-charcoal-900'
                : 'border-ivory-50/25 hover:border-gold-400 hover:text-gold-400',
            )}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  )
}

const fieldClass =
  'mt-2 block w-full border-0 border-b border-ivory-50/25 bg-transparent px-0 py-3 text-lg text-ivory-50 placeholder:text-stone-500 transition-colors duration-300 focus:border-gold-400 focus:outline-none focus-visible:outline-none'

/**
 * Enquiry form with no backend: it composes a WhatsApp message, shows it in
 * full, and hands it to WhatsApp, where the visitor reviews and sends it.
 * The site never sends or stores the details, and shows no confirmation of
 * its own, because it has nothing to confirm.
 */
export function EnquiryComposer() {
  const [draft, setDraft] = useState(empty)
  const set = <K extends keyof EnquiryDraft>(key: K) => (value: EnquiryDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }))
  const message = composeEnquiry(draft)
  const touched = message !== contact.whatsappMessage

  return (
    <form
      aria-labelledby="composer-title"
      // Enter in a field must not do anything: only the WhatsApp link sends.
      onSubmit={(e) => e.preventDefault()}
      className="bg-charcoal-700/60 p-6 sm:p-10"
    >
      <h2 id="composer-title" className="font-display text-h2 font-light">
        Write your enquiry
      </h2>
      <p className="mt-3 max-w-lg text-stone-300">
        Add as much or as little as you like. Your message opens in WhatsApp, ready to send to {contact.phone}.
      </p>

      <div className="mt-10 grid gap-10">
        <label className="block">
          <span className="label text-stone-300">
            Your name <span className="normal-case tracking-normal text-stone-500">(optional)</span>
          </span>
          <input
            type="text"
            name="name"
            autoComplete="name"
            enterKeyHint="done"
            maxLength={60}
            value={draft.name}
            onChange={(e) => set('name')(e.target.value)}
            className={fieldClass}
          />
        </label>

        <Chips label="Interested in" options={enquiryOptions.interest} value={draft.interest} onChange={set('interest')} />
        <Chips label="Best time to call" options={enquiryOptions.time} value={draft.time} onChange={set('time')} />

        <label className="block">
          <span className="label text-stone-300">
            Anything else <span className="normal-case tracking-normal text-stone-500">(optional)</span>
          </span>
          <textarea
            name="note"
            rows={3}
            maxLength={400}
            value={draft.note}
            onChange={(e) => set('note')(e.target.value)}
            placeholder="For example, a preferred floor or facing"
            className={cn(fieldClass, 'resize-none')}
          />
        </label>
      </div>

      {/* The exact text WhatsApp will receive. */}
      <figure className="mt-10 border-l-2 border-gold-400/60 pl-5">
        <figcaption className="label flex items-center justify-between gap-4 text-stone-300">
          Your message
          {touched && (
            <button type="button" onClick={() => setDraft(empty)} className="label text-stone-300 underline-offset-4 hover:text-gold-400 hover:underline">
              Clear
            </button>
          )}
        </figcaption>
        <p className="mt-3 text-ivory-50/90 whitespace-pre-line break-words">{message}</p>
      </figure>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button
          href={whatsappHref(message)}
          target="_blank"
          rel="noopener noreferrer"
          icon={<WhatsAppIcon className="size-4" />}
          className="sm:flex-1"
        >
          Continue in WhatsApp
        </Button>
        <Button href={contact.telHref} variant="secondary" icon={<Phone aria-hidden size={16} strokeWidth={1.25} />}>
          Call {contact.phone}
        </Button>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-stone-300">
        This website does not send or store your details. The message is sent only if you press send in WhatsApp,
        from your own WhatsApp account.
      </p>
    </form>
  )
}
