import { useCallback, useEffect, useRef, useState } from 'react'
import type { Role } from './constants'

export class ApiError extends Error {
  status: number
  fields: Record<string, string>
  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

/** Called on any 401 so the app can drop back to the sign-in screen. */
let onUnauthorized: () => void = () => {}
export const setUnauthorizedHandler = (fn: () => void) => {
  onUnauthorized = fn
}

export async function api<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: body === undefined ? {} : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = res.headers.get('content-type')?.includes('json') ? await res.json() : null
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/api/auth/')) onUnauthorized()
    throw new ApiError(res.status, data?.error ?? `Request failed (${res.status})`, data?.fields ?? {})
  }
  return data as T
}

/** GET with loading/error state; `reload()` refetches. Stale responses are ignored. */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<ApiError | null>(null)
  const [loading, setLoading] = useState(!!path)
  const seq = useRef(0)
  const load = useCallback(async () => {
    if (!path) return
    const n = ++seq.current
    setLoading(true)
    try {
      const d = await api<T>('GET', path)
      if (n === seq.current) {
        setData(d)
        setError(null)
      }
    } catch (e) {
      if (n === seq.current) setError(e as ApiError)
    } finally {
      if (n === seq.current) setLoading(false)
    }
  }, [path])
  useEffect(() => {
    load()
  }, [load])
  return { data, error, loading, reload: load, setData }
}

export interface Me {
  id: number
  name: string
  email: string
  phone: string | null
  role: Role
}

export interface Lead {
  id: number
  name: string
  phone: string
  email: string | null
  interest: string | null
  budget: string | null
  preferred_time: string | null
  message: string | null
  source: string
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  landing_page: string | null
  referrer: string | null
  status: string
  assigned_to: number | null
  assignee_name: string | null
  next_follow_up_at: string | null
  lost_reason: string | null
  consent_at: string | null
  created_by: number | null
  created_at: string
  updated_at: string
  last_activity_at: string
}

export interface Activity {
  id: number
  type: string
  body: string | null
  meta: string | null
  created_at: string
  user_id: number | null
  user_name: string | null
}

export interface TeamMember {
  id: number
  name: string
  email?: string
  phone?: string | null
  role: Role
  active?: number
  receives_leads?: number
  last_login_at?: string | null
  created_at?: string
  open_leads?: number
}
