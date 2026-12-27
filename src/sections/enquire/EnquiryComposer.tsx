import { Phone } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Button, WhatsAppIcon } from '@/components/ui'
import { composeEnquiry, contact, enquiryOptions, whatsappHref } from '@/content/contact'
import { getAttribution } from '@/lib/attribution'
import { cn } from '@/lib/cn'

interface Draft {
  name: string
  phone: string
  email: string
  interest: string
  budget: string
  time: string
  note: string
  consent: boolean
  website: string // honeypot: hidden from people, filled in by bots
}
const empty: Draft = { name: '', phone: '', email: '', interest: '', budget: '', time: '', note: '', consent: false, website: '' }

/** Single-choice chips; pressing the chosen one again clears it. */
function Chips({ label, options, value, onChange }: { label: string; options: readonly string[]; value: string; onChange: (next: string) => void }) {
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
              value === o ? 'border-gold-400 bg-gold-400 text-charcoal-900' : 'border-ivory-50/25 hover:border-gold-400 hover:text-gold-400',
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
  'mt-2 block w-full border-0 border-b border-ivory-50/25 bg-transparent px-0 py-3 text-lg text-ivory-50 placeholder:text-stone-500 transition-colors duration-300 focus:border-gold-400 focus:outline-none focus-visible:outline-none aria-[invalid=true]:border-error'

function TextField({
  label,
  optional,
  error,
  ...rest
}: { label: string; optional?: boolean; error?: string } & ComponentPropsWithoutRef<'input'>) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="label text-stone-300">
        {label} {optional && <span className="normal-case tracking-normal text-stone-500">(optional)</span>}
      </label>
      <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} className={fieldClass} {...rest} />
      {error && (
        <p id={`${id}-e`} className="mt-2 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
}

/**
 * Enquiry form. Submitting saves the enquiry to the Purva Heritage CRM
 * (functions/api → D1) for the sales team to call back; the visitor's consent
 * is required and recorded. WhatsApp and phone stay available as alternatives.
 */
export function EnquiryComposer() {
  const [draft, setDraft] = useState(empty)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const [failMessage, setFailMessage] = useState('')
  // When the form appeared: bots submit within milliseconds, people take seconds.
  const startedAt = useRef(0)
  useEffect(() => {
    startedAt.current = Date.now()
  }, [])
  const set = <K extends keyof Draft>(key: K) => (value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }))
    // Clear a field's error as soon as the visitor fixes it.
    setErrors((e) => (e[key] ? Object.fromEntries(Object.entries(e).filter(([k]) => k !== key)) : e))
  }
  const message = composeEnquiry({ name: draft.name, interest: draft.interest, time: draft.time, note: draft.note })

  async function submit(e: FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!draft.name.trim()) errs.name = 'Please enter your name'
    if (draft.phone.replace(/\D/g, '').length < 8) errs.phone = 'Please enter a phone number we can call'
    if (!draft.consent) errs.consent = 'Please confirm we may contact you'
    setErrors(errs)
    if (Object.keys(errs).length) return

    setState('sending')
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: draft.name,
          phone: draft.phone,
          email: draft.email || null,
          interest: draft.interest || null,
          budget: draft.budget || null,
          time: draft.time || null,
          message: draft.note || null,
          consent: draft.consent,
          website: draft.website,
          elapsedMs: Date.now() - startedAt.current,
          ...getAttribution(),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        if (data.fields) setErrors(data.fields)
        setFailMessage(data.error ?? 'We could not send your enquiry.')
        setState('failed')
        return
      }
      setState('sent')
    } catch {
      setFailMessage('You appear to be offline.')
      setState('failed')
    }
  }

  if (state === 'sent') {
    return (
      <div className="bg-charcoal-700/60 p-6 sm:p-10" role="status">
        <p className="label text-gold-400">Enquiry received</p>
        <h2 className="mt-4 font-display text-h2 font-light">Thank you, {draft.name.trim().split(' ')[0]}.</h2>
        <p className="mt-4 max-w-lg text-stone-300">
          A member of the Purva Heritage sales team will call you on {draft.phone}
          {draft.time ? ` in the ${draft.time.toLowerCase()}` : ' shortly'}. If you would rather not wait, message or call us now.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button href={whatsappHref(message)} target="_blank" rel="noopener noreferrer" icon={<WhatsAppIcon className="size-4" />}>
            Message on WhatsApp
          </Button>
          <Button href={contact.telHref} variant="secondary" icon={<Phone aria-hidden size={16} strokeWidth={1.25} />}>
            Call {contact.phone}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form aria-labelledby="composer-title" onSubmit={submit} noValidate className="bg-charcoal-700/60 p-6 sm:p-10">
      <h2 id="composer-title" className="font-display text-h2 font-light">
        Request a call back
      </h2>
      <p className="mt-3 max-w-lg text-stone-300">Leave your details and our sales team will call you with apartment details and pricing.</p>

      <div className="mt-10 grid gap-10">
        <div className="grid gap-10 sm:grid-cols-2">
          <TextField label="Your name" name="name" autoComplete="name" maxLength={80} required value={draft.name} onChange={(e) => set('name')(e.target.value)} error={errors.name} />
          <TextField label="Phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={24} required placeholder="98765 43210" value={draft.phone} onChange={(e) => set('phone')(e.target.value)} error={errors.phone} />
        </div>
        <TextField label="Email" optional name="email" type="email" autoComplete="email" maxLength={254} value={draft.email} onChange={(e) => set('email')(e.target.value)} error={errors.email} />

        <Chips label="Interested in" options={enquiryOptions.interest} value={draft.interest} onChange={set('interest')} />
        <Chips label="Budget" options={enquiryOptions.budget} value={draft.budget} onChange={set('budget')} />
        <Chips label="Best time to call" options={enquiryOptions.time} value={draft.time} onChange={set('time')} />

        <div>
          <label className="label text-stone-300" htmlFor="enquiry-note">
            Anything else <span className="normal-case tracking-normal text-stone-500">(optional)</span>
          </label>
          <textarea
            id="enquiry-note"
            name="note"
            rows={3}
            maxLength={1000}
            value={draft.note}
            onChange={(e) => set('note')(e.target.value)}
            placeholder="For example, a preferred floor or facing"
            className={cn(fieldClass, 'resize-none')}
          />
        </div>

        {/* Honeypot: invisible to people and screen readers. */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={draft.website} onChange={(e) => set('website')(e.target.value)} />
          </label>
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-stone-300">
            <input
              type="checkbox"
              checked={draft.consent}
              onChange={(e) => set('consent')(e.target.checked)}
              aria-invalid={!!errors.consent}
              className="mt-1 size-4 shrink-0 accent-gold-400"
            />
            <span>
              I agree that the Purva Heritage sales team may contact me by phone, WhatsApp or email about this project. See the{' '}
              <Link to="/privacy" className="text-ivory-50 underline underline-offset-4 hover:text-gold-400">
                privacy policy
              </Link>
              .
            </span>
          </label>
          {errors.consent && <p className="mt-2 text-sm text-error">{errors.consent}</p>}
        </div>
      </div>

      {state === 'failed' && (
        <p className="mt-8 border-l-2 border-error pl-4 text-sm text-stone-300" role="alert">
          {failMessage} Please try again, or reach us on WhatsApp or phone below.
        </p>
      )}

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={state === 'sending'} className="sm:flex-1">
          {state === 'sending' ? 'Sending…' : 'Request a call back'}
        </Button>
        <Button href={whatsappHref(message)} target="_blank" rel="noopener noreferrer" variant="secondary" icon={<WhatsAppIcon className="size-4" />}>
          WhatsApp instead
        </Button>
      </div>
      <p className="mt-4 text-sm text-stone-400">
        Or call{' '}
        <a href={contact.telHref} className="text-ivory-50 underline-offset-4 hover:underline">
          {contact.phone}
        </a>
        .
      </p>
    </form>
  )
}
