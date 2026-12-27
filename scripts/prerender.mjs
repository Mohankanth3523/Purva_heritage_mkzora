/**
 * Static prerender (SSG). Run after the client and SSR builds:
 *   vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.mjs
 * Writes dist/<route>/index.html with full markup + per-route <head>, plus
 * 404.html and sitemap.xml. The client bundle then hydrates the markup.
 */
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')
const ssrEntry = pathToFileURL(resolve(root, 'dist-ssr/entry-server.js')).href

const { render, routeMeta, getRouteMeta, OG_IMAGE, SITE_URL } = await import(ssrEntry)
if (SITE_URL.includes('localhost')) console.warn('  ! SITE_URL is not set: canonical and Open Graph URLs point at localhost.')
const template = await readFile(resolve(dist, 'index.html'), 'utf8')

// Preload the two faces used above the fold (Cormorant 300 for display type,
// Jost for text), so they usually arrive before first paint and never swap late.
const preloadFonts = (await readdir(resolve(dist, 'assets')))
  .filter((f) => /^(cormorant-garamond-latin-300-normal|jost-latin-wght-normal)-.*\.woff2$/.test(f))
  .map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`)

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function headFor(meta, pathname) {
  const url = SITE_URL + pathname
  const image = SITE_URL + (meta.image ?? OG_IMAGE.path)
  return [
    ...preloadFonts,
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${meta.noindex ? 'noindex, follow' : 'index, follow'}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    ...(meta.image
      ? []
      : [
          `<meta property="og:image:width" content="${OG_IMAGE.width}" />`,
          `<meta property="og:image:height" content="${OG_IMAGE.height}" />`,
          `<meta property="og:image:type" content="image/jpeg" />`,
        ]),
    `<meta property="og:image:alt" content="${esc(OG_IMAGE.alt)}" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
  ].join('\n    ')
}

async function writePage(pathname, outFile) {
  const html = await render(pathname)
  const meta = getRouteMeta(pathname)
  const page = template
    .replace('<!--app-head-->', headFor(meta, meta.path === '/404' ? pathname : meta.path))
    .replace('<!--app-html-->', html)
  await mkdir(dirname(outFile), { recursive: true })
  await writeFile(outFile, page)
  console.log(`  prerendered ${pathname.padEnd(14)} → ${outFile.replace(root, '.')}`)
}

for (const { path } of routeMeta) {
  const out = path === '/' ? resolve(dist, 'index.html') : resolve(dist, `.${path}/index.html`)
  await writePage(path, out)
}
await writePage('/404', resolve(dist, '404.html'))

const today = new Date().toISOString().slice(0, 10)
const urls = routeMeta
  .filter((r) => !r.noindex)
  .map((r) => `  <url><loc>${SITE_URL}${r.path}</loc><lastmod>${today}</lastmod></url>`)
  .join('\n')
await writeFile(resolve(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /crm/\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)
console.log('  wrote robots.txt')

// Cloudflare Pages / Workers reject any single asset over 25 MiB: fail here instead.
const { readdir: walk, stat } = await import('node:fs/promises')
const LIMIT = 25 * 1024 * 1024
for (const f of await walk(dist, { recursive: true })) {
  const s = await stat(resolve(dist, f))
  if (s.isFile() && s.size > LIMIT) throw new Error(`dist/${f} is ${(s.size / 1048576).toFixed(1)} MiB, over the 25 MiB per-file limit`)
}

await writeFile(
  resolve(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
)
console.log('  wrote sitemap.xml')

// The SSR bundle is a build tool only; do not deploy it.
await rm(resolve(root, 'dist-ssr'), { recursive: true, force: true })
