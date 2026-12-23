import { useEffect, useRef } from 'react'

/**
 * Gold hairline along the bottom of the header showing how far down the page
 * the reader is. Written straight to the DOM in a rAF, so scrolling never
 * re-renders React. Works with Lenis, which scrolls the window.
 */
export function ScrollProgress({ className }: { className?: string }) {
  const bar = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <span aria-hidden className={className}>
      <span ref={bar} className="block h-full origin-left scale-x-0 bg-gold-400" />
    </span>
  )
}
