/**
 * Pagina dettaglio per un "altro luogo" (locationType === 'place').
 * Layout: tabs Descrizione | Personaggi | Extra, senza mappa città.
 * Editing identico a CityPage: descrizione inline, NPC edit/delete, Extra upload/delete.
 */

import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Breadcrumb }       from '@/components/layout/Breadcrumb'
import { Tabs }             from '@/components/ui/Tabs'
import { NPCCard }          from '@/components/entities/NPCCard'
import { CityPageSkeleton } from '@/components/ui/Skeleton'
import { NPCFormModal }     from '@/components/forms/NPCFormModal'
import { CityFormModal }    from '@/components/forms/CityFormModal'
import { ConfirmModal }     from '@/components/ui/ConfirmModal'
import { CityExtraTab }     from '@/components/city/CityExtraTab'
import { usePlace, useCityNPCs } from '@/hooks/useWorldData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useAuth }          from '@/hooks/useAuth'
import { useWorldStore }    from '@/stores/world-store'
import { ContentDisplay }   from '@/components/ui/MarkdownContent'
import { RichTextEditor }   from '@/components/ui/RichTextEditor'
import type { NPC } from '@/types'

type TabId = 'description' | 'characters' | 'extra'

export function PlacePage() {
  const { placeId }                 = useParams<{ placeId: string }>()
  const { place, isLoading, error } = usePlace(placeId)
  const { npcs }                    = useCityNPCs(placeId)
  const { updateCity, deleteNpc }   = useWorldStore()
  const { isAuthenticated }         = useAuth()
  const [activeTab, setActiveTab]   = useState<TabId>('description')

  // Modali luogo
  const [editPlaceOpen, setEditPlaceOpen] = useState(false)

  // NPC: creazione, modifica, eliminazione
  const [newNpcOpen, setNewNpcOpen]           = useState(false)
  const [editNpc, setEditNpc]                 = useState<NPC | null>(null)
  const [deleteNpcTarget, setDeleteNpcTarget] = useState<NPC | null>(null)
  const [isDeletingNpc, setIsDeletingNpc]     = useState(false)

  useDocumentTitle(place?.name)

  if (isLoading) return <CityPageSkeleton />
  if (error)     return <p className="p-8 font-body text-crimson-light">{error}</p>
  if (!place)    return <p className="p-8 font-body text-muted">Luogo non trovato.</p>

  const extraContent = place.extraContent ?? []

  const tabs: Array<{ id: TabId; label: string; icon: string }> = [
    { id: 'description', label: 'Descrizione', icon: '📜' },
    ...(npcs.length > 0 || isAuthenticated
      ? [{ id: 'characters' as TabId, label: npcs.length > 0 ? `Personaggi (${npcs.length})` : 'Personaggi', icon: '👥' }]
      : []
    ),
    ...(extraContent.length > 0 || isAuthenticated
      ? [{ id: 'extra' as TabId, label: extraContent.length > 0 ? `Extra (${extraContent.length})` : 'Extra', icon: '🗃️' }]
      : []
    ),
  ]

  const handleDeleteNpc = async () => {
    if (!deleteNpcTarget) return
    setIsDeletingNpc(true)
    try {
      await deleteNpc(deleteNpcTarget.id)
      setDeleteNpcTarget(null)
    } finally {
      setIsDeletingNpc(false)
    }
  }

  return (
    <div className="h-full flex flex-col animate-page overflow-hidden">

      {/* ── Modali ──────────────────────────────────────────────────────── */}
      <CityFormModal isOpen={editPlaceOpen} onClose={() => setEditPlaceOpen(false)} city={place} />
      <NPCFormModal  isOpen={newNpcOpen}    onClose={() => setNewNpcOpen(false)}    defaultCityId={place.id} lockCityId />
      <NPCFormModal  isOpen={!!editNpc}     onClose={() => setEditNpc(null)}        npc={editNpc ?? undefined} />
      <ConfirmModal
        isOpen={!!deleteNpcTarget}
        onClose={() => setDeleteNpcTarget(null)}
        onConfirm={handleDeleteNpc}
        title="Elimina personaggio"
        message={`Sei sicuro di voler eliminare ${deleteNpcTarget?.name}?`}
        confirmLabel="Sì, elimina"
        isLoading={isDeletingNpc}
      />

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="px-6 pt-6 pb-4 flex-shrink-0">
        <Breadcrumb items={[
          { label: 'Mondo',        to: '/' },
          { label: 'Altri Luoghi', to: '/altri-luoghi' },
          { label: place.name },
        ]} />
        <div className="mt-3 flex items-center gap-3">
          <h1 className="font-display text-3xl text-gold tracking-wide">{place.name}</h1>
          {isAuthenticated && (
            <button
              onClick={() => setEditPlaceOpen(true)}
              className="text-gold/40 hover:text-gold/80 text-xs font-body
                         border border-gold/20 hover:border-gold/40 px-2 py-1
                         rounded-sm transition-all duration-150 flex-shrink-0"
            >
              ✏️ Modifica
            </button>
          )}
        </div>
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────────── */}
      <div className="px-6 flex-shrink-0">
        <Tabs tabs={tabs} active={activeTab} onChange={id => setActiveTab(id as TabId)} />
      </div>

      {/* ── Contenuto tab ────────────────────────────────────────────────── */}
      <div className="flex-1 px-6 py-5 overflow-y-auto">
        {activeTab === 'description' && (
          <DescriptionTab
            place={place}
            isAuthenticated={isAuthenticated}
            onUpdatePlace={(desc) => updateCity(place.id, { description: desc })}
          />
        )}
        {activeTab === 'characters' && (
          <CharactersTab
            npcs={npcs}
            placeId={place.id}
            isAuthenticated={isAuthenticated}
            onNewNpc={() => setNewNpcOpen(true)}
            onEditNpc={setEditNpc}
            onDeleteNpc={setDeleteNpcTarget}
          />
        )}
        {activeTab === 'extra' && (
          <CityExtraTab
            extraContent={extraContent}
            cityId={place.id}
            isAuthenticated={isAuthenticated}
          />
        )}
      </div>
    </div>
  )
}

