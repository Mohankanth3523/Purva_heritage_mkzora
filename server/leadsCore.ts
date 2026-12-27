import type { Env } from './http'
import { nowIso } from './http'

export async function logActivity(
  env: Env,
  leadId: number,
  userId: number | null,
  type: string,
  body: string | null,
  meta?: Record<string, unknown>,
): Promise<void> {
  await env.DB.prepare('INSERT INTO activities (lead_id, user_id, type, body, meta) VALUES (?, ?, ?, ?, ?)')
    .bind(leadId, userId, type, body, meta ? JSON.stringify(meta) : null)
    .run()
}

export async function getSetting(env: Env, key: string, fallback: string): Promise<string> {
  const r = await env.DB.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first<{ value: string }>()
  return r?.value ?? fallback
}

/**
 * Round-robin: the active sales executive who opted in and was assigned a lead
 * longest ago. Returns null when nobody is available (lead stays unassigned,
 * visible to admins).
 */
export async function pickAssignee(env: Env): Promise<{ id: number; name: string } | null> {
  if ((await getSetting(env, 'auto_assign', '1')) !== '1') return null
  const u = await env.DB.prepare(
    `SELECT id, name FROM users
      WHERE active = 1 AND receives_leads = 1 AND role = 'employee'
      ORDER BY last_assigned_at IS NOT NULL, last_assigned_at, id
      LIMIT 1`,
  ).first<{ id: number; name: string }>()
  if (u) await env.DB.prepare('UPDATE users SET last_assigned_at = ? WHERE id = ?').bind(nowIso(), u.id).run()
  return u ?? null
}
