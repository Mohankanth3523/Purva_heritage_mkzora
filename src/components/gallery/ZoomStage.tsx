import { useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react'
import { cn } from '@/lib/cn'

export interface ZoomHandle {
  zoomBy: (factor: number) => void
  reset: () => void
}

interface ZoomStageProps {
  ref?: Ref<ZoomHandle>
  /** Rendered with the current zoom bucket (1, 2 or 4) so it can request sharper sources. */
  children: (bucket: number) => ReactNode
  /** Called when the zoom level changes (1 = fitted). */
  onZoom?: (scale: number) => void
  /** Horizontal swipe at fitted zoom: -1 previous, 1 next. */
  onSwipe?: (dir: 1 | -1) => void
  className?: string
}

const MAX = 4
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/**
 * Pan and zoom for one image: pinch, double-tap / double-click, wheel, drag.
 * Transforms are written straight to the DOM (no re-render per frame); React
 * only hears about coarse changes. At 1× a horizontal swipe navigates instead.
 */
export function ZoomStage({ ref, children, onZoom, onSwipe, className }: ZoomStageProps) {
  const box = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const t = useRef({ s: 1, x: 0, y: 0 })
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<{ dist: number; s: number; startX: number; startY: number; moved: boolean; multi: boolean } | null>(null)
  const lastTap = useRef({ time: 0, x: 0, y: 0 })
  const [bucket, setBucket] = useState(1)

  const apply = useCallback(
    (animate = false) => {
      const el = box.current
      const { s } = t.current
      if (el) {
        // Keep the image covering the stage when zoomed: limit the pan.
        const maxX = ((s - 1) * el.clientWidth) / 2
        const maxY = ((s - 1) * el.clientHeight) / 2
        t.current.x = clamp(t.current.x, -maxX, maxX)
        t.current.y = clamp(t.current.y, -maxY, maxY)
      }
      if (layer.current) {
        layer.current.style.transition = animate ? 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)' : 'none'
        layer.current.style.transform = `translate3d(${t.current.x}px, ${t.current.y}px, 0) scale(${s})`
      }
      const b = s > 2.2 ? 4 : s > 1.05 ? 2 : 1
      setBucket((prev) => (prev === b ? prev : Math.max(prev, b)))
      onZoom?.(s)
    },
    [onZoom],
  )

  /** Zoom to `ns` keeping the point (px, py), relative to the stage centre, fixed. */
  const zoomTo = useCallback(
    (ns: number, px = 0, py = 0, animate = false) => {
      const { s, x, y } = t.current
      const next = clamp(ns, 1, MAX)
      t.current = { s: next, x: px - (px - x) * (next / s), y: py - (py - y) * (next / s) }
      if (next === 1) t.current = { s: 1, x: 0, y: 0 }
      apply(animate)
    },
    [apply],
  )

  useImperativeHandle(
    ref,
    () => ({
      zoomBy: (f) => zoomTo(t.current.s * f, 0, 0, true),
      reset: () => zoomTo(1, 0, 0, true),
    }),
    [zoomTo],
  )

  const local = (clientX: number, clientY: number) => {
    const r = box.current!.getBoundingClientRect()
    return { px: clientX - r.left - r.width / 2, py: clientY - r.top - r.height / 2 }
  }

  const toggleAt = (clientX: number, clientY: number) => {
    const { px, py } = local(clientX, clientY)
    zoomTo(t.current.s > 1.05 ? 1 : 2.5, px, py, true)
  }

  // Wheel zoom needs a non-passive listener to stop the page from scrolling.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const { px, py } = local(e.clientX, e.clientY)
      zoomTo(t.current.s * Math.exp(-e.deltaY * 0.0022), px, py)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [zoomTo])

  return (
    <div
      ref={box}
      className={cn('relative h-full w-full touch-none overflow-hidden select-none', className)}
      style={{ cursor: 'zoom-in' }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
        const pts = [...pointers.current.values()]
        if (pts.length === 2) {
          gesture.current = {
            dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
            s: t.current.s,
            startX: e.clientX,
            startY: e.clientY,
            moved: true,
            multi: true,
          }
        } else if (pts.length === 1) {
          gesture.current = { dist: 0, s: t.current.s, startX: e.clientX, startY: e.clientY, moved: false, multi: false }
        }
      }}
      onPointerMove={(e) => {
        const prev = pointers.current.get(e.pointerId)
        if (!prev || !gesture.current) return
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
        const pts = [...pointers.current.values()]
        if (pts.length === 2 && gesture.current.dist > 0) {
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
          const { px, py } = local((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2)
          zoomTo(gesture.current.s * (dist / gesture.current.dist), px, py)
          return
        }
        if (Math.hypot(e.clientX - gesture.current.startX, e.clientY - gesture.current.startY) > 6) gesture.current.moved = true
        if (t.current.s > 1) {
          t.current.x += e.clientX - prev.x
          t.current.y += e.clientY - prev.y
          apply()
          e.currentTarget.style.cursor = 'grabbing'
        }
      }}
      onPointerUp={(e) => {
        pointers.current.delete(e.pointerId)
        e.currentTarget.style.cursor = t.current.s > 1 ? 'grab' : 'zoom-in'
        const g = gesture.current
        if (!g || pointers.current.size > 0) return
        gesture.current = null
        if (g.multi) return
        const dx = e.clientX - g.startX
        const dy = e.clientY - g.startY
        // Swipe to navigate, only when fitted.
        if (t.current.s <= 1.01 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
          onSwipe?.(dx < 0 ? 1 : -1)
          return
        }
        if (g.moved) return
        // Tap: double tap/click toggles zoom at that point.
        const now = performance.now()
        const near = Math.hypot(e.clientX - lastTap.current.x, e.clientY - lastTap.current.y) < 30
        if (now - lastTap.current.time < 320 && near) {
          lastTap.current.time = 0
          toggleAt(e.clientX, e.clientY)
        } else {
          lastTap.current = { time: now, x: e.clientX, y: e.clientY }
        }
      }}
      onPointerCancel={(e) => {
        pointers.current.delete(e.pointerId)
        gesture.current = null
      }}
    >
      {/* No will-change: it would freeze the raster at 1× and blur the zoomed image. */}
      <div ref={layer} data-zoom-layer className="h-full w-full origin-center">
        {children(bucket)}
      </div>
    </div>
  )
}
