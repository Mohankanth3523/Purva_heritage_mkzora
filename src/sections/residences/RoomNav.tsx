import { useEffect, useState, type MouseEvent } from 'react'
import { useLenis } from '@/app/providers/lenis-context'
import { cn } from '@/lib/cn'
import { prefersReducedMotion } from '@/lib/env'

interface RoomNavProps {
  items: { id: string; label: string }[]
}

/**
 * Sticky chapter index under the header. Highlights the room in view and
 * scrolls smoothly to a room on click (plain anchors without JS).
 */
export function RoomNav({ items }: RoomNavProps) {
  const [active, setActive] = useState(items[0]?.id)
  const lenis = useLenis()

  useEffect(() => {
    const sections = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [items])

  const onClick = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id)
    if (!target) return
    e.preventDefault()
    const offset = -(72 + 52)
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 })
    else target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    history.replaceState(null, '', `#${id}`)
  }

  return (
    <nav
      aria-label="Rooms"
      className="sticky top-[var(--spacing-nav)] z-40 border-b border-ivory-50/10 bg-charcoal-900/95 text-ivory-50 backdrop-blur-sm"
    >
      <ol className="mx-auto flex h-13 max-w-site items-center gap-7 overflow-x-auto px-6 [scrollbar-width:none] md:px-12 xl:justify-between xl:gap-0 xl:px-30">
        {items.map((item, i) => {
          const current = item.id === active
          return (
            <li key={item.id} className="shrink-0">
              <a
                href={`#${item.id}`}
                onClick={(e) => onClick(e, item.id)}
                aria-current={current ? 'true' : undefined}
                className={cn(
                  'label relative flex items-center gap-2 py-4 transition-colors duration-300',
                  current ? 'text-ivory-50' : 'text-stone-300/70 hover:text-ivory-50',
                )}
              >
                <span className="text-gold-400">{String(i + 1).padStart(2, '0')}</span>
                {item.label}
                <span
                  aria-hidden
                  className={cn(
                    'absolute inset-x-0 bottom-0 h-px origin-left bg-gold-400 transition-transform duration-500',
                    current ? 'scale-x-100' : 'scale-x-0',
                  )}
                />
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
