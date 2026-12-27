import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { imagetools } from 'vite-imagetools'

/**
 * `vite preview` falls back to the root index.html for `/residences`, which
 * would hydrate the wrong page. Serve the prerendered `/residences/index.html`
 * instead — the same clean-URL behaviour production static hosts provide.
 */
function prerenderedPreview(): Plugin {
  return {
    name: 'prerendered-preview',
    configurePreviewServer(server) {
      const dist = resolve(server.config.root, server.config.build.outDir)
      server.middlewares.use((req, _res, next) => {
        const path = req.url?.split('?')[0] ?? '/'
        if (path !== '/' && !path.includes('.')) {
          const file = resolve(dist, `.${path.replace(/\/$/, '')}/index.html`)
          req.url = existsSync(file) ? `${path.replace(/\/$/, '')}/index.html` : '/404.html'
        }
        next()
      })
    },
  }
}

/**
 * Build pipeline
 * - `vite build`                     → client bundle in dist/
 * - `vite build --ssr src/entry-server.tsx --outDir dist-ssr`
 *                                    → server renderer used only at build time
 * - `node scripts/prerender.mjs`     → writes static HTML for every route (SEO)
 */
/**
 * Public site address, baked in at build time for canonical links, Open Graph
 * tags, the sitemap and robots.txt. Set SITE_URL in the host's build settings
 * (e.g. https://www.purvaheritage.com). On Cloudflare Pages it falls back to
 * the deployment URL Cloudflare provides (CF_PAGES_URL).
 */
const siteUrl = (process.env.SITE_URL || process.env.CF_PAGES_URL || 'http://localhost:4173').replace(/\/+$/, '')

export default defineConfig(({ isSsrBuild }) => ({
  define: { __SITE_URL__: JSON.stringify(siteUrl) },
  plugins: [
    react(),
    tailwindcss(),
    prerenderedPreview(),
    // Responsive images at build time: `import hero from './x.jpg?preset=hero'`
    imagetools({
      defaultDirectives: (url) => {
        const preset = url.searchParams.get('preset')
        const widths: Record<string, string> = {
          hero: '768;1280;1920;2560',
          full: '640;1024;1600;2400',
          half: '480;800;1200',
          thumb: '320;640',
          // Plans go up to native size: the viewer requests the large files only once zoomed.
          plan: '800;1400;2200;3200;4800',
          // Brochure amenity renders are 1801 px wide: stop there rather than upscale.
          amenity: '640;1024;1440;1800',
        }
        if (!preset || !widths[preset]) return new URLSearchParams()
        return new URLSearchParams({
          w: widths[preset],
          // AVIF measured larger than WebP at equal quality on these renders, so it is not generated.
          format: 'webp;jpg',
          quality: preset === 'plan' ? '90' : '72',
          as: 'picture',
        })
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    rolldownOptions: isSsrBuild
      ? undefined
      : {
          // Two pages: the public site and the staff CRM (/crm), bundled separately.
          input: {
            main: fileURLToPath(new URL('./index.html', import.meta.url)),
            crm: fileURLToPath(new URL('./crm/index.html', import.meta.url)),
          },
          output: {
            // Stable vendor chunks for long-term caching. Three.js is only ever
            // reached through a dynamic import, so its chunk stays lazy.
            codeSplitting: {
              groups: [
                { name: 'three', test: /node_modules[\\/](three|@react-three|three-stdlib)[\\/]/, priority: 40 },
                { name: 'scroll', test: /node_modules[\\/](gsap|@gsap|lenis)[\\/]/, priority: 30 },
                { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/, priority: 20 },
                { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/, priority: 10 },
              ],
            },
          },
        },
  },
}))
