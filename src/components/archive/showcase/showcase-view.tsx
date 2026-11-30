import type { Post } from '@/payload-types'
import {
  formatArchiveDate,
  formatPostMetaDate,
  getPostCategory,
  getPostExcerpt,
  getShowcaseImagesFromPost,
} from '@/utilities/archive'
import { PostMetadata, PostNavigation } from '@/components/archive/post-view/post-metadata'
import { PostSiteFooter } from '@/components/archive/post-view/post-site-footer'

import { ShowcaseLayout } from './showcase-layout'

type ShowcaseViewProps = {
  adjacent: {
    prev: { slug: string; title: string } | null
    next: { slug: string; title: string } | null
  }
  post: Post
}

export function ShowcaseView({ adjacent, post }: ShowcaseViewProps) {
  const images = getShowcaseImagesFromPost(post)

  const publishedAt = post.publishedAt ?? post.createdAt
  const date = formatPostMetaDate(publishedAt)
  const title = post.title?.trim() || formatArchiveDate(publishedAt)
  const intro = getPostExcerpt(post, 240)
  const label = getPostCategory(post)

  return (
    <ShowcaseLayout
      date={date}
      dateTime={publishedAt}
      footer={
        <>
          <PostMetadata post={post} />
          <PostNavigation next={adjacent.next} prev={adjacent.prev} />
          <PostSiteFooter />
        </>
      }
      images={images}
      intro={intro || undefined}
      label={label}
      title={title}
    />
  )
}
