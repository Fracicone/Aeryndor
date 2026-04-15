/**
 * Lista di tutte le città del mondo.
 */

import { Link } from 'react-router-dom'
import { Breadcrumb }       from '@/components/layout/Breadcrumb'
import { CityGridSkeleton } from '@/components/ui/Skeleton'
import { useWorldData }     from '@/hooks/useWorldData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useAuth }          from '@/hooks/useAuth'
import { truncate }         from '@/utils/helpers'

export function AllCitiesPage() {
  const { cities, isLoading, error } = useWorldData()
  const { isAuthenticated }          = useAuth()
  useDocumentTitle('Città')

  // Mostra solo le città vere: esclude per locationType e per ID legacy 'altri-luoghi'
  const trueCities = cities.filter(c => c.locationType !== 'place' && c.id !== 'altri-luoghi')

  if (isLoading) {
    return (
      <div className="p-6 max-w-4xl">
        <div className="h-3 w-32 bg-bg-elevated rounded-sm mb-6 animate-pulse" />
        <div className="h-8 w-48 bg-bg-elevated rounded-sm mb-6 animate-pulse" />
        <CityGridSkeleton count={8} />
      </div>
    )
  }

  if (error) return <p className="p-8 font-body text-crimson-light">{error}</p>

  return (
    <div className="p-6 max-w-4xl animate-page">
      <Breadcrumb items={[{ label: 'Mondo', to: '/' }, { label: 'Città' }]} />

      <div className="flex items-baseline gap-3 mt-4 mb-6">
        <h1 className="font-display text-3xl text-gold tracking-wide">
          🏰 Città di Aeryndor
        </h1>
        <span className="font-body text-muted text-sm">
          {trueCities.length} città
        </span>
        {isAuthenticated && (
          <button
            onClick={() => alert('Funzionalità in arrivo!')}
            className="text-gold/40 hover:text-gold/80 text-xs font-body
                       border border-gold/20 hover:border-gold/40 px-2 py-1
                       rounded-sm transition-all duration-150 ml-2"
          >
            + Nuova Città
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 stagger-grid">
        {trueCities.map(city => (
          <Link
            key={city.id}
            to={`/city/${city.id}`}
            className="card p-4 hover:border-gold/30 transition-all duration-150
                       group flex gap-4 hover:shadow-[0_4px_20px_rgba(201,168,76,0.06)]"
          >
            {/* Miniatura mappa */}
            {city.mapImageUrl ? (
              <div className="flex-shrink-0 w-16 h-16 overflow-hidden
                              border border-border-dark rounded-sm">
                <img
                  src={city.mapImageUrl}
                  alt={`Mappa di ${city.name}`}
                  loading="lazy"
                  className="w-full h-full object-cover opacity-70
                             group-hover:opacity-95 transition-opacity duration-200"
                />
              </div>
            ) : (
              <div className="flex-shrink-0 w-16 h-16 bg-bg-elevated
                              border border-border-dark rounded-sm
                              flex items-center justify-center">
                <span className="text-2xl opacity-20">🏰</span>
              </div>
            )}

            <div className="flex-1 min-w-0">
              <h2 className="font-display text-parchment text-base tracking-wide
                             group-hover:text-gold transition-colors truncate">
                {city.name}
              </h2>
              {city.description && (
                <p className="mt-1 font-body text-muted/60 text-sm
                               leading-snug line-clamp-2">
                  {truncate(city.description, 110)}
                </p>
              )}
            </div>

            <span className="self-center text-muted/20 group-hover:text-gold/40
                             transition-colors text-lg flex-shrink-0">›</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
