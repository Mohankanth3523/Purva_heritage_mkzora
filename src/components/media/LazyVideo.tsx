import { useEffect, useRef, useState } from 'react'
import { useInViewOnce } from '@/hooks/useInViewOnce'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/cn'

export interface VideoSource {
  src: string
  type: 'video/webm' | 'video/mp4'
}

interface LazyVideoProps {
  sources: VideoSource[]
  /** Poster shown until the video can play (and permanently with reduced motion). */
  poster: string
  /** Decorative background loop (muted, no controls) vs. a film with controls. */
  mode?: 'ambient' | 'film'
  /** Accessible label; required for films. */
  label?: string
  /** Optional WebVTT captions for films. */
  captions?: { src: string; srclang: string; label: string }
  className?: string
}

/**
 * Video that downloads nothing until it is near the viewport.
 * - ambient: autoplays muted + looped, pauses when off-screen or the tab is
 *   hidden, and never plays when the user prefers reduced motion.
 * - film: shows native controls; network only starts when the user presses play.
 */
export function LazyVideo({
  sources,
  poster,
  mode = 'ambient',
  label,
  captions,
  className,
}: LazyVideoProps) {
  const { ref: wrapperRef, inView } = useInViewOnce<HTMLDivElement>('300px')
  const videoRef = useRef<HTMLVideoElement>(null)
  const reduceMotion = usePrefersReducedMotion()
  const [ready, setReady] = useState(false)
  const ambient = mode === 'ambient'
  const shouldLoad = inView && !(ambient && reduceMotion)

  // Ambient: play only while visible and the tab is active.
  useEffect(() => {
    const video = videoRef.current
    if (!ambient || !shouldLoad || !video) return

    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting && !document.hidden) void video.play().catch(() => {})
      else video.pause()
    })
    const onVisibility = () => (document.hidden ? video.pause() : void video.play().catch(() => {}))
    io.observe(video)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [ambient, shouldLoad])

  return (
    <div ref={wrapperRef} className={cn('relative overflow-hidden bg-charcoal-900', className)}>
      {/* Poster as a real image so it paints before any JS runs. */}
      <img
        src={poster}
        alt=""
        aria-hidden
        /* Lazy: otherwise React's server renderer hoists a preload for it,
           competing with the page's priority image. */
        loading="lazy"
        decoding="async"
        className={cn(
          'absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms]',
          ready && ambient ? 'opacity-0' : 'opacity-100',
        )}
      />
      {shouldLoad && (
        <video
          ref={videoRef}
          className="relative h-full w-full object-cover"
          poster={poster}
          aria-label={label}
          aria-hidden={ambient || undefined}
          muted={ambient}
          loop={ambient}
          playsInline
          autoPlay={ambient}
          controls={!ambient}
          preload={ambient ? 'auto' : 'none'}
          onCanPlay={() => setReady(true)}
        >
          {sources.map((s) => (
            <source key={s.src} src={s.src} type={s.type} />
          ))}
          {captions && <track kind="captions" default {...captions} />}
        </video>
      )}
    </div>
  )
}
