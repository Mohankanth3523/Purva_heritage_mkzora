import { CalendarCheck, MessageCircle, Phone } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { useApi, type Lead } from '../api'
import { isManager, useMe } from '../auth'
import { Card, Empty, ErrorNote, PageHeader, Spinner, StatusBadge } from '../components/ui'
import { fmtFollowUp, fmtPhone, waLink } from '../format'

function Bucket({ title, due, tone, scope }: { title: string; due: 'overdue' | 'today' | 'upcoming'; tone: string; scope: string }) {
  const { data, error } = useApi<{ leads: Lead[]; total: number }>(`/api/leads?due=${due}&sort=follow_up&pageSize=100${scope}`)
  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          <span className={cn('size-2 rounded-full', tone)} />
          {title}
          {data && <span className="font-normal text-slate-400">({data.total})</span>}
        </span>
      }
      bodyClass="p-0"
    >
      {error ? (
        <div className="p-4">
          <ErrorNote>{error.message}</ErrorNote>
        </div>
      ) : !data ? (
        <Spinner className="py-8" />
      ) : data.leads.length === 0 ? (
        <p className="px-5 py-6 text-sm text-slate-500">{due === 'overdue' ? 'Nothing overdue. Well done.' : 'Nothing here.'}</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {data.leads.map((l) => (
            <li key={l.id} className="flex items-center gap-3 px-5 py-3">
              <Link to={`/leads/${l.id}`} className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900 hover:text-plum-700">{l.name}</p>
                <p className="truncate text-xs text-slate-500">
                  {fmtFollowUp(l.next_follow_up_at).text} · {fmtPhone(l.phone)}
                  {l.assignee_name && ` · ${l.assignee_name}`}
                </p>
              </Link>
              <StatusBadge status={l.status} />
              <a href={`tel:${l.phone}`} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-plum-700" aria-label={`Call ${l.name}`}>
                <Phone className="size-4" />
              </a>
              <a href={waLink(l.phone)} target="_blank" rel="noopener noreferrer" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-emerald-600" aria-label={`WhatsApp ${l.name}`}>
                <MessageCircle className="size-4" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export default function FollowUpsPage() {
  const me = useMe()
  // Managers see their own follow-ups here; the whole team's are on the Leads page filters.
  const scope = isManager(me) ? '&assigned=me' : ''
  return (
    <>
      <PageHeader
        title="Follow-ups"
        subtitle={
          isManager(me) ? (
            <>
              Your own follow-ups. For the whole team, use{' '}
              <Link to="/leads?due=overdue&sort=follow_up" className="text-plum-700 underline">
                Leads → overdue
              </Link>
              .
            </>
          ) : (
            'Call these leads in order. Log each call on the lead to set the next follow-up.'
          )
        }
      />
      <div className="space-y-6">
        <Bucket title="Overdue" due="overdue" tone="bg-rose-500" scope={scope} />
        <Bucket title="Today" due="today" tone="bg-amber-500" scope={scope} />
        <Bucket title="Upcoming" due="upcoming" tone="bg-sky-500" scope={scope} />
      </div>
      <div className="mt-6">
        <Empty icon={<CalendarCheck className="size-8" />} title="Tip">
          Every open lead should have a follow-up date. Leads without one are easy to forget.
        </Empty>
      </div>
    </>
  )
}
