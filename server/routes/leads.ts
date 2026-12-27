import {
  BUDGETS,
  CALL_TIMES,
  INTERESTS,
  LOGGABLE_KEYS,
  SOURCE_KEYS,
  STATUS_KEYS,
  TZ_OFFSET_MINUTES,
  sourceLabel,
  statusLabel,
} from '../../src/crm/constants'
import { assertCanSee } from '../auth'
import { HttpError, json, nowIso, readJson, requireRole, requireUser, type Ctx, type User } from '../http'
import { logActivity, pickAssignee } from '../leadsCore'
import { V } from '../validate'

export interface LeadRow {
  id: number
  name: string
  phone: string
  email: string | null
  interest: string | null
  budget: string | null
  preferred_time: string | null
  message: string | null
  source: string
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  landing_page: string | null
  referrer: string | null
  status: string
  assigned_to: number | null
  assignee_name: string | null
  next_follow_up_at: string | null
  lost_reason: string | null
  consent_at: string | null
  created_by: number | null
  created_at: string
  updated_at: string
  last_activity_at: string
}

const SELECT_LEAD = `SELECT l.*, u.name AS assignee_name FROM leads l LEFT JOIN users u ON u.id = l.assigned_to`

/** Start and end (UTC ISO) of today in India. */
export function todayRange(now = Date.now()): [string, string] {
  const off = TZ_OFFSET_MINUTES * 60_000
  const start = Math.floor((now + off) / 86400_000) * 86400_000 - off
  return [new Date(start).toISOString(), new Date(start + 86400_000).toISOString()]
}

/** Row-level visibility: sales executives see only leads assigned to or created by them. */
export function scope(user: User, alias = 'l'): { sql: string; params: unknown[] } {
  if (user.role === 'employee') return { sql: `(${alias}.assigned_to = ? OR ${alias}.created_by = ?)`, params: [user.id, user.id] }
  return { sql: '1 = 1', params: [] }
}

function buildFilters(ctx: Ctx, user: User) {
  const p = ctx.url.searchParams
  const where: string[] = []
  const params: unknown[] = []
  const s = scope(user)
  where.push(s.sql)
  params.push(...s.params)

  const q = (p.get('q') ?? '').trim().slice(0, 80)
  if (q) {
    const digits = q.replace(/\D/g, '')
    const like = `%${q.replace(/[%_]/g, '')}%`
    if (digits.length >= 4) {
      where.push('(l.name LIKE ? OR l.email LIKE ? OR l.phone LIKE ?)')
      params.push(like, like, `%${digits}%`)
    } else {
      where.push('(l.name LIKE ? OR l.email LIKE ?)')
      params.push(like, like)
    }
  }
  const statuses = (p.get('status') ?? '').split(',').filter((x) => STATUS_KEYS.includes(x as never))
  if (statuses.length) {
    where.push(`l.status IN (${statuses.map(() => '?').join(',')})`)
    params.push(...statuses)
  }
  const source = p.get('source')
  if (source && SOURCE_KEYS.includes(source as never)) {
    where.push('l.source = ?')
    params.push(source)
  }
  const assigned = p.get('assigned')
  if (assigned === 'me') {
    where.push('l.assigned_to = ?')
    params.push(user.id)
  } else if (assigned === 'none') where.push('l.assigned_to IS NULL')
  else if (assigned && /^\d+$/.test(assigned)) {
    where.push('l.assigned_to = ?')
    params.push(Number(assigned))
  }
  const [dayStart, dayEnd] = todayRange()
  const due = p.get('due')
  const open = `l.status NOT IN ('booked', 'lost')`
  if (due === 'overdue') {
    where.push(`l.next_follow_up_at < ? AND ${open}`)
    params.push(dayStart)
  } else if (due === 'today') {
    where.push(`l.next_follow_up_at >= ? AND l.next_follow_up_at < ? AND ${open}`)
    params.push(dayStart, dayEnd)
  } else if (due === 'upcoming') {
    where.push(`l.next_follow_up_at >= ? AND ${open}`)
    params.push(dayEnd)
  } else if (due === 'pending') {
    where.push(`l.next_follow_up_at < ? AND ${open}`)
    params.push(dayEnd)
  }
  const from = p.get('from')
  if (from && !Number.isNaN(Date.parse(from))) {
    where.push('l.created_at >= ?')
    params.push(new Date(from).toISOString())
  }
  const to = p.get('to')
  if (to && !Number.isNaN(Date.parse(to))) {
    where.push('l.created_at < ?')
    params.push(new Date(Date.parse(to) + 86400_000).toISOString())
  }
  const sorts: Record<string, string> = {
    newest: 'l.created_at DESC',
    oldest: 'l.created_at ASC',
    follow_up: 'l.next_follow_up_at IS NULL, l.next_follow_up_at ASC',
    activity: 'l.last_activity_at DESC',
    name: 'l.name COLLATE NOCASE ASC',
  }
  const order = sorts[p.get('sort') ?? ''] ?? sorts.newest
  return { where: where.join(' AND '), params, order }
}

