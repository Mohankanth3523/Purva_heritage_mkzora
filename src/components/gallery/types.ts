import type { Picture } from '@/types/picture'

interface BaseItem {
  id: string
  /** Short title shown in the caption, e.g. "Living & dining". */
  caption: string
  /** Provenance line, e.g. "Artistic impression" or "From the walk-through film". */
  credit: string
}

export interface ImageItem extends BaseItem {
  kind: 'image'
  picture: Picture
  alt: string
  /** object-position for the cropped (non-fullscreen) stage. */
  focus?: string
  /** Show whole image (plans) instead of cover-cropping. */
  contain?: boolean
}

export interface VideoItem extends BaseItem {
  kind: 'video'
  src: string
  /** Lighter encode for small screens (chosen when the viewer opens). */
  srcMobile?: string
  poster: string
  alt: string
  /** A film with sound and controls, rather than a silent looping clip. */
  film?: boolean
  /** Display length, e.g. "4:14". */
  duration?: string
}

export type GalleryItem = ImageItem | VideoItem
