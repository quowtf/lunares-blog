import Link from 'next/link'

import type { Post } from '@/payload-types'

import { CafeCard } from '@/components/archive/cards/cafe-card'
import { GalleryCard } from '@/components/archive/cards/gallery-card'
import { ImageCard } from '@/components/archive/cards/image-card'
import { RodadaCard } from '@/components/archive/cards/rodada-card'
import { ShowcaseCard } from '@/components/archive/cards/showcase-card'
import { SlidesCard } from '@/components/archive/cards/slides-card'
import { ThoughtQuoteCard } from '@/components/archive/cards/thought-quote-card'
import { Media } from '@/components/Media'
import { formatArchiveDate } from '@/utilities/archive/formatArchiveDate'
import { getPostCategory } from '@/utilities/archive/getPostCategory'
import { getPostExcerpt } from '@/utilities/archive/getPostExcerpt'
import { getPostHeroMedia } from '@/utilities/archive/getPostHeroMedia'
import { getReadingTimeLabel } from '@/utilities/archive/getReadingTime'
import { mapPostToCafeItem, type CafePostData } from '@/utilities/archive/mapPostToCafeItem'
import {
  mapPostToGalleryItem,
  mapPostToSlidesItem,
  type GalleryPostData,
} from '@/utilities/archive/mapPostToGalleryItem'
import { mapPostToImageItem, type ImagePostData } from '@/utilities/archive/mapPostToImageItem'
import { mapPostToRodadaItem, type RodadaPostData } from '@/utilities/archive/mapPostToRodadaItem'
import {
  mapPostToShowcaseItem,
  type ShowcasePostData,
} from '@/utilities/archive/mapPostToShowcaseItem'
import { archivePostSelect } from '@/utilities/archive/postSelect'
import {
  getVariantByIndex,
  cardBase,
  cardVariants,
} from '@/components/archive/ui/card/card-variants'
import { cn } from '@/utilities/ui'

export type ArchivePostData = Pick<Post, keyof typeof archivePostSelect>

type ArchivePostCardProps = {
  post: ArchivePostData
  index?: number
  priority?: boolean
}

function isPostType(post: ArchivePostData): boolean {
  return post.PostType === 'post' || post.PostType == null
}

function getPostHref(slug: string): string {
  return `/${slug}`
}

function getCategoryLabel(post: ArchivePostData): string {
  const category = getPostCategory(post)

  if (category) return category
  if (post.PostType) return post.PostType.charAt(0).toUpperCase() + post.PostType.slice(1)

  return 'Post'
}

function canRenderGallery(post: ArchivePostData): post is GalleryPostData & ArchivePostData {
  return (
    post.PostType === 'gallery' && post.id != null && Boolean(post.publishedAt ?? post.createdAt)
  )
}

function canRenderSlides(post: ArchivePostData): post is GalleryPostData & ArchivePostData {
  return (
    post.PostType === 'slides' && post.id != null && Boolean(post.publishedAt ?? post.createdAt)
  )
}

function canRenderShowcase(post: ArchivePostData): post is ShowcasePostData & ArchivePostData {
  return (
    post.PostType === 'showcase' && post.id != null && Boolean(post.publishedAt ?? post.createdAt)
  )
}

function canRenderImageCard(post: ArchivePostData): post is ImagePostData & ArchivePostData {
  return post.PostType === 'image' && post.id != null && Boolean(post.publishedAt ?? post.createdAt)
}

function canRenderThoughtQuote(post: ArchivePostData): boolean {
  return (
    (post.PostType === 'thought' || post.PostType === 'quote') &&
    post.id != null &&
    Boolean(post.publishedAt ?? post.createdAt)
  )
}

function canRenderCafe(post: ArchivePostData): post is CafePostData & ArchivePostData {
  return post.PostType === 'cafe' && post.id != null && Boolean(post.publishedAt ?? post.createdAt)
}

function canRenderRodada(post: ArchivePostData): post is RodadaPostData & ArchivePostData {
  return (
    post.PostType === 'rodada' && post.id != null && Boolean(post.publishedAt ?? post.createdAt)
  )
}

function BookmarkIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M7 4.75h10v14.5l-5-3.2-5 3.2V4.75Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  )
}

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M4 12h16m0 0-6-6m6 6-6 6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  )
}

