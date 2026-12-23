import { AnimatePresence, m } from 'framer-motion'
import { ChevronLeft, ChevronRight, Minus, Play, Plus, Scan, X } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useLenis } from '@/app/providers/lenis-context'
import { ResponsiveImage } from '@/components/media'
import { cn } from '@/lib/cn'
import { ease } from '@/lib/motion'
import type { GalleryItem, VideoItem } from './types'
import { ZoomStage, type ZoomHandle } from './ZoomStage'

interface LightboxProps {
  items: GalleryItem[]
  /** Index of the open item, or null when closed. */
  index: number | null
  onIndexChange: (index: number) => void
  onClose: () => void
  label: string
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Smaller encode on small screens, chosen once when the item opens. */
const videoSrc = (v: VideoItem) =>
  v.srcMobile && typeof window !== 'undefined' && window.matchMedia('(max-width: 48rem)').matches ? v.srcMobile : v.src

/**
 * Fullscreen viewer on the native <dialog> (focus trap, Esc, inert page).
 * Images: pinch / double-tap / wheel / +− keys to zoom, drag to pan; sharper
 * sources are requested only once zoomed. Arrow keys or swipe move between
 * items; a filmstrip shows on larger screens; neighbours are preloaded.
 * Films play with sound and controls; clips loop silently.
 */
export function Lightbox({ items, index, onIndexChange, onClose, label }: LightboxProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const zoom = useRef<ZoomHandle>(null)
  const strip = useRef<HTMLDivElement>(null)
  const lenis = useLenis()
  const startX = useRef<number | null>(null)
  /** Index of the item currently zoomed in, so a new item always starts fitted. */
  const [zoomedAt, setZoomedAt] = useState<number | null>(null)
  const open = index !== null
  const count = items.length
  const item = index !== null ? items[index] : undefined
  const zoomed = zoomedAt !== null && zoomedAt === index

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) {
      el.showModal()
      lenis?.stop()
    } else if (!open && el.open) {
      el.close()
    }
    return () => {
      if (open) lenis?.start()
    }
  }, [open, lenis])

  // New item: scroll its thumbnail into view.
  useEffect(() => {
    if (index === null) return
    strip.current
      ?.querySelector<HTMLElement>(`[data-thumb="${index}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [index])

  const go = (delta: number) => {
    if (index === null || count < 2) return
    onIndexChange((index + delta + count) % count)
  }

  // Swipe for video items (images swipe through ZoomStage).
  const onPointerDown = (e: PointerEvent) => {
    startX.current = e.clientX
  }
  const onPointerUp = (e: PointerEvent) => {
    if (startX.current === null) return
    const dx = e.clientX - startX.current
    startX.current = null
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
  }

  const neighbours = index === null || count < 2 ? [] : [...new Set([(index + 1) % count, (index - 1 + count) % count])]

  return (
    <dialog
      ref={dialog}
      aria-label={`${label}: fullscreen gallery`}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' && !zoomed) go(1)
        if (e.key === 'ArrowLeft' && !zoomed) go(-1)
        if (item?.kind === 'image') {
          if (e.key === '+' || e.key === '=') zoom.current?.zoomBy(1.5)
          if (e.key === '-') zoom.current?.zoomBy(1 / 1.5)
          if (e.key === '0') zoom.current?.reset()
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-charcoal-900 p-0 text-ivory-50 backdrop:bg-charcoal-900/90 open:flex open:flex-col"
    >
      {/* Top bar */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-4 px-5 md:h-20 md:px-10">
        <p className="label min-w-0 truncate text-stone-300">
          {label}
          {index !== null && (
            <span className="ml-4 text-gold-400">
              {pad(index + 1)} / {pad(count)}
            </span>
          )}
        </p>
        <div className="flex items-center gap-1">
          {item?.kind === 'image' && (
            <div className="mr-2 flex items-center border border-ivory-50/20" role="group" aria-label="Zoom">
              <button
                type="button"
                onClick={() => zoom.current?.zoomBy(1 / 1.5)}
                disabled={!zoomed}
                aria-label="Zoom out"
                className="flex size-10 items-center justify-center transition-colors hover:text-gold-400 disabled:opacity-30"
              >
                <Minus strokeWidth={1.25} className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => zoom.current?.zoomBy(1.5)}
                aria-label="Zoom in"
                className="flex size-10 items-center justify-center border-x border-ivory-50/20 transition-colors hover:text-gold-400"
              >
                <Plus strokeWidth={1.25} className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => zoom.current?.reset()}
                disabled={!zoomed}
                aria-label="Fit to screen"
                className="flex size-10 items-center justify-center transition-colors hover:text-gold-400 disabled:opacity-30"
              >
                <Scan strokeWidth={1.25} className="size-4" />
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close fullscreen gallery"
            className="flex size-11 items-center justify-center text-ivory-50 transition-colors hover:text-gold-400"
          >
            <X strokeWidth={1.25} className="size-6" />
          </button>
        </div>
      </div>

      {/* Stage */}
      <div
        className="relative min-h-0 flex-1"
        onPointerDown={item?.kind === 'video' ? onPointerDown : undefined}
        onPointerUp={item?.kind === 'video' ? onPointerUp : undefined}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {item && (
            <m.figure
              key={item.id}
              className="absolute inset-0 flex items-center justify-center px-2 md:px-24"
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: ease.cinematic }}
            >
              {item.kind === 'image' ? (
                <ZoomStage
                  ref={zoom}
                  onZoom={(s) => setZoomedAt(s > 1.01 ? index : null)}
                  onSwipe={go}
                  className={item.contain ? 'bg-white' : undefined}
                >
                  {(bucket) => (
                    <ResponsiveImage
                      picture={item.picture}
                      alt={item.alt}
                      // Ask for more pixels only once zoomed (saves mobile data).
                      sizes={`${bucket * 100}vw`}
                      priority
                      className="h-full w-full"
                      imgClassName="pointer-events-none object-contain"
                    />
                  )}
                </ZoomStage>
              ) : (
                <video
                  key={item.src}
                  src={videoSrc(item)}
                  poster={item.poster}
                  aria-label={item.alt}
                  className="max-h-full w-full max-w-[60rem] bg-black object-contain"
                  autoPlay
                  muted={!item.film}
                  loop={!item.film}
                  playsInline
                  controls
                  preload="metadata"
                />
              )}
            </m.figure>
          )}
        </AnimatePresence>

        {count > 1 && !zoomed && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous"
              className="absolute top-1/2 left-2 z-10 hidden size-14 -translate-y-1/2 items-center justify-center text-ivory-50/80 transition-colors hover:text-gold-400 md:flex"
            >
              <ChevronLeft strokeWidth={1} className="size-9" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next"
              className="absolute top-1/2 right-2 z-10 hidden size-14 -translate-y-1/2 items-center justify-center text-ivory-50/80 transition-colors hover:text-gold-400 md:flex"
            >
              <ChevronRight strokeWidth={1} className="size-9" />
            </button>
          </>
        )}

        {/* Preload the neighbours at screen size. */}
        <div aria-hidden className="pointer-events-none absolute size-px overflow-hidden opacity-0">
          {open &&
            neighbours.map((i) => {
              const n = items[i]
              return n.kind === 'image' ? (
                <ResponsiveImage key={n.id} picture={n.picture} alt="" sizes="100vw" priority />
              ) : null
            })}
        </div>
      </div>

      {/* Caption + filmstrip */}
      <div className="flex min-h-20 shrink-0 items-center justify-between gap-6 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-10">
        <div className="min-w-0">
          <p aria-live="polite" className="font-display text-h3 font-light">
            {item?.caption}
          </p>
          <p className="mt-1 text-[0.6875rem] tracking-wide text-stone-300">
            {item?.credit}
            {item?.kind === 'image' && <span className="text-stone-300/60"> · Pinch, double-tap or scroll to zoom</span>}
          </p>
        </div>

        {open && count > 1 && (
          <div
            ref={strip}
            role="group"
            aria-label="All items"
            className="hidden max-w-[50vw] gap-2 overflow-x-auto [scrollbar-width:none] lg:flex"
          >
            {items.map((it, i) => (
              <button
                key={it.id}
                type="button"
                data-thumb={i}
                onClick={() => onIndexChange(i)}
                aria-label={`${it.caption} (${i + 1} of ${count})`}
                aria-current={i === index ? 'true' : undefined}
                className={cn(
                  'relative h-12 w-[4.5rem] shrink-0 overflow-hidden opacity-50 outline-offset-2 transition-opacity hover:opacity-100',
                  i === index && 'opacity-100 ring-1 ring-gold-400',
                )}
              >
                {it.kind === 'image' ? (
                  <ResponsiveImage
                    picture={it.picture}
                    alt=""
                    sizes="72px"
                    className={cn('h-full w-full', it.contain && 'bg-white')}
                    imgClassName={it.contain ? 'object-contain' : undefined}
                  />
                ) : (
                  <>
                    <img src={it.poster} alt="" loading="lazy" className="h-full w-full object-cover" />
                    <Play aria-hidden strokeWidth={1.5} className="absolute inset-0 m-auto size-4 text-ivory-50" />
                  </>
                )}
              </button>
            ))}
          </div>
        )}

        {count > 1 && (
          <div className="flex lg:hidden">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous"
              className="flex size-11 items-center justify-center border border-r-0 border-ivory-50/30"
            >
              <ChevronLeft strokeWidth={1.25} className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next"
              className="flex size-11 items-center justify-center border border-ivory-50/30"
            >
              <ChevronRight strokeWidth={1.25} className="size-5" />
            </button>
          </div>
        )}
      </div>
    </dialog>
  )
}
