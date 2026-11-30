import type { ImageAsset } from '@/types/archive'
import { ImagePanel } from '@/components/archive/ui'
import { cn } from '@/utilities/ui'

type IndexedImage = {
  image: ImageAsset
  index: number
}

type PhotoGroup = { kind: 'single'; item: IndexedImage } | { kind: 'pair'; items: IndexedImage[] }

type ShowcaseGalleryProps = {
  images: ImageAsset[]
  title: string
  className?: string
}

function isPortrait(image: ImageAsset): boolean {
  return image.width != null && image.height != null && image.height > image.width
}

function aspectRatio(image: ImageAsset): number | null {
  if (image.width == null || image.height == null || image.height === 0) return null
  return image.width / image.height
}

function canPair(first: ImageAsset, second: ImageAsset): boolean {
  const firstRatio = aspectRatio(first)
  const secondRatio = aspectRatio(second)

  // Unknown dimensions: let the natural layout decide.
  if (firstRatio == null || secondRatio == null) return true

  // Pair only photos with a similar shape so a landscape never leaves a tall
  // empty gap next to a portrait.
  return Math.abs(firstRatio - secondRatio) <= 0.35
}

function buildGroups(images: IndexedImage[]): PhotoGroup[] {
  const groups: PhotoGroup[] = []
  let index = 0

  while (index < images.length) {
    const current = images[index]!
    const next = images[index + 1]

    if (next && canPair(current.image, next.image)) {
      groups.push({ kind: 'pair', items: [current, next] })
      index += 2
    } else {
      groups.push({ kind: 'single', item: current })
      index += 1
    }
  }

  return groups
}

function PhotoCaption({ image, index }: { image: ImageAsset; index: number }) {
  const caption = image.alt?.trim()
  if (!caption) return null

  return (
    <figcaption className="mt-3 flex items-start gap-3 text-[0.6875rem] leading-5 text-muted-foreground">
      <span className="font-mono tabular-nums">{String(index + 1).padStart(2, '0')}</span>
      <span>{caption}</span>
    </figcaption>
  )
}

function SinglePhoto({
  item,
  images,
  title,
}: {
  item: IndexedImage
  images: ImageAsset[]
  title: string
}) {
  return (
    <figure className={cn('w-full', isPortrait(item.image) && 'mx-auto max-w-[720px]')}>
      <ImagePanel
        className="rounded-2xl"
        image={item.image}
        lightbox={{ caption: title, images, index: item.index }}
        sizes="(min-width: 1024px) 1100px, 100vw"
        variant="natural"
      />
      <PhotoCaption image={item.image} index={item.index} />
    </figure>
  )
}

function PairPhoto({
  items,
  images,
  title,
}: {
  items: IndexedImage[]
  images: ImageAsset[]
  title: string
}) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 sm:gap-5">
      {items.map(({ image, index }) => (
        <figure className="min-w-0" key={`${image.src ?? image.alt}-${index}`}>
          <ImagePanel
            className="rounded-2xl"
            image={image}
            lightbox={{ caption: title, images, index }}
            sizes="(min-width: 1024px) 540px, 100vw"
            variant="natural"
          />
          <PhotoCaption image={image} index={index} />
        </figure>
      ))}
    </div>
  )
}

/**
 * Editorial photo sequence: a wide opening frame, then two-up pairs when the
 * next photo has a similar shape, otherwise a full-width single. Photos keep
 * their natural ratio so the lightbox and the page show the same composition.
 */
export function ShowcaseGallery({ images, title, className }: ShowcaseGalleryProps) {
  if (images.length === 0) return null

  const [hero, ...rest] = images
  if (!hero) return null

  const groups = buildGroups(rest.map((image, index) => ({ image, index: index + 1 })))

  return (
    <div className={cn('flex flex-col gap-6 sm:gap-8 lg:gap-12', className)}>
      <figure>
        <ImagePanel
          className="rounded-2xl"
          image={hero}
          lightbox={{ caption: title, images, index: 0 }}
          priority
          sizes="(min-width: 1024px) 1100px, 100vw"
          variant="wide"
        />
        <PhotoCaption image={hero} index={0} />
      </figure>

      {groups.map((group, groupIndex) =>
        group.kind === 'pair' ? (
          <PairPhoto images={images} items={group.items} key={`pair-${groupIndex}`} title={title} />
        ) : (
          <SinglePhoto
            images={images}
            item={group.item}
            key={`single-${groupIndex}`}
            title={title}
          />
        ),
      )}
    </div>
  )
}