/** GET /api/leads */
export async function list(ctx: Ctx) {
  const user = requireUser(ctx)
  const { where, params, order } = buildFilters(ctx, user)
  const pageSize = Math.min(100, Math.max(5, Number(ctx.url.searchParams.get('pageSize')) || 25))
  const page = Math.max(1, Number(ctx.url.searchParams.get('page')) || 1)
  const [rows, total] = await Promise.all([
    ctx.env.DB.prepare(`${SELECT_LEAD} WHERE ${where} ORDER BY ${order}, l.id DESC LIMIT ? OFFSET ?`)
      .bind(...params, pageSize, (page - 1) * pageSize)
      .all<LeadRow>(),
    ctx.env.DB.prepare(`SELECT COUNT(*) AS n FROM leads l WHERE ${where}`)
      .bind(...params)
      .first<{ n: number }>(),
  ])
  return json({ leads: rows.results, total: total?.n ?? 0, page, pageSize })
}

async function loadLead(ctx: Ctx, id: number): Promise<LeadRow> {
  const lead = await ctx.env.DB.prepare(`${SELECT_LEAD} WHERE l.id = ?`).bind(id).first<LeadRow>()
  if (!lead) throw new HttpError(404, 'Lead not found')
  assertCanSee(ctx, lead)
  return lead
}

/** GET /api/leads/:id */
export async function get(ctx: Ctx) {
  requireUser(ctx)
  const lead = await loadLead(ctx, Number(ctx.params.id))
  const activities = await ctx.env.DB.prepare(
    `SELECT a.id, a.type, a.body, a.meta, a.created_at, a.user_id, u.name AS user_name
       FROM activities a LEFT JOIN users u ON u.id = a.user_id
      WHERE a.lead_id = ? ORDER BY a.created_at DESC, a.id DESC LIMIT 300`,
  )
    .bind(lead.id)
    .all()
  return json({ lead, activities: activities.results })
}

function leadFields(v: V, partial: boolean) {
  const req = !partial
  const f: Record<string, unknown> = {}
  const take = (key: string, val: unknown) => {
    if (!partial || v.has(key)) f[key] = val
  }
  take('name', v.str('name', { required: req || v.has('name'), max: 80, label: 'Name' }))
  take('phone', v.phone('phone', { required: req || v.has('phone') }))
  take('email', v.email('email'))
  take('interest', v.oneOf('interest', INTERESTS))
  take('budget', v.oneOf('budget', BUDGETS))
  take('preferred_time', v.oneOf('preferred_time', CALL_TIMES))
  take('message', v.str('message', { max: 2000, label: 'Notes' }))
  take('source', v.oneOf('source', SOURCE_KEYS, { required: req || v.has('source'), label: 'Source' }))
  take('next_follow_up_at', v.date('next_follow_up_at'))
  return f
}

async function assertAssignable(ctx: Ctx, userId: number | null): Promise<{ id: number; name: string } | null> {
  if (userId === null) return null
  const u = await ctx.env.DB.prepare('SELECT id, name FROM users WHERE id = ? AND active = 1').bind(userId).first<{ id: number; name: string }>()
  if (!u) throw new HttpError(422, 'That team member is not active', { assigned_to: 'Choose an active team member' })
  return u
}

