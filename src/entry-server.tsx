/**
 * Build-time renderer used by scripts/prerender.mjs. Never shipped to browsers.
 * `prerenderToNodeStream` waits for every lazy page to resolve, so the HTML
 * contains full content for crawlers and social previews.
 */
import { StrictMode } from 'react'
import { prerenderToNodeStream } from 'react-dom/static'
import { StaticRouter } from 'react-router'
import { App } from '@/app/App'
import { getRouteMeta, OG_IMAGE, routeMeta, SITE_URL } from '@/content/seo'

// Build-time module only (never hot-reloaded), so mixed exports are fine.
// oxlint-disable-next-line react/only-export-components
export { getRouteMeta, OG_IMAGE, routeMeta, SITE_URL }

// oxlint-disable-next-line react/only-export-components
export async function render(url: string): Promise<string> {
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  )
  const chunks: Buffer[] = []
  for await (const chunk of prelude) chunks.push(Buffer.from(chunk))
  return Buffer.concat(chunks).toString('utf8')
}
