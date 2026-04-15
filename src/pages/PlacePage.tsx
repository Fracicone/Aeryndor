/**
 * Pagina dettaglio per un "altro luogo" (locationType === 'place').
 * Layout: tabs Descrizione | Personaggi | Extra, senza mappa città.
 * Se il luogo ha un'immagine (mapImageUrl), viene mostrata come banner.
 */

import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Breadcrumb }      from '@/components/layout/Breadcrumb'
import { Tabs }            from '@/components/ui/Tabs'
import { NPCCard }         from '@/components/entities/NPCCard'
import { CityPageSkeleton } from '@/components/ui/Skeleton'
import { usePlace }        from '@/hooks/useWorldData'
import { useCityNPCs }     from '@/hooks/useWorldData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import type { ExtraContent } from '@/types'

// ── Tabs disponibili ──────────────────────────────────────────────────────────

type TabId = 'description' | 'characters' | 'extra'

// ── Componente principale ─────────────────────────────────────────────────────

export function PlacePage() {
  const { placeId }                    = useParams<{ placeId: string }>()
  const { place, isLoading, error }    = usePlace(placeId)
  const { npcs }                       = useCityNPCs(placeId)
  const [activeTab, setActiveTab]      = useState<TabId>('description')
  useDocumentTitle(place?.name)

  if (isLoading) return <CityPageSkeleton />
  if (error)     return <p className="p-8 font-body text-crimson-light">{error}</p>
  if (!place)    return <p className="p-8 font-body text-muted">Luogo non trovato.</p>

  const extraContent = place.extraContent ?? []

  const tabs: Array<{ id: TabId; label: string; icon: string }> = [
    { id: 'description', label: 'Descrizione',                                     icon: '📜' },
    { id: 'characters',  label: npcs.length > 0 ? `Personaggi (${npcs.length})` : 'Personaggi', icon: '👥' },
    ...(extraContent.length > 0
      ? [{ id: 'extra' as TabId, label: `Extra (${extraContent.length})`, icon: '🗃️' }]
      : []
    ),
  ]

  return (
    <div className="h-full flex flex-col animate-page overflow-hidden">

      {/* ── Header: breadcrumb + titolo ──────────────────────────────────── */}
      <div className="px-6 pt-6 pb-0 flex-shrink-0">
        <Breadcrumb items={[
          { label: 'Mondo',        to: '/' },
          { label: 'Altri Luoghi', to: '/altri-luoghi' },
          { label: place.name },
        ]} />

        <div className="mt-3 flex items-center gap-3">
          <h1 className="font-display text-3xl text-gold tracking-wide">
            {place.name}
          </h1>
        </div>
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────────── */}
      <div className="px-6 mt-4 flex-shrink-0">
        <Tabs
          tabs={tabs}
          active={activeTab}
          onChange={id => setActiveTab(id as TabId)}
        />
      </div>

      {/* ── Contenuto tab ────────────────────────────────────────────────── */}
      <div className="flex-1 px-6 py-5 overflow-y-auto">
        {activeTab === 'description' && (
          <DescriptionTab description={place.description} />
        )}
        {activeTab === 'characters' && (
          <CharactersTab npcs={npcs} placeId={place.id} basePath="altri-luoghi" />
        )}
        {activeTab === 'extra' && (
          <ExtraTab extraContent={extraContent} />
        )}
      </div>
    </div>
  )
}

// ── Tab Descrizione ────────────────────────────────────────────────────────────

function DescriptionTab({ description }: { description: string }) {
  if (!description) {
    return (
      <EmptyState icon="📜" message="Nessuna descrizione disponibile per questo luogo." />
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
  placeId,
  basePath,
}: {
  npcs:     ReturnType<typeof useCityNPCs>['npcs']
  placeId:  string
  basePath: string
}) {
  if (npcs.length === 0) {
    return <EmptyState icon="👥" message="Nessun personaggio registrato per questo luogo." />
  }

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
      {ungrouped.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 stagger-grid">
          {ungrouped.map(npc => (
            <NPCCard key={npc.id} npc={npc} cityId={placeId} basePath={basePath} />
          ))}
        </div>
      )}
      {[...groups.entries()].map(([groupName, members]) => (
        <div key={groupName}>
          <div className="flex items-center gap-3 mb-3">
            <span className="font-display text-xs tracking-widest uppercase text-gold/60">
              {groupName}
            </span>
            <div className="flex-1 h-px bg-border-dark" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 stagger-grid">
            {members.map(npc => (
              <NPCCard key={npc.id} npc={npc} cityId={placeId} basePath={basePath} />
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
    return <EmptyState icon="🗃️" message="Nessun contenuto extra per questo luogo." />
  }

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
      {ungrouped.length > 0 && <ExtraGroup items={ungrouped} />}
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
