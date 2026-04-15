/**
 * Card di un NPC per la griglia nella pagina città.
 * Mostra ritratto (o iniziali fallback), nome, gruppo opzionale.
 * Click → naviga alla pagina NPC.
 */

import { Link } from 'react-router-dom'
import type { NPC } from '@/types'
import { initials } from '@/utils/helpers'

interface NPCCardProps {
  npc:       NPC
  cityId:    string
  /** Percorso base del contenitore: 'city' per città, 'altri-luoghi' per luoghi */
  basePath?: string
  /** Sovrascrive completamente l'URL di destinazione */
  customTo?: string
}

export function NPCCard({ npc, cityId, basePath = 'city', customTo }: NPCCardProps) {
  return (
    <Link
      to={customTo ?? `/${basePath}/${cityId}/npc/${npc.id}`}
      className="group flex flex-col overflow-hidden rounded-sm
                 border border-border-dark hover:border-gold/40
                 bg-bg-card transition-all duration-200
                 hover:shadow-[0_4px_20px_rgba(201,168,76,0.08)]"
    >
      {/* Ritratto */}
      <div className="relative aspect-[3/4] overflow-hidden bg-bg-elevated flex-shrink-0">
        {npc.portraitImageUrl ? (
          <img
            src={npc.portraitImageUrl}
            alt={npc.name}
            className="w-full h-full object-cover object-top
                       opacity-80 group-hover:opacity-100
                       group-hover:scale-[1.04]
                       transition-all duration-300 ease-out"
          />
        ) : (
          /* Placeholder con iniziali */
          <div className="w-full h-full flex flex-col items-center justify-center gap-2">
            <span className="font-display text-3xl text-gold/20 select-none">
              {initials(npc.name)}
            </span>
            <span className="text-muted/20 text-xl">⚔</span>
          </div>
        )}

        {/* Badge gruppo (es. "Custodi del velo") */}
        {npc.group && (
          <div className="absolute bottom-0 inset-x-0 px-2 py-1
                          bg-gradient-to-t from-bg-deep/90 to-transparent">
            <p className="font-display text-[9px] tracking-widest uppercase
                          text-gold/60 truncate">
              {npc.group}
            </p>
          </div>
        )}

        {/* Overlay hover */}
        <div className="absolute inset-0 bg-gold/0 group-hover:bg-gold/5
                        transition-colors duration-200" />
      </div>

      {/* Nome */}
      <div className="p-2.5 flex-1">
        <p className="font-display text-[12px] leading-tight tracking-wide
                      text-parchment group-hover:text-gold
                      transition-colors duration-150 line-clamp-2">
          {npc.name}
        </p>
        {/* Descrizione breve solo se non ha ritratto */}
        {!npc.portraitImageUrl && npc.description && (
          <p className="mt-1 font-body text-[11px] text-muted/50 line-clamp-2">
            {npc.description.slice(0, 60)}…
          </p>
        )}
      </div>
    </Link>
  )
}