function DefaultPostCard({ post, index = 0, priority = false }: ArchivePostCardProps) {
  const isPost = isPostType(post)
  const href = getPostHref(post.slug)
  const image = getPostHeroMedia(post) ?? post.meta?.image
  const label = getCategoryLabel(post)
  const date = formatArchiveDate(post.publishedAt ?? post.createdAt)
  const excerpt = getPostExcerpt(post)
  const readingTime = getReadingTimeLabel(excerpt)
  const variant = getVariantByIndex(index)

  const heroImage =
    image && typeof image === 'object' ? (
      <div className="relative overflow-hidden bg-gradient-to-br from-stone-200 via-stone-100 to-stone-300">
        <Media
          fill
          imgClassName="object-cover"
          pictureClassName="relative block aspect-[4/3] w-full"
          priority={priority}
          resource={image}
          size="(min-width: 1024px) 320px, 100vw"
        />
      </div>
    ) : null

  return (
    <article className={cn('overflow-hidden', cardBase, cardVariants[variant])}>
      {heroImage ? (
        isPost ? (
          <Link aria-label={post.title || undefined} className="block" href={href}>
            {heroImage}
          </Link>
        ) : (
          heroImage
        )
      ) : null}

      <div className="flex min-h-72 flex-col justify-between gap-8 p-5">
        <header className="flex items-start justify-between gap-6">
          <p className="text-[0.65rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {label}
          </p>
          <BookmarkIcon
            className={cn(
              'h-4 w-4 shrink-0',
              priority ? 'text-foreground' : 'text-muted-foreground',
            )}
          />
        </header>

        <div className="space-y-4">
          <div className="space-y-2">
            <h2 className="max-w-72 font-serif text-2xl leading-[1.05] tracking-tight text-foreground">
              {isPost ? (
                <Link className="transition hover:text-muted-foreground" href={href}>
                  {post.title}
                </Link>
              ) : (
                post.title
              )}
            </h2>
            <p className="text-xs leading-5 text-muted-foreground">
              {date}
              {readingTime ? (
                <>
                  &nbsp;&nbsp;&bull;&nbsp;&nbsp;
                  {readingTime}
                </>
              ) : null}
            </p>
          </div>

          {excerpt ? (
            <p className="max-w-72 text-sm leading-6 text-muted-foreground">{excerpt}</p>
          ) : null}
        </div>

        {isPost ? (
          <Link
            className="inline-flex w-fit items-center gap-2 text-sm text-foreground transition hover:text-muted-foreground"
            href={href}
          >
            Leer post
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        ) : null}
      </div>
    </article>
  )
}

export function ArchivePostCard({ post, index = 0, priority = false }: ArchivePostCardProps) {
  if (canRenderShowcase(post)) {
    const item = mapPostToShowcaseItem(post, { index })
    if (item) return <ShowcaseCard item={item} priority={priority} />
  }

  if (canRenderGallery(post)) {
    const item = mapPostToGalleryItem(post, { index })
    if (item) return <GalleryCard item={item} priority={priority} />
  }

  if (canRenderSlides(post)) {
    const item = mapPostToSlidesItem(post, { index })
    if (item) return <SlidesCard item={item} priority={priority} />
  }

  if (canRenderImageCard(post)) {
    const item = mapPostToImageItem(post, { index })
    if (item) return <ImageCard item={item} priority={priority} />
  }

  if (canRenderCafe(post)) {
    const item = mapPostToCafeItem(post, { index })
    if (item) return <CafeCard item={item} priority={priority} />
  }

  if (canRenderRodada(post)) {
    const item = mapPostToRodadaItem(post, { index })
    if (item) return <RodadaCard item={item} priority={priority} />
  }

  if (canRenderThoughtQuote(post)) {
    const body = getPostExcerpt(post)
    if (body) {
      return (
        <ThoughtQuoteCard
          body={body}
          date={formatArchiveDate(post.publishedAt ?? post.createdAt)}
          index={index}
          label={getCategoryLabel(post)}
          postId={post.id}
          priority={priority}
          title={post.title}
        />
      )
    }
  }

  return <DefaultPostCard index={index} post={post} priority={priority} />
}
