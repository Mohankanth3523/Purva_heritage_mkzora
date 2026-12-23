import { useSyncExternalStore } from 'react'

/**
 * "Intro done": set once by the <Loader /> when it lifts (or immediately when
 * it is skipped). Entrance choreography (hero, header, floating button) waits
 * for it, so nothing animates underneath the loader. Also mirrored as the
 * `ph-ready` class on <html> for CSS-driven entrances.
 */
let ready = false
const listeners = new Set<() => void>()

export function markIntroDone() {
  if (ready) return
  ready = true
  document.documentElement.classList.add('ph-ready')
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** False on the server and until the loader lifts. */
export function useIntroDone() {
  return useSyncExternalStore(
    subscribe,
    () => ready,
    () => false,
  )
}
