/**
 * Skeleton loader — placeholder animati che mimano il layout reale
 * durante il caricamento dei dati.
 */

// ── Primitive base ─────────────────────────────────────────────────────────────

interface SkeletonProps {
  className?: string
  style?:     React.CSSProperties
}

/** Blocco base animato con shimmer oro */
export function Skeleton({ className = '', style }: SkeletonProps) {
  return (
    <div
      style={style}
      className={`bg-bg-elevated rounded-sm animate-pulse relative overflow-hidden
                  after:absolute after:inset-0
                  after:bg-gradient-to-r after:from-transparent
                  after:via-gold/[0.04] after:to-transparent
                  after:animate-[shimmer_1.8s_ease-in-out_infinite]
                  ${className}`}
    />
  )
}

// ── Skeleton per la griglia NPC ────────────────────────────────────────────────

export function NPCGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="card overflow-hidden"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          {/* Ritratto */}
          <Skeleton className="aspect-[3/4]" />
          {/* Nome */}
          <div className="p-2.5 space-y-1.5">
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-2.5 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Skeleton per la griglia città ──────────────────────────────────────────────

export function CityGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="card p-4 flex gap-4"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <Skeleton className="w-16 h-16 flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Skeleton per la lista articoli lore ────────────────────────────────────────

export function LoreListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="card p-5"
          style={{ animationDelay: `${i * 70}ms` }}
        >
          <Skeleton className="h-4 w-2/3 mb-3" />
          <Skeleton className="h-3 w-full mb-1.5" />
          <Skeleton className="h-3 w-4/5" />
        </div>
      ))}
    </div>
  )
}

// ── Skeleton per la pagina città ───────────────────────────────────────────────

export function CityPageSkeleton() {
  return (
    <div className="p-6 space-y-6 max-w-2xl animate-pulse">
      <Skeleton className="h-3 w-40" />
      <Skeleton className="h-8 w-48 mt-4" />
      <div className="flex gap-4 border-b border-border-dark pb-2">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-8 w-28" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/4" />
      </div>
    </div>
  )
}

// ── Skeleton per la pagina NPC ─────────────────────────────────────────────────

export function NPCPageSkeleton() {
  return (
    <div className="p-6 flex gap-8 animate-pulse">
      <Skeleton className="w-72 flex-shrink-0" style={{ height: '400px' } as React.CSSProperties} />
      <div className="flex-1 space-y-4">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-9 w-64 mt-4" />
        <Skeleton className="h-5 w-20" />
        <div className="h-px bg-border-dark my-4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  )
}
