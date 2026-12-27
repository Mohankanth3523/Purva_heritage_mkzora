import { HttpError, type Ctx, type Env, type User } from './http'

const enc = new TextEncoder()
export const SESSION_COOKIE = '__Host-ph_crm'
const SESSION_DAYS = 7
// Workers caps PBKDF2 at 100,000 iterations.
const ITERATIONS = 100_000

const b64 = (buf: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(buf)))
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')

async function pbkdf2(password: string, salt: Uint8Array, iterations: number): Promise<ArrayBuffer> {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256)
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return `pbkdf2$${ITERATIONS}$${b64(salt)}$${b64(await pbkdf2(password, salt, ITERATIONS))}`
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i]
  return diff === 0
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, iter, salt, hash] = stored.split('$')
  if (scheme !== 'pbkdf2' || !iter || !salt || !hash) return false
  const got = new Uint8Array(await pbkdf2(password, unb64(salt), Number(iter)))
  return constantTimeEqual(got, unb64(hash))
}

/** Burn the same time as a real check, so unknown emails cannot be told apart by timing. */
let dummyHash: string | null = null
export async function fakeVerify(password: string): Promise<void> {
  dummyHash ??= await hashPassword('timing-equaliser')
  await verifyPassword(password, dummyHash)
}

const sha256 = async (s: string) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)))

export async function createSession(env: Env, userId: number, req: Request, ip: string): Promise<string> {
  const token = b64(crypto.getRandomValues(new Uint8Array(32))).replace(/[+/=]/g, (c) => ({ '+': '-', '/': '_', '=': '' })[c]!)
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000).toISOString()
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, ip, user_agent) VALUES (?, ?, ?, ?, ?)')
    .bind(await sha256(token), userId, expires, ip, (req.headers.get('user-agent') ?? '').slice(0, 300))
    .run()
  return token
}

export function sessionCookie(token: string, maxAgeSec = SESSION_DAYS * 86400): string {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAgeSec}`
}
export const clearCookie = () => `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`

function readCookie(req: Request, name: string): string | null {
  const header = req.headers.get('cookie') ?? ''
  for (const part of header.split(/;\s*/)) {
    const i = part.indexOf('=')
    if (i > 0 && part.slice(0, i) === name) return part.slice(i + 1)
  }
  return null
}

export async function loadSessionUser(env: Env, req: Request): Promise<User | null> {
  const token = readCookie(req, SESSION_COOKIE)
  if (!token || token.length > 100) return null
  const row = await env.DB.prepare(
    `SELECT u.id, u.name, u.email, u.phone, u.role, u.active, u.receives_leads, u.last_login_at, u.created_at
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > ? AND u.active = 1`,
  )
    .bind(await sha256(token), new Date().toISOString())
    .first<User>()
  return row ?? null
}

export async function destroySession(env: Env, req: Request): Promise<void> {
  const token = readCookie(req, SESSION_COOKIE)
  if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run()
}

export async function revokeAllSessions(env: Env, userId: number, exceptReq?: Request): Promise<void> {
  const keep = exceptReq ? readCookie(exceptReq, SESSION_COOKIE) : null
  if (keep) {
    await env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').bind(userId, await sha256(keep)).run()
  } else {
    await env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(userId).run()
  }
}

/** Constant-time comparison for the setup token. */
export async function tokenMatches(given: string, expected: string): Promise<boolean> {
  const [a, b] = await Promise.all([sha256(given), sha256(expected)])
  return constantTimeEqual(enc.encode(a), enc.encode(b))
}

export function assertCanSee(ctx: Ctx, lead: { assigned_to: number | null; created_by: number | null }): void {
  const u = ctx.user!
  if (u.role === 'employee' && lead.assigned_to !== u.id && lead.created_by !== u.id) {
    throw new HttpError(404, 'Lead not found')
  }
}
