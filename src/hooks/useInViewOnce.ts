import { useEffect, useRef, useState } from 'react'

/**
 * Becomes true once the element is within `rootMargin` of the viewport and
 * stays true. Used to defer heavy media (video, maps, 3D) until needed.
 */
export function useInViewOnce<T extends Element>(rootMargin = '200px') {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || inView) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true)
          io.disconnect()
        }
      },
      { rootMargin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [inView, rootMargin])

  return { ref, inView }
}
