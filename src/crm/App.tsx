import { CalendarClock, LayoutDashboard, LogOut, Menu, UserCircle, Users, UsersRound, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router'
import { cn } from '@/lib/cn'
import { useApi } from './api'
import { AuthProvider, isManager, useAuth, useMe } from './auth'
import { Avatar, Spinner, ToastProvider } from './components/ui'
import { ROLE_LABEL } from './constants'
import AccountPage from './pages/AccountPage'
import DashboardPage from './pages/DashboardPage'
import FollowUpsPage from './pages/FollowUpsPage'
import LeadDetailPage from './pages/LeadDetailPage'
import LeadsPage from './pages/LeadsPage'
import { LoginPage, SetupPage } from './pages/LoginPage'
import TeamPage from './pages/TeamPage'

export function CrmApp() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Gate />
      </AuthProvider>
    </ToastProvider>
  )
}

function Gate() {
  const { ready, user, setupRequired } = useAuth()
  if (!ready) return <Spinner className="min-h-screen items-center" />
  if (!user) return setupRequired ? <SetupPage /> : <LoginPage />
  return (
    <Shell>
      <Routes>
        <Route index element={<DashboardPage />} />
        <Route path="leads" element={<LeadsPage />} />
        <Route path="leads/:id" element={<LeadDetailPage />} />
        <Route path="follow-ups" element={<FollowUpsPage />} />
        <Route path="team" element={<ManagersOnly><TeamPage /></ManagersOnly>} />
        <Route path="account" element={<AccountPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
  )
}

function ManagersOnly({ children }: { children: ReactNode }) {
  return isManager(useMe()) ? children : <Navigate to="/" replace />
}

function Shell({ children }: { children: ReactNode }) {
  const me = useMe()
  const { logout } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  useEffect(() => setOpen(false), [location.pathname])

  // Follow-up badge: overdue + due today, refreshed on navigation.
  const due = useApi<{ total: number }>(`/api/leads?due=pending&pageSize=5&_=${location.pathname}`)

  const nav = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/leads', label: 'Leads', icon: UsersRound },
    { to: '/follow-ups', label: 'Follow-ups', icon: CalendarClock, badge: due.data?.total },
    ...(isManager(me) ? [{ to: '/team', label: 'Team', icon: Users }] : []),
    { to: '/account', label: 'My account', icon: UserCircle },
  ]

  const sidebar = (
    <div className="flex h-full flex-col bg-plum-950 text-plum-100">
      <div className="px-6 pt-7 pb-8">
        <p className="text-lg font-medium tracking-[0.18em] text-white">PURVA</p>
        <p className="-mt-0.5 text-[11px] font-light tracking-[0.42em] text-plum-200">HERITAGE · CRM</p>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {nav.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive ? 'bg-white/10 text-white' : 'text-plum-200 hover:bg-white/5 hover:text-white',
              )
            }
          >
            <Icon className="size-[18px]" strokeWidth={1.75} />
            <span className="flex-1">{label}</span>
            {!!badge && <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-semibold text-plum-950">{badge}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3">
          <Avatar name={me.name} className="bg-plum-800 text-plum-100" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{me.name}</p>
            <p className="text-xs text-plum-200">{ROLE_LABEL[me.role]}</p>
          </div>
          <button type="button" onClick={logout} className="rounded-md p-2 text-plum-200 hover:bg-white/10 hover:text-white" aria-label="Sign out" title="Sign out">
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72">{sidebar}</aside>
          <button type="button" onClick={() => setOpen(false)} className="absolute top-4 right-4 rounded-md p-2 text-white" aria-label="Close menu">
            <X className="size-6" />
          </button>
        </div>
      )}
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <button type="button" onClick={() => setOpen(true)} className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100" aria-label="Open menu">
          <Menu className="size-6" />
        </button>
        <span className="font-medium tracking-[0.18em] text-plum-900">PURVA HERITAGE</span>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  )
}
