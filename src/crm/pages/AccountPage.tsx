import { useState, type FormEvent } from 'react'
import { api, ApiError } from '../api'
import { useAuth, useMe } from '../auth'
import { Button, Card, ErrorNote, Field, Input, PageHeader, useToast } from '../components/ui'
import { ROLE_LABEL } from '../constants'

export default function AccountPage() {
  const me = useMe()
  const { refresh } = useAuth()
  const toast = useToast()

  const [profile, setProfile] = useState({ name: me.name, phone: me.phone ?? '' })
  const [pErrors, setPErrors] = useState<Record<string, string>>({})
  const [pBusy, setPBusy] = useState(false)

  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({})
  const [pwError, setPwError] = useState('')
  const [pwBusy, setPwBusy] = useState(false)

  async function saveProfile(e: FormEvent) {
    e.preventDefault()
    setPBusy(true)
    setPErrors({})
    try {
      await api('PATCH', '/api/auth/profile', { name: profile.name, phone: profile.phone || null })
      await refresh()
      toast('Profile saved')
    } catch (err) {
      setPErrors((err as ApiError).fields)
      toast((err as ApiError).message, 'error')
    } finally {
      setPBusy(false)
    }
  }

  async function savePassword(e: FormEvent) {
    e.preventDefault()
    setPwErrors({})
    setPwError('')
    if (pw.next !== pw.confirm) return setPwErrors({ confirm: 'Passwords do not match' })
    setPwBusy(true)
    try {
      await api('POST', '/api/auth/password', { current: pw.current, next: pw.next })
      setPw({ current: '', next: '', confirm: '' })
      toast('Password changed. Other devices have been signed out.')
    } catch (err) {
      setPwErrors((err as ApiError).fields)
      setPwError((err as ApiError).message)
    } finally {
      setPwBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="My account" subtitle={`${me.email} · ${ROLE_LABEL[me.role]}`} />
      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        <Card title="Profile">
          <form onSubmit={saveProfile} className="space-y-4">
            <Field label="Name" error={pErrors.name}>{(id) => <Input id={id} required value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} />}</Field>
            <Field label="Phone" error={pErrors.phone}>{(id) => <Input id={id} type="tel" value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} />}</Field>
            <Field label="Email" hint="Ask an admin to change your sign-in email.">{(id) => <Input id={id} value={me.email} disabled />}</Field>
            <Button type="submit" loading={pBusy}>
              Save profile
            </Button>
          </form>
        </Card>
        <Card title="Change password">
          <form onSubmit={savePassword} className="space-y-4">
            {pwError && <ErrorNote>{pwError}</ErrorNote>}
            <Field label="Current password" error={pwErrors.current}>
              {(id) => <Input id={id} type="password" autoComplete="current-password" required value={pw.current} onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} />}
            </Field>
            <Field label="New password" hint="At least 10 characters" error={pwErrors.next}>
              {(id) => <Input id={id} type="password" autoComplete="new-password" required minLength={10} value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} />}
            </Field>
            <Field label="Confirm new password" error={pwErrors.confirm}>
              {(id) => <Input id={id} type="password" autoComplete="new-password" required value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} />}
            </Field>
            <Button type="submit" loading={pwBusy}>
              Change password
            </Button>
          </form>
        </Card>
      </div>
    </>
  )
}
