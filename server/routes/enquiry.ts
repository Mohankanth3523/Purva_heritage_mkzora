import { BUDGETS, CALL_TIMES, INTERESTS } from '../../src/crm/constants'
import { HttpError, json, nowIso, rateLimit, readJson, type Ctx } from '../http'
import { logActivity, pickAssignee } from '../leadsCore'
import { V } from '../validate'

/**
 * POST /api/enquiry: the public website form.
 * Spam defences: honeypot field, minimum fill time, per-IP and per-phone rate limits.
 * A repeat enquiry from a phone number we already have is added to that lead's
 * timeline instead of creating a duplicate.
 */
export async function enquiry(ctx: Ctx) {
  const body = await readJson(ctx.req)

  // Bots fill every field and submit instantly; humans never see "website".
  const honeypot = typeof body.website === 'string' && body.website.trim() !== ''
  const elapsed = typeof body.elapsedMs === 'number' ? body.elapsedMs : 0
  if (honeypot || elapsed < 2500) return json({ ok: true }) // pretend success, store nothing

  if (!(await rateLimit(ctx.env.DB, `enq-ip:${ctx.ip}`, 6, 3600))) {
    throw new HttpError(429, 'Too many enquiries from this connection. Please call or WhatsApp us instead.')
  }

  const v = new V(body)
  const name = v.str('name', { required: true, max: 80, label: 'Name' })
  const phone = v.phone('phone', { required: true })
  const email = v.email('email')
  const interest = v.oneOf('interest', INTERESTS)
  const budget = v.oneOf('budget', BUDGETS)
  const time = v.oneOf('time', CALL_TIMES)
  const message = v.str('message', { max: 1000, label: 'Message' })
  if (body.consent !== true) v.errors.consent = 'Please agree to be contacted'
  const utm = (k: string) => v.str(k, { max: 120 })
  const utm_source = utm('utm_source')
  const utm_medium = utm('utm_medium')
  const utm_campaign = utm('utm_campaign')
  const landing = v.str('landing_page', { max: 300 })
  const referrer = v.str('referrer', { max: 300 })
  v.done()

  if (!(await rateLimit(ctx.env.DB, `enq-phone:${phone}`, 3, 3600))) return json({ ok: true })

  const details = [interest && `Interest: ${interest}`, budget && `Budget: ${budget}`, time && `Best time: ${time}`, message]
    .filter(Boolean)
    .join('\n')

  const existing = await ctx.env.DB.prepare('SELECT id FROM leads WHERE phone = ? ORDER BY id DESC LIMIT 1')
    .bind(phone)
    .first<{ id: number }>()
  const now = nowIso()

  if (existing) {
    await ctx.env.DB.prepare(
      `UPDATE leads SET last_activity_at = ?, updated_at = ?,
              email = COALESCE(email, ?), interest = COALESCE(?, interest), budget = COALESCE(?, budget),
              status = CASE WHEN status = 'lost' THEN 'new' ELSE status END
        WHERE id = ?`,
    )
      .bind(now, now, email, interest, budget, existing.id)
      .run()
    await logActivity(ctx.env, existing.id, null, 'enquiry', details || 'Enquired again on the website', {
      utm_source,
      utm_campaign,
    })
    return json({ ok: true })
  }

  const source = utm_source && /google/i.test(utm_source) ? 'google_ads' : utm_source && /(facebook|instagram|meta|fb|ig)/i.test(utm_source) ? 'meta_ads' : 'website'
  const assignee = await pickAssignee(ctx.env)
  const res = await ctx.env.DB.prepare(
    `INSERT INTO leads (name, phone, email, interest, budget, preferred_time, message, source,
                        utm_source, utm_medium, utm_campaign, landing_page, referrer, assigned_to, consent_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(name, phone, email, interest, budget, time, message, source, utm_source, utm_medium, utm_campaign, landing, referrer, assignee?.id ?? null, now)
    .run()
  const id = res.meta.last_row_id as number
  await logActivity(ctx.env, id, null, 'created', details || null, { source, via: 'website form' })
  if (assignee) await logActivity(ctx.env, id, null, 'assigned', `Auto-assigned to ${assignee.name}`, { to: assignee.id })
  return json({ ok: true }, 201)
}
