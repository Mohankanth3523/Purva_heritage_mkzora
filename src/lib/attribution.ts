/**
 * First-touch campaign attribution: remembers the UTM tags, landing page and
 * referrer of the visit that brought someone to the site (for 30 days), so an
 * enquiry made later still credits the right ad. Stored only in this browser,
 * and sent only with an enquiry the visitor submits.
 */
const KEY = 'ph_attribution'
const TTL = 30 * 86400_000

export interface Attribution {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  landing_page?: string
  referrer?: string
}

export function captureAttribution(): void {
  try {
    const url = new URL(window.location.href)
    const utm = Object.fromEntries(
      (['utm_source', 'utm_medium', 'utm_campaign'] as const)
        .map((k) => [k, url.searchParams.get(k)?.slice(0, 120)])
        .filter(([, v]) => v),
    ) as Attribution
    // Google and Meta click ids imply the source even without UTM tags.
    if (!utm.utm_source && url.searchParams.has('gclid')) utm.utm_source = 'google'
    if (!utm.utm_source && url.searchParams.has('fbclid')) utm.utm_source = 'facebook'

    const existing = read()
    if (existing && !utm.utm_source) return // keep the first touch unless a new campaign click arrives
    const external = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : undefined
    const value: Attribution & { at: number } = {
      ...utm,
      landing_page: (url.pathname + url.search).slice(0, 300),
      referrer: external?.slice(0, 300),
      at: Date.now(),
    }
    localStorage.setItem(KEY, JSON.stringify(value))
  } catch {
    /* storage blocked: attribution is optional */
  }
}

function read(): (Attribution & { at: number }) | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return v && Date.now() - v.at < TTL ? v : null
  } catch {
    return null
  }
}

export function getAttribution(): Attribution {
  const { at: _at, ...rest } = read() ?? { at: 0 }
  return rest
}
