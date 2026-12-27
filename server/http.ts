import type { Role } from '../src/crm/constants'

export interface Env {
  DB: D1Database
  ASSETS: Fetcher
  /** One-time secret that allows creating the first owner account. */
  SETUP_TOKEN?: string
}

export interface User {
  id: number
  name: string
  email: string
  phone: string | null
  role: Role
  active: number
  receives_leads: number
  last_login_at: string | null
  created_at: string
}

export interface Ctx {
  req: Request
  env: Env
  url: URL
  params: Record<string, string>
  user: User | null
  ip: string
}

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message)
  }
}

const SECURITY_HEADERS = {
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'same-origin',
  'x-robots-tag': 'noindex, nofollow',
}

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...SECURITY_HEADERS, ...headers },
  })
}

export function withSecurityHeaders(res: Response): Response {
  const out = new Response(res.body, res)
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) if (!out.headers.has(k)) out.headers.set(k, v)
  return out
}

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T> {
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) throw new HttpError(415, 'Expected JSON')
  const text = await req.text()
  if (text.length > 20_000) throw new HttpError(413, 'Request too large')
  try {
    const v = JSON.parse(text || '{}')
    if (typeof v !== 'object' || v === null || Array.isArray(v)) throw new Error()
    return v as T
  } catch {
    throw new HttpError(400, 'Invalid JSON')
  }
}

export const nowIso = () => new Date().toISOString()

export function requireUser(ctx: Ctx): User {
  if (!ctx.user) throw new HttpError(401, 'Please sign in')
  return ctx.user
}

export function requireRole(ctx: Ctx, ...roles: Role[]): User {
  const u = requireUser(ctx)
  if (!roles.includes(u.role)) throw new HttpError(403, 'You do not have access to this')
  return u
}

/**
 * Fixed-window rate limit kept in D1. Returns false once `limit` is exceeded
 * inside the window.
 */
export async function rateLimit(db: D1Database, key: string, limit: number, windowSec: number): Promise<boolean> {
  const now = Math.floor(Date.now() / 1000)
  const row = await db
    .prepare(
      `INSERT INTO rate_limits (key, count, reset_at) VALUES (?1, 1, ?2)
       ON CONFLICT (key) DO UPDATE SET
         count    = CASE WHEN rate_limits.reset_at <= ?3 THEN 1 ELSE rate_limits.count + 1 END,
         reset_at = CASE WHEN rate_limits.reset_at <= ?3 THEN ?2 ELSE rate_limits.reset_at END
       RETURNING count`,
    )
    .bind(key, now + windowSec, now)
    .first<{ count: number }>()
  // Opportunistic cleanup of long-expired windows.
  if (Math.random() < 0.02) await db.prepare('DELETE FROM rate_limits WHERE reset_at < ?').bind(now - 86400).run()
  return (row?.count ?? 0) <= limit
}

/** Mutating requests must come from this site (CSRF defence on top of SameSite cookies). */
export function assertSameOrigin(req: Request, url: URL): void {
  const origin = req.headers.get('origin')
  if (!origin) throw new HttpError(403, 'Missing origin')
  if (new URL(origin).host !== url.host) throw new HttpError(403, 'Cross-site request blocked')
}
