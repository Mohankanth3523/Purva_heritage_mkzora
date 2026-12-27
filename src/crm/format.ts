const TZ = 'Asia/Kolkata'

const dateFmt = new Intl.DateTimeFormat('en-IN', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' })
const dateTimeFmt = new Intl.DateTimeFormat('en-IN', {
  timeZone: TZ,
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
})
const timeFmt = new Intl.DateTimeFormat('en-IN', { timeZone: TZ, hour: 'numeric', minute: '2-digit' })

export const fmtDate = (iso: string | null) => (iso ? dateFmt.format(new Date(iso)) : '—')
export const fmtDateTime = (iso: string | null) => (iso ? dateTimeFmt.format(new Date(iso)) : '—')

/** Calendar day in India, e.g. "2026-12-27", for comparing dates. */
const dayKey = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d)

export function fmtFollowUp(iso: string | null): { text: string; state: 'none' | 'overdue' | 'today' | 'later' } {
  if (!iso) return { text: 'Not set', state: 'none' }
  const d = new Date(iso)
  const today = dayKey(new Date())
  const k = dayKey(d)
  const tomorrow = dayKey(new Date(Date.now() + 86400_000))
  if (k < today) return { text: `${fmtDate(iso)} · overdue`, state: 'overdue' }
  if (k === today) return { text: `Today, ${timeFmt.format(d)}`, state: d.getTime() < Date.now() ? 'overdue' : 'today' }
  if (k === tomorrow) return { text: `Tomorrow, ${timeFmt.format(d)}`, state: 'later' }
  return { text: fmtDateTime(iso), state: 'later' }
}

export function timeAgo(iso: string): string {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'just now'
  const m = Math.round(s / 60)
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  const d = Math.round(h / 24)
  if (d < 30) return `${d} d ago`
  return fmtDate(iso)
}

/** "+919876543210" → "+91 98765 43210" */
export function fmtPhone(p: string): string {
  const m = p.match(/^\+91(\d{5})(\d{5})$/)
  return m ? `+91 ${m[1]} ${m[2]}` : p
}
export const waLink = (p: string, text?: string) =>
  `https://wa.me/${p.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`

/** ISO → value for <input type="datetime-local"> in the browser's zone. */
export function toLocalInput(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
export const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null)

/** Quick follow-up presets, at 11:00 local time. */
export function presetDate(daysAhead: number, hour = 11): string {
  const d = new Date()
  d.setDate(d.getDate() + daysAhead)
  d.setHours(hour, 0, 0, 0)
  return d.toISOString()
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')
