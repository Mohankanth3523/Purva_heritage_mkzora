import {
  ArrowLeft,
  CalendarClock,
  CalendarPlus,
  Footprints,
  Mail,
  MessageCircle,
  NotebookPen,
  Pencil,
  Phone,
  RefreshCw,
  Sparkles,
  Trash2,
  UserRoundCheck,
  Users,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { cn } from '@/lib/cn'
import { api, ApiError, useApi, type Activity, type Lead, type TeamMember } from '../api'
import { isManager, useMe } from '../auth'
import { LeadFormModal } from '../components/LeadForm'
import { Button, Card, ErrorNote, Field, Input, LinkButton, Modal, Select, Spinner, StatusBadge, Textarea, useToast } from '../components/ui'
import { LEAD_STATUSES, LOGGABLE_ACTIVITIES, sourceLabel } from '../constants'
import { fmtDateTime, fmtFollowUp, fmtPhone, fromLocalInput, presetDate, timeAgo, toLocalInput, waLink } from '../format'

const LOST_REASONS = ['Budget too low', 'Bought elsewhere', 'Location not suitable', 'Not reachable', 'Not interested', 'Wrong number / spam']

const ACTIVITY_ICON: Record<string, ReactNode> = {
  note: <NotebookPen className="size-3.5" />,
  call: <Phone className="size-3.5" />,
  whatsapp: <MessageCircle className="size-3.5" />,
  email: <Mail className="size-3.5" />,
  meeting: <Users className="size-3.5" />,
  site_visit: <Footprints className="size-3.5" />,
  created: <Sparkles className="size-3.5" />,
  enquiry: <Sparkles className="size-3.5" />,
  status: <RefreshCw className="size-3.5" />,
  assigned: <UserRoundCheck className="size-3.5" />,
  updated: <CalendarClock className="size-3.5" />,
}
const ACTIVITY_TITLE: Record<string, string> = {
  note: 'Note',
  call: 'Call',
  whatsapp: 'WhatsApp',
  email: 'Email',
  meeting: 'Meeting',
  site_visit: 'Site visit',
  created: 'Lead created',
  enquiry: 'New enquiry from the website',
  status: 'Status changed',
  assigned: 'Assignment',
  updated: 'Updated',
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-sm break-words text-slate-900">{children || <span className="text-slate-400">—</span>}</dd>
    </div>
  )
}

