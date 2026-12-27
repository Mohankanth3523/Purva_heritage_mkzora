import { AlarmClock, CalendarCheck, Inbox, Sparkles, TrendingUp, UserX } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { useApi } from '../api'
import { isManager, useMe } from '../auth'
import { Card, Empty, ErrorNote, PageHeader, Spinner, StatusBadge, statusDot } from '../components/ui'
import { LEAD_STATUSES, ROLE_LABEL, sourceLabel } from '../constants'
import { fmtPhone, timeAgo } from '../format'

interface Dash {
  counts: Record<'total' | 'today' | 'week' | 'overdue' | 'dueToday' | 'untouched' | 'unassigned' | 'bookedMonth', number>
  byStatus: Record<string, number>
  bySource: { source: string; n: number; booked: number }[]
  daily: { day: string; n: number }[]
  recent: { id: number; name: string; phone: string; status: string; source: string; created_at: string; assignee_name: string | null }[]
  team: { id: number; name: string; role: 'admin' | 'employee'; assigned: number; open: number; untouched: number; visits: number; booked: number; overdue: number }[] | null
}

function Kpi({ label, value, icon, to, tone = 'plum' }: { label: string; value: number; icon: ReactNode; to: string; tone?: 'plum' | 'rose' | 'amber' | 'emerald' | 'sky' }) {
  const tones = {
    plum: 'bg-plum-50 text-plum-600',
    rose: 'bg-rose-50 text-rose-600',
    amber: 'bg-amber-50 text-amber-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    sky: 'bg-sky-50 text-sky-600',
  }
  return (
    <Link to={to} className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-plum-200 hover:shadow">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500">{label}</span>
        <span className={cn('rounded-lg p-1.5', tones[tone])}>{icon}</span>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">{value}</p>
    </Link>
  )
}

