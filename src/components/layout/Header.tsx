import { AnimatePresence, m, type Variants } from 'framer-motion'
import { Phone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useLenis } from '@/app/providers/lenis-context'
import { Button, WhatsAppIcon } from '@/components/ui'
import { contact, whatsappHref } from '@/content/contact'
import { primaryNav } from '@/content/navigation'
import { useScrolledPast } from '@/hooks/useScrolledPast'
import { cn } from '@/lib/cn'
import { ease } from '@/lib/motion'
import { ScrollProgress } from './ScrollProgress'
import { Wordmark } from './Wordmark'

/**
 * Fixed top bar. Transparent with ivory text over the home hero; solid
 * charcoal with a gold hairline after 80px of scroll and on inner pages.
 */
/** Ivory label; a gold hairline grows from the left on hover, focus and when current. */
const navLinkClass = (active: boolean) =>
  cn(
    'label relative py-2 transition-colors duration-300 hover:text-gold-400',
    'after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-gold-400 after:transition-transform after:duration-500 after:ease-[var(--ease-cinematic)]',
    'hover:after:scale-x-100 focus-visible:after:scale-x-100',
    active ? 'text-gold-400 after:scale-x-100' : 'after:scale-x-0',
  )

/* Mobile menu: the panel wipes down from the bar, then the links rise in turn. */
const panel: Variants = {
  closed: { clipPath: 'inset(0% 0% 100% 0%)', transition: { duration: 0.55, ease: ease.cinematic, when: 'afterChildren' } },
  open: {
    clipPath: 'inset(0% 0% 0% 0%)',
    transition: { duration: 0.8, ease: ease.cinematic, when: 'beforeChildren', staggerChildren: 0.06 },
  },
}
const item: Variants = {
  closed: { opacity: 0, y: 28, transition: { duration: 0.2 } },
  open: { opacity: 1, y: 0, transition: { duration: 0.8, ease: ease.cinematic } },
}

export function Header() {
  const { pathname } = useLocation()
  const scrolled = useScrolledPast(80)
  // The menu belongs to the page it was opened on, so navigating closes it
  // without an effect.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const setOpen = (next: boolean) => setOpenOn(next ? pathname : null)
  const lenis = useLenis()
  const overHero = pathname === '/' && !scrolled && !open
  // Play the entrance once, only when the visit starts on the home page
  // (same value on server and client, so hydration matches).
  const [introOnLoad] = useState(() => pathname === '/')

  // Lock scroll + close on Escape while the mobile menu is open.
  useEffect(() => {
    if (!open) return
    lenis?.stop()
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenOn(null)
    window.addEventListener('keydown', onKey)
    return () => {
      lenis?.start()
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open, lenis])

  return (
    <header
      data-tone="dark"
      className={cn(
        'fixed inset-x-0 top-0 z-50 border-b text-ivory-50 transition-[background-color,border-color] duration-700 ease-[var(--ease-soft)]',
        overHero ? 'border-transparent bg-transparent' : 'hairline bg-charcoal-900',
        introOnLoad && 'animate-nav-in',
      )}
    >
      <div
        className={cn(
          'mx-auto flex max-w-site items-center justify-between px-6 transition-[height] duration-700 ease-[var(--ease-cinematic)] md:px-12 xl:px-30',
          overHero ? 'h-nav xl:h-28' : 'h-nav',
        )}
      >
        <Link to="/" aria-label="Purva Heritage — home">
          <Wordmark />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-10 xl:flex">
          {primaryNav.map((item) =>
            // In-page anchors (e.g. /#developer) never show as "current".
            item.to.includes('#') ? (
              <Link key={item.to} to={item.to} className={navLinkClass(false)}>
                {item.label}
              </Link>
            ) : (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => navLinkClass(isActive)}>
                {item.label}
              </NavLink>
            ),
          )}
          {/* Direct call: icon at xl, the number itself once there is room. */}
          <a
            href={contact.telHref}
            aria-label={`Call ${contact.phone}`}
            className="label -mx-2 flex min-h-11 items-center gap-2 px-2 transition-colors duration-300 hover:text-gold-400"
          >
            <Phone aria-hidden size={16} strokeWidth={1.25} />
            <span className="hidden min-[90rem]:inline">{contact.phone}</span>
          </a>
          {/* Restrained outline over the hero (which has its own CTAs); solid gold once scrolled. */}
          <Button
            to="/enquire"
            variant={overHero ? 'secondary' : 'primary'}
            className={cn('min-h-10 px-6', overHero && 'border-ivory-50/60')}
          >
            Enquire
          </Button>
        </nav>

        {/* Two hairlines that cross into an X. */}
        <button
          type="button"
          className="group -mr-2 flex size-11 flex-col items-center justify-center gap-[7px] xl:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          <span
            aria-hidden
            className={cn(
              'block h-px w-6 bg-current transition-transform duration-500 ease-[var(--ease-cinematic)]',
              open && 'translate-y-[4px] rotate-45',
            )}
          />
          <span
            aria-hidden
            className={cn(
              'block h-px bg-current transition-[transform,width] duration-500 ease-[var(--ease-cinematic)]',
              open ? 'w-6 -translate-y-[4px] -rotate-45' : 'w-4 self-end mr-2.5 group-hover:w-6',
            )}
          />
        </button>
      </div>

      {/* Reading progress, once the bar is solid. */}
      <ScrollProgress
        className={cn(
          'absolute inset-x-0 -bottom-px block h-px overflow-hidden transition-opacity duration-500',
          overHero || open ? 'opacity-0' : 'opacity-100',
        )}
      />

      <AnimatePresence>
      {open && (
        <m.nav
          id="mobile-menu"
          aria-label="Mobile"
          variants={panel}
          initial="closed"
          animate="open"
          exit="closed"
          className="fixed inset-x-0 top-nav bottom-0 flex flex-col justify-between gap-10 overflow-y-auto bg-charcoal-900 px-6 pt-10 pb-28 md:px-12"
        >
          <ol className="flex flex-col gap-6">
            {primaryNav.map((nav, i) => (
              <m.li key={nav.to} variants={item} className="flex items-baseline gap-4">
                <span className="label text-gold-400">{String(i + 1).padStart(2, '0')}</span>
                <Link to={nav.to} className="font-display text-h1 transition-colors duration-300 hover:text-gold-400">
                  {nav.label}
                </Link>
              </m.li>
            ))}
          </ol>
          <m.div variants={item} className="hairline flex flex-col gap-6 border-t pt-8">
            <a href={contact.telHref} className="font-display text-h2 font-light">
              <span className="label block text-gold-400">Call</span>
              {contact.phone}
            </a>
            <div className="grid grid-cols-2 gap-3">
              <Button
                href={whatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                icon={<WhatsAppIcon className="size-4" />}
              >
                WhatsApp
              </Button>
              <Button to="/enquire">Enquire</Button>
            </div>
          </m.div>
        </m.nav>
      )}
      </AnimatePresence>
    </header>
  )
}
