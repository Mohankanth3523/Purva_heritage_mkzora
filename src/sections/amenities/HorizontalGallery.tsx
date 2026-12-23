import { ArrowLeft, ArrowRight, Maximize2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLenis } from '@/app/providers/lenis-context'
import { Lightbox } from '@/components/gallery'
import { ResponsiveImage } from '@/components/media'
import type { Tone } from '@/components/ui'
import { amenities, type AmenityId } from '@/content/amenities'
import { cn } from '@/lib/cn'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { amenityAlt, amenityCredit, amenityFocus, amenityPicture, toGalleryItems } from './media'

interface HorizontalGalleryProps {
  id: string
  /** Id of the heading inside `children`. */
  labelledBy: string
  tone: Tone
  items: AmenityId[]
  /** Opening panel: eyebrow, title, lead. */
  children: ReactNode
  /** Number of the first panel, when a page splits amenities across galleries. */
  startAt?: number
  /** Name for the fullscreen viewer, e.g. "Clubhouse". */
  label: string
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Pinned horizontal scroll on large screens with a mouse/trackpad and motion allowed. */
const PIN_QUERY = '(min-width: 64rem) and (prefers-reduced-motion: no-preference)'

/**
 * A horizontal run of amenity photographs.
 * - Desktop: the section pins and vertical scroll drives the track sideways;
 *   each image drifts inside its frame and its caption rises as it arrives.
 * - Touch / small screens / reduced motion: a native swipeable row with snap.
 * Every photograph opens fullscreen. Without JS it is a plain scrollable row.
 */
export function HorizontalGallery({ id, labelledBy, tone, items, children, startAt = 1, label }: HorizontalGalleryProps) {
  const root = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const counter = useRef<HTMLSpanElement>(null)
  const tween = useRef<gsap.core.Tween | null>(null)
  const [pinned, setPinned] = useState(false)
  const [open, setOpen] = useState<number | null>(null)
  const lenis = useLenis()
  const dark = tone === 'dark'
  const total = items.length

  const setProgress = useCallback(
    (p: number) => {
      if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0.02, p)})`
      if (counter.current) counter.current.textContent = pad(Math.min(total, Math.round(p * (total - 1)) + 1))
    },
    [total],
  )

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(PIN_QUERY, () => {
        const el = track.current!
        setPinned(true)
        const distance = () => Math.max(0, el.scrollWidth - el.clientWidth)

        const t = gsap.to(el, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: pin.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => setProgress(self.progress),
          },
        })
        tween.current = t

        el.querySelectorAll<HTMLElement>('[data-panel]').forEach((panel) => {
          const media = panel.querySelector('[data-drift]')
          const caption = panel.querySelector('[data-caption]')
          if (media) {
            gsap.fromTo(
              media,
              { xPercent: -5 },
              {
                xPercent: 5,
                ease: 'none',
                scrollTrigger: { trigger: panel, containerAnimation: t, start: 'left right', end: 'right left', scrub: true },
              },
            )
          }
          if (caption) {
            gsap.from(caption, {
              autoAlpha: 0,
              y: 28,
              duration: 1,
              ease: 'power3.out',
              scrollTrigger: { trigger: panel, containerAnimation: t, start: 'left 82%', toggleActions: 'play none none reverse' },
            })
          }
        })

        return () => {
          tween.current = null
          setPinned(false)
        }
      })
      return () => mm.revert()
    },
    { scope: root, dependencies: [items.join()] },
  )

  // Pinning changes the section's padding and the row's overflow: re-measure once applied.
  useEffect(() => {
    if (pinned) ScrollTrigger.refresh()
  }, [pinned])

  const galleryItems = useMemo(() => toGalleryItems(items), [items])

  // Native row: arrow buttons step one panel at a time.
  const step = (dir: 1 | -1) => {
    const el = track.current
    const panel = el?.querySelector<HTMLElement>('[data-panel]')
    if (!el || !panel) return
    el.scrollBy({ left: dir * (panel.offsetWidth + parseFloat(getComputedStyle(el).columnGap || '0')), behavior: 'smooth' })
  }

  // Native row: progress follows the swipe.
  const onNativeScroll = () => {
    const el = track.current
    if (pinned || !el) return
    const max = el.scrollWidth - el.clientWidth
    setProgress(max > 0 ? el.scrollLeft / max : 0)
  }

  // Keyboard users tabbing through a pinned row: scroll the page so the focused panel is in view.
  const revealPanel = (panel: HTMLElement) => {
    const st = tween.current?.scrollTrigger
    const el = track.current
    if (!st || !el) return
    const distance = el.scrollWidth - el.clientWidth
    if (distance <= 0) return
    const offset = panel.offsetLeft - (el.clientWidth - panel.offsetWidth) / 2
    const y = st.start + (Math.min(Math.max(offset, 0), distance) / distance) * (st.end - st.start)
    if (lenis) lenis.scrollTo(y, { immediate: true })
    else window.scrollTo({ top: y })
    ScrollTrigger.update()
  }

  return (
    <section
      ref={root}
      id={id}
      data-tone={tone}
      aria-labelledby={labelledBy}
      className={cn('relative isolate overflow-hidden', dark ? 'bg-charcoal-900 text-ivory-50' : 'bg-ivory-50 text-charcoal-900')}
    >
      <div ref={pin} className={cn('flex flex-col py-section', pinned && 'h-[100svh] justify-center pt-[calc(var(--spacing-nav)+2rem)] pb-10')}>
        <ul
          ref={track}
          onScroll={onNativeScroll}
          className={cn(
            'flex items-stretch gap-6 pl-6 md:gap-10 md:pl-12 xl:gap-14 xl:pl-30',
            pinned ? 'overflow-visible will-change-transform' : 'snap-x snap-mandatory overflow-x-auto scroll-pl-6 [scrollbar-width:none] md:scroll-pl-12',
          )}
        >
          {/* Opening panel */}
          <li className="flex w-[82vw] shrink-0 snap-start flex-col justify-center sm:w-[56vw] lg:w-[30vw] lg:max-w-[28rem] lg:pr-4">
            {children}
          </li>

          {items.map((amenityId, i) => {
            const a = amenities[amenityId]
            const n = startAt + i
            return (
              <li
                key={amenityId}
                data-panel
                className={cn('flex w-[82vw] shrink-0 snap-start flex-col gap-6 sm:w-[56vw]', 'lg:w-[min(46vw,calc((100svh-var(--spacing-nav)-20rem)*1.25))]', pinned && i % 2 === 1 && 'lg:flex-col-reverse lg:justify-end')}
              >
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  onFocus={(e) => revealPanel(e.currentTarget.closest('li')!)}
                  aria-label={`View ${a.name} fullscreen`}
                  className="group relative block aspect-[5/4] w-full cursor-zoom-in overflow-hidden bg-charcoal-700"
                >
                  <div data-drift className="absolute inset-y-0 -inset-x-[6%]">
                    <ResponsiveImage
                      picture={amenityPicture(amenityId)}
                      alt={amenityAlt(amenityId)}
                      sizes="(min-width: 64rem) 46vw, (min-width: 40rem) 56vw, 82vw"
                      focus={amenityFocus[amenityId]}
                      className="h-full w-full"
                      imgClassName="transition-transform duration-[1.6s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                    />
                  </div>
                  <span
                    aria-hidden
                    className="absolute top-4 right-4 flex size-10 items-center justify-center bg-charcoal-900/40 text-ivory-50 opacity-0 backdrop-blur-sm transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    <Maximize2 strokeWidth={1.25} className="size-4" />
                  </span>
                </button>

                <div data-caption className="grid grid-cols-[auto_1fr] gap-x-5">
                  <span className={cn('label pt-2', dark ? 'text-gold-400' : 'text-gold-700')}>{pad(n)}</span>
                  <div>
                    <h3 className="font-display text-h2 leading-tight font-light">{a.name}</h3>
                    {a.line && (
                      <p className={cn('mt-3 font-display text-lg italic', dark ? 'text-gold-400' : 'text-gold-700')}>
                        “{a.line}”
                      </p>
                    )}
                    {a.detail && <p className={cn('mt-2 text-sm', dark ? 'text-stone-300' : 'text-stone-500')}>{a.detail}</p>}
                    <p className={cn('mt-2 text-[0.6875rem] tracking-wide', dark ? 'text-stone-300/70' : 'text-stone-500')}>
                      {amenityCredit(amenityId)}
                      {a.line && ' · Line from the lifestyle film'}
                    </p>
                  </div>
                </div>
              </li>
            )
          })}
          {/* Trailing space so the last panel can rest clear of the edge. */}
          <li aria-hidden className="w-px shrink-0 md:w-2 xl:w-16" />
        </ul>

        {/* Progress */}
        <div className="mt-10 flex items-center gap-5 px-6 md:px-12 xl:px-30">
          <span className={cn('label tabular-nums', dark ? 'text-gold-400' : 'text-gold-700')}>
            <span ref={counter}>{pad(1)}</span>
            <span className="opacity-50"> / {pad(total)}</span>
          </span>
          <span aria-hidden className={cn('relative h-px flex-1', dark ? 'bg-ivory-50/15' : 'bg-charcoal-900/15')}>
            <span
              ref={bar}
              className={cn('absolute inset-0 origin-left', dark ? 'bg-gold-400' : 'bg-gold-700')}
              style={{ transform: 'scaleX(0.02)' }}
            />
          </span>
          {pinned ? (
            <span className={cn('label', dark ? 'text-stone-300' : 'text-stone-500')}>Scroll</span>
          ) : (
            <span className="flex">
              {([-1, 1] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => step(dir)}
                  aria-label={dir < 0 ? 'Previous amenity' : 'Next amenity'}
                  className={cn(
                    'flex size-11 items-center justify-center border transition-colors first:border-r-0',
                    dark
                      ? 'border-ivory-50/25 hover:border-gold-400 hover:text-gold-400'
                      : 'border-charcoal-900/20 hover:border-gold-700 hover:text-gold-700',
                  )}
                >
                  {dir < 0 ? <ArrowLeft strokeWidth={1.25} className="size-4" /> : <ArrowRight strokeWidth={1.25} className="size-4" />}
                </button>
              ))}
            </span>
          )}
        </div>
      </div>

      <Lightbox
        items={galleryItems}
        index={open}
        onIndexChange={setOpen}
        onClose={() => setOpen(null)}
        label={label}
      />
    </section>
  )
}
