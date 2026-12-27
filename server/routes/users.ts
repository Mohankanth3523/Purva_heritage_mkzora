import { ROLES, type Role } from '../../src/crm/constants'
import { hashPassword, revokeAllSessions } from '../auth'
import { HttpError, json, nowIso, readJson, requireRole, requireUser, type Ctx, type User } from '../http'
import { getSetting } from '../leadsCore'
import { V } from '../validate'

const COLS = 'id, name, email, phone, role, active, receives_leads, last_login_at, created_at'

/** Who may create or edit whom: owners manage everyone else; admins manage sales executives. */
function canManage(actor: User, targetRole: Role): boolean {
  if (actor.role === 'owner') return targetRole !== 'owner'
  if (actor.role === 'admin') return targetRole === 'employee'
  return false
}

/** GET /api/users: owner/admin get the full team; everyone gets the active list for display. */
export async function list(ctx: Ctx) {
  const me = requireUser(ctx)
  if (me.role === 'employee') {
    const r = await ctx.env.DB.prepare(`SELECT id, name, role FROM users WHERE active = 1 ORDER BY name`).all()
    return json({ users: r.results })
  }
  const r = await ctx.env.DB.prepare(
    `SELECT ${COLS.split(', ').map((c) => 'u.' + c).join(', ')},
            (SELECT COUNT(*) FROM leads l WHERE l.assigned_to = u.id AND l.status NOT IN ('booked','lost')) AS open_leads
       FROM users u ORDER BY u.active DESC, CASE u.role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, u.name`,
  ).all()
  return json({ users: r.results })
}

/** POST /api/users */
export async function create(ctx: Ctx) {
  const me = requireRole(ctx, 'owner', 'admin')
  const v = new V(await readJson(ctx.req))
  const name = v.str('name', { required: true, max: 80, label: 'Name' })
  const email = v.email('email', { required: true })
  const phone = v.phone('phone')
  const role = v.oneOf('role', ROLES, { required: true, label: 'Role' })
  const password = v.password('password')
  const receives = v.bool('receives_leads')
  v.done()
  if (!canManage(me, role!)) throw new HttpError(403, me.role === 'admin' ? 'Admins can add sales executives only' : 'There can be only one owner')
  const exists = await ctx.env.DB.prepare('SELECT 1 FROM users WHERE email = ?').bind(email).first()
  if (exists) throw new HttpError(409, 'Someone already uses this email', { email: 'Already in use' })
  const res = await ctx.env.DB.prepare(
    'INSERT INTO users (name, email, phone, role, password_hash, receives_leads) VALUES (?, ?, ?, ?, ?, ?)',
  )
    .bind(name, email, phone, role, await hashPassword(password!), receives === false || role !== 'employee' ? 0 : 1)
    .run()
  return json({ id: res.meta.last_row_id }, 201)
}

/** PATCH /api/users/:id: edit, change role, deactivate, reset password. */
export async function update(ctx: Ctx) {
  const me = requireRole(ctx, 'owner', 'admin')
  const id = Number(ctx.params.id)
  const target = await ctx.env.DB.prepare(`SELECT ${COLS} FROM users WHERE id = ?`).bind(id).first<User>()
  if (!target) throw new HttpError(404, 'User not found')
  if (target.id === me.id) throw new HttpError(403, 'Change your own details from My account')
  if (!canManage(me, target.role)) throw new HttpError(403, 'You cannot edit this account')

  const v = new V(await readJson(ctx.req))
  const name = v.has('name') ? v.str('name', { required: true, max: 80, label: 'Name' }) : undefined
  const email = v.has('email') ? v.email('email', { required: true }) : undefined
  const phone = v.has('phone') ? v.phone('phone') : undefined
  const role = v.has('role') ? v.oneOf('role', ROLES, { required: true, label: 'Role' }) : undefined
  const active = v.has('active') ? v.bool('active') : undefined
  const receives = v.has('receives_leads') ? v.bool('receives_leads') : undefined
  const password = v.has('password') ? v.password('password') : undefined
  v.done()
  if (role && !canManage(me, role)) throw new HttpError(403, 'You cannot give this role')
  if (email && email !== target.email) {
    const exists = await ctx.env.DB.prepare('SELECT 1 FROM users WHERE email = ? AND id != ?').bind(email, id).first()
    if (exists) throw new HttpError(409, 'Someone already uses this email', { email: 'Already in use' })
  }

  const sets: string[] = []
  const params: unknown[] = []
  const set = (col: string, val: unknown) => {
    sets.push(`${col} = ?`)
    params.push(val)
  }
  if (name !== undefined) set('name', name)
  if (email !== undefined) set('email', email)
  if (phone !== undefined) set('phone', phone)
  if (role) set('role', role)
  if (active !== undefined && active !== null) set('active', active ? 1 : 0)
  if (receives !== undefined && receives !== null) set('receives_leads', receives ? 1 : 0)
  if (password) set('password_hash', await hashPassword(password))
  if (!sets.length) return json({ ok: true })
  set('updated_at', nowIso())
  await ctx.env.DB.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).bind(...params, id).run()

  // Deactivation, a password reset or a role change signs the person out everywhere.
  if (active === false || password || (role && role !== target.role)) await revokeAllSessions(ctx.env, id)
  return json({ ok: true })
}

/** GET /api/settings */
export async function getSettings(ctx: Ctx) {
  requireRole(ctx, 'owner', 'admin')
  return json({ autoAssign: (await getSetting(ctx.env, 'auto_assign', '1')) === '1' })
}

/** PUT /api/settings */
export async function putSettings(ctx: Ctx) {
  requireRole(ctx, 'owner', 'admin')
  const v = new V(await readJson(ctx.req))
  const autoAssign = v.bool('autoAssign')
  v.done()
  if (autoAssign !== null) {
    await ctx.env.DB.prepare(`INSERT INTO settings (key, value) VALUES ('auto_assign', ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value`)
      .bind(autoAssign ? '1' : '0')
      .run()
  }
  return json({ ok: true })
}
