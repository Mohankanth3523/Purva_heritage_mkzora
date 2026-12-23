# Purva Heritage — website

Marketing site for Purva Heritage (Puravankara), Hosur Road, Kudlu Gate.
Design reference: the *Website UI/UX design plan* doc. Facts reference: the *Project asset report* doc.

## Stack

| Concern | Choice |
| --- | --- |
| UI | React 19 + TypeScript (strict) |
| Build | Vite 8 (Rolldown) |
| Styling | Tailwind CSS 4: design tokens live in `src/styles/index.css` (`@theme`) |
| Routing | React Router 8: `BrowserRouter` in the browser, `StaticRouter` at build time |
| Component motion | Framer Motion, loaded through `LazyMotion` with `m.*` components |
| Scroll motion | GSAP + ScrollTrigger (`src/lib/gsap.ts`) with Lenis smooth scrolling on desktop only |
| 3D | Three.js / React Three Fiber, only through `LazyScene` (lazy, separate chunk) |
| Icons | Lucide React, `strokeWidth={1.25}` |
| Images | `vite-imagetools` generates WebP and JPEG at several widths at build time |
| Fonts | Self-hosted with `@fontsource`: Cormorant Garamond (display) and Jost (text) |
| SEO | Static prerender of every route, per-route meta, JSON-LD and a sitemap |

## Scripts

```bash
npm run dev        # dev server (client-rendered)
npm run build      # typecheck → client build → SSR build → prerender to dist/
npm run preview    # serve dist/ exactly as a static host would
npm run lint       # oxlint
npm run format     # prettier (+ Tailwind class sorting)
```

## Folder structure

```
web/
├─ index.html                 # <!--app-head--> / <!--app-html--> slots filled by prerender
├─ vite.config.ts             # aliases, Tailwind, image presets, chunk groups, preview clean URLs
├─ scripts/
│  ├─ prerender.mjs           # SSG: dist/<route>/index.html, 404.html, sitemap.xml
│  ├─ extract-pdf-images.py   # lossless render/plan extraction from the floor-plan PDF
│  └─ encode-videos.sh        # web encodes, hero loop, posters (ffmpeg)
├─ public/                    # favicon, robots.txt, media/video (CDN in production)
└─ src/
   ├─ main.tsx                # browser entry (hydrates prerendered HTML)
   ├─ entry-server.tsx        # build-time renderer (never shipped)
   ├─ app/                    # App root, route table, providers (motion, smooth scroll)
   ├─ layouts/                # RootLayout: header, main, footer, mobile action bar
   ├─ pages/                  # one file per route; all but Home are code-split
   ├─ sections/               # page sections, by page (home/, residences/, shared/)
   │  └─ home/chapters.ts     # homepage chapter order + anchors (design plan §Site structure)
   ├─ components/
   │  ├─ ui/                  # Button, Container, Section, Heading, Eyebrow, Stat
   │  ├─ media/               # ResponsiveImage, LazyVideo, ImpressionCaption
   │  ├─ motion/              # Reveal / RevealItem (Framer), Parallax (GSAP)
   │  ├─ layout/              # Header, Footer, MobileActionBar, Wordmark, SkipLink
   │  ├─ seo/                 # Seo (client head sync), JsonLd
   │  └─ three/               # LazyScene + defineScene; SceneCanvas used inside scenes only
   ├─ content/                # typed project facts, units, navigation, SEO metadata
   ├─ hooks/                  # useMediaQuery, useInViewOnce, useScrolledPast
   ├─ lib/                    # cn, env, gsap registration, motion tokens
   ├─ styles/index.css        # tokens, base styles, utilities (label, hairline, grid-editorial)
   ├─ types/                  # image import types
   └─ assets/{renders,plans,brand}/  # curated source images (processed by imagetools)
```

## Conventions

