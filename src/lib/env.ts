/** True in the browser, false during build-time prerendering. */
export const isBrowser = typeof window !== 'undefined'

export function prefersReducedMotion(): boolean {
  return isBrowser && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Fine pointer + hover = mouse/trackpad. Used to gate desktop-only effects. */
export function hasFinePointer(): boolean {
  return isBrowser && window.matchMedia('(hover: hover) and (pointer: fine)').matches
}
