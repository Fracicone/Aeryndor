/**
 * Error Boundary React — cattura errori nei componenti figli
 * e mostra una schermata di errore graziosa invece di crashare.
 */

import { Component } from 'react'
import type { ReactNode, ErrorInfo } from 'react'

interface Props {
  children:  ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  message:  string
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? <DefaultFallback message={this.state.message} />
    }
    return this.props.children
  }
}

function DefaultFallback({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 p-8 text-center">
      <div className="text-5xl opacity-30">⚠</div>
      <div className="space-y-2">
        <h2 className="font-display text-xl text-gold/70 tracking-wide">
          Qualcosa è andato storto
        </h2>
        <p className="font-body text-muted/60 text-sm max-w-sm">
          {message || 'Si è verificato un errore imprevisto.'}
        </p>
      </div>
      <button
        onClick={() => window.location.reload()}
        className="btn-gold text-xs"
      >
        Ricarica la pagina
      </button>
    </div>
  )
}
