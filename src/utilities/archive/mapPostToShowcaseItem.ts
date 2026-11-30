import type { Post } from '@/payload-types'
import type { CardVariant, ShowcaseItem } from '@/types/archive'
import { getVariantByIndex } from '@/components/archive/ui/card/card-variants'

import { formatArchiveDate } from './formatArchiveDate'
import { getPostExcerpt } from './getPostExcerpt'
import { getShowcaseImagesFromPost } from './getShowcaseImagesFromPost'

export type ShowcasePostData = Pick<
  Post,
  | 'id'
  | 'title'
  | 'slug'
  | 'showcaseImages'
  | 'privateShowcaseImages'
  | 'galleryImages'
  | 'privateGalleryImages'
  | 'heroImage'
  | 'privateHeroImage'
  | 'content'
  | 'meta'
  | 'PostType'
  | 'publishedAt'
  | 'createdAt'
>

type MapOptions = {
  index?: number
  variant?: CardVariant
}

/** PostType showcase: portada + secuencia completa de fotos. */
export function mapPostToShowcaseItem(
  post: ShowcasePostData,
  options: MapOptions = {},
): ShowcaseItem | null {
  const images = getShowcaseImagesFromPost(post, { preferredSize: 'thumbnail' })

  if (images.length === 0) return null

  const date = formatArchiveDate(post.publishedAt ?? post.createdAt)

  return {
    id: String(post.id),
    type: 'showcase',
    date,
    variant: getVariantByIndex(options.index ?? 0, options.variant),
    href: post.slug ? `/${post.slug}` : undefined,
    title: post.title?.trim() || date,
    content: getPostExcerpt(post, 120) || undefined,
    images,
  }
}
