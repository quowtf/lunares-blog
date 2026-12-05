'use client'

import { useState } from 'react'

import type { StatTone } from '../types'
import MinigameDialog from './minigame-dialog'
import { loadMinigame } from './registry'
import type { MinigameId } from './types'

type MinigameTriggerProps = {
  minigameId: MinigameId
  title: string
  tone: StatTone
}

export function MinigameTrigger({ minigameId, title, tone }: MinigameTriggerProps) {
  const [open, setOpen] = useState(false)

  function prefetch() {
    void loadMinigame(minigameId).catch(() => undefined)
  }

  return (
    <>
      <button
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Jugar ${title}`}
        className="absolute inset-0 z-10 cursor-pointer rounded-[0.5rem] outline-none transition-colors hover:bg-foreground/[0.02] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        onClick={() => setOpen(true)}
        onFocus={prefetch}
        onPointerEnter={prefetch}
        type="button"
      />

      {open ? (
        <MinigameDialog
          minigameId={minigameId}
          onClose={() => setOpen(false)}
          title={title}
          tone={tone}
        />
      ) : null}
    </>
  )
}
