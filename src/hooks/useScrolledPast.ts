import { useEffect, useState } from 'react'

/** True once the page has scrolled more than `offset` px (nav state). */
export function useScrolledPast(offset = 80) {
  const [past, setPast] = useState(false)
  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > offset)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [offset])
  return past
}
