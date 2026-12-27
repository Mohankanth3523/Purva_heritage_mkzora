import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react'
import { api, setUnauthorizedHandler, type Me } from './api'

interface AuthState {
  user: Me | null
  setupRequired: boolean
  setupEnabled: boolean
  ready: boolean
  refresh: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({ user: null as Me | null, setupRequired: false, setupEnabled: false, ready: false })

  const refresh = useCallback(async () => {
    try {
      const s = await api<{ user: Me | null; setupRequired: boolean; setupEnabled: boolean }>('GET', '/api/auth/state')
      setState({ ...s, ready: true })
    } catch {
      setState((p) => ({ ...p, user: null, ready: true }))
    }
  }, [])

  const logout = useCallback(async () => {
    await api('POST', '/api/auth/logout').catch(() => {})
    setState((p) => ({ ...p, user: null }))
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => setState((p) => ({ ...p, user: null })))
    refresh()
  }, [refresh])

  return <AuthContext value={{ ...state, refresh, logout }}>{children}</AuthContext>
}

export function useAuth(): AuthState {
  const ctx = use(AuthContext)
  if (!ctx) throw new Error('useAuth outside AuthProvider')
  return ctx
}

/** The signed-in user; only call inside the authenticated layout. */
export function useMe(): Me {
  const { user } = useAuth()
  if (!user) throw new Error('Not signed in')
  return user
}

export const isManager = (u: Me) => u.role === 'owner' || u.role === 'admin'
