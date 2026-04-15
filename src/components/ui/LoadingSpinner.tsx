/**
 * Spinner di caricamento con tema oro/fantasy.
 */

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  label?: string
}

export function LoadingSpinner({ size = 'md', label }: LoadingSpinnerProps) {
  const sizeMap = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' }

  return (
    <div className="flex flex-col items-center justify-center gap-3" role="status">
      <div
        className={`${sizeMap[size]} rounded-full border-2 border-border-dark border-t-gold
                    animate-spin`}
        aria-hidden="true"
      />
      {label && (
        <p className="font-body text-muted/60 text-sm">{label}</p>
      )}
      <span className="sr-only">{label ?? 'Caricamento…'}</span>
    </div>
  )
}

/** Schermata di caricamento a pagina intera */
export function FullPageLoader({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center space-y-4">
        <LoadingSpinner size="lg" />
        <p className="font-display text-sm text-gold/60 tracking-widest uppercase">
          {label ?? 'Caricamento…'}
        </p>
      </div>
    </div>
  )
}
