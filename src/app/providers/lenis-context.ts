import type Lenis from 'lenis'
import { createContext, useContext } from 'react'

export const LenisContext = createContext<Lenis | null>(null)

/** Access the Lenis instance (null on touch / reduced motion / server). */
export const useLenis = () => useContext(LenisContext)
