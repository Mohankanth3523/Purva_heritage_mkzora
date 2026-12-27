import {
  clearCookie,
  createSession,
  destroySession,
  fakeVerify,
  hashPassword,
  revokeAllSessions,
  sessionCookie,
  tokenMatches,
  verifyPassword,
} from '../auth'
import { HttpError, json, nowIso, rateLimit, readJson, requireUser, type Ctx, type User } from '../http'
import { V } from '../validate'

const publicUser = (u: User) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
})

async function userCount(ctx: Ctx): Promise<number> {
  const r = await ctx.env.DB.prepare('SELECT COUNT(*) AS n FROM users').first<{ n: number }>()
  return r?.n ?? 0
}

/** GET /api/auth/state: who am I, and does the CRM still need its first owner? */
export async function state(ctx: Ctx) {
  const setupRequired = (await userCount(ctx)) === 0
  return json({ user: ctx.user ? publicUser(ctx.user) : null, setupRequired, setupEnabled: !!ctx.env.SETUP_TOKEN })
}

/** POST /api/auth/setup: create the first owner. Only works while no users exist, with SETUP_TOKEN. */
export async function setup(ctx: Ctx) {
  if (!(await rateLimit(ctx.env.DB, `setup:${ctx.ip}`, 10, 3600))) throw new HttpError(429, 'Too many attempts')
  if (!ctx.env.SETUP_TOKEN) throw new HttpError(403, 'Setup is disabled. Set the SETUP_TOKEN secret first.')
  if ((await userCount(ctx)) > 0) throw new HttpError(409, 'Setup is already complete')
  const body = await readJson(ctx.req)
  const v = new V(body)
  const token = v.str('token', { required: true, label: 'Setup token' })
  const name = v.str('name', { required: true, max: 80, label: 'Name' })
  const email = v.email('email', { required: true })
  const password = v.password('password')
  v.done()
  if (!(await tokenMatches(token!, ctx.env.SETUP_TOKEN))) throw new HttpError(403, 'Setup token is incorrect')

  const hash = await hashPassword(password!)
  // The WHERE NOT EXISTS keeps a race from creating two owners.
  const res = await ctx.env.DB.prepare(
    `INSERT INTO users (name, email, role, password_hash, receives_leads)
     SELECT ?, ?, 'owner', ?, 0 WHERE NOT EXISTS (SELECT 1 FROM users)`,
  )
    .bind(name, email, hash)
    .run()
  if (!res.meta.changes) throw new HttpError(409, 'Setup is already complete')
  const id = res.meta.last_row_id as number
  const sessionToken = await createSession(ctx.env, id, ctx.req, ctx.ip)
  return json({ ok: true }, 201, { 'set-cookie': sessionCookie(sessionToken) })
}

/** POST /api/auth/login */
export async function login(ctx: Ctx) {
  const body = await readJson(ctx.req)
  const v = new V(body)
  const email = v.email('email', { required: true })
  const password = typeof body.password === 'string' ? body.password : ''
  if (!password) v.errors.password = 'Password is required'
  v.done()

  const okIp = await rateLimit(ctx.env.DB, `login-ip:${ctx.ip}`, 30, 900)
  const okEmail = await rateLimit(ctx.env.DB, `login-email:${email}`, 8, 900)
  if (!okIp || !okEmail) throw new HttpError(429, 'Too many sign-in attempts. Try again in 15 minutes.')

  const row = await ctx.env.DB.prepare('SELECT id, password_hash, active FROM users WHERE email = ?')
    .bind(email)
    .first<{ id: number; password_hash: string; active: number }>()
  if (!row) {
    await fakeVerify(password)
    throw new HttpError(401, 'Email or password is incorrect')
  }
  const ok = await verifyPassword(password, row.password_hash)
  if (!ok || !row.active) throw new HttpError(401, ok ? 'This account has been deactivated' : 'Email or password is incorrect')

  await ctx.env.DB.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').bind(nowIso(), row.id).run()
  await ctx.env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(nowIso()).run()
  const token = await createSession(ctx.env, row.id, ctx.req, ctx.ip)
  return json({ ok: true }, 200, { 'set-cookie': sessionCookie(token) })
}

/** POST /api/auth/logout */
export async function logout(ctx: Ctx) {
  await destroySession(ctx.env, ctx.req)
  return json({ ok: true }, 200, { 'set-cookie': clearCookie() })
}

/** POST /api/auth/password: change my own password; signs out my other devices. */
export async function changePassword(ctx: Ctx) {
  const me = requireUser(ctx)
  const body = await readJson(ctx.req)
  const v = new V(body)
  const current = typeof body.current === 'string' ? body.current : ''
  if (!current) v.errors.current = 'Enter your current password'
  const next = v.password('next')
  v.done()
  if (!(await rateLimit(ctx.env.DB, `pw:${me.id}`, 10, 900))) throw new HttpError(429, 'Too many attempts')
  const row = await ctx.env.DB.prepare('SELECT password_hash FROM users WHERE id = ?').bind(me.id).first<{ password_hash: string }>()
  if (!row || !(await verifyPassword(current, row.password_hash))) {
    throw new HttpError(422, 'Current password is incorrect', { current: 'Current password is incorrect' })
  }
  await ctx.env.DB.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?')
    .bind(await hashPassword(next!), nowIso(), me.id)
    .run()
  await revokeAllSessions(ctx.env, me.id, ctx.req)
  return json({ ok: true })
}

/** PATCH /api/auth/profile: my own name and phone. */
export async function updateProfile(ctx: Ctx) {
  const me = requireUser(ctx)
  const v = new V(await readJson(ctx.req))
  const name = v.str('name', { required: true, max: 80, label: 'Name' })
  const phone = v.phone('phone')
  v.done()
  await ctx.env.DB.prepare('UPDATE users SET name = ?, phone = ?, updated_at = ? WHERE id = ?')
    .bind(name, phone, nowIso(), me.id)
    .run()
  return json({ ok: true })
}
