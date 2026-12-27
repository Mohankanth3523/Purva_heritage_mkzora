import { withSecurityHeaders, type Env } from '../../server/http'

/**
 * The CRM is a single-page app: any /crm/... URL that is not a file serves
 * /crm/index.html, with no-index and anti-framing headers.
 */
export const onRequest: PagesFunction<Env> = async ({ request, env, next }) => {
  const url = new URL(request.url)
  const res = /\.[a-z0-9]+$/i.test(url.pathname) ? await next() : await env.ASSETS.fetch(new URL('/crm/', url))
  return withSecurityHeaders(res)
}
