import Link from 'next/link'

import type { CardVariant, ShowcaseItem } from '@/types/archive'
import { Card, ImagePanel, Meta } from '@/components/archive/ui'

type ShowcaseCardProps = {
  item: ShowcaseItem
  priority?: boolean
}

const imageFadeByVariant: Record<CardVariant, string> = {
  default: 'from-card via-card/70',
  muted: 'from-muted via-muted/70',
  sepia: 'from-secondary via-secondary/70',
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

export function ShowcaseCard({ item, priority = false }: ShowcaseCardProps) {
  const cover = item.images[0]

  if (!cover) return null

  const fade = imageFadeByVariant[item.variant ?? 'default']

  return (
    <Card className="overflow-hidden p-0" variant={item.variant}>
      <div className="p-5">
        <h2 className="text-center font-serif text-2xl leading-[1.05] tracking-tight text-foreground">
          {item.href ? (
            <Link className="transition hover:text-muted-foreground" href={item.href}>
              {item.title}
            </Link>
          ) : (
            item.title
          )}
        </h2>
      </div>

      <div className="relative bg-muted/30">
        <ImagePanel
          image={cover}
          lightbox={{ caption: item.title, images: item.images, index: 0 }}
          priority={priority}
          sizes="(min-width: 1024px) 320px, 100vw"
          variant="wide"
        />

        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b via-30% to-card/0 ${fade}`}
        />

        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t via-30% to-card/0 ${fade}`}
        />
      </div>

      <div className="space-y-4 p-5">
        {item.content ? (
          <p className="text-justify text-sm leading-6 text-muted-foreground">{item.content}</p>
        ) : null}

        <footer className="flex items-center justify-between gap-4">
          <Meta>{item.date}</Meta>

          {item.href ? (
            <Link
              className="inline-flex items-center gap-2 text-sm text-foreground transition hover:text-muted-foreground"
              href={item.href}
            >
              Ver fotos
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </footer>
      </div>
    </Card>
  )
}
