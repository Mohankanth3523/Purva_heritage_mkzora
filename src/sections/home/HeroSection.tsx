import { m, type Variants } from 'framer-motion'
import { useRef } from 'react'
import { useLenis } from '@/app/providers/lenis-context'
import { ResponsiveImage } from '@/components/media'
import { Button } from '@/components/ui'
import { legal, project } from '@/content/project'
import { useIntroDone } from '@/lib/intro'
import { hasFinePointer, prefersReducedMotion } from '@/lib/env'
import { gsap, useGSAP } from '@/lib/gsap'
import { ease } from '@/lib/motion'
import towerDusk from '@/assets/renders/tower-dusk.jpg?preset=hero'
import { ScrollCue } from './hero/ScrollCue'
import { SplitReveal } from './hero/SplitReveal'

/** Id of the chapter "Explore the project" scrolls to. */
const NEXT_CHAPTER_ID = 'manifesto'

/*
 * Intro choreography (seconds from the loader lifting):
 *   0.0  veil lifts, render settles from 1.12 → 1.04 scale   (2.4s)
 *   0.6  gold rule draws
 *   0.7  P-U-R-V-A rises letter by letter
 *   1.1  H-E-R-I-T-A-G-E rises
 *   1.7  tagline, facts, CTAs
 *   2.3  scroll cue, caption, RERA line
 * Scroll (GSAP, scrubbed): render drifts down + scales (desktop only);
 * copy lifts and fades; veil deepens into the next chapter.
 */

const fadeUp = (delay: number): Variants => ({
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.9, delay, ease: ease.cinematic } },
})

const fadeIn = (delay: number): Variants => ({
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 1.2, delay, ease: ease.soft } },
})