- **Content comes only from `src/content/`.** Every figure there is traced to the asset report. Anything unconfirmed is listed in `pendingConfirmation` and must not be shown on the site, including the metro distance, prices and the possession date.
- **Contact:** the official number (99627 70114), the `tel:` and `wa.me` links and the prefilled WhatsApp message live only in `src/content/contact.ts`; never type the number anywhere else. There is no enquiry backend: the `/enquire` form composes a WhatsApp message that the visitor sends themselves. Until a real backend exists, add no copy that confirms receipt or says enquiries are stored.
- **Every render carries `<ImpressionCaption />`.** The RERA number and disclaimer are in the footer of every page.
- **Images:** `import tower from '@/assets/renders/tower-dusk.jpg?preset=hero'`, then `<ResponsiveImage picture={tower} alt="…" priority />`. Use `priority` only for the single image above the fold on each page. Available presets: `hero`, `full`, `half`, `thumb` and `plan`.
- **Video:** use `<LazyVideo mode="ambient" />` for silent loops and `mode="film"` for films with controls. Nothing downloads until the video is near the viewport. Ambient loops never play when the user prefers reduced motion.
- **Motion:**
    - Use `Reveal` for one-time entrances and `Parallax` for full-bleed images only.
    - Durations and easings come from `src/lib/motion.ts`.
    - Never scroll-jack, and never animate body text continuously.
- **Loading and entrances:** `<Loader />` (first visit per session) calls `markIntroDone()` from `@/lib/intro` when it lifts; entrance choreography waits for `useIntroDone()` (or the `ph-ready` class on `<html>` for CSS animations). Route changes fade up from charcoal via `<RouteVeil />`, which changes opacity only, so it never moves layout.
- **Text and images:** plain-string `<Heading>`s reveal word by word automatically (`still` opts out). `<ImageReveal>` adds a subtle scrubbed drift to its `<picture>` on desktop; pass `parallax={false}` inside a `<Parallax>` and for plans.
- **Layout stability:** keep every image and video in a box of known aspect ratio, animate only `transform`, `opacity` and `clip-path`, and keep the metric-matched font fallbacks in `index.css` in step with the webfonts.
- **GSAP:** always import from `@/lib/gsap` (registers ScrollTrigger and `useGSAP`) and create animations inside `useGSAP` so they are cleaned up.
- **3D:** declare scenes at module level with `defineScene(() => import(...))`, render them through `<LazyScene>`, and always give a static image fallback. Never import `@react-three/*` outside a lazily loaded scene module. Use 3D only where it adds information, such as massing or a floor-plate explorer.
- **SSR safety:** components must render on the server. Touch `window` and `document` only inside effects; `useMediaQuery` returns a server value during prerender.
- **New routes:** add the route to `app/routes.tsx` and to `routeMeta` in `content/seo.ts`. The prerender and the sitemap both read `routeMeta`.

## Asset pipeline

1. `python scripts/extract-pdf-images.py` extracts the floor-plan brochure's embedded renders (2560–4670 px) and plan pages (4961 px) into `assets-source/`. Curated copies live in `src/assets/` (run).
   - Plans are flattened to white JPEG as `src/assets/plans/<unit id>-2d.jpg` / `-3d.jpg`.
   - Amenity photographs (brochure pp.19–24) are cropped just above their printed titles into `src/assets/amenities/`; the site and clubhouse plans come from the floor-plan brochure's embedded images (pp.8–9).
   - Floor plates (`src/assets/plates/`) are the floor-plan brochure's plan pages 10–18 rendered whole at 5200 px: title, series labels and north point exactly as published. Unit plans and plates are never redrawn or edited; the `plan` preset serves them up to 4800 px, which the viewer requests only when zoomed.
   - Architectural details (`src/assets/details/`) are crops of the published renders (floor plan brochure p.1, brochure p.35), credited as details.
   - The main brochure has no separate image layers (text is baked into page tiles), so its interiors, night aerial and living/dining render were rendered at native resolution and cropped clear of the text.
2. `bash scripts/encode-videos.sh showcase` cuts the five silent room clips for `/residences` from the walk-through film (run). `bash scripts/encode-videos.sh lifestyle` encodes the lifestyle film for `/amenities` (run). `bash scripts/encode-videos.sh films` encodes all four films for `/gallery`, with a 960 px phone version of the 1080p location film (run). `bash scripts/encode-videos.sh` (everything) also writes web encodes to `public/media/video/`. Pick `HERO_START` before running it. The walk-through, lifestyle and sustainability masters are only 848 × 478, so they must never be shown full screen.

## Deployment

Upload `dist/` to any static host or CDN that maps `/residences` to `/residences/index.html` and serves `404.html` for unknown paths. Netlify, Vercel, Cloudflare Pages and S3 with CloudFront all do this. Set `SITE_URL` in `src/content/seo.ts` and the `Sitemap:` line in `public/robots.txt` to the production domain. Add `public/og-image.jpg` (1200 × 630) before launch.
