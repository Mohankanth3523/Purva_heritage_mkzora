import { handle } from '../../server/router'
import type { Env } from '../../server/http'

/** Every /api/* request: JSON API for the website form and the CRM. */
export const onRequest: PagesFunction<Env> = ({ request, env }) => handle(request, env)