export default function LeadDetailPage() {
  const { id } = useParams()
  const me = useMe()
  const toast = useToast()
  const navigate = useNavigate()
  const { data, error, reload } = useApi<{ lead: Lead; activities: Activity[] }>(`/api/leads/${id}`)
  const team = useApi<{ users: TeamMember[] }>(isManager(me) ? '/api/users' : null)
  const [editing, setEditing] = useState(false)
  const [lostOpen, setLostOpen] = useState(false)
  const [lostChoice, setLostChoice] = useState('')
  const [lostOther, setLostOther] = useState('')
  const lostReason = (lostChoice === 'other' ? lostOther : lostChoice).trim()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [busy, setBusy] = useState('')

  // activity composer
  const [type, setType] = useState('call')
  const [body, setBody] = useState('')
  const [nextFu, setNextFu] = useState('')
  const [logError, setLogError] = useState('')

  if (error) return <ErrorNote>{error.status === 404 ? 'This lead does not exist, or it is not assigned to you.' : error.message}</ErrorNote>
  if (!data) return <Spinner />
  const { lead, activities } = data
  const fu = fmtFollowUp(lead.next_follow_up_at)
  const closed = lead.status === 'booked' || lead.status === 'lost'

  async function patch(fields: Record<string, unknown>, msg: string, key: string) {
    setBusy(key)
    try {
      await api('PATCH', `/api/leads/${lead.id}`, fields)
      toast(msg)
      await reload()
      return true
    } catch (e) {
      toast((e as ApiError).message, 'error')
      return false
    } finally {
      setBusy('')
    }
  }

  async function logActivity() {
    setLogError('')
    if (!body.trim()) return setLogError('Add a short note about what happened')
    setBusy('log')
    try {
      await api('POST', `/api/leads/${lead.id}/activities`, {
        type,
        body,
        ...(nextFu ? { next_follow_up_at: fromLocalInput(nextFu) } : {}),
      })
      setBody('')
      setNextFu('')
      toast('Activity logged')
      await reload()
    } catch (e) {
      setLogError((e as ApiError).message)
    } finally {
      setBusy('')
    }
  }

  const waText = `Hello ${lead.name.split(' ')[0]}, this is ${me.name} from Purva Heritage, Hosur Road. Thank you for your enquiry. When would be a good time to talk?`
  const members = (team.data?.users ?? []).filter((u) => (u.active !== 0 || u.id === lead.assigned_to) && u.role !== 'owner')

  return (
    <>
      <Link to="/leads" className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="size-4" /> All leads
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{lead.name}</h1>
            <StatusBadge status={lead.status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Lead #{lead.id} · {sourceLabel(lead.source)} · added {timeAgo(lead.created_at)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LinkButton href={`tel:${lead.phone}`} icon={<Phone className="size-4" />}>
            Call
          </LinkButton>
          <LinkButton href={waLink(lead.phone, waText)} target="_blank" rel="noopener noreferrer" icon={<MessageCircle className="size-4" />}>
            WhatsApp
          </LinkButton>
          {lead.email && (
            <LinkButton href={`mailto:${lead.email}`} icon={<Mail className="size-4" />}>
              Email
            </LinkButton>
          )}
          <Button variant="secondary" icon={<Pencil className="size-4" />} onClick={() => setEditing(true)}>
            Edit
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* left: workflow + timeline */}
        <div className="space-y-6 lg:col-span-2">
          <Card title="Pipeline">
            <div className="flex flex-wrap gap-2">
              {LEAD_STATUSES.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  disabled={!!busy}
                  onClick={() => {
                    if (s.key === lead.status) return
                    if (s.key === 'lost') {
                      setLostChoice('')
                      setLostOther('')
                      setLostOpen(true)
                    } else patch({ status: s.key }, `Moved to ${s.label}`, 'status')
                  }}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-wait',
                    s.key === lead.status ? 'border-plum-600 bg-plum-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-plum-300 hover:text-plum-700',
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
            {lead.status === 'lost' && lead.lost_reason && <p className="mt-3 text-sm text-slate-600">Lost because: {lead.lost_reason}</p>}
          </Card>

          <Card title="Log an activity">
            <div className="flex flex-wrap gap-1.5">
              {LOGGABLE_ACTIVITIES.map((a) => (
                <button
                  key={a.key}
                  type="button"
                  onClick={() => setType(a.key)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium',
                    type === a.key ? 'bg-plum-100 text-plum-800' : 'text-slate-600 hover:bg-slate-100',
                  )}
                >
                  {ACTIVITY_ICON[a.key]}
                  {a.label}
                </button>
              ))}
            </div>
            <Textarea
              className="mt-3"
              rows={3}
              maxLength={2000}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={type === 'call' ? 'What did you discuss? e.g. Wants a 3 BHK on a higher floor; visiting Sunday with family.' : 'What happened?'}
            />
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <Field label="Next follow-up (optional)" className="min-w-[14rem] flex-1">
                {(fid) => <Input id={fid} type="datetime-local" value={nextFu} onChange={(e) => setNextFu(e.target.value)} />}
              </Field>
              <div className="flex gap-1.5 pb-0.5">
                {[
                  ['Tomorrow', 1],
                  ['In 3 days', 3],
                  ['Next week', 7],
                ].map(([label, d]) => (
                  <Button key={label} size="sm" variant="ghost" onClick={() => setNextFu(toLocalInput(presetDate(d as number)))}>
                    {label}
                  </Button>
                ))}
              </div>
              <Button onClick={logActivity} loading={busy === 'log'}>
                Save
              </Button>
            </div>
            {logError && <p className="mt-2 text-sm text-rose-600">{logError}</p>}
          </Card>

          <Card title="Timeline" bodyClass="p-0">
            <ol className="relative">
              {activities.map((a, i) => (
                <li key={a.id} className="relative flex gap-4 px-5 py-4">
                  {i < activities.length - 1 && <span className="absolute top-11 bottom-0 left-[2.15rem] w-px bg-slate-200" />}
                  <span
                    className={cn(
                      'relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full',
                      ['note', 'call', 'whatsapp', 'email', 'meeting', 'site_visit'].includes(a.type) ? 'bg-plum-100 text-plum-700' : 'bg-slate-100 text-slate-500',
                    )}
                  >
                    {ACTIVITY_ICON[a.type] ?? <NotebookPen className="size-3.5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-medium text-slate-900">{ACTIVITY_TITLE[a.type] ?? a.type}</span>
                      <span className="text-slate-500">
                        {' '}
                        · {a.user_name ?? 'System'} · <time title={fmtDateTime(a.created_at)}>{timeAgo(a.created_at)}</time>
                      </span>
                    </p>
                    {a.body && <p className="mt-1 text-sm whitespace-pre-line text-slate-700">{a.body}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        {/* right: facts */}
        <div className="space-y-6">
          <Card title="Follow-up">
            <p className={cn('text-sm font-medium', closed ? 'text-slate-400' : fu.state === 'overdue' ? 'text-rose-600' : fu.state === 'today' ? 'text-amber-700' : 'text-slate-900')}>
              {closed ? 'Closed lead' : fu.text}
            </p>
            {!closed && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Button size="sm" variant="secondary" icon={<CalendarPlus className="size-3.5" />} loading={busy === 'fu1'} onClick={() => patch({ next_follow_up_at: presetDate(1) }, 'Follow-up set for tomorrow', 'fu1')}>
                  Tomorrow 11 am
                </Button>
                <Button size="sm" variant="secondary" loading={busy === 'fu3'} onClick={() => patch({ next_follow_up_at: presetDate(3) }, 'Follow-up set', 'fu3')}>
                  +3 days
                </Button>
                {lead.next_follow_up_at && (
                  <Button size="sm" variant="ghost" loading={busy === 'fu0'} onClick={() => patch({ next_follow_up_at: null }, 'Follow-up cleared', 'fu0')}>
                    Clear
                  </Button>
                )}
              </div>
            )}
          </Card>

          {isManager(me) && (
            <Card title="Assigned to">
              <Select
                aria-label="Assigned to"
                value={lead.assigned_to ?? ''}
                disabled={busy === 'assign'}
                onChange={(e) => patch({ assigned_to: e.target.value === '' ? null : Number(e.target.value) }, 'Lead reassigned', 'assign')}
                options={members.map((m) => ({ value: m.id, label: m.name }))}
                placeholder="Unassigned"
              />
            </Card>
          )}

          <Card title="Contact & requirement">
            <dl className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Detail label="Phone">
                  <a href={`tel:${lead.phone}`} className="hover:text-plum-700">
                    {fmtPhone(lead.phone)}
                  </a>
                </Detail>
              </div>
              <div className="col-span-2">
                <Detail label="Email">{lead.email}</Detail>
              </div>
              <Detail label="Interested in">{lead.interest}</Detail>
              <Detail label="Budget">{lead.budget}</Detail>
              <Detail label="Best time to call">{lead.preferred_time}</Detail>
              {!isManager(me) && <Detail label="Assigned to">{lead.assignee_name}</Detail>}
              <div className="col-span-2">
                <Detail label="Notes from enquiry">{lead.message && <span className="whitespace-pre-line">{lead.message}</span>}</Detail>
              </div>
            </dl>
          </Card>

          <Card title="Where they came from">
            <dl className="grid grid-cols-2 gap-4">
              <Detail label="Source">{sourceLabel(lead.source)}</Detail>
              <Detail label="Campaign">{lead.utm_campaign}</Detail>
              <Detail label="UTM source">{lead.utm_source}</Detail>
              <Detail label="UTM medium">{lead.utm_medium}</Detail>
              <div className="col-span-2">
                <Detail label="Landing page">{lead.landing_page}</Detail>
              </div>
              {lead.consent_at && (
                <div className="col-span-2">
                  <Detail label="Consent to contact">Given on the website, {fmtDateTime(lead.consent_at)}</Detail>
                </div>
              )}
            </dl>
          </Card>

          {isManager(me) && (
            <Button variant="ghost" className="w-full text-rose-600 hover:bg-rose-50" icon={<Trash2 className="size-4" />} onClick={() => setConfirmDelete(true)}>
              Delete lead
            </Button>
          )}
        </div>
      </div>

      {editing && <LeadFormModal open onClose={() => setEditing(false)} lead={lead} onSaved={() => (setEditing(false), reload())} />}

      <Modal
        open={lostOpen}
        onClose={() => setLostOpen(false)}
        title="Mark as lost"
        footer={
          <>
            <Button variant="secondary" onClick={() => setLostOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={busy === 'lost'}
              disabled={!lostReason}
              onClick={async () => (await patch({ status: 'lost', lost_reason: lostReason }, 'Marked as lost', 'lost')) && setLostOpen(false)}
            >
              Mark as lost
            </Button>
          </>
        }
      >
        <Field label="Why was this lead lost?">
          {(fid) => (
            <Select
              id={fid}
              value={lostChoice}
              onChange={(e) => setLostChoice(e.target.value)}
              options={[...LOST_REASONS, { value: 'other', label: 'Other…' }]}
              placeholder="Choose a reason"
            />
          )}
        </Field>
        {lostChoice === 'other' && (
          <Input className="mt-3" autoFocus placeholder="Describe the reason" value={lostOther} onChange={(e) => setLostOther(e.target.value)} maxLength={300} aria-label="Other reason" />
        )}
      </Modal>

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this lead?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={busy === 'delete'}
              onClick={async () => {
                setBusy('delete')
                try {
                  await api('DELETE', `/api/leads/${lead.id}`)
                  toast('Lead deleted')
                  navigate('/leads')
                } catch (e) {
                  toast((e as ApiError).message, 'error')
                  setBusy('')
                }
              }}
            >
              Delete permanently
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          {lead.name} and the whole timeline will be removed. This cannot be undone. To keep the record, mark the lead as <b>Lost</b> instead.
        </p>
      </Modal>
    </>
  )
}
