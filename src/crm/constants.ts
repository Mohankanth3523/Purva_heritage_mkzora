/**
 * CRM vocabulary shared by the API (functions/) and the CRM app (src/crm/).
 * No DOM or Workers APIs here: both runtimes import this file.
 */

export const ROLES = ['owner', 'admin', 'employee'] as const
export type Role = (typeof ROLES)[number]

export const ROLE_LABEL: Record<Role, string> = { owner: 'Owner', admin: 'Admin', employee: 'Sales executive' }

/** Pipeline order matters: the dashboard funnel follows it. */
export const LEAD_STATUSES = [
  { key: 'new', label: 'New', tone: 'sky' },
  { key: 'contacted', label: 'Contacted', tone: 'indigo' },
  { key: 'qualified', label: 'Qualified', tone: 'violet' },
  { key: 'site_visit', label: 'Visit scheduled', tone: 'amber' },
  { key: 'visited', label: 'Visit done', tone: 'orange' },
  { key: 'negotiation', label: 'Negotiation', tone: 'fuchsia' },
  { key: 'booked', label: 'Booked', tone: 'emerald' },
  { key: 'lost', label: 'Lost', tone: 'stone' },
] as const
export type LeadStatus = (typeof LEAD_STATUSES)[number]['key']
export const STATUS_KEYS = LEAD_STATUSES.map((s) => s.key) as LeadStatus[]
export const statusLabel = (k: string) => LEAD_STATUSES.find((s) => s.key === k)?.label ?? k

export const LEAD_SOURCES = [
  { key: 'website', label: 'Website' },
  { key: 'whatsapp', label: 'WhatsApp' },
  { key: 'phone', label: 'Phone call' },
  { key: 'walk_in', label: 'Walk-in' },
  { key: 'meta_ads', label: 'Meta ads' },
  { key: 'google_ads', label: 'Google ads' },
  { key: 'portal', label: 'Property portal' },
  { key: 'channel_partner', label: 'Channel partner' },
  { key: 'referral', label: 'Referral' },
  { key: 'other', label: 'Other' },
] as const
export type LeadSource = (typeof LEAD_SOURCES)[number]['key']
export const SOURCE_KEYS = LEAD_SOURCES.map((s) => s.key) as LeadSource[]
export const sourceLabel = (k: string) => LEAD_SOURCES.find((s) => s.key === k)?.label ?? k

export const INTERESTS = ['2 BHK', '3 BHK', '2 or 3 BHK'] as const
export const BUDGETS = ['₹2 – 2.5 Cr', '₹2.5 – 3.2 Cr', 'Above ₹3.2 Cr'] as const
export const CALL_TIMES = ['Morning', 'Afternoon', 'Evening'] as const

/** Activities a user can log by hand; the rest are written by the system. */
export const LOGGABLE_ACTIVITIES = [
  { key: 'note', label: 'Note' },
  { key: 'call', label: 'Call' },
  { key: 'whatsapp', label: 'WhatsApp' },
  { key: 'email', label: 'Email' },
  { key: 'meeting', label: 'Meeting' },
  { key: 'site_visit', label: 'Site visit' },
] as const
export type ActivityType =
  | (typeof LOGGABLE_ACTIVITIES)[number]['key']
  | 'created'
  | 'status'
  | 'assigned'
  | 'enquiry'
  | 'updated'
export const LOGGABLE_KEYS = LOGGABLE_ACTIVITIES.map((a) => a.key) as string[]

/** All dates are stored in UTC; "today" for follow-ups means today in India. */
export const TZ_OFFSET_MINUTES = 330
