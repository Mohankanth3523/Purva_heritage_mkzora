/** Output of vite-imagetools with `as=picture` (see `preset` in vite.config.ts). */
export interface Picture {
  sources: Record<string, string>
  img: { src: string; w: number; h: number }
}
