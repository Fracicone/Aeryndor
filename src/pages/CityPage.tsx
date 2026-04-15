/**
 * Pagina dettaglio città.
 * Layout: mappa in sidebar a destra (desktop) / in cima (mobile)
 * Tabs: Descrizione | Personaggi | Contenuti Extra
 */

import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Breadcrumb }       from '@/components/layout/Breadcrumb'
import { Tabs }             from '@/components/ui/Tabs'
import { CityMap }          from '@/components/maps/CityMap'
import { NPCCard }          from '@/components/entities/NPCCard'
import { CityPageSkeleton } from '@/components/ui/Skeleton'
import { useCity }          from '@/hooks/useWorldData'
import { useCityNPCs }      from '@/hooks/useWorldData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useAuth }          from '@/hooks/useAuth'
import { MarkdownContent }  from '@/components/ui/MarkdownContent'
import type { ExtraContent } from '@/types'

// ── Tabs disponibili ──────────────────────────────────────────────────────────

type TabId = 'description' | 'characters' | 'extra'

// ── Componente principale ─────────────────────────────────────────────────────

export function CityPage() {
  const { cityId }              = useParams<{ cityId: string }>()
  const { city, isLoading, error } = useCity(cityId)
  const { npcs }                = useCityNPCs(cityId)
  const [activeTab, setActiveTab] = useState<TabId>('description')
  const { isAuthenticated }     = useAuth()
  useDocumentTitle(city?.name)

  if (isLoading) return <CityPageSkeleton />
  if (error)     return <p className="p-8 font-body text-crimson-light">{error}</p>
  if (!city)     return <p className="p-8 font-body text-muted">Città non trovata.</p>

  const extraContent = city.extraContent ?? []

  // Costruisce le tab disponibili in base al contenuto reale
  const tabs: Array<{ id: TabId; label: string; icon: string }> = [
    { id: 'description', label: 'Descrizione',   icon: '📜' },
    ...(npcs.length > 0
      ? [{ id: 'characters' as TabId, label: `Personaggi (${npcs.length})`, icon: '👥' }]
      : []
    ),
    ...(extraContent.length > 0
      ? [{ id: 'extra' as TabId, label: `Extra (${extraContent.length})`, icon: '🗃️' }]
      : []
    ),
  ]

  return (
    <div className="h-full flex flex-col lg:flex-row animate-page overflow-hidden">

      {/* ── Colonna sinistra: contenuto ─────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">

        {/* Header con breadcrumb e titolo */}
        <div className="px-6 pt-6 pb-4 flex-shrink-0">
          <Breadcrumb items={[
            { label: 'Mondo', to: '/' },
            { label: 'Città',  to: '/cities' },
            { label: city.name },
          ]} />

          <div className="mt-3 flex items-center gap-3">
            <h1 className="font-display text-3xl text-gold tracking-wide">
              {city.name}
            </h1>
            {isAuthenticated && (
              <button
                onClick={() => alert('Funzionalità in arrivo!')}
                className="text-gold/40 hover:text-gold/80 text-xs font-body
                           border border-gold/20 hover:border-gold/40 px-2 py-1
                           rounded-sm transition-all duration-150 flex-shrink-0"
              >
                ✏️ Modifica
              </button>
            )}
          </div>

          {/* Mappa in cima su MOBILE (sotto il titolo) */}
          {city.mapImageUrl && (
            <div className="lg:hidden mt-4 h-52 rounded-sm overflow-hidden
                            border border-border-dark">
              <CityMap mapImageUrl={city.mapImageUrl} cityName={city.name} />
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="px-6 flex-shrink-0">
          <Tabs
            tabs={tabs}
            active={activeTab}
            onChange={id => setActiveTab(id as TabId)}
          />
        </div>

        {/* Contenuto tab */}
        <div className="flex-1 px-6 py-5 overflow-y-auto">
          {activeTab === 'description' && (
            <DescriptionTab description={city.description} />
          )}
          {activeTab === 'characters' && (
            <CharactersTab npcs={npcs} cityId={city.id} isAuthenticated={isAuthenticated} />
          )}
          {activeTab === 'extra' && (
            <ExtraTab extraContent={extraContent} />
          )}
        </div>
      </div>

      {/* ── Colonna destra: mappa città (solo desktop) ───────────────────── */}
      {city.mapImageUrl && (
        <div className="hidden lg:block flex-shrink-0 w-[380px] xl:w-[440px]
                        border-l border-border-dark">
          <div className="sticky top-0 h-screen">
            <CityMap mapImageUrl={city.mapImageUrl} cityName={city.name} />
          </div>
        </div>
      )}
    </div>
  )
}

// ── Tab Descrizione ────────────────────────────────────────────────────────────

function DescriptionTab({ description }: { description: string }) {
  if (!description) {
    return (
      <EmptyState
        icon="📜"
        message="Nessuna descrizione disponibile per questa città."
      />
    )
  }

  return (
    <div className="max-w-2xl">
      <MarkdownContent content={description} />
    </div>
  )
}

// ── Tab Personaggi ─────────────────────────────────────────────────────────────

function CharactersTab({
  npcs,
  cityId,
  isAuthenticated,
}: {
  npcs:            ReturnType<typeof useCityNPCs>['npcs']
  cityId:          string
  isAuthenticated: boolean
}) {
  if (npcs.length === 0) {
    return (
      <EmptyState
        icon="👥"
        message="Nessun personaggio registrato per questa città."
      />
    )
  }

  // Raggruppa per group (es. "Custodi del velo"), poi non-raggruppati
  const groups = new Map<string, typeof npcs>()
  const ungrouped: typeof npcs = []

  for (const npc of npcs) {
    if (npc.group) {
      const list = groups.get(npc.group) ?? []
      list.push(npc)
      groups.set(npc.group, list)
    } else {
      ungrouped.push(npc)
    }
  }

  return (
    <div className="space-y-8">
      {/* Bottone aggiunta nuovo personaggio */}
      {isAuthenticated && (
        <div>
          <button
            onClick={() => alert('Funzionalità in arrivo!')}
            className="text-gold/40 hover:text-gold/80 text-xs font-body
                       border border-gold/20 hover:border-gold/40 px-3 py-1.5
                       rounded-sm transition-all duration-150"
          >
            + Nuovo Personaggio
          </button>
        </div>
      )}

      {/* NPC senza gruppo */}
      {ungrouped.length > 0 && (
        <div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 stagger-grid">
            {ungrouped.map(npc => (
              <NPCCard key={npc.id} npc={npc} cityId={cityId} />
            ))}
          </div>
        </div>
      )}

      {/* Gruppi */}
      {[...groups.entries()].map(([groupName, members]) => (
        <div key={groupName}>
          {/* Intestazione gruppo */}
          <div className="flex items-center gap-3 mb-3">
            <span className="font-display text-xs tracking-widest uppercase text-gold/60">
              {groupName}
            </span>
            <div className="flex-1 h-px bg-border-dark" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 stagger-grid">
            {members.map(npc => (
              <NPCCard key={npc.id} npc={npc} cityId={cityId} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Tab Extra Content ──────────────────────────────────────────────────────────

function ExtraTab({ extraContent }: { extraContent: ExtraContent[] }) {
  if (extraContent.length === 0) {
    return (
      <EmptyState
        icon="🗃️"
        message="Nessun contenuto extra per questa città."
      />
    )
  }

  // Raggruppa per groupName
  const groups = new Map<string, ExtraContent[]>()
  const ungrouped: ExtraContent[] = []

  for (const ec of extraContent) {
    if (ec.groupName) {
      const list = groups.get(ec.groupName) ?? []
      list.push(ec)
      groups.set(ec.groupName, list)
    } else {
      ungrouped.push(ec)
    }
  }

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Extra senza gruppo */}
      {ungrouped.length > 0 && (
        <ExtraGroup items={ungrouped} />
      )}

      {/* Gruppi con nome (es. "Foto Drift") */}
      {[...groups.entries()].map(([groupName, items]) => (
        <div key={groupName}>
          <div className="flex items-center gap-3 mb-4">
            <span className="font-display text-xs tracking-widest uppercase text-gold/60">
              {groupName}
            </span>
            <div className="flex-1 h-px bg-border-dark" />
          </div>
          <ExtraGroup items={items} />
        </div>
      ))}
    </div>
  )
}

function ExtraGroup({ items }: { items: ExtraContent[] }) {
  const images = items.filter(ec => ec.type === 'image')
  const texts  = items.filter(ec => ec.type === 'text')

  return (
    <div className="space-y-5">
      {/* Galleria immagini */}
      {images.length > 0 && (
        <div className={`grid gap-3 ${
          images.length === 1
            ? 'grid-cols-1'
            : images.length === 2
            ? 'grid-cols-2'
            : 'grid-cols-2 sm:grid-cols-3'
        }`}>
          {images.map(ec => (
            <div
              key={ec.id}
              className="group relative overflow-hidden rounded-sm
                         border border-border-dark aspect-video bg-bg-elevated"
            >
              <img
                src={ec.imageUrl}
                alt={ec.title}
                loading="lazy"
                className="w-full h-full object-cover opacity-80
                           group-hover:opacity-100 group-hover:scale-[1.03]
                           transition-all duration-300"
              />
              {/* Overlay con titolo */}
              <div className="absolute inset-x-0 bottom-0 px-2 py-1.5
                              bg-gradient-to-t from-bg-deep/80 to-transparent
                              opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="font-body text-[11px] text-parchment/80 truncate">
                  {ec.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Documenti testo */}
      {texts.map(ec => (
        <div key={ec.id} className="card p-4 space-y-3">
          <h3 className="font-display text-sm text-gold/80 tracking-wide">
            {ec.title}
          </h3>
          {ec.content && (
            <MarkdownContent content={ec.content} className="text-sm" />
          )}
        </div>
      ))}
    </div>
  )
}

// ── Stato vuoto ────────────────────────────────────────────────────────────────

function EmptyState({ icon, message }: { icon: string; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <span className="text-4xl opacity-30">{icon}</span>
      <p className="font-body text-muted/50 text-sm max-w-xs">{message}</p>
    </div>
  )
}
