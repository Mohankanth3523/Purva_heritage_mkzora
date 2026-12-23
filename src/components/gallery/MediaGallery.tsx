import { AnimatePresence, m } from 'framer-motion'
import { ChevronLeft, ChevronRight, Maximize2, Play } from 'lucide-react'
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { LazyVideo, ResponsiveImage } from '@/components/media'
import { cn } from '@/lib/cn'
import { ease } from '@/lib/motion'
import { Lightbox } from './Lightbox'
import type { GalleryItem } from './types'

interface MediaGalleryProps {
  items: GalleryItem[]
  /** Room / set name, used in labels and the fullscreen header. */
  label: string
  /** Aspect / size classes for the stage. */
  stageClassName?: string
  /** `sizes` for stage images. */
  sizes?: string
  className?: string
}

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Large crossfading stage with an editorial caption, thumbnail strip,
 * arrow-key / swipe navigation and an optional fullscreen lightbox.
 * Every item's caption is in the HTML; only the active slide is visible.
 */
export function MediaGallery({
  items,
  label,
  stageClassName = 'aspect-[4/3] md:aspect-video',
  sizes = '(min-width: 80rem) 60vw, 100vw',
  className,
}: MediaGalleryProps) {
  const [index, setIndex] = useState(0)
  const [fullscreen, setFullscreen] = useState<number | null>(null)
  const startX = useRef<number | null>(null)
  const swiped = useRef(false)
  const id = useId()
  const count = items.length
  const item = items[index]
  /** White plan sheet (drawn plans) vs. a cover-cropped render or film. */
  const sheet = item.kind === 'image' && item.contain === true

  const go = (delta: number) => setIndex((i) => (i + delta + count) % count)

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      go(1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      go(-1)
    }
  }
  const onPointerDown = (e: PointerEvent) => {
    startX.current = e.clientX
    swiped.current = false
  }
  const onPointerUp = (e: PointerEvent) => {
    if (startX.current === null) return
    const dx = e.clientX - startX.current
    startX.current = null
    if (Math.abs(dx) > 40 && count > 1) {
      swiped.current = true
      go(dx < 0 ? 1 : -1)
    }
  }

  return (
    <div
      className={cn('flex flex-col gap-4', className)}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${label} gallery`}
      onKeyDown={onKeyDown}
    >
      {/* Stage */}
      <div
        className={cn('group relative touch-pan-y overflow-hidden bg-charcoal-700 select-none', stageClassName)}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        <AnimatePresence initial={false}>
          <m.div
            key={item.id}
            className={cn('absolute inset-0', sheet && 'bg-white')}
            initial={{ opacity: 0, scale: 1.035 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: ease.cinematic }}
          >
            {item.kind === 'image' ? (
              <ResponsiveImage
                picture={item.picture}
                alt={item.alt}
                sizes={sizes}
                className="h-full w-full"
                imgClassName={sheet ? 'object-contain px-4 pt-4 pb-24 md:px-10 md:pt-8 md:pb-28' : undefined}
                focus={item.focus}
              />
            ) : (
              <LazyVideo
                sources={[{ src: item.src, type: 'video/mp4' }]}
                poster={item.poster}
                mode="ambient"
                className="h-full w-full"
              />
            )}
          </m.div>
        </AnimatePresence>

        {/* Click anywhere on the image to open fullscreen (not after a swipe). */}
        <button
          type="button"
          aria-label={`View ${item.caption} fullscreen`}
          onClick={() => {
            if (!swiped.current) setFullscreen(index)
          }}
          className="absolute inset-0 z-10 cursor-zoom-in"
        />

        {/* Caption */}
        {/* Caption: light text over a charcoal fade on renders; dark text on white plan sheets. */}
        <div
          className={cn(
            'pointer-events-none absolute inset-x-0 bottom-0 z-20 px-5 pt-16 pb-4 md:px-7 md:pb-6',
            !sheet && 'bg-linear-to-t from-charcoal-900/80 via-charcoal-900/30 to-transparent',
          )}
        >
          <div className="flex items-end justify-between gap-4">
            <div aria-live="polite" className={sheet ? 'text-charcoal-900' : 'text-ivory-50'}>
              <p className={cn('label', sheet ? 'text-gold-700' : 'text-gold-400')}>
                {pad(index + 1)} <span className="opacity-50">/ {pad(count)}</span>
              </p>
              <p className="mt-2 font-display text-h3 leading-tight font-light">{item.caption}</p>
              <p className={cn('mt-1 flex items-center gap-2 text-[0.6875rem] tracking-wide', sheet ? 'text-stone-500' : 'text-stone-300')}>
                {item.kind === 'video' && <Play aria-hidden strokeWidth={1.25} className="size-3" />}
                {item.credit}
              </p>
            </div>
          </div>
        </div>

        {/* Controls */}
        <button
          type="button"
          onClick={() => setFullscreen(index)}
          aria-label="Open fullscreen gallery"
          className="absolute top-3 right-3 z-20 flex size-11 items-center justify-center bg-charcoal-900/50 text-ivory-50 backdrop-blur-[2px] transition-colors hover:bg-charcoal-900/80 hover:text-gold-400 md:top-5 md:right-5"
        >
          <Maximize2 strokeWidth={1.25} className="size-5" />
        </button>
        {count > 1 && (
          <div className="absolute right-3 bottom-4 z-20 flex md:right-5 md:bottom-6">
            {[
              { d: -1, Icon: ChevronLeft, l: 'Previous' },
              { d: 1, Icon: ChevronRight, l: 'Next' },
            ].map(({ d, Icon, l }) => (
              <button
                key={l}
                type="button"
                onClick={() => go(d)}
                aria-label={`${l} image`}
                className={cn(
                  'flex size-11 items-center justify-center border transition-colors first:border-r-0',
                  sheet
                    ? 'border-charcoal-900/25 text-charcoal-900 hover:border-gold-700 hover:text-gold-700'
                    : 'border-ivory-50/30 text-ivory-50 hover:border-gold-400 hover:text-gold-400',
                )}
              >
                <Icon strokeWidth={1.25} className="size-5" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {count > 1 && (
        <div role="group" aria-label={`${label}: choose an image`} className="flex gap-3 overflow-x-auto [scrollbar-width:none]">
          {items.map((it, i) => {
            const selected = i === index
            return (
              <button
                key={it.id}
                type="button"
                id={`${id}-thumb-${i}`}
                aria-current={selected || undefined}
                aria-label={`${it.caption} (${it.credit})`}
                onClick={() => setIndex(i)}
                className={cn(
                  'relative aspect-[4/3] w-24 shrink-0 overflow-hidden transition-opacity duration-300 md:w-28',
                  selected ? 'opacity-100' : 'opacity-50 hover:opacity-90',
                )}
              >
                {it.kind === 'image' ? (
                  <ResponsiveImage
                    picture={it.picture}
                    alt=""
                    sizes="112px"
                    className={cn('h-full w-full', it.contain && 'bg-white')}
                    imgClassName={it.contain ? 'object-contain p-1' : undefined}
                    focus={it.focus}
                  />
                ) : (
                  <>
                    <img src={it.poster} alt="" loading="lazy" className="h-full w-full object-cover" />
                    <span className="absolute inset-0 flex items-center justify-center bg-charcoal-900/30">
                      <Play aria-hidden strokeWidth={1.25} className="size-5 text-ivory-50" />
                    </span>
                  </>
                )}
                <span
                  aria-hidden
                  className={cn(
                    'absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gold-400 transition-transform duration-500',
                    selected ? 'scale-x-100' : 'scale-x-0',
                  )}
                />
              </button>
            )
          })}
        </div>
      )}

      <Lightbox
        items={items}
        index={fullscreen}
        onIndexChange={setFullscreen}
        onClose={() => setFullscreen(null)}
        label={label}
      />
    </div>
  )
}
