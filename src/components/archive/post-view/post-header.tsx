'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import { ArchiveSearch } from '@/components/archive/hero/archive-search'
import { useTheme } from '@/providers/Theme'
import { cn } from '@/utilities/ui'

type PostHeaderShowcase = {
  title: string
  date: string
  dateTime?: string
  location?: string | null
}

type PostHeaderProps = {
  showcase?: PostHeaderShowcase
}

function PostThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <span className={cn('text-xs text-muted-foreground', className)}>Theme</span>
  }

  const isDark = theme === 'dark'

  return (
    <button
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      className={cn('text-xs text-muted-foreground transition hover:text-foreground', className)}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      type="button"
    >
      {isDark ? 'Light' : 'Dark'}
    </button>
  )
}

export function PostHeader({ showcase }: PostHeaderProps) {
  const [showTitle, setShowTitle] = useState(false)
  const headerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!showcase?.title) return

    const title = document.getElementById('showcase-title')
    if (!title || typeof IntersectionObserver === 'undefined') return

    const headerHeight = headerRef.current?.offsetHeight ?? 72
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setShowTitle(!entry.isIntersecting)
      },
      { rootMargin: `-${headerHeight}px 0px 0px 0px`, threshold: 0 },
    )

    observer.observe(title)

    return () => observer.disconnect()
  }, [showcase?.title])

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 h-14 border-b border-border bg-background/90 backdrop-blur-md sm:h-[72px]"
      ref={headerRef}
    >
      <div className="mx-auto grid h-full max-w-[1600px] grid-cols-[minmax(0,1fr)_minmax(0,auto)_minmax(0,1fr)] items-center gap-4 px-4 sm:px-6">
        <Link
          className="justify-self-start font-display text-lg tracking-tight text-foreground transition hover:text-muted-foreground sm:text-xl lg:ml-[116px]"
          href="/"
        >
          Lunares
        </Link>

        {showcase ? (
          <div
            aria-hidden={!showTitle}
            className={cn(
              'flex min-w-0 items-center justify-center gap-2 overflow-hidden transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none sm:gap-3',
              showTitle ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0',
            )}
          >
            <time
              className="hidden shrink-0 text-[0.65rem] font-medium uppercase tracking-[0.12em] text-muted-foreground xl:inline"
              dateTime={showcase.dateTime}
            >
              {showcase.date}
            </time>
            <span className="min-w-0 truncate font-display px-4 text-[1.75rem] font-light leading-none tracking-tight text-foreground sm:text-[2.5rem] lg:text-[4rem]">
              {showcase.title}
            </span>
            {showcase.location ? (
              <>
                <span className="hidden max-w-[200px] shrink-0 truncate text-[0.65rem] font-medium uppercase tracking-[0.12em] text-muted-foreground xl:inline">
                  {showcase.location}
                </span>
              </>
            ) : null}
          </div>
        ) : (
          <div />
        )}

        <nav className="flex items-center justify-self-end gap-3 sm:gap-5 lg:mr-4 lg:gap-8">
          <ArchiveSearch className="hidden w-40 sm:block lg:w-44 [&_input]:h-9 [&_input]:text-xs" />
          <Link
            className="text-xs text-muted-foreground transition hover:text-foreground sm:hidden"
            href="/search"
          >
            Search
          </Link>
          {/* <button
            aria-label="Bookmarks"
            className="text-muted-foreground transition hover:text-foreground"
            type="button"
          >
            <BookmarkIcon className="h-4 w-4" />
          </button>
          <span className="hidden text-xs text-muted-foreground md:inline">Bookmarks</span> */}
          <PostThemeToggle />
        </nav>
      </div>
    </header>
  )
}
