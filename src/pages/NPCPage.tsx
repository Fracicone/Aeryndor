/**
 * Pagina dettaglio NPC.
 * Layout due colonne: ritratto (sinistra) + scheda personaggio (destra).
 * Mobile: stack verticale.
 */

import { useState }         from 'react'
import { Link, useParams } from 'react-router-dom'
import { Breadcrumb }       from '@/components/layout/Breadcrumb'
import { Badge }            from '@/components/ui/Badge'
import { NPCPageSkeleton }  from '@/components/ui/Skeleton'
import { NPCFormModal }     from '@/components/forms/NPCFormModal'
import { useNPC }           from '@/hooks/useWorldData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useAuth }          from '@/hooks/useAuth'
import { ContentDisplay }   from '@/components/ui/MarkdownContent'

export function NPCPage() {
  const { cityId, npcId }       = useParams<{ cityId: string; npcId: string }>()
  const { npc, city, isLoading, error } = useNPC(npcId)
  const { isAuthenticated }     = useAuth()
  const [editOpen, setEditOpen] = useState(false)
  useDocumentTitle(npc?.name)

  if (isLoading) return <NPCPageSkeleton />
  if (error)     return <p className="p-8 font-body text-crimson-light">{error}</p>
  if (!npc)      return <p className="p-8 font-body text-muted">Personaggio non trovato.</p>

  const hasPortrait    = !!npc.portraitImageUrl
  const hasDescription = !!npc.description?.trim()

  // Adatta i link in base al tipo di luogo (città vs altro luogo)
  const isPlace     = city?.locationType === 'place'
  const sectionTo   = isPlace ? '/altri-luoghi' : '/cities'
  const backTo      = isPlace ? `/altri-luoghi/${city?.id}` : `/city/${cityId}`

  return (
    <div className="min-h-full animate-page">

      {/* Modale modifica NPC */}
      <NPCFormModal isOpen={editOpen} onClose={() => setEditOpen(false)} npc={npc} />

      {/* ── Header breadcrumb ─────────────────────────────────────────────── */}
      <div className="px-6 pt-6 pb-0">
        <Breadcrumb items={[
          { label: 'Mondo',                                    to: '/'        },
          { label: isPlace ? 'Altri Luoghi' : 'Città',         to: sectionTo  },
          { label: city?.name ?? '…',                          to: backTo     },
          { label: npc.name                                                   },
        ]} />
      </div>

      {/* ── Corpo pagina ──────────────────────────────────────────────────── */}
      <div className={`flex flex-col lg:flex-row gap-0 lg:gap-8 px-6 py-6 ${
        hasPortrait ? 'lg:items-start' : ''
      }`}>

        {/* ── Colonna sinistra: ritratto ───────────────────────────────────── */}
        {hasPortrait && (
          <div className="flex-shrink-0 w-full lg:w-72 xl:w-80 mb-6 lg:mb-0">
            <PortraitFrame src={npc.portraitImageUrl!} name={npc.name} />
          </div>
        )}

        {/* ── Colonna destra: scheda personaggio ──────────────────────────── */}
        <div className="flex-1 min-w-0">

          {/* Nome */}
          <div className="flex items-center gap-3">
            <h1 className="font-display text-3xl lg:text-4xl text-gold tracking-wide
                           leading-tight">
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

          {/* Ruolo breve */}
          {npc.role && (
            <p className="mt-1 font-body text-sm text-gold/50 italic">{npc.role}</p>
          )}

          {/* Badge gruppo + città */}
          <div className="flex flex-wrap items-center gap-2 mt-3">
            {npc.group && (
              <Badge variant="gold">{npc.group}</Badge>
            )}
            {city && (
              <Link
                to={backTo}
                className="inline-flex items-center gap-1.5 text-sm font-body
                           text-muted hover:text-gold transition-colors duration-150"
              >
                <span>{isPlace ? '🏕️' : '🏰'}</span>
                <span>{city.name}</span>
              </Link>
            )}
          </div>

          {/* Divisore decorativo */}
          <div className="flex items-center gap-3 my-5">
            <div className="h-px flex-1 bg-gradient-to-r from-gold/30 to-transparent" />
            <span className="text-gold/30 text-xs">✦</span>
          </div>

          {/* Descrizione */}
          {hasDescription ? (
            <ContentDisplay content={npc.description!} />
          ) : (
            <p className="font-body text-muted/50 italic">
              Nessuna scheda disponibile per questo personaggio.
            </p>
          )}

          {/* Footer: torna alla città o al luogo */}
          <div className="mt-10 pt-5 border-t border-border-dark">
            <Link
              to={backTo}
              className="inline-flex items-center gap-2 font-body text-sm
                         text-muted hover:text-gold transition-colors duration-150"
            >
              <span className="text-xs">←</span>
              <span>Torna a {city?.name ?? (isPlace ? 'luogo' : 'città')}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Ritratto con cornice decorativa ────────────────────────────────────────────

function PortraitFrame({ src, name }: { src: string; name: string }) {
  return (
    <div className="relative group">
      {/* Cornice esterna dorata (decorativa, angoli) */}
      <div className="absolute inset-0 pointer-events-none z-10">
        <CornerDecoration position="top-left" />
        <CornerDecoration position="top-right" />
        <CornerDecoration position="bottom-left" />
        <CornerDecoration position="bottom-right" />
      </div>

      {/* Immagine */}
      <div className="overflow-hidden border border-gold/20
                      shadow-[0_8px_40px_rgba(0,0,0,0.7)]">
        <img
          src={src}
          alt={`Ritratto di ${name}`}
          loading="lazy"
          className="w-full object-cover object-top
                     transition-transform duration-500 ease-out
                     group-hover:scale-[1.02]"
          style={{ maxHeight: '520px' }}
        />
      </div>

      {/* Alone dorato sotto al passaggio del mouse */}
      <div className="absolute inset-0 border border-gold/0
                      group-hover:border-gold/20 transition-colors duration-300
                      pointer-events-none" />
    </div>
  )
}

// Angoli decorativi SVG in stile fantasy
type CornerPos = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

function CornerDecoration({ position }: { position: CornerPos }) {
  const rotate = {
    'top-left':     'rotate-0',
    'top-right':    'rotate-90',
    'bottom-right': 'rotate-180',
    'bottom-left':  'rotate-270',
  }[position]

  const placement = {
    'top-left':     'top-0 left-0',
    'top-right':    'top-0 right-0',
    'bottom-left':  'bottom-0 left-0',
    'bottom-right': 'bottom-0 right-0',
  }[position]

  return (
    <div className={`absolute ${placement} w-6 h-6`}>
      <svg
        viewBox="0 0 24 24"
        className={`w-full h-full text-gold/50 ${rotate}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      >
        <path d="M1 1 L10 1 L10 3 L3 3 L3 10 L1 10 Z" fill="currentColor" stroke="none" />
      </svg>
    </div>
  )
}