/** POST /api/leads: add a lead by hand (phone call, walk-in, portal, ...). */
export async function create(ctx: Ctx) {
  const user = requireUser(ctx)
  const body = await readJson(ctx.req)
  const v = new V(body)
  const f = leadFields(v, false)
  const status = v.oneOf('status', STATUS_KEYS) ?? 'new'
  const assignedRaw = v.has('assigned_to') ? v.int('assigned_to') : undefined
  v.done()

  const dup = await ctx.env.DB.prepare('SELECT id, assigned_to, created_by FROM leads WHERE phone = ? LIMIT 1')
    .bind(f.phone)
    .first<{ id: number; assigned_to: number | null; created_by: number | null }>()
  if (dup) {
    const visible = user.role !== 'employee' || dup.assigned_to === user.id || dup.created_by === user.id
    throw new HttpError(409, visible ? `This phone number is already lead #${dup.id}` : 'This phone number already exists in the CRM. Ask an admin to assign it to you.', {
      phone: 'Already in the CRM',
      ...(visible ? { existing_id: String(dup.id) } : {}),
    })
  }

  let assignee: { id: number; name: string } | null
  if (user.role === 'employee') assignee = { id: user.id, name: user.name }
  else if (assignedRaw === undefined) assignee = await pickAssignee(ctx.env)
  else assignee = await assertAssignable(ctx, assignedRaw)

  const res = await ctx.env.DB.prepare(
    `INSERT INTO leads (name, phone, email, interest, budget, preferred_time, message, source, status,
                        next_follow_up_at, assigned_to, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(f.name, f.phone, f.email, f.interest, f.budget, f.preferred_time, f.message, f.source, status, f.next_follow_up_at, assignee?.id ?? null, user.id)
    .run()
  const id = res.meta.last_row_id as number
  await logActivity(ctx.env, id, user.id, 'created', null, { source: f.source })
  if (assignee && assignee.id !== user.id) await logActivity(ctx.env, id, user.id, 'assigned', `Assigned to ${assignee.name}`, { to: assignee.id })
  return json({ id }, 201)
}

/** PATCH /api/leads/:id */
export async function update(ctx: Ctx) {
  const user = requireUser(ctx)
  const lead = await loadLead(ctx, Number(ctx.params.id))
  const body = await readJson(ctx.req)
  const v = new V(body)
  const f = leadFields(v, true)
  const status = v.has('status') ? (v.oneOf('status', STATUS_KEYS, { required: true, label: 'Status' }) ?? undefined) : undefined
  const lostReason = v.has('lost_reason') ? v.str('lost_reason', { max: 300 }) : undefined
  const assignedRaw = v.has('assigned_to') ? v.int('assigned_to') : undefined
  if (status === 'lost' && !(lostReason ?? lead.lost_reason)) v.errors.lost_reason = 'Say why the lead was lost'
  v.done()

  if (assignedRaw !== undefined && assignedRaw !== lead.assigned_to && user.role === 'employee') {
    throw new HttpError(403, 'Only admins can reassign leads')
  }
  if (f.phone && f.phone !== lead.phone) {
    const dup = await ctx.env.DB.prepare('SELECT id FROM leads WHERE phone = ? AND id != ?').bind(f.phone, lead.id).first<{ id: number }>()
    if (dup) throw new HttpError(409, `This phone number is already lead #${dup.id}`, { phone: 'Already in the CRM' })
  }

  const sets: string[] = []
  const params: unknown[] = []
  const changed: string[] = []
  for (const [k, val] of Object.entries(f)) {
    if ((lead as unknown as Record<string, unknown>)[k] === val) continue
    sets.push(`${k} = ?`)
    params.push(val)
    changed.push(k)
  }
  if (status !== undefined && status !== lead.status) {
    sets.push('status = ?')
    params.push(status)
  }
  if (lostReason !== undefined && lostReason !== lead.lost_reason) {
    sets.push('lost_reason = ?')
    params.push(lostReason)
  }
  let newAssignee: { id: number; name: string } | null | undefined
  if (assignedRaw !== undefined && assignedRaw !== lead.assigned_to) {
    newAssignee = await assertAssignable(ctx, assignedRaw)
    sets.push('assigned_to = ?')
    params.push(assignedRaw)
  }
  if (!sets.length) return json({ ok: true, unchanged: true })

  const now = nowIso()
  sets.push('updated_at = ?', 'last_activity_at = ?')
  params.push(now, now)
  await ctx.env.DB.prepare(`UPDATE leads SET ${sets.join(', ')} WHERE id = ?`).bind(...params, lead.id).run()

  if (status !== undefined && status !== lead.status) {
    const reason = status === 'lost' ? ` (${lostReason ?? lead.lost_reason})` : ''
    await logActivity(ctx.env, lead.id, user.id, 'status', `${statusLabel(lead.status)} → ${statusLabel(status)}${reason}`, { from: lead.status, to: status })
  }
  if (newAssignee !== undefined) {
    await logActivity(ctx.env, lead.id, user.id, 'assigned', newAssignee ? `Assigned to ${newAssignee.name}` : 'Unassigned', { to: newAssignee?.id ?? null })
  }
  const fieldChanges = changed.filter((k) => k !== 'next_follow_up_at')
  if (changed.includes('next_follow_up_at')) {
    await logActivity(ctx.env, lead.id, user.id, 'updated', f.next_follow_up_at ? 'Follow-up scheduled' : 'Follow-up cleared', { next_follow_up_at: f.next_follow_up_at })
  }
  if (fieldChanges.length) {
    await logActivity(ctx.env, lead.id, user.id, 'updated', `Updated ${fieldChanges.map((k) => k.replace(/_/g, ' ')).join(', ')}`)
  }
  return json({ ok: true })
}

