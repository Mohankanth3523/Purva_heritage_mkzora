/**
 * Single place where GSAP plugins are registered. Import gsap / ScrollTrigger
 * from here, never from 'gsap' directly, so registration always happens.
 */
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { isBrowser } from './env'

if (isBrowser) {
  gsap.registerPlugin(ScrollTrigger, useGSAP)
  gsap.defaults({ ease: 'power3.out', duration: 0.8 })
}

export { gsap, ScrollTrigger, useGSAP }
