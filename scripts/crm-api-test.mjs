// End-to-end API check against a local `wrangler pages dev` with a FRESH local D1.
//   node scripts/crm-api-test.mjs [baseUrl] [setupToken]
const BASE = process.argv[2] ?? 'http://127.0.0.1:8788'
const TOKEN = process.argv[3] ?? 'local-dev-setup-token'
let failures = 0
const ok = (cond, msg) => {
  console.log(`${cond ? '  ✓' : '  ✗'} ${msg}`)
  if (!cond) failures++
}

function client() {
  let cookie = ''
  return async (method, path, body, { origin = BASE } = {}) => {
    const headers = { origin }
    if (body !== undefined) headers['content-type'] = 'application/json'
    if (cookie) headers.cookie = cookie
    const res = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
    const set = res.headers.get('set-cookie')
    if (set) cookie = set.split(';')[0].endsWith('=') ? '' : set.split(';')[0]
    const text = await res.text()
    let data
    try { data = JSON.parse(text) } catch { data = text }
    return { status: res.status, data, headers: res.headers }
  }
}

const anon = client()
const owner = client()
const admin = client()
const emp1 = client()
const emp2 = client()

console.log('setup')
let r = await anon('GET', '/api/auth/state')
ok(r.data.setupRequired === true && r.data.user === null, 'fresh database needs setup')
r = await anon('POST', '/api/auth/setup', { token: 'wrong', name: 'O', email: 'owner@example.com', password: 'owner-password-1' })
ok(r.status === 403, 'wrong setup token rejected')
r = await owner('POST', '/api/auth/setup', { token: TOKEN, name: 'Owner One', email: 'owner@example.com', password: 'owner-password-1' })
ok(r.status === 201, 'owner created with setup token')
r = await anon('POST', '/api/auth/setup', { token: TOKEN, name: 'X', email: 'x@example.com', password: 'another-password' })
ok(r.status === 409, 'setup cannot run twice')
r = await owner('GET', '/api/auth/state')
ok(r.data.user?.role === 'owner', 'owner is signed in after setup')

console.log('team')
r = await owner('POST', '/api/users', { name: 'Asha Admin', email: 'admin@example.com', role: 'admin', password: 'admin-password-1' })
ok(r.status === 201, 'owner adds an admin')
r = await owner('POST', '/api/users', { name: 'Ravi Sales', email: 'ravi@example.com', role: 'employee', password: 'ravi-password-1', phone: '9876543210' })
ok(r.status === 201, 'owner adds employee 1')
const raviId = r.data.id
r = await admin('POST', '/api/auth/login', { email: 'admin@example.com', password: 'admin-password-1' })
ok(r.status === 200, 'admin signs in')
r = await admin('POST', '/api/users', { name: 'Priya Sales', email: 'priya@example.com', role: 'employee', password: 'priya-password-1' })
ok(r.status === 201, 'admin adds employee 2')
const priyaId = r.data.id
r = await admin('POST', '/api/users', { name: 'Bad', email: 'bad@example.com', role: 'admin', password: 'admin-password-2' })
ok(r.status === 403, 'admin cannot create another admin')
r = await admin('POST', '/api/users', { name: 'Short', email: 'short@example.com', role: 'employee', password: 'short' })
ok(r.status === 422 && r.data.fields?.password, 'weak password rejected')
r = await emp1('POST', '/api/auth/login', { email: 'ravi@example.com', password: 'wrong-password' })
ok(r.status === 401, 'wrong password rejected')
r = await emp1('POST', '/api/auth/login', { email: 'RAVI@example.com', password: 'ravi-password-1' })
ok(r.status === 200, 'employee 1 signs in (email case-insensitive)')
r = await emp2('POST', '/api/auth/login', { email: 'priya@example.com', password: 'priya-password-1' })
ok(r.status === 200, 'employee 2 signs in')
r = await emp1('POST', '/api/users', { name: 'X', email: 'x2@example.com', role: 'employee', password: 'whatever-123' })
ok(r.status === 403, 'employee cannot add users')

console.log('website enquiries')
const form = { name: 'Kiran Buyer', phone: '98450 12345', email: 'kiran@example.com', interest: '3 BHK', budget: '₹2.5 – 3.2 Cr', time: 'Evening', message: 'East facing please', consent: true, elapsedMs: 9000, utm_source: 'google', utm_campaign: 'hosur-2bhk', landing_page: '/residences' }
r = await anon('POST', '/api/enquiry', { ...form, website: 'http://spam' })
ok(r.status === 200, 'honeypot submission gets a fake success')
r = await anon('POST', '/api/enquiry', { ...form, elapsedMs: 500 })
ok(r.status === 200, 'instant (bot) submission gets a fake success')
r = await anon('POST', '/api/enquiry', { ...form, consent: false })
ok(r.status === 422 && r.data.fields?.consent, 'consent is required')
r = await anon('POST', '/api/enquiry', { ...form, phone: '123' })
ok(r.status === 422 && r.data.fields?.phone, 'invalid phone rejected')
r = await anon('POST', '/api/enquiry', form)
ok(r.status === 201, 'valid enquiry creates a lead')
r = await anon('POST', '/api/enquiry', { ...form, phone: '+91 98450-12345', message: 'Calling again' })
ok(r.status === 200, 'repeat enquiry from the same number is merged')
r = await anon('POST', '/api/enquiry', { ...form, name: 'Meera NRI', phone: '+971 50 123 4567', utm_source: 'instagram', email: '' })
ok(r.status === 201, 'international number accepted')
r = await anon('POST', '/api/enquiry', form, { origin: 'https://evil.example' })
ok(r.status === 403, 'cross-site POST blocked')

