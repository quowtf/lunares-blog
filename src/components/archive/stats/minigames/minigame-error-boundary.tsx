'use client'

import { Component, type ErrorInfo, type ReactNode } from 'react'

type MinigameErrorStateProps = {
  onClose: () => void
  onRetry: () => void
}

export function MinigameErrorState({ onClose, onRetry }: MinigameErrorStateProps) {
  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="space-y-2">
        <p className="font-display text-lg tracking-tight">No se pudo cargar el juego.</p>
        <p className="text-sm leading-6 text-muted-foreground">Puedes reintentar o cerrar.</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={onClose}
          type="button"
        >
          Cerrar
        </button>
        <button
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          onClick={onRetry}
          type="button"
        >
          Reintentar
        </button>
      </div>
    </div>
  )
}

type MinigameErrorBoundaryProps = {
  children: ReactNode
  onClose: () => void
  onRetry: () => void
}

type MinigameErrorBoundaryState = {
  hasError: boolean
}

export class MinigameErrorBoundary extends Component<
  MinigameErrorBoundaryProps,
  MinigameErrorBoundaryState
> {
  state: MinigameErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): MinigameErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Minigame crashed', error, info.componentStack)
    }
  }

  render() {
    if (this.state.hasError) {
      return <MinigameErrorState onClose={this.props.onClose} onRetry={this.props.onRetry} />
    }

    return this.props.children
  }
}