export function HeroSection() {
  const root = useRef<HTMLElement>(null)
  const media = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const dusk = useRef<HTMLDivElement>(null)
  // Starts when the loader lifts (which itself waits for the webfonts).
  const introDone = useIntroDone()
  const lenis = useLenis()
  const state = introDone ? 'visible' : 'hidden'

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const trigger = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }

      // Parallax on the render: desktop pointers only (design plan, Motion rules).
      if (hasFinePointer()) {
        gsap.to(media.current, { yPercent: 18, scale: 1.08, ease: 'none', scrollTrigger: trigger })
      }
      // Copy lifts away and fades in the first ~60% of the hero's exit.
      gsap.to(copy.current, {
        yPercent: -12,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { ...trigger, end: '60% top' },
      })
      // Deepen to charcoal so the hand-off to the next chapter is seamless.
      gsap.to(dusk.current, { opacity: 0.85, ease: 'none', scrollTrigger: trigger })
    },
    { scope: root },
  )

  const explore = () => {
    const target = document.getElementById(NEXT_CHAPTER_ID)
    if (!target) return
    if (lenis) lenis.scrollTo(target, { duration: 1.6 })
    else target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  return (
    <m.section
      ref={root}
      id="hero"
      data-tone="dark"
      aria-labelledby="hero-title"
      initial="hidden"
      animate={state}
      className="relative isolate flex h-svh min-h-[40rem] w-full overflow-hidden bg-charcoal-900 text-ivory-50"
    >
      {/* ── Render ─────────────────────────────────────────────── */}
      <div ref={media} className="absolute inset-0 -z-20 origin-[35%_20%] will-change-transform">
        <m.div
          className="h-full w-full origin-[35%_20%]"
          variants={{
            hidden: { scale: 1.12 },
            visible: { scale: 1.04, transition: { duration: 2.4, ease: ease.cinematic } },
          }}
        >
          <ResponsiveImage
            picture={towerDusk}
            alt="Purva Heritage tower at dusk on Hosur Road, beside Kudlu Gate Metro Station"
            /* Cover-cropped: on portrait screens the 1.41:1 render is sized by height. */
            sizes="(max-aspect-ratio: 7/5) 146svh, 100vw"
            priority
            className="h-full w-full"
            /* Keeps the tower in frame from 9:19 phones to 21:9 monitors. */
            imgClassName="object-[30%_42%] md:object-[34%_30%] xl:object-[40%_22%]"
          />
        </m.div>
      </div>

      {/* ── Legibility scrims (charcoal only, no colour gradients) ── */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {/* Top: navigation */}
        <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-charcoal-900/70 to-transparent" />
        {/* Desktop: the copy column on the right, over the render's dark sky */}
        <div className="absolute inset-y-0 right-0 hidden w-[62%] bg-linear-to-l from-charcoal-900/85 via-charcoal-900/45 to-transparent xl:block" />
        {/* Mobile/tablet: copy sits low over the landscape */}
        <div className="absolute inset-x-0 bottom-0 h-[82%] bg-linear-to-t from-charcoal-900 via-charcoal-900/75 via-55% to-transparent xl:h-[38%] xl:from-charcoal-900/80 xl:via-charcoal-900/20" />
        {/* Scroll-linked dusk */}
        <div ref={dusk} className="absolute inset-0 bg-charcoal-900 opacity-0" />
      </div>

      {/* Intro veil: lifts once fonts are ready. Removed by <noscript> rule. */}
      <m.div
        aria-hidden
        data-intro-veil
        className="pointer-events-none absolute inset-0 z-10 bg-charcoal-900"
        variants={{
          hidden: { opacity: 1 },
          visible: { opacity: 0, transition: { duration: 1.6, ease: ease.soft } },
        }}
      />

      {/* ── Copy ───────────────────────────────────────────────── */}
      <div
        ref={copy}
        className="relative mx-auto flex w-full max-w-site flex-col justify-end px-6 pt-nav pb-44 md:px-12 md:pb-52 xl:justify-center xl:px-30 xl:pb-16"
      >
        <div className="xl:ml-auto xl:w-[46%]">
          <m.p variants={fadeUp(0.2)} data-reveal className="label text-gold-400">
            {project.addressLine.replace('On ', '')} · {project.city}
          </m.p>

          <m.span
            aria-hidden
            data-reveal
            className="mt-6 block h-px w-24 origin-left bg-gold-400 md:mt-8"
            variants={{
              hidden: { scaleX: 0 },
              visible: { scaleX: 1, transition: { duration: 1.1, delay: 0.6, ease: ease.cinematic } },
            }}
          />

          {/* Wordmark-style title: serif PURVA over wide-tracked HERITAGE. */}
          <h1 id="hero-title" aria-label={project.name} className="mt-6 md:mt-8">
            <SplitReveal
              text="PURVA"
              delay={0.7}
              step={0.06}
              className="font-display text-[clamp(4.25rem,1.4rem+12vw,10.5rem)] leading-[0.86] font-light tracking-[0.04em]"
            />
            <SplitReveal
              text="HERITAGE"
              delay={1.1}
              step={0.04}
              className="mt-3 font-sans text-[clamp(1.05rem,0.55rem+2.1vw,2.35rem)] leading-none font-light tracking-[0.52em] md:mt-5"
            />
          </h1>

          <m.p
            variants={fadeUp(1.7)}
            data-reveal
            className="mt-8 font-display text-h3 font-light text-ivory-50/90 italic md:mt-10"
          >
            {project.tagline}
          </m.p>

          <m.ul
            variants={fadeUp(1.85)}
            data-reveal
            aria-label="Key facts"
            className="label mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-stone-300"
          >
            <li>148 Residences</li>
            <li aria-hidden className="h-3 w-px bg-gold-400/60" />
            <li>2 &amp; 3 BHK</li>
            <li aria-hidden className="h-3 w-px bg-gold-400/60" />
            <li>G+19 Tower</li>
          </m.ul>

          <m.div
            variants={fadeUp(2)}
            data-reveal
            className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 md:mt-12"
          >
            <Button onClick={explore} className="sm:min-w-60">
              Explore the project
            </Button>
            <Button to="/enquire" variant="secondary" className="sm:min-w-48">
              Enquire now
            </Button>
          </m.div>
        </div>
      </div>

      {/* ── Footer strip: caption · scroll cue · RERA ─────────────── */}
      {/* Sits above the mobile Call/Enquire bar (3.5rem) below xl. */}
      <m.div
        variants={fadeIn(2.3)}
        data-reveal
        className="absolute inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] xl:bottom-0"
      >
        <div className="relative mx-auto flex max-w-site items-end justify-between px-6 pb-5 text-[0.6875rem] tracking-wide text-stone-300 md:px-12 xl:px-30 xl:pb-7">
          <p className="flex flex-col gap-1">
            <span>{legal.artisticImpression}</span>
            <span className="md:hidden">RERA: {project.rera.number}</span>
          </p>
          <ScrollCue onClick={explore} className="md:absolute md:bottom-5 md:left-1/2 md:-translate-x-1/2 xl:bottom-7" />
          <p className="hidden md:block">RERA: {project.rera.number}</p>
        </div>
      </m.div>
    </m.section>
  )
}
