/**
 * Lista di tutti gli altri luoghi del mondo (locationType === 'place').
 * Layout identico ad AllCitiesPage, link a /altri-luoghi/:id.
 */

import { Link } from 'react-router-dom'
import { Breadcrumb }       from '@/components/layout/Breadcrumb'
import { CityGridSkeleton } from '@/components/ui/Skeleton'
import { usePlaces }        from '@/hooks/useWorldData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function AllPlacesPage() {
  const { places, isLoading, error } = usePlaces()
  useDocumentTitle('Altri Luoghi')

  if (isLoading) {
    return (
      <div className="p-6 max-w-4xl">
        <div className="h-3 w-32 bg-bg-elevated rounded-sm mb-6 animate-pulse" />
        <div className="h-8 w-48 bg-bg-elevated rounded-sm mb-6 animate-pulse" />
        <CityGridSkeleton count={4} />
      </div>
    )
  }

  if (error) return <p className="p-8 font-body text-crimson-light">{error}</p>

  return (
    <div className="p-6 max-w-4xl animate-page">
      <Breadcrumb items={[{ label: 'Mondo', to: '/' }, { label: 'Altri Luoghi' }]} />

      <div className="flex items-baseline gap-3 mt-4 mb-6">
        <h1 className="font-display text-3xl text-gold tracking-wide">
          🏕️ Altri Luoghi
        </h1>
        <span className="font-body text-muted text-sm">
          {places.length} {places.length === 1 ? 'luogo' : 'luoghi'}
        </span>
      </div>

      {places.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
          <span className="text-5xl opacity-20">🏕️</span>
          <p className="font-body text-muted/50 text-sm">
            Nessun luogo ancora esplorato.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 stagger-grid">
          {places.map(place => (
            <Link
              key={place.id}
              to={`/altri-luoghi/${place.id}`}
              className="card p-4 hover:border-gold/30 transition-all duration-150
                         group flex gap-4 hover:shadow-[0_4px_20px_rgba(201,168,76,0.06)]"
            >
              {/* Immagine luogo */}
              {place.mapImageUrl ? (
                <div className="flex-shrink-0 w-16 h-16 overflow-hidden
                                border border-border-dark rounded-sm">
                  <img
                    src={place.mapImageUrl}
                    alt={place.name}
                    loading="lazy"
                    className="w-full h-full object-cover opacity-70
                               group-hover:opacity-95 transition-opacity duration-200"
                  />
                </div>
              ) : (
                <div className="flex-shrink-0 w-16 h-16 bg-bg-elevated
                                border border-border-dark rounded-sm
                                flex items-center justify-center">
                  <span className="text-2xl opacity-20">🏕️</span>
                </div>
              )}

              <div className="flex-1 min-w-0">
                <h2 className="font-display text-parchment text-base tracking-wide
                               group-hover:text-gold transition-colors truncate">
                  {place.name}
                </h2>
                {place.description && (
                  <p className="mt-1 font-body text-muted/60 text-sm
                                 leading-snug line-clamp-2">
                    {place.description}
                  </p>
                )}
              </div>

              <span className="self-center text-muted/20 group-hover:text-gold/40
                               transition-colors text-lg flex-shrink-0">›</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