/** Last 30 days, one bar per day (days with no leads included). */
function DailyBars({ daily }: { daily: Dash['daily'] }) {
  const map = new Map(daily.map((d) => [d.day, d.n]))
  const days: { day: string; n: number }[] = []
  for (let i = 29; i >= 0; i--) {
    const k = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(Date.now() - i * 86400_000))
    days.push({ day: k, n: map.get(k) ?? 0 })
  }
  const max = Math.max(1, ...days.map((d) => d.n))
  return (
    <div>
      <div className="flex h-36 items-end gap-1">
        {days.map((d) => (
          <div key={d.day} className="group relative flex h-full flex-1 items-end">
            <div className="w-full rounded-t bg-plum-500/80 transition-colors group-hover:bg-plum-600" style={{ height: `${Math.max(d.n ? 6 : 2, (d.n / max) * 100)}%`, opacity: d.n ? 1 : 0.25 }} />
            <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 rounded bg-slate-900 px-1.5 py-0.5 text-[11px] whitespace-nowrap text-white group-hover:block">
              {d.day.slice(5)}: {d.n}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-slate-400">
        <span>30 days ago</span>
        <span>Today</span>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const me = useMe()
  const { data, error, loading } = useApi<Dash>('/api/dashboard')
  if (loading && !data) return <Spinner />
  if (error || !data) return <ErrorNote>{error?.message ?? 'Could not load the dashboard'}</ErrorNote>
  const c = data.counts
  const pipelineTotal = Math.max(1, LEAD_STATUSES.reduce((s, x) => s + (data.byStatus[x.key] ?? 0), 0))
  const hour = Number(new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', hour12: false }).format(new Date()))
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <>
      <PageHeader
        title={`${greeting}, ${me.name.split(' ')[0]}`}
        subtitle={isManager(me) ? 'Here is how the whole sales team is doing.' : 'Here are your leads and follow-ups.'}
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Kpi label="New today" value={c.today} icon={<Sparkles className="size-4" />} to="/leads?sort=newest" tone="sky" />
        <Kpi label="Last 7 days" value={c.week} icon={<TrendingUp className="size-4" />} to="/leads?sort=newest" />
        <Kpi label="Due today" value={c.dueToday} icon={<CalendarCheck className="size-4" />} to="/follow-ups" tone="amber" />
        <Kpi label="Overdue" value={c.overdue} icon={<AlarmClock className="size-4" />} to="/leads?due=overdue&sort=follow_up" tone="rose" />
        <Kpi label="Not contacted" value={c.untouched} icon={<Inbox className="size-4" />} to="/leads?status=new" tone="plum" />
        {isManager(me) ? (
          <Kpi label="Unassigned" value={c.unassigned} icon={<UserX className="size-4" />} to="/leads?assigned=none" tone="rose" />
        ) : (
          <Kpi label="Booked (30 d)" value={c.bookedMonth} icon={<CalendarCheck className="size-4" />} to="/leads?status=booked" tone="emerald" />
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Pipeline" className="lg:col-span-2" action={<span className="text-xs text-slate-500">{c.total} leads in total</span>}>
          <div className="space-y-3">
            {LEAD_STATUSES.map((s) => {
              const n = data.byStatus[s.key] ?? 0
              return (
                <Link key={s.key} to={`/leads?status=${s.key}`} className="group grid grid-cols-[8.5rem_1fr_2.5rem] items-center gap-3 text-sm">
                  <span className="flex items-center gap-2 text-slate-600 group-hover:text-slate-900">
                    <span className={cn('size-2 rounded-full', statusDot[s.tone])} />
                    {s.label}
                  </span>
                  <span className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <span className={cn('block h-full rounded-full', statusDot[s.tone])} style={{ width: `${(n / pipelineTotal) * 100}%` }} />
                  </span>
                  <span className="text-right font-medium text-slate-900 tabular-nums">{n}</span>
                </Link>
              )
            })}
          </div>
        </Card>

        <Card title="Leads by source" action={<span className="text-xs text-slate-500">Last 30 days</span>}>
          {data.bySource.length === 0 ? (
            <p className="text-sm text-slate-500">No leads in the last 30 days.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500">
                  <th className="pb-2 font-medium">Source</th>
                  <th className="pb-2 text-right font-medium">Leads</th>
                  <th className="pb-2 text-right font-medium">Booked</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.bySource.map((s) => (
                  <tr key={s.source}>
                    <td className="py-2">
                      <Link to={`/leads?source=${s.source}`} className="hover:text-plum-700">
                        {sourceLabel(s.source)}
                      </Link>
                    </td>
                    <td className="py-2 text-right tabular-nums">{s.n}</td>
                    <td className="py-2 text-right text-emerald-700 tabular-nums">{s.booked || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="New leads per day" className="lg:col-span-2">
          <DailyBars daily={data.daily} />
        </Card>
        <Card title="Latest leads" bodyClass="p-0" action={<Link to="/leads" className="text-xs font-medium text-plum-700 hover:underline">View all</Link>}>
          {data.recent.length === 0 ? (
            <Empty title="No leads yet">Website enquiries will appear here automatically.</Empty>
          ) : (
            <ul className="divide-y divide-slate-100">
              {data.recent.map((l) => (
                <li key={l.id}>
                  <Link to={`/leads/${l.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">{l.name}</p>
                      <p className="truncate text-xs text-slate-500">
                        {fmtPhone(l.phone)} · {timeAgo(l.created_at)}
                      </p>
                    </div>
                    <StatusBadge status={l.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {data.team && (
        <Card title="Team performance" className="mt-6" bodyClass="p-0 overflow-x-auto">
          {data.team.length === 0 ? (
            <Empty title="No team members yet">
              Add sales executives on the <Link to="/team" className="text-plum-700 underline">Team</Link> page so website leads are assigned automatically.
            </Empty>
          ) : (
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Member</th>
                  {['Assigned', 'Open', 'Not contacted', 'Visits', 'Booked', 'Overdue'].map((h) => (
                    <th key={h} className="px-3 py-2.5 text-right font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.team.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <Link to={`/leads?assigned=${t.id}`} className="font-medium text-slate-900 hover:text-plum-700">
                        {t.name}
                      </Link>
                      <span className="ml-2 text-xs text-slate-400">{ROLE_LABEL[t.role]}</span>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">{t.assigned}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{t.open ?? 0}</td>
                    <td className={cn('px-3 py-3 text-right tabular-nums', t.untouched > 0 && 'font-medium text-amber-700')}>{t.untouched ?? 0}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{t.visits ?? 0}</td>
                    <td className="px-3 py-3 text-right font-medium text-emerald-700 tabular-nums">{t.booked ?? 0}</td>
                    <td className={cn('px-3 py-3 text-right tabular-nums', t.overdue > 0 && 'font-medium text-rose-600')}>{t.overdue ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      )}
    </>
  )
}
