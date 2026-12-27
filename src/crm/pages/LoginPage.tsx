import { useState, type FormEvent, type ReactNode } from 'react'
import { api, ApiError } from '../api'
import { useAuth } from '../auth'
import { Button, ErrorNote, Field, Input } from '../components/ui'

function AuthFrame({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-plum-950 lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_20%_10%,rgba(162,124,193,.35),transparent_60%),radial-gradient(90%_70%_at_90%_100%,rgba(201,177,131,.18),transparent_60%)]" />
        <div className="relative flex h-full flex-col justify-between p-12 text-plum-100">
          <div>
            <p className="text-2xl font-medium tracking-[0.2em] text-white">PURVA</p>
            <p className="text-xs font-light tracking-[0.5em] text-plum-200">HERITAGE</p>
          </div>
          <div>
            <p className="max-w-md text-3xl leading-snug font-light text-white">Every enquiry, every call, every site visit — in one place.</p>
            <p className="mt-4 text-sm text-plum-200">Sales CRM · Hosur Road, Kudlu Gate</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  )
}

export function LoginPage() {
  const { refresh } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api('POST', '/api/auth/login', { email, password })
      await refresh()
    } catch (err) {
      setError((err as ApiError).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthFrame title="Sign in" subtitle="Purva Heritage sales team">
      <form onSubmit={submit} className="space-y-5">
        {error && <ErrorNote>{error}</ErrorNote>}
        <Field label="Email">{(id) => <Input id={id} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />}</Field>
        <Field label="Password">
          {(id) => <Input id={id} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          Sign in
        </Button>
        <p className="text-center text-xs text-slate-500">Forgot your password? Ask your admin to reset it.</p>
      </form>
    </AuthFrame>
  )
}

export function SetupPage() {
  const { refresh, setupEnabled } = useAuth()
  const [f, setF] = useState({ token: '', name: '', email: '', password: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setErrors({})
    try {
      await api('POST', '/api/auth/setup', f)
      await refresh()
    } catch (err) {
      const ae = err as ApiError
      setError(ae.message)
      setErrors(ae.fields)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthFrame title="Create the owner account" subtitle="One-time setup. The owner can then add admins and sales executives.">
      {!setupEnabled ? (
        <ErrorNote>
          Setup is locked. In Cloudflare, add a secret named <b>SETUP_TOKEN</b> to this Pages project, redeploy, then reload this page.
        </ErrorNote>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          {error && <ErrorNote>{error}</ErrorNote>}
          <Field label="Setup token" hint="The SETUP_TOKEN secret you set in Cloudflare" error={errors.token}>
            {(id) => <Input id={id} type="password" required value={f.token} onChange={set('token')} />}
          </Field>
          <Field label="Your name" error={errors.name}>{(id) => <Input id={id} required autoComplete="name" value={f.name} onChange={set('name')} />}</Field>
          <Field label="Email" error={errors.email}>{(id) => <Input id={id} type="email" required autoComplete="username" value={f.email} onChange={set('email')} />}</Field>
          <Field label="Password" hint="At least 10 characters" error={errors.password}>
            {(id) => <Input id={id} type="password" required minLength={10} autoComplete="new-password" value={f.password} onChange={set('password')} />}
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={busy}>
            Create owner account
          </Button>
        </form>
      )}
    </AuthFrame>
  )
}
