/**
 * Lista globale di tutti gli NPC, filtrabile per città/luogo/gilda.
 * Filtri combinabili: posizione (OR) + gilda (AND).
 * Modifica via NPCFormModal (solo autenticati, no eliminazione da questa pagina).
 */

import { useState }        from 'react'
import { Link }            from 'react-router-dom'
import { Breadcrumb }      from '@/components/layout/Breadcrumb'
import { NPCGridSkeleton } from '@/components/ui/Skeleton'
import { NPCFormModal }    from '@/components/forms/NPCFormModal'
import { useWorldData }    from '@/hooks/useWorldData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useAuth }         from '@/hooks/useAuth'
import { initials }        from '@/utils/helpers'
import type { NPC }        from '@/types'

// Identificatori speciali per i filtri non-città
const FILTER_PLACES = 'altri-luoghi'
const FILTER_GUILD  = 'gilda'

export function AllNPCsPage() {
  const { npcs, cities, isLoading, error } = useWorldData()
  const { isAuthenticated }                = useAuth()
  const [activeFilters, setActiveFilters]  = useState<Set<string>>(new Set())
  const [editTarget, setEditTarget]        = useState<NPC | null>(null)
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

  // Separazione città vere / luoghi
  const realCities = cities.filter(c => c.locationType === 'city')
  const placeIds   = new Set(cities.filter(c => c.locationType === 'place').map(c => c.id))

  // Filtri attivi: locations (city ID / 'altri-luoghi') + guild
  const locationFilters = [...activeFilters].filter(f => f !== FILTER_GUILD)
  const guildFilterOn   = activeFilters.has(FILTER_GUILD)
  const noFilters       = activeFilters.size === 0

  const filtered = npcs.filter(npc => {
    // Filtro posizione (OR tra le selezioni)
    if (locationFilters.length > 0) {
      const isPlace = placeIds.has(npc.cityId)
      const locationMatch = locationFilters.some(f =>
        f === FILTER_PLACES ? isPlace : npc.cityId === f
      )
      if (!locationMatch) return false
    }
    // Filtro gilda (AND con posizione)
    if (guildFilterOn && !npc.isGuildMember) return false
    return true
  })

  const toggleFilter = (id: string) => {
    setActiveFilters(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const placeNPCCount = npcs.filter(n => placeIds.has(n.cityId)).length
  const guildCount    = npcs.filter(n => n.isGuildMember).length

  return (
    <div className="p-6 max-w-5xl animate-page">

      <NPCFormModal
        isOpen={!!editTarget}
        onClose={() => setEditTarget(null)}
        npc={editTarget ?? undefined}
      />

      <Breadcrumb items={[{ label: 'Mondo', to: '/' }, { label: 'Personaggi' }]} />

      <div className="flex items-baseline gap-3 mt-4">
        <h1 className="font-display text-3xl text-gold tracking-wide">
          👥 Personaggi di Aeryndor
        </h1>
        <span className="font-body text-muted text-sm">{npcs.length} totali</span>
      </div>

      {/* ── Filtri ───────────────────────────────────────────────────────── */}
      <div className="mt-4 mb-6 flex flex-wrap gap-2">
        <FilterButton active={noFilters} onClick={() => setActiveFilters(new Set())}>
          Tutti ({npcs.length})
        </FilterButton>

        <span className="w-px bg-border-dark self-stretch mx-1" />

        {/* Città vere */}
        {realCities.map(city => {
          const count = npcs.filter(n => n.cityId === city.id).length
          if (count === 0) return null
          return (
            <FilterButton
              key={city.id}
              active={activeFilters.has(city.id)}
              onClick={() => toggleFilter(city.id)}
            >
              {city.name} ({count})
            </FilterButton>
          )
        })}

        {/* Altri Luoghi */}
        {placeNPCCount > 0 && (
          <FilterButton
            active={activeFilters.has(FILTER_PLACES)}
            onClick={() => toggleFilter(FILTER_PLACES)}
          >
            🏕️ Altri Luoghi ({placeNPCCount})
          </FilterButton>
        )}

        <span className="w-px bg-border-dark self-stretch mx-1" />

        {/* Gilda dei Frammenti */}
        {guildCount > 0 && (
          <FilterButton
            active={activeFilters.has(FILTER_GUILD)}
            onClick={() => toggleFilter(FILTER_GUILD)}
            variant="guild"
          >
            ⚔️ Gilda ({guildCount})
          </FilterButton>
        )}
      </div>

      {/* ── Griglia NPC ──────────────────────────────────────────────────── */}
      {filtered.length > 0 ? (
        <div
          key={[...activeFilters].join(',')}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 stagger-grid"
        >
          {filtered.map(npc => {
            const city = cities.find(c => c.id === npc.cityId)
            return (
              <div key={npc.id} className="relative group/card">
                <Link
                  to={`/city/${npc.cityId}/npc/${npc.id}`}
                  className="card overflow-hidden hover:border-gold/30
                             transition-all duration-200 group
                             hover:shadow-[0_4px_20px_rgba(201,168,76,0.07)]
                             block"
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
                      <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                        <span className="font-display text-2xl text-gold/20">{initials(npc.name)}</span>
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
                      <p className="font-body text-[11px] text-muted/50 mt-0.5 truncate">{city.name}</p>
                    )}
                    {npc.group && (
                      <p className="font-body text-[10px] text-gold/35 truncate mt-0.5">{npc.group}</p>
                    )}
                  </div>
                </Link>

                {/* Bottone modifica (hover, solo autenticati) */}
                {isAuthenticated && (
                  <button
                    onClick={() => setEditTarget(npc)}
                    title="Modifica"
                    className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center
                               rounded-sm bg-bg-deep/80 hover:bg-gold/20 text-gold/70 hover:text-gold
                               text-[11px] transition-colors z-10
                               opacity-0 group-hover/card:opacity-100"
                  >
                    ✏️
                  </button>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <span className="text-4xl opacity-20">👥</span>
          <p className="font-body text-muted/50 text-sm">
            Nessun personaggio corrisponde ai filtri selezionati.
          </p>
        </div>
      )}
    </div>
  )
}

// ── FilterButton ──────────────────────────────────────────────────────────────

function FilterButton({
  children, active, onClick, variant = 'default',
}: {
  children: React.ReactNode
  active:   boolean
  onClick:  () => void
  variant?: 'default' | 'guild'
}) {
  const guildStyle = variant === 'guild'
  return (
    <button
      onClick={onClick}
      className={[
        'px-3 py-1 text-xs font-display tracking-widest uppercase rounded-sm border',
        'transition-all duration-150',
        active
          ? guildStyle
            ? 'bg-crimson/10 border-crimson/40 text-crimson'
            : 'bg-gold/10 border-gold/40 text-gold'
          : 'border-border-dark text-muted/60 hover:border-gold/20 hover:text-parchment',
      ].join(' ')}
    >
      {children}
    </button>
  )
}