r = await owner('GET', '/api/leads')
ok(r.data.total === 2, `owner sees both leads (got ${r.data.total})`)
const kiran = r.data.leads.find((l) => l.name === 'Kiran Buyer')
const meera = r.data.leads.find((l) => l.name === 'Meera NRI')
ok(kiran?.phone === '+919845012345' && kiran.source === 'google_ads', 'phone normalised and Google source detected')
ok(meera?.source === 'meta_ads', 'Instagram source detected as Meta ads')
ok(kiran?.assigned_to && meera?.assigned_to && kiran.assigned_to !== meera.assigned_to, 'round-robin assigned the two leads to different executives')

const mine = async (c) => (await c('GET', '/api/leads')).data
const e1 = await mine(emp1)
const e2 = await mine(emp2)
ok(e1.total === 1 && e2.total === 1, 'each executive sees only their own lead')
const e1Lead = e1.leads[0]
const otherLead = e2.leads[0]
r = await emp1('GET', `/api/leads/${otherLead.id}`)
ok(r.status === 404, "executive cannot open a colleague's lead")
r = await emp1('PATCH', `/api/leads/${otherLead.id}`, { status: 'contacted' })
ok(r.status === 404, "executive cannot edit a colleague's lead")

console.log('working a lead')
r = await emp1('GET', `/api/leads/${e1Lead.id}`)
ok(r.status === 200 && r.data.activities.length >= 2, 'lead detail has its timeline')
const followUp = new Date(Date.now() + 2 * 86400_000).toISOString()
r = await emp1('POST', `/api/leads/${e1Lead.id}/activities`, { type: 'call', body: 'Spoke to the buyer, wants a Sunday visit', next_follow_up_at: followUp })
ok(r.status === 201, 'log a call with the next follow-up')
r = await emp1('GET', `/api/leads/${e1Lead.id}`)
ok(r.data.lead.status === 'contacted' && r.data.lead.next_follow_up_at === followUp, 'first call moves New → Contacted and sets follow-up')
r = await emp1('PATCH', `/api/leads/${e1Lead.id}`, { status: 'lost' })
ok(r.status === 422 && r.data.fields?.lost_reason, 'marking lost needs a reason')
r = await emp1('PATCH', `/api/leads/${e1Lead.id}`, { status: 'site_visit' })
ok(r.status === 200, 'executive updates status')
r = await emp1('PATCH', `/api/leads/${e1Lead.id}`, { assigned_to: priyaId === e1Lead.assigned_to ? raviId : priyaId })
ok(r.status === 403, 'executive cannot reassign')
r = await emp1('DELETE', `/api/leads/${e1Lead.id}`)
ok(r.status === 403, 'executive cannot delete')

console.log('manual leads')
r = await emp1('POST', '/api/leads', { name: 'Walk In', phone: '9900011122', source: 'walk_in' })
ok(r.status === 201, 'executive adds a walk-in (assigned to self)')
r = await emp2('POST', '/api/leads', { name: 'Dup', phone: '9900011122', source: 'phone' })
ok(r.status === 409 && !r.data.fields?.existing_id, 'duplicate phone blocked without revealing the other lead')
r = await admin('POST', '/api/leads', { name: 'Portal Lead', phone: '9811122233', source: 'portal', assigned_to: priyaId })
ok(r.status === 201, 'admin adds a lead for a chosen executive')
r = await admin('PATCH', `/api/leads/${e1Lead.id}`, { assigned_to: priyaId === e1Lead.assigned_to ? raviId : priyaId })
ok(r.status === 200, 'admin reassigns')

console.log('dashboard, export, filters')
r = await owner('GET', '/api/dashboard')
ok(r.status === 200 && r.data.counts.total === 4 && Array.isArray(r.data.team), `owner dashboard has totals and team (${r.data.counts?.total})`)
r = await emp1('GET', '/api/dashboard')
ok(r.data.team === null, 'executive dashboard has no team table')
r = await owner('GET', '/api/leads?q=kiran')
ok(r.data.total === 1, 'search by name')
r = await owner('GET', '/api/leads?q=98450')
ok(r.data.total === 1, 'search by phone digits')
r = await owner('GET', '/api/leads?source=walk_in')
ok(r.data.total === 1, 'filter by source')
r = await owner('GET', '/api/leads/export.csv')
ok(r.status === 200 && typeof r.data === 'string' && r.data.includes('Kiran Buyer'), 'owner exports CSV')
r = await emp1('GET', '/api/leads/export.csv')
ok(r.status === 403, 'executive cannot export')

console.log('accounts')
r = await owner('PATCH', `/api/users/${raviId}`, { active: false })
ok(r.status === 200, 'owner deactivates an executive')
r = await emp1('GET', '/api/leads')
ok(r.status === 401, 'deactivated executive is signed out immediately')
r = await admin('PATCH', `/api/users/1`, { active: false })
ok(r.status === 403, 'admin cannot touch the owner')
r = await emp2('POST', '/api/auth/password', { current: 'priya-password-1', next: 'priya-password-2' })
ok(r.status === 200, 'executive changes own password')
r = await emp2('POST', '/api/auth/logout')
r = await emp2('GET', '/api/leads')
ok(r.status === 401, 'logout ends the session')
r = await anon('GET', '/api/leads')
ok(r.status === 401, 'API requires sign-in')

console.log(failures ? `\n${failures} FAILED` : '\nALL PASSED')
process.exit(failures ? 1 : 0)
