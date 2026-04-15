/**
 * Lista di tutti gli NPC, filtrabile per città.
 */

import { useState } from 'react'
import { Link }             from 'react-router-dom'
import { Breadcrumb }       from '@/components/layout/Breadcrumb'
import { NPCGridSkeleton }  from '@/components/ui/Skeleton'
import { useWorldData }     from '@/hooks/useWorldData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { initials }         from '@/utils/helpers'

export function AllNPCsPage() {
  const { npcs, cities, isLoading, error } = useWorldData()
  const [filterCity, setFilterCity] = useState<string>('all')
  useDocumentTitle('Personaggi')

  if (isLoading) {
    return (
      <div className="p-6 max-w-5xl">
        <div className="h-3 w-40 bg-bg-elevated rounded-sm mb-6 animate-pulse" />
        <div className="h-8 w-56 bg-bg-elevated rounded-sm mb-6 animate-pulse" />
        <NPCGridSkeleton count={12} />
      </div>
    )
  }

  if (error) return <p className="p-8 font-body text-crimson-light">{error}</p>

  const filtered = filterCity === 'all'
    ? npcs
    : npcs.filter(n => n.cityId === filterCity)

  return (
    <div className="p-6 max-w-5xl animate-page">
      <Breadcrumb items={[{ label: 'Mondo', to: '/' }, { label: 'Personaggi' }]} />

      <div className="flex items-baseline gap-3 mt-4">
        <h1 className="font-display text-3xl text-gold tracking-wide">
          👥 Personaggi di Aeryndor
        </h1>
        <span className="font-body text-muted text-sm">{npcs.length} totali</span>
      </div>

      {/* Filtro per città */}
      <div className="mt-4 mb-6 flex flex-wrap gap-2">
        <FilterButton active={filterCity === 'all'} onClick={() => setFilterCity('all')}>
          Tutti ({npcs.length})
        </FilterButton>
        {cities.map(city => {
          const count = npcs.filter(n => n.cityId === city.id).length
          if (count === 0) return null
          return (
            <FilterButton
              key={city.id}
              active={filterCity === city.id}
              onClick={() => setFilterCity(city.id)}
            >
              {city.name} ({count})
            </FilterButton>
          )
        })}
      </div>

      {/* Griglia NPC con stagger */}
      {filtered.length > 0 ? (
        <div
          key={filterCity}  // re-trigger stagger animation on filter change
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 stagger-grid"
        >
          {filtered.map(npc => {
            const city = cities.find(c => c.id === npc.cityId)
            return (
              <Link
                key={npc.id}
                to={`/city/${npc.cityId}/npc/${npc.id}`}
                className="card overflow-hidden hover:border-gold/30
                           transition-all duration-200 group
                           hover:shadow-[0_4px_20px_rgba(201,168,76,0.07)]"
              >
                {/* Ritratto */}
                <div className="aspect-square bg-bg-elevated overflow-hidden">
                  {npc.portraitImageUrl ? (
                    <img
                      src={npc.portraitImageUrl}
                      alt={npc.name}
                      loading="lazy"
                      className="w-full h-full object-cover object-top opacity-80
                                 group-hover:opacity-100 group-hover:scale-[1.04]
                                 transition-all duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center
                                    justify-center gap-1">
                      <span className="font-display text-2xl text-gold/20">
                        {initials(npc.name)}
                      </span>
                      <span className="text-muted/10 text-lg">⚔</span>
                    </div>
                  )}
                </div>
                {/* Info */}
                <div className="p-2.5">
                  <p className="font-display text-[13px] text-parchment leading-tight
                                 group-hover:text-gold transition-colors truncate">
                    {npc.name}
                  </p>
                  {city && (
                    <p className="font-body text-[11px] text-muted/50 mt-0.5 truncate">
                      {city.name}
                    </p>
                  )}
                  {npc.group && (
                    <p className="font-body text-[10px] text-gold/35 truncate mt-0.5">
                      {npc.group}
                    </p>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <span className="text-4xl opacity-20">👥</span>
          <p className="font-body text-muted/50 text-sm">
            Nessun personaggio per questa città.
          </p>
        </div>
      )}
    </div>
  )
}

function FilterButton({
  children, active, onClick,
}: {
  children: React.ReactNode; active: boolean; onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={[
        'px-3 py-1 text-xs font-display tracking-widest uppercase rounded-sm border',
        'transition-all duration-150',
        active
          ? 'bg-gold/10 border-gold/40 text-gold'
          : 'border-border-dark text-muted/60 hover:border-gold/20 hover:text-parchment',
      ].join(' ')}
    >
      {children}
    </button>
  )
}