/** DELETE /api/leads/:id (owner/admin) */
export async function remove(ctx: Ctx) {
  requireRole(ctx, 'owner', 'admin')
  const res = await ctx.env.DB.prepare('DELETE FROM leads WHERE id = ?').bind(Number(ctx.params.id)).run()
  if (!res.meta.changes) throw new HttpError(404, 'Lead not found')
  return json({ ok: true })
}

/** POST /api/leads/:id/activities: log a call, note, visit... and optionally the next follow-up. */
export async function addActivity(ctx: Ctx) {
  const user = requireUser(ctx)
  const lead = await loadLead(ctx, Number(ctx.params.id))
  const body = await readJson(ctx.req)
  const v = new V(body)
  const type = v.oneOf('type', LOGGABLE_KEYS, { required: true, label: 'Type' })
  const text = v.str('body', { required: true, max: 2000, label: 'Details' })
  const followUp = v.has('next_follow_up_at') ? v.date('next_follow_up_at') : undefined
  v.done()

  await logActivity(ctx.env, lead.id, user.id, type!, text)
  const now = nowIso()
  if (followUp !== undefined) {
    await ctx.env.DB.prepare('UPDATE leads SET next_follow_up_at = ?, last_activity_at = ?, updated_at = ? WHERE id = ?')
      .bind(followUp, now, now, lead.id)
      .run()
    if (followUp !== lead.next_follow_up_at) {
      await logActivity(ctx.env, lead.id, user.id, 'updated', followUp ? 'Follow-up scheduled' : 'Follow-up cleared', { next_follow_up_at: followUp })
    }
  } else {
    await ctx.env.DB.prepare('UPDATE leads SET last_activity_at = ? WHERE id = ?').bind(now, lead.id).run()
  }
  // A first logged call or message moves a brand-new lead along the pipeline.
  if (lead.status === 'new' && ['call', 'whatsapp', 'email', 'meeting'].includes(type!)) {
    await ctx.env.DB.prepare(`UPDATE leads SET status = 'contacted' WHERE id = ? AND status = 'new'`).bind(lead.id).run()
    await logActivity(ctx.env, lead.id, user.id, 'status', 'New → Contacted', { from: 'new', to: 'contacted', auto: true })
  }
  return json({ ok: true }, 201)
}

const csvCell = (v: unknown) => {
  let s = v === null || v === undefined ? '' : String(v)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}` // stop spreadsheet formula injection
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** GET /api/leads/export.csv (owner/admin), honouring the same filters as the list. */
export async function exportCsv(ctx: Ctx) {
  const user = requireRole(ctx, 'owner', 'admin')
  const { where, params, order } = buildFilters(ctx, user)
  const rows = await ctx.env.DB.prepare(`${SELECT_LEAD} WHERE ${where} ORDER BY ${order} LIMIT 20000`)
    .bind(...params)
    .all<LeadRow>()
  const cols: [string, (r: LeadRow) => unknown][] = [
    ['ID', (r) => r.id],
    ['Name', (r) => r.name],
    ['Phone', (r) => r.phone],
    ['Email', (r) => r.email],
    ['Interest', (r) => r.interest],
    ['Budget', (r) => r.budget],
    ['Best time', (r) => r.preferred_time],
    ['Status', (r) => statusLabel(r.status)],
    ['Lost reason', (r) => r.lost_reason],
    ['Source', (r) => sourceLabel(r.source)],
    ['UTM source', (r) => r.utm_source],
    ['UTM medium', (r) => r.utm_medium],
    ['UTM campaign', (r) => r.utm_campaign],
    ['Assigned to', (r) => r.assignee_name],
    ['Next follow-up (UTC)', (r) => r.next_follow_up_at],
    ['Created (UTC)', (r) => r.created_at],
    ['Last activity (UTC)', (r) => r.last_activity_at],
    ['Message', (r) => r.message],
  ]
  const lines = [cols.map(([h]) => h).join(','), ...rows.results.map((r) => cols.map(([, f]) => csvCell(f(r))).join(','))]
  return new Response('\uFEFF' + lines.join('\r\n'), {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="purva-heritage-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      'cache-control': 'no-store',
    },
  })
}
