import { TZ_OFFSET_MINUTES } from '../../src/crm/constants'
import { json, requireUser, type Ctx } from '../http'
import { scope, todayRange } from './leads'

/** GET /api/dashboard: pipeline, follow-ups, sources and (for admins) team performance. */
export async function dashboard(ctx: Ctx) {
  const user = requireUser(ctx)
  const db = ctx.env.DB
  const s = scope(user)
  const [dayStart, dayEnd] = todayRange()
  const weekStart = new Date(Date.parse(dayStart) - 6 * 86400_000).toISOString()
  const monthStart = new Date(Date.parse(dayStart) - 29 * 86400_000).toISOString()
  const open = `l.status NOT IN ('booked', 'lost')`

  const [byStatus, counts, bySource, daily, recent, team] = await Promise.all([
    db.prepare(`SELECT l.status, COUNT(*) AS n FROM leads l WHERE ${s.sql} GROUP BY l.status`).bind(...s.params).all<{ status: string; n: number }>(),
    db
      .prepare(
        `SELECT
           COUNT(*) AS total,
           SUM(l.created_at >= ?) AS today,
           SUM(l.created_at >= ?) AS week,
           SUM(l.next_follow_up_at < ? AND ${open}) AS overdue,
           SUM(l.next_follow_up_at >= ? AND l.next_follow_up_at < ? AND ${open}) AS due_today,
           SUM(l.status = 'new') AS untouched,
           SUM(l.assigned_to IS NULL) AS unassigned,
           SUM(l.status = 'booked' AND l.updated_at >= ?) AS booked_month
         FROM leads l WHERE ${s.sql}`,
      )
      .bind(dayStart, weekStart, dayStart, dayStart, dayEnd, monthStart, ...s.params)
      .first<Record<string, number | null>>(),
    db
      .prepare(`SELECT l.source, COUNT(*) AS n, SUM(l.status = 'booked') AS booked FROM leads l WHERE ${s.sql} AND l.created_at >= ? GROUP BY l.source ORDER BY n DESC`)
      .bind(...s.params, monthStart)
      .all<{ source: string; n: number; booked: number }>(),
    // Leads per day for the last 30 days, bucketed by Indian date.
    db
      .prepare(
        `SELECT date(l.created_at, '+${TZ_OFFSET_MINUTES} minutes') AS day, COUNT(*) AS n
           FROM leads l WHERE ${s.sql} AND l.created_at >= ? GROUP BY day ORDER BY day`,
      )
      .bind(...s.params, monthStart)
      .all<{ day: string; n: number }>(),
    db
      .prepare(`SELECT l.id, l.name, l.phone, l.status, l.source, l.created_at, u.name AS assignee_name FROM leads l LEFT JOIN users u ON u.id = l.assigned_to WHERE ${s.sql} ORDER BY l.created_at DESC LIMIT 8`)
      .bind(...s.params)
      .all(),
    user.role === 'employee'
      ? Promise.resolve(null)
      : db
          .prepare(
            `SELECT u.id, u.name, u.role,
                    COUNT(l.id) AS assigned,
                    SUM(l.status NOT IN ('booked', 'lost')) AS open,
                    SUM(l.status = 'new') AS untouched,
                    SUM(l.status IN ('site_visit', 'visited')) AS visits,
                    SUM(l.status = 'booked') AS booked,
                    SUM(l.next_follow_up_at < ? AND l.status NOT IN ('booked', 'lost')) AS overdue
               FROM users u LEFT JOIN leads l ON l.assigned_to = u.id
              WHERE u.active = 1 AND u.role != 'owner'
              GROUP BY u.id ORDER BY booked DESC, assigned DESC`,
          )
          .bind(dayStart)
          .all(),
  ])

  const n = (k: string) => Number(counts?.[k] ?? 0)
  return json({
    counts: {
      total: n('total'),
      today: n('today'),
      week: n('week'),
      overdue: n('overdue'),
      dueToday: n('due_today'),
      untouched: n('untouched'),
      unassigned: n('unassigned'),
      bookedMonth: n('booked_month'),
    },
    byStatus: Object.fromEntries(byStatus.results.map((r) => [r.status, r.n])),
    bySource: bySource.results,
    daily: daily.results,
    recent: recent.results,
    team: team?.results ?? null,
  })
}
