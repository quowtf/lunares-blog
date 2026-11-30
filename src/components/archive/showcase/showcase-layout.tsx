import type { ReactNode } from 'react'

import type { ImageAsset } from '@/types/archive'
import { PostHeader } from '@/components/archive/post-view/post-header'

import { ShowcaseGallery } from './showcase-gallery'

type ShowcaseLayoutProps = {
  title: string
  date: string
  dateTime?: string
  label?: string | null
  intro?: string
  images: ImageAsset[]
  footer?: ReactNode
}

export function ShowcaseLayout({
  title,
  date,
  dateTime,
  label,
  intro,
  images,
  footer,
}: ShowcaseLayoutProps) {
  return (
    <>
      <PostHeader
        showcase={{
          title,
          date,
          dateTime,
          location: label,
        }}
      />

      <article className="min-h-screen bg-background text-foreground">
        <div className="mx-auto max-w-[1600px] px-4 pb-12 pt-24 sm:px-6 sm:pt-28 lg:pb-8 lg:pl-[140px] lg:pr-10 lg:pt-[120px]">
          <div className="mx-auto w-full max-w-[1120px]">
            <header className="mx-auto max-w-[860px] space-y-6 sm:space-y-8 lg:space-y-10">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-center text-[0.6875rem] font-medium uppercase tracking-[0.1em] text-muted-foreground sm:gap-x-4 sm:text-xs">
                <time dateTime={dateTime}>{date}</time>
                {label ? (
                  <>
                    <span aria-hidden="true">&middot;</span>
                    <span>{label}</span>
                  </>
                ) : null}
              </div>

              <h1
                className="mx-auto w-[88%] max-w-[680px] text-center font-display text-[clamp(2.25rem,8vw,5.5rem)] font-light leading-[0.95] tracking-tight text-foreground"
                id="showcase-title"
              >
                {title}
              </h1>

              {intro ? (
                <p className="mx-auto w-[94%] max-w-[840px] text-justify font-prose text-lg leading-8 text-muted-foreground sm:text-xl">
                  {intro}
                </p>
              ) : null}
            </header>

            <div className="mt-10 sm:mt-14 lg:mt-20">
              <ShowcaseGallery images={images} title={title} />
            </div>

            {footer ? <div className="mt-20 max-w-[720px] lg:mt-32">{footer}</div> : null}
          </div>
        </div>
      </article>
    </>
  )
}
