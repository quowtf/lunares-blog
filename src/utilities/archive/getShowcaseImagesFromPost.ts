import type { Post } from '@/payload-types'
import type { ImageAsset } from '@/types/archive'
import type { MediaValue } from '@/utilities/media/mediaValue'

import { getPostGalleryMedia, getPostHeroMedia, getShowcaseMedia } from './getPostHeroMedia'
import { mediaToImageAsset } from './mediaToImageAsset'

type ShowcasePostData = Pick<
  Post,
  | 'showcaseImages'
  | 'privateShowcaseImages'
  | 'galleryImages'
  | 'privateGalleryImages'
  | 'heroImage'
  | 'privateHeroImage'
  | 'meta'
>

type ShowcaseImagesOptions = {
  /** Maximum number of photos to return. Defaults to the whole sequence. */
  limit?: number
  /** Prefer a specific imageSize (for example `thumbnail` on archive cards). */
  preferredSize?: string
  /** Use hero/gallery/meta images if the showcase sequence is empty. */
  includeFallbacks?: boolean
}

function pushUniqueImage(images: ImageAsset[], media: MediaValue, preferredSize?: string) {
  const asset = mediaToImageAsset(media, { preferredSize })
  if (!asset) return

  const exists = images.some((image) => image.src === asset.src)
  if (!exists) images.push(asset)
}

/**
 * Showcase posts use an ordered photo sequence. The first photo is the cover;
 * every following photo is part of the essay. Archived posts read the private
 * copies first, then fall back to the public sequence.
 */
export function getShowcaseImagesFromPost(
  post: ShowcasePostData,
  {
    limit = Number.POSITIVE_INFINITY,
    preferredSize,
    includeFallbacks = true,
  }: ShowcaseImagesOptions = {},
): ImageAsset[] {
  const images: ImageAsset[] = []

  for (const media of getShowcaseMedia(post)) {
    pushUniqueImage(images, media, preferredSize)
    if (images.length >= limit) break
  }

  if (images.length === 0 && includeFallbacks) {
    pushUniqueImage(images, getPostHeroMedia(post), preferredSize)

    for (const media of getPostGalleryMedia(post)) {
      pushUniqueImage(images, media, preferredSize)
      if (images.length >= limit) break
    }
  }

  if (images.length === 0) {
    pushUniqueImage(images, post.meta?.image ?? null, preferredSize)
  }

  return images.slice(0, limit)
}
