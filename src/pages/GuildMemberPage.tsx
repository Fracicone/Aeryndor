/**
 * Pagina dettaglio membro della Gilda dei Frammenti.
 * Stesso layout di NPCPage ma con breadcrumb Gilda.
 */

import { useState }         from 'react'
import { Link, useParams }  from 'react-router-dom'
import { Breadcrumb }        from '@/components/layout/Breadcrumb'
import { Badge }             from '@/components/ui/Badge'
import { NPCPageSkeleton }   from '@/components/ui/Skeleton'
import { NPCFormModal }      from '@/components/forms/NPCFormModal'
import { useNPC }            from '@/hooks/useWorldData'
import { useDocumentTitle }  from '@/hooks/useDocumentTitle'
import { useAuth }           from '@/hooks/useAuth'
import { ContentDisplay }    from '@/components/ui/MarkdownContent'

export function GuildMemberPage() {
  const { npcId }                       = useParams<{ npcId: string }>()
  const { npc, isLoading, error }       = useNPC(npcId)
  const { isAuthenticated }             = useAuth()
  const [editOpen, setEditOpen]         = useState(false)
  useDocumentTitle(npc?.name)

  if (isLoading) return <NPCPageSkeleton />
  if (error)     return <p className="p-8 font-body text-crimson-light">{error}</p>
  if (!npc)      return <p className="p-8 font-body text-muted">Membro non trovato.</p>

  const hasPortrait    = !!npc.portraitImageUrl
  const hasDescription = !!npc.description?.trim()

  return (
    <div className="min-h-full animate-page">

      {/* Modale modifica membro */}
      <NPCFormModal isOpen={editOpen} onClose={() => setEditOpen(false)} npc={npc} />

      {/* ── Breadcrumb ───────────────────────────────────────────────────── */}
      <div className="px-6 pt-6 pb-0">
        <Breadcrumb items={[
          { label: 'Mondo',               to: '/'                    },
          { label: 'Gilda dei Frammenti', to: '/gilda-dei-frammenti' },
          { label: npc.name                                          },
        ]} />
      </div>

      {/* ── Corpo pagina ─────────────────────────────────────────────────── */}
      <div className={`flex flex-col lg:flex-row gap-0 lg:gap-8 px-6 py-6 ${
        hasPortrait ? 'lg:items-start' : ''
      }`}>

        {/* Ritratto */}
        {hasPortrait && (
          <div className="flex-shrink-0 w-full lg:w-72 xl:w-80 mb-6 lg:mb-0">
            <div className="relative group overflow-hidden border border-gold/20
                            shadow-[0_8px_40px_rgba(0,0,0,0.7)]">
              <img
                src={npc.portraitImageUrl!}
                alt={`Ritratto di ${npc.name}`}
                loading="lazy"
                className="w-full object-cover object-top
                           transition-transform duration-500 group-hover:scale-[1.02]"
                style={{ maxHeight: '520px' }}
              />
            </div>
          </div>
        )}

        {/* Scheda */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-3xl lg:text-4xl text-gold tracking-wide leading-tight">
              {npc.name}
            </h1>
            {isAuthenticated && (
              <button
                onClick={() => setEditOpen(true)}
                className="text-gold/40 hover:text-gold/80 text-xs font-body
                           border border-gold/20 hover:border-gold/40 px-2 py-1
                           rounded-sm transition-all duration-150 flex-shrink-0 self-center"
              >
                ✏️ Modifica
              </button>
            )}
          </div>

          {npc.role && (
            <p className="mt-1 font-body text-sm text-gold/50 italic">{npc.role}</p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <Badge variant="gold">Gilda dei Frammenti</Badge>
            {npc.group && <Badge variant="gold">{npc.group}</Badge>}
          </div>

          <div className="flex items-center gap-3 my-5">
            <div className="h-px flex-1 bg-gradient-to-r from-gold/30 to-transparent" />
            <span className="text-gold/30 text-xs">✦</span>
          </div>

          {hasDescription ? (
            <ContentDisplay content={npc.description!} />
          ) : (
            <p className="font-body text-muted/50 italic">
              Nessuna scheda disponibile per questo membro.
            </p>
          )}

          <div className="mt-10 pt-5 border-t border-border-dark">
            <Link
              to="/gilda-dei-frammenti"
              className="inline-flex items-center gap-2 font-body text-sm
                         text-muted hover:text-gold transition-colors duration-150"
            >
              <span className="text-xs">←</span>
              <span>Torna alla Gilda dei Frammenti</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
