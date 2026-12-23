import { useEffect, useState } from 'react'
import { markIntroDone } from '@/lib/intro'
import { prefersReducedMotion } from '@/lib/env'

const SEEN_KEY = 'ph-seen'
const MIN_MS = 1100
const MAX_MS = 3000

/**
 * First-visit loading experience. It is part of the prerendered HTML, so it
 * covers the page from the very first paint (no flash, no layout shift: it is
 * a fixed overlay). The wordmark appears once the webfonts are in, a gold
 * hairline fills as the fonts and the page's priority image arrive, then the
 * curtain lifts and the page's own entrance starts.
 *
 * Shown once per browser session: an inline script in index.html adds
 * `ph-seen` to <html> on later page loads, and CSS hides the loader before it
 * paints. Hidden without JavaScript by the <noscript> rule.
 */
export function Loader() {
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'gone'>('loading')
  const [progress, setProgress] = useState(0.08)
  const [fontsIn, setFontsIn] = useState(false)

  useEffect(() => {
    const html = document.documentElement
    const fonts = 'fonts' in document ? document.fonts.ready : Promise.resolve()
    const timeout = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))

    // Repeat visit in this session: no loader, start once fonts are in.
    if (html.classList.contains(SEEN_KEY)) {
      void Promise.race([fonts, timeout(1200)]).then(() => {
        markIntroDone()
        setPhase('gone')
      })
      return
    }

    let cancelled = false
    const reduced = prefersReducedMotion()
    const hero = document.querySelector<HTMLImageElement>('main img[fetchpriority="high"]')
    const heroLoaded = hero
      ? hero.decode().catch(() => undefined)
      : Promise.resolve()

    void fonts.then(() => {
      if (cancelled) return
      setFontsIn(true)
      setProgress((p) => Math.max(p, 0.55))
    })
    void heroLoaded.then(() => !cancelled && setProgress((p) => Math.max(p, 0.85)))

    const ready = Promise.all([fonts, heroLoaded, timeout(reduced ? 300 : MIN_MS)])
    void Promise.race([ready, timeout(MAX_MS)]).then(async () => {
      if (cancelled) return
      setFontsIn(true)
      setProgress(1)
      await timeout(reduced ? 0 : 450)
      if (cancelled) return
      try {
        sessionStorage.setItem(SEEN_KEY, '1')
      } catch {
        // Private mode: the loader simply shows again next time.
      }
      setPhase('leaving')
      markIntroDone()
      await timeout(reduced ? 250 : 1100)
      if (!cancelled) setPhase('gone')
    })
    return () => {
      cancelled = true
    }
  }, [])

  if (phase === 'gone') return null

  return (
    <div
      aria-hidden
      data-loader
      data-phase={phase}
      data-fonts={fontsIn || undefined}
      className="loader fixed inset-0 z-[100] flex items-center justify-center bg-charcoal-900 text-ivory-50"
    >
      <div className="loader-content flex flex-col items-center">
        <span className="loader-mark flex overflow-hidden pb-[0.08em] font-display text-[clamp(3rem,2rem+5vw,5.5rem)] leading-[0.9] font-light tracking-[0.06em]">
          {Array.from('PURVA').map((c, i) => (
            <span key={i} className="loader-letter inline-block" style={{ animationDelay: `${0.08 + i * 0.06}s` }}>
              {c}
            </span>
          ))}
        </span>
        <span className="loader-sub mt-3 font-sans text-[clamp(0.7rem,0.6rem+0.4vw,0.95rem)] font-light tracking-[0.52em]">
          HERITAGE
        </span>
        <span className="mt-8 block h-px w-40 overflow-hidden bg-ivory-50/10">
          <span
            className="block h-full origin-left bg-gold-400 transition-transform duration-700 ease-[var(--ease-cinematic)]"
            style={{ transform: `scaleX(${progress})` }}
          />
        </span>
      </div>
    </div>
  )
}
