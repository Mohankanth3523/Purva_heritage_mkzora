import { Download, Plus, Search, UsersRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { cn } from '@/lib/cn'
import { useApi, type Lead, type TeamMember } from '../api'
import { isManager, useMe } from '../auth'
import { LeadFormModal } from '../components/LeadForm'
import { Avatar, Button, Card, Empty, ErrorNote, Input, LinkButton, PageHeader, Pagination, Select, SourceTag, Spinner, StatusBadge } from '../components/ui'
import { LEAD_SOURCES, LEAD_STATUSES } from '../constants'
import { fmtDate, fmtFollowUp, fmtPhone } from '../format'

const FILTER_KEYS = ['q', 'status', 'source', 'assigned', 'due', 'sort', 'from', 'to'] as const

export default function LeadsPage() {
  const me = useMe()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [adding, setAdding] = useState(false)
  const [q, setQ] = useState(params.get('q') ?? '')
  const page = Number(params.get('page')) || 1

  // Debounce the search box into the URL.
  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get('q') ?? '') !== q) update({ q })
    }, 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  function update(next: Record<string, string>) {
    const p = new URLSearchParams(params)
    for (const [k, v] of Object.entries(next)) {
      if (v) p.set(k, v)
      else p.delete(k)
    }
    if (!('page' in next)) p.delete('page')
    setParams(p, { replace: true })
  }

  const query = new URLSearchParams()
  for (const k of FILTER_KEYS) if (params.get(k)) query.set(k, params.get(k)!)
  query.set('page', String(page))
  query.set('pageSize', '25')
  const { data, error, loading } = useApi<{ leads: Lead[]; total: number; page: number; pageSize: number }>(`/api/leads?${query}`)
  const team = useApi<{ users: TeamMember[] }>(isManager(me) ? '/api/users' : null)
  const filtersOn = FILTER_KEYS.some((k) => k !== 'sort' && params.get(k))

  const exportQuery = new URLSearchParams(query)
  exportQuery.delete('page')
  exportQuery.delete('pageSize')

  return (
    <>
      <PageHeader
        title="Leads"
        subtitle={data ? `${data.total} ${data.total === 1 ? 'lead' : 'leads'}${filtersOn ? ' match your filters' : ''}` : ' '}
        actions={
          <>
            {isManager(me) && (
              <LinkButton href={`/api/leads/export.csv?${exportQuery}`} icon={<Download className="size-4" />}>
                Export CSV
              </LinkButton>
            )}
            <Button icon={<Plus className="size-4" />} onClick={() => setAdding(true)}>
              Add lead
            </Button>
          </>
        }
      />

      <Card bodyClass="p-0">
        <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <Input className="pl-9" placeholder="Search name, phone or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search leads" />
          </div>
          <Select aria-label="Status" value={params.get('status') ?? ''} onChange={(e) => update({ status: e.target.value })} options={LEAD_STATUSES.map((s) => ({ value: s.key, label: s.label }))} placeholder="All statuses" />
          <Select aria-label="Source" value={params.get('source') ?? ''} onChange={(e) => update({ source: e.target.value })} options={LEAD_SOURCES.map((s) => ({ value: s.key, label: s.label }))} placeholder="All sources" />
          {isManager(me) ? (
            <Select
              aria-label="Assigned to"
              value={params.get('assigned') ?? ''}
              onChange={(e) => update({ assigned: e.target.value })}
              options={[{ value: 'me', label: 'Assigned to me' }, { value: 'none', label: 'Unassigned' }, ...(team.data?.users ?? []).filter((u) => u.role !== 'owner').map((u) => ({ value: String(u.id), label: u.name }))]}
              placeholder="Everyone"
            />
          ) : (
            <Select
              aria-label="Follow-up"
              value={params.get('due') ?? ''}
              onChange={(e) => update({ due: e.target.value })}
              options={[{ value: 'overdue', label: 'Overdue' }, { value: 'today', label: 'Due today' }, { value: 'upcoming', label: 'Upcoming' }]}
              placeholder="Any follow-up"
            />
          )}
          <Select
            aria-label="Sort"
            value={params.get('sort') ?? 'newest'}
            onChange={(e) => update({ sort: e.target.value === 'newest' ? '' : e.target.value })}
            options={[
              { value: 'newest', label: 'Newest first' },
              { value: 'oldest', label: 'Oldest first' },
              { value: 'follow_up', label: 'Follow-up date' },
              { value: 'activity', label: 'Recent activity' },
              { value: 'name', label: 'Name A–Z' },
            ]}
          />
        </div>
        {filtersOn && (
          <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-2 text-xs text-slate-500">
            Filters on
            <button
              type="button"
              className="font-medium text-plum-700 hover:underline"
              onClick={() => {
                setQ('')
                setParams(new URLSearchParams(params.get('sort') ? { sort: params.get('sort')! } : {}), { replace: true })
              }}
            >
              Clear all
            </button>
          </div>
        )}

        {error ? (
          <div className="p-4">
            <ErrorNote>{error.message}</ErrorNote>
          </div>
        ) : !data ? (
          <Spinner />
        ) : data.leads.length === 0 ? (
          <Empty icon={<UsersRound className="size-10" />} title={filtersOn ? 'No leads match these filters' : 'No leads yet'}>
            {filtersOn ? 'Try clearing a filter.' : 'Enquiries from the website form appear here automatically. You can also add a lead by hand.'}
          </Empty>
        ) : (
          <div className={cn('transition-opacity', loading && 'opacity-60')}>
            {/* Desktop table */}
            <table className="hidden w-full text-sm md:table">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Lead</th>
                  <th className="px-3 py-2.5 font-medium">Looking for</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  {isManager(me) && <th className="px-3 py-2.5 font-medium">Assigned</th>}
                  <th className="px-3 py-2.5 font-medium">Follow-up</th>
                  <th className="px-5 py-2.5 text-right font-medium">Added</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.leads.map((l) => {
                  const fu = fmtFollowUp(l.next_follow_up_at)
                  const closed = l.status === 'booked' || l.status === 'lost'
                  return (
                    <tr key={l.id} onClick={() => navigate(`/leads/${l.id}`)} className="cursor-pointer hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <Link to={`/leads/${l.id}`} className="font-medium text-slate-900 hover:text-plum-700" onClick={(e) => e.stopPropagation()}>
                          {l.name}
                        </Link>
                        <div className="text-xs text-slate-500">
                          {fmtPhone(l.phone)} · <SourceTag source={l.source} />
                        </div>
                      </td>
                      <td className="px-3 py-3 text-slate-600">
                        {l.interest ?? '—'}
                        {l.budget && <div className="text-xs text-slate-400">{l.budget}</div>}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={l.status} />
                      </td>
                      {isManager(me) && (
                        <td className="px-3 py-3">
                          {l.assignee_name ? (
                            <span className="flex items-center gap-2">
                              <Avatar name={l.assignee_name} className="size-6 text-[10px]" />
                              <span className="text-slate-600">{l.assignee_name}</span>
                            </span>
                          ) : (
                            <span className="text-xs font-medium text-rose-600">Unassigned</span>
                          )}
                        </td>
                      )}
                      <td className={cn('px-3 py-3 text-xs', closed ? 'text-slate-400' : fu.state === 'overdue' ? 'font-medium text-rose-600' : fu.state === 'today' ? 'font-medium text-amber-700' : 'text-slate-500')}>
                        {closed ? '—' : fu.text}
                      </td>
                      <td className="px-5 py-3 text-right text-xs text-slate-500">{fmtDate(l.created_at)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {/* Mobile cards */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {data.leads.map((l) => {
                const fu = fmtFollowUp(l.next_follow_up_at)
                return (
                  <li key={l.id}>
                    <Link to={`/leads/${l.id}`} className="block px-4 py-3 active:bg-slate-50">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900">{l.name}</p>
                          <p className="text-xs text-slate-500">
                            {fmtPhone(l.phone)} · {l.interest ?? 'Interest not known'}
                          </p>
                        </div>
                        <StatusBadge status={l.status} />
                      </div>
                      {l.next_follow_up_at && l.status !== 'booked' && l.status !== 'lost' && (
                        <p className={cn('mt-1.5 text-xs', fu.state === 'overdue' ? 'text-rose-600' : 'text-slate-500')}>Follow-up: {fu.text}</p>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
            <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPage={(p) => update({ page: String(p) })} />
          </div>
        )}
      </Card>

      <LeadFormModal open={adding} onClose={() => setAdding(false)} onSaved={(id) => navigate(`/leads/${id}`)} />
    </>
  )
}
