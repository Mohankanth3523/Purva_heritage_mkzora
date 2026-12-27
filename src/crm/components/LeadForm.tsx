import { useState, type FormEvent } from 'react'
import { api, ApiError, useApi, type Lead, type TeamMember } from '../api'
import { isManager, useMe } from '../auth'
import { BUDGETS, CALL_TIMES, INTERESTS, LEAD_SOURCES, LEAD_STATUSES } from '../constants'
import { fromLocalInput, toLocalInput } from '../format'
import { Button, ErrorNote, Field, Input, Modal, Select, Textarea, useToast } from './ui'

type FormState = {
  name: string
  phone: string
  email: string
  interest: string
  budget: string
  preferred_time: string
  source: string
  status: string
  message: string
  next_follow_up_at: string
  assigned_to: string
}

/** Add a lead by hand, or edit an existing lead's details. */
export function LeadFormModal({ open, onClose, onSaved, lead }: { open: boolean; onClose: () => void; onSaved: (id: number) => void; lead?: Lead }) {
  const me = useMe()
  const toast = useToast()
  const team = useApi<{ users: TeamMember[] }>(open && isManager(me) && !lead ? '/api/users' : null)
  const initial: FormState = {
    name: lead?.name ?? '',
    phone: lead?.phone ?? '',
    email: lead?.email ?? '',
    interest: lead?.interest ?? '',
    budget: lead?.budget ?? '',
    preferred_time: lead?.preferred_time ?? '',
    source: lead?.source ?? 'phone',
    status: lead?.status ?? 'new',
    message: lead?.message ?? '',
    next_follow_up_at: toLocalInput(lead?.next_follow_up_at ?? null),
    assigned_to: '',
  }
  const [f, setF] = useState<FormState>(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k: keyof FormState) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }))
  const nul = (s: string) => (s.trim() === '' ? null : s.trim())

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setErrors({})
    setError('')
    const body: Record<string, unknown> = {
      name: f.name,
      phone: f.phone,
      email: nul(f.email),
      interest: nul(f.interest),
      budget: nul(f.budget),
      preferred_time: nul(f.preferred_time),
      source: f.source,
      message: nul(f.message),
      next_follow_up_at: fromLocalInput(f.next_follow_up_at),
    }
    try {
      if (lead) {
        await api('PATCH', `/api/leads/${lead.id}`, body)
        toast('Lead updated')
        onSaved(lead.id)
      } else {
        body.status = f.status
        if (isManager(me) && f.assigned_to !== '') body.assigned_to = f.assigned_to === 'none' ? null : Number(f.assigned_to)
        const r = await api<{ id: number }>('POST', '/api/leads', body)
        toast('Lead added')
        setF(initial)
        onSaved(r.id)
      }
    } catch (err) {
      const ae = err as ApiError
      setErrors(ae.fields)
      setError(ae.fields.existing_id ? `${ae.message}.` : ae.message)
    } finally {
      setBusy(false)
    }
  }

  const members = (team.data?.users ?? []).filter((u) => u.active !== 0 && u.role !== 'owner')

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={lead ? 'Edit lead details' : 'Add a lead'}
      wide
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="lead-form" loading={busy}>
            {lead ? 'Save changes' : 'Add lead'}
          </Button>
        </>
      }
    >
      <form id="lead-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        {error && (
          <div className="sm:col-span-2">
            <ErrorNote>
              {error}{' '}
              {errors.existing_id && (
                <a href={`/crm/leads/${errors.existing_id}`} className="font-medium underline">
                  Open lead #{errors.existing_id}
                </a>
              )}
            </ErrorNote>
          </div>
        )}
        <Field label="Name" error={errors.name}>{(id) => <Input id={id} required maxLength={80} value={f.name} onChange={set('name')} />}</Field>
        <Field label="Phone" error={errors.phone} hint="10-digit mobile, or with country code for NRIs">
          {(id) => <Input id={id} required type="tel" value={f.phone} onChange={set('phone')} />}
        </Field>
        <Field label="Email" error={errors.email}>{(id) => <Input id={id} type="email" value={f.email} onChange={set('email')} />}</Field>
        <Field label="Source" error={errors.source}>
          {(id) => <Select id={id} value={f.source} onChange={set('source')} options={LEAD_SOURCES.map((s) => ({ value: s.key, label: s.label }))} />}
        </Field>
        <Field label="Interested in">{(id) => <Select id={id} value={f.interest} onChange={set('interest')} options={INTERESTS} placeholder="Not known" />}</Field>
        <Field label="Budget">{(id) => <Select id={id} value={f.budget} onChange={set('budget')} options={BUDGETS} placeholder="Not known" />}</Field>
        <Field label="Best time to call">{(id) => <Select id={id} value={f.preferred_time} onChange={set('preferred_time')} options={CALL_TIMES} placeholder="Any time" />}</Field>
        <Field label="Next follow-up" error={errors.next_follow_up_at}>
          {(id) => <Input id={id} type="datetime-local" value={f.next_follow_up_at} onChange={set('next_follow_up_at')} />}
        </Field>
        {!lead && (
          <Field label="Status">{(id) => <Select id={id} value={f.status} onChange={set('status')} options={LEAD_STATUSES.filter((s) => s.key !== 'lost').map((s) => ({ value: s.key, label: s.label }))} />}</Field>
        )}
        {!lead && isManager(me) && (
          <Field label="Assign to" hint="Automatic uses the round-robin">
            {(id) => (
              <Select
                id={id}
                value={f.assigned_to}
                onChange={set('assigned_to')}
                options={[{ value: 'none', label: 'Leave unassigned' }, ...members.map((m) => ({ value: m.id, label: m.name }))]}
                placeholder="Automatic"
              />
            )}
          </Field>
        )}
        <Field label="Notes" className="sm:col-span-2" error={errors.message}>
          {(id) => <Textarea id={id} rows={3} maxLength={2000} value={f.message} onChange={set('message')} placeholder="Requirements, preferred floor or facing, family size…" />}
        </Field>
      </form>
    </Modal>
  )
}
