import { loadSessionUser } from './auth'
import { HttpError, assertSameOrigin, json, type Ctx, type Env } from './http'
import * as auth from './routes/auth'
import { dashboard } from './routes/dashboard'
import { enquiry } from './routes/enquiry'
import * as leads from './routes/leads'
import * as users from './routes/users'

type Handler = (ctx: Ctx) => Promise<Response>
const routes: [string, RegExp, string[], Handler][] = []
function on(method: string, path: string, handler: Handler) {
  const names: string[] = []
  const re = new RegExp('^' + path.replace(/:(\w+)/g, (_, n) => (names.push(n), '(\\d+)')) + '/?$')
  routes.push([method, re, names, handler])
}

on('POST', '/api/enquiry', enquiry)

on('GET', '/api/auth/state', auth.state)
on('POST', '/api/auth/setup', auth.setup)
on('POST', '/api/auth/login', auth.login)
on('POST', '/api/auth/logout', auth.logout)
on('POST', '/api/auth/password', auth.changePassword)
on('PATCH', '/api/auth/profile', auth.updateProfile)

on('GET', '/api/dashboard', dashboard)

on('GET', '/api/leads/export.csv', leads.exportCsv)
on('GET', '/api/leads', leads.list)
on('POST', '/api/leads', leads.create)
on('GET', '/api/leads/:id', leads.get)
on('PATCH', '/api/leads/:id', leads.update)
on('DELETE', '/api/leads/:id', leads.remove)
on('POST', '/api/leads/:id/activities', leads.addActivity)

on('GET', '/api/users', users.list)
on('POST', '/api/users', users.create)
on('PATCH', '/api/users/:id', users.update)
on('GET', '/api/settings', users.getSettings)
on('PUT', '/api/settings', users.putSettings)

export async function handle(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url)
  try {
    if (!env.DB) throw new HttpError(500, 'Database is not connected (D1 binding "DB" is missing)')
    const match = routes.filter(([, re]) => re.test(url.pathname))
    if (!match.length) throw new HttpError(404, 'Not found')
    const route = match.find(([m]) => m === req.method)
    if (!route) throw new HttpError(405, 'Method not allowed')
    if (req.method !== 'GET' && req.method !== 'HEAD') assertSameOrigin(req, url)

    const [, re, names, handler] = route
    const m = url.pathname.match(re)!
    const params = Object.fromEntries(names.map((n, i) => [n, m[i + 1]]))
    const ip = req.headers.get('cf-connecting-ip') ?? '0.0.0.0'
    const user = url.pathname === '/api/enquiry' ? null : await loadSessionUser(env, req)
    return await handler({ req, env, url, params, user, ip })
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message, fields: e.fields }, e.status)
    console.error(e)
    if (/no such table/i.test(String((e as Error)?.message ?? e)))
      return json({ error: 'Database tables are not created yet. Run migrations/0001_crm.sql in the D1 console.' }, 500)
    return json({ error: 'Something went wrong. Please try again.' }, 500)
  }
}