// ── Tab Descrizione con editor inline ─────────────────────────────────────────

function DescriptionTab({ place, isAuthenticated, onUpdatePlace }: {
  place:           { description: string }
  isAuthenticated: boolean
  onUpdatePlace:   (desc: string) => Promise<void>
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft]         = useState('')
  const [isSaving, setIsSaving]   = useState(false)

  const handleEdit = () => { setDraft(place.description); setIsEditing(true) }
  const handleSave = async () => {
    setIsSaving(true)
    try { await onUpdatePlace(draft); setIsEditing(false) }
    finally { setIsSaving(false) }
  }

  if (isEditing) {
    return (
      <div className="max-w-2xl space-y-3">
        <RichTextEditor
          content={draft}
          onChange={setDraft}
          placeholder="Descrizione del luogo…"
          minHeight={340}
        />
        <div className="flex gap-2">
          <button onClick={handleSave} disabled={isSaving}
            className="px-4 py-2 bg-gold/15 hover:bg-gold/25 border border-gold/35 text-gold text-sm rounded-sm transition-colors disabled:opacity-50">
            {isSaving ? 'Salvataggio…' : 'Salva'}
          </button>
          <button onClick={() => setIsEditing(false)}
            className="px-4 py-2 text-sm text-parchment/50 hover:text-parchment transition-colors">
            Annulla
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      {isAuthenticated && (
        <button onClick={handleEdit}
          className="mb-4 text-gold/40 hover:text-gold/80 text-xs font-body
                     border border-gold/20 hover:border-gold/40 px-2 py-1
                     rounded-sm transition-all duration-150">
          ✏️ Modifica descrizione
        </button>
      )}
      {place.description ? (
        <ContentDisplay content={place.description} />
      ) : (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
          <span className="text-4xl opacity-30">📜</span>
          <p className="font-body text-muted/50 text-sm">Nessuna descrizione disponibile.</p>
        </div>
      )}
    </div>
  )
}

// ── Tab Personaggi ─────────────────────────────────────────────────────────────

function CharactersTab({ npcs, placeId, isAuthenticated, onNewNpc, onEditNpc, onDeleteNpc }: {
  npcs:            ReturnType<typeof useCityNPCs>['npcs']
  placeId:         string
  isAuthenticated: boolean
  onNewNpc:        () => void
  onEditNpc:       (npc: NPC) => void
  onDeleteNpc:     (npc: NPC) => void
}) {
  const groups: Map<string, typeof npcs> = new Map()
  const ungrouped: typeof npcs = []
  for (const npc of npcs) {
    if (npc.group) { groups.set(npc.group, [...(groups.get(npc.group) ?? []), npc]) }
    else           { ungrouped.push(npc) }
  }

  const cardProps = isAuthenticated ? { onEdit: onEditNpc, onDelete: onDeleteNpc } : {}
  const renderGrid = (list: typeof npcs) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 stagger-grid">
      {list.map(npc => <NPCCard key={npc.id} npc={npc} cityId={placeId} basePath="altri-luoghi" {...cardProps} />)}
    </div>
  )

  return (
    <div className="space-y-8">
      {isAuthenticated && (
        <div>
          <button onClick={onNewNpc}
            className="text-gold/40 hover:text-gold/80 text-xs font-body
                       border border-gold/20 hover:border-gold/40 px-3 py-1.5
                       rounded-sm transition-all duration-150">
            + Nuovo Personaggio
          </button>
        </div>
      )}
      {npcs.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
          <span className="text-4xl opacity-30">👥</span>
          <p className="font-body text-muted/50 text-sm">Nessun personaggio registrato.</p>
        </div>
      )}
      {ungrouped.length > 0 && renderGrid(ungrouped)}
      {[...groups.entries()].map(([groupName, members]) => (
        <div key={groupName}>
          <div className="flex items-center gap-3 mb-3">
            <span className="font-display text-xs tracking-widest uppercase text-gold/60">{groupName}</span>
            <div className="flex-1 h-px bg-border-dark" />
          </div>
          {renderGrid(members)}
        </div>
      ))}
    </div>
  )
}
