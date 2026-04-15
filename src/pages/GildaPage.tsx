/**
 * Pagina principale della Gilda dei Frammenti.
 * Tabs: Diario della Gilda | Membri | Extra
 */

import { useState } from 'react'
import { Link }            from 'react-router-dom'
import { Breadcrumb }      from '@/components/layout/Breadcrumb'
import { Tabs }            from '@/components/ui/Tabs'
import { NPCCard }         from '@/components/entities/NPCCard'
import { useGuildDiary, useGuildMembers } from '@/hooks/useWorldData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import type { GuildDiaryEntry } from '@/types'

type TabId = 'diary' | 'members' | 'extra'

// ── Componente principale ─────────────────────────────────────────────────────

export function GildaPage() {
  const { entries, isLoading: loadingDiary } = useGuildDiary()
  const { members, isLoading: loadingNpcs  } = useGuildMembers()
  const [activeTab, setActiveTab]            = useState<TabId>('diary')
  useDocumentTitle('Gilda dei Frammenti')

  const isLoading = loadingDiary || loadingNpcs

  const tabs: Array<{ id: TabId; label: string; icon: string }> = [
    { id: 'diary',   label: entries.length > 0 ? `Diario (${entries.length})` : 'Diario della Gilda', icon: '📓' },
    { id: 'members', label: members.length > 0 ? `Membri (${members.length})` : 'Membri',             icon: '👥' },
    { id: 'extra',   label: 'Extra',                                                                   icon: '🗃️' },
  ]

  if (isLoading) return <GildaPageSkeleton />

  return (
    <div className="h-full flex flex-col animate-page overflow-hidden">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="px-6 pt-6 pb-0 flex-shrink-0">
        <Breadcrumb items={[{ label: 'Mondo', to: '/' }, { label: 'Gilda dei Frammenti' }]} />

        <div className="mt-3 flex items-center gap-3">
          <span className="text-2xl">⚔️</span>
          <h1 className="font-display text-3xl text-gold tracking-wide">
            Gilda dei Frammenti
          </h1>
        </div>
        <p className="mt-1 font-body text-muted text-sm max-w-xl">
          Origini, struttura e segreti della misteriosa Gilda, custode di conoscenze antiche.
        </p>
      </div>

      {/* ── Divisore decorativo ─────────────────────────────────────────── */}
      <div className="mx-6 my-4 flex items-center gap-3 flex-shrink-0">
        <div className="h-px flex-1 bg-gradient-to-r from-gold/30 to-transparent" />
        <span className="text-gold/30 text-xs">✦</span>
      </div>

      {/* ── Tabs ────────────────────────────────────────────────────────── */}
      <div className="px-6 flex-shrink-0">
        <Tabs tabs={tabs} active={activeTab} onChange={id => setActiveTab(id as TabId)} />
      </div>

      {/* ── Contenuto ───────────────────────────────────────────────────── */}
      <div className="flex-1 px-6 py-5 overflow-y-auto">
        {activeTab === 'diary'   && <DiaryTab entries={entries} />}
        {activeTab === 'members' && <MembersTab members={members} />}
        {activeTab === 'extra'   && <ExtraTab />}
      </div>
    </div>
  )
}

// ── Tab Diario ─────────────────────────────────────────────────────────────────

function DiaryTab({ entries }: { entries: GuildDiaryEntry[] }) {
  if (entries.length === 0) {
    return <EmptyState icon="📓" message="Nessuna voce nel diario ancora registrata." />
  }

  return (
    <div className="max-w-2xl space-y-3">
      {entries.map(entry => (
        <Link
          key={entry.id}
          to={`/gilda-dei-frammenti/diario/${entry.id}`}
          className="card p-4 flex items-center gap-4
                     hover:border-gold/30 transition-all duration-150 group
                     hover:shadow-[0_4px_20px_rgba(201,168,76,0.06)]"
        >
          <div className="flex-shrink-0 w-10 h-10 rounded-sm bg-gold/5
                          border border-gold/20 flex items-center justify-center">
            <span className="text-lg opacity-60">📓</span>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-parchment text-base tracking-wide
                           group-hover:text-gold transition-colors truncate">
              {entry.title}
            </h3>
          </div>
          <span className="text-muted/20 group-hover:text-gold/40
                           transition-colors text-lg flex-shrink-0">›</span>
        </Link>
      ))}
    </div>
  )
}

// ── Tab Membri ─────────────────────────────────────────────────────────────────

function MembersTab({ members }: { members: ReturnType<typeof useGuildMembers>['members'] }) {
  if (members.length === 0) {
    return <EmptyState icon="👥" message="Nessun membro registrato nella Gilda." />
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 stagger-grid">
      {members.map(npc => (
        <NPCCard
          key={npc.id}
          npc={npc}
          cityId={npc.cityId}
          customTo={`/gilda-dei-frammenti/membri/${npc.id}`}
        />
      ))}
    </div>
  )
}

// ── Tab Extra ──────────────────────────────────────────────────────────────────

function ExtraTab() {
  return <EmptyState icon="🗃️" message="Nessun contenuto extra disponibile." />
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

// ── Skeleton loading ───────────────────────────────────────────────────────────

function GildaPageSkeleton() {
  return (
    <div className="p-6 max-w-2xl space-y-4 animate-pulse">
      <div className="h-3 w-32 bg-bg-elevated rounded-sm" />
      <div className="h-8 w-64 bg-bg-elevated rounded-sm" />
      <div className="h-px w-full bg-bg-elevated rounded-sm mt-4" />
      <div className="flex gap-3 mt-2">
        {[1,2,3].map(i => <div key={i} className="h-8 w-24 bg-bg-elevated rounded-sm" />)}
      </div>
      {[1,2,3].map(i => (
        <div key={i} className="h-14 w-full bg-bg-elevated rounded-sm" />
      ))}
    </div>
  )
}
