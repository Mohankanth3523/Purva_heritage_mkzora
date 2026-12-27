import { KeyRound, Pencil, Plus, Shuffle, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { api, ApiError, useApi, type TeamMember } from '../api'
import { useMe } from '../auth'
import { Avatar, Badge, Button, Card, ErrorNote, Field, Input, Modal, PageHeader, Select, Spinner, Toggle, useToast } from '../components/ui'
import { ROLE_LABEL, type Role } from '../constants'
import { fmtPhone, timeAgo } from '../format'

/** Readable random password for handing over to a new team member. */
function generatePassword(): string {
  const words = 'heritage,tower,metro,garden,amber,orchid,maple,harbor,summit,river,cedar,lotus'.split(',')
  const pick = () => words[crypto.getRandomValues(new Uint32Array(1))[0]! % words.length]
  const n = (crypto.getRandomValues(new Uint32Array(1))[0]! % 900) + 100
  return `${pick()}-${pick()}-${n}`
}

function MemberModal({ member, me, onClose, onSaved }: { member: TeamMember | null; me: { role: Role }; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const roles: Role[] = me.role === 'owner' ? ['admin', 'employee'] : ['employee']
  const [f, setF] = useState({
    name: member?.name ?? '',
    email: member?.email ?? '',
    phone: member?.phone ?? '',
    role: (member?.role ?? 'employee') as Role,
    password: member ? '' : generatePassword(),
    receives_leads: member ? member.receives_leads === 1 : true,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k: 'name' | 'email' | 'phone' | 'password' | 'role') => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setErrors({})
    setError('')
    try {
      const body = { name: f.name, email: f.email, phone: f.phone || null, role: f.role, receives_leads: f.role === 'employee' && f.receives_leads }
      if (member) await api('PATCH', `/api/users/${member.id}`, body)
      else await api('POST', '/api/users', { ...body, password: f.password })
      toast(member ? 'Changes saved' : `${f.name} added. Share the password with them securely.`)
      onSaved()
    } catch (err) {
      const ae = err as ApiError
      setErrors(ae.fields)
      setError(ae.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={member ? `Edit ${member.name}` : 'Add a team member'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="member-form" loading={busy}>
            {member ? 'Save' : 'Add member'}
          </Button>
        </>
      }
    >
      <form id="member-form" onSubmit={submit} className="space-y-4">
        {error && <ErrorNote>{error}</ErrorNote>}
        <Field label="Full name" error={errors.name}>{(id) => <Input id={id} required value={f.name} onChange={set('name')} />}</Field>
        <Field label="Email (used to sign in)" error={errors.email}>{(id) => <Input id={id} type="email" required value={f.email} onChange={set('email')} />}</Field>
        <Field label="Phone" error={errors.phone}>{(id) => <Input id={id} type="tel" value={f.phone ?? ''} onChange={set('phone')} />}</Field>
        <Field label="Role" hint={f.role === 'admin' ? 'Admins see all leads, assign them and manage sales executives.' : 'Sales executives see only the leads assigned to them.'}>
          {(id) => <Select id={id} value={f.role} onChange={set('role')} options={roles.map((r) => ({ value: r, label: ROLE_LABEL[r] }))} />}
        </Field>
        {!member && (
          <Field label="Temporary password" hint="They can change it under My account after signing in." error={errors.password}>
            {(id) => (
              <div className="flex gap-2">
                <Input id={id} required minLength={10} value={f.password} onChange={set('password')} className="font-mono" />
                <Button variant="secondary" onClick={() => setF((p) => ({ ...p, password: generatePassword() }))}>
                  New
                </Button>
              </div>
            )}
          </Field>
        )}
        {f.role === 'employee' && (
          <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-3">
            <span>
              <span className="block text-sm font-medium text-slate-800">Receives new website leads</span>
              <span className="block text-xs text-slate-500">Included in the automatic round-robin</span>
            </span>
            <Toggle label="Receives new website leads" checked={f.receives_leads} onChange={(v) => setF((p) => ({ ...p, receives_leads: v }))} />
          </label>
        )}
      </form>
    </Modal>
  )
}

function ResetPasswordModal({ member, onClose }: { member: TeamMember; onClose: () => void }) {
  const toast = useToast()
  const [password, setPassword] = useState(generatePassword())
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <Modal
      open
      onClose={onClose}
      title={`Reset password for ${member.name}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            loading={busy}
            onClick={async () => {
              setBusy(true)
              try {
                await api('PATCH', `/api/users/${member.id}`, { password })
                toast('Password reset. They have been signed out everywhere.')
                onClose()
              } catch (e) {
                setError((e as ApiError).message)
              } finally {
                setBusy(false)
              }
            }}
          >
            Reset password
          </Button>
        </>
      }
    >
      {error && <div className="mb-4"><ErrorNote>{error}</ErrorNote></div>}
      <Field label="New password" hint="Copy it now and share it with them securely.">
        {(id) => (
          <div className="flex gap-2">
            <Input id={id} value={password} onChange={(e) => setPassword(e.target.value)} className="font-mono" />
            <Button variant="secondary" onClick={() => setPassword(generatePassword())}>
              New
            </Button>
          </div>
        )}
      </Field>
    </Modal>
  )
}

export default function TeamPage() {
  const me = useMe()
  const toast = useToast()
  const { data, error, reload } = useApi<{ users: TeamMember[] }>('/api/users')
  const settings = useApi<{ autoAssign: boolean }>('/api/settings')
  const [editing, setEditing] = useState<TeamMember | null | 'new'>(null)
  const [resetting, setResetting] = useState<TeamMember | null>(null)

  const canManage = (u: TeamMember) => u.id !== me.id && (me.role === 'owner' ? u.role !== 'owner' : u.role === 'employee')

  async function quick(u: TeamMember, body: Record<string, unknown>, msg: string) {
    try {
      await api('PATCH', `/api/users/${u.id}`, body)
      toast(msg)
      reload()
    } catch (e) {
      toast((e as ApiError).message, 'error')
    }
  }

  return (
    <>
      <PageHeader
        title="Team"
        subtitle="Add sales executives, choose who gets new website leads, and manage access."
        actions={
          <Button icon={<UserPlus className="size-4" />} onClick={() => setEditing('new')}>
            Add member
          </Button>
        }
      />

      <Card className="mb-6">
        <div className="flex items-center justify-between gap-6">
          <div className="flex gap-3">
            <span className="rounded-lg bg-plum-50 p-2 text-plum-600">
              <Shuffle className="size-5" />
            </span>
            <div>
              <p className="text-sm font-medium text-slate-900">Auto-assign website leads</p>
              <p className="text-sm text-slate-500">
                New enquiries go to the next sales executive in turn (round-robin). When off, they stay unassigned until an admin assigns them.
              </p>
            </div>
          </div>
          {settings.data && (
            <Toggle
              label="Auto-assign website leads"
              checked={settings.data.autoAssign}
              onChange={async (v) => {
                settings.setData({ autoAssign: v })
                try {
                  await api('PUT', '/api/settings', { autoAssign: v })
                  toast(v ? 'Auto-assign is on' : 'Auto-assign is off')
                } catch (e) {
                  settings.setData({ autoAssign: !v })
                  toast((e as ApiError).message, 'error')
                }
              }}
            />
          )}
        </div>
      </Card>

      <Card bodyClass="p-0 overflow-x-auto">
        {error ? (
          <div className="p-4">
            <ErrorNote>{error.message}</ErrorNote>
          </div>
        ) : !data ? (
          <Spinner />
        ) : (
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-slate-50 text-left text-xs text-slate-500">
              <tr>
                <th className="px-5 py-2.5 font-medium">Member</th>
                <th className="px-3 py-2.5 font-medium">Role</th>
                <th className="px-3 py-2.5 text-right font-medium">Open leads</th>
                <th className="px-3 py-2.5 font-medium">Gets new leads</th>
                <th className="px-3 py-2.5 font-medium">Last sign-in</th>
                <th className="px-3 py-2.5 font-medium">Access</th>
                <th className="px-5 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.users.map((u) => (
                <tr key={u.id} className={u.active ? '' : 'bg-slate-50/60 text-slate-400'}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={u.name} />
                      <div>
                        <p className="font-medium text-slate-900">
                          {u.name} {u.id === me.id && <span className="text-xs font-normal text-slate-400">(you)</span>}
                        </p>
                        <p className="text-xs text-slate-500">
                          {u.email}
                          {u.phone && ` · ${fmtPhone(u.phone)}`}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <Badge tone={u.role === 'owner' ? 'fuchsia' : u.role === 'admin' ? 'violet' : 'slate'}>{ROLE_LABEL[u.role]}</Badge>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">{u.open_leads ?? 0}</td>
                  <td className="px-3 py-3">
                    {u.role === 'employee' ? (
                      <Toggle
                        label={`${u.name} receives new leads`}
                        checked={u.receives_leads === 1}
                        disabled={!u.active || !canManage(u)}
                        onChange={(v) => quick(u, { receives_leads: v }, v ? `${u.name} will receive new leads` : `${u.name} will not receive new leads`)}
                      />
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-500">{u.last_login_at ? timeAgo(u.last_login_at) : 'Never'}</td>
                  <td className="px-3 py-3">{u.active ? <Badge tone="emerald">Active</Badge> : <Badge tone="stone">Deactivated</Badge>}</td>
                  <td className="px-5 py-3">
                    {canManage(u) && (
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="ghost" icon={<Pencil className="size-3.5" />} onClick={() => setEditing(u)} aria-label={`Edit ${u.name}`} />
                        <Button size="sm" variant="ghost" icon={<KeyRound className="size-3.5" />} onClick={() => setResetting(u)} aria-label={`Reset password for ${u.name}`} />
                        <Button
                          size="sm"
                          variant="ghost"
                          className={u.active ? 'text-rose-600 hover:bg-rose-50' : 'text-emerald-700 hover:bg-emerald-50'}
                          onClick={() => quick(u, { active: !u.active }, u.active ? `${u.name} deactivated and signed out` : `${u.name} reactivated`)}
                        >
                          {u.active ? 'Deactivate' : 'Reactivate'}
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
        <Plus className="size-3" /> Deactivating someone keeps their history; reassign their open leads from the Leads page.
      </p>

      {editing && (
        <MemberModal
          member={editing === 'new' ? null : editing}
          me={me}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            reload()
          }}
        />
      )}
      {resetting && <ResetPasswordModal member={resetting} onClose={() => setResetting(null)} />}
    </>
  )
}
