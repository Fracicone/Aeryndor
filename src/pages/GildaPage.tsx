/**
 * Pagina principale della Gilda dei Frammenti.
 * Tabs: Diario della Gilda | Membri | Extra
 */

import { useState }           from 'react'
import { Breadcrumb }         from '@/components/layout/Breadcrumb'
import { Tabs }               from '@/components/ui/Tabs'
import { GuildDiaryTab }      from '@/components/guild/GuildDiaryTab'
import { GuildMembersTab }    from '@/components/guild/GuildMembersTab'
import { GuildExtraTab }      from '@/components/guild/GuildExtraTab'
import { useGuildDiary, useGuildMembers } from '@/hooks/useWorldData'
import { useWorldStore }      from '@/stores/world-store'
import { useDocumentTitle }   from '@/hooks/useDocumentTitle'
import { useAuth }            from '@/hooks/useAuth'

type TabId = 'diary' | 'members' | 'extra'

export function GildaPage() {
  const { entries, isLoading: loadingDiary } = useGuildDiary()
  const { members, isLoading: loadingNpcs  } = useGuildMembers()
  const { extraContent }                     = useWorldStore()
  const { isAuthenticated }                  = useAuth()
  const [activeTab, setActiveTab]            = useState<TabId>('diary')
  useDocumentTitle('Gilda dei Frammenti')

  const isLoading = loadingDiary || loadingNpcs

  // Extra senza cityId e senza sectionId appartengono alla Gilda
  const guildExtra = extraContent.filter(e => !e.cityId && !e.sectionId)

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
        {activeTab === 'diary'   && <GuildDiaryTab   entries={entries}  isAuthenticated={isAuthenticated} />}
        {activeTab === 'members' && <GuildMembersTab members={members}  isAuthenticated={isAuthenticated} />}
        {activeTab === 'extra'   && <GuildExtraTab   extraContent={guildExtra} isAuthenticated={isAuthenticated} />}
      </div>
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
