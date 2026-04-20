/**
 * Card per un articolo lore nella lista sezione.
 * Supporta onEdit e onDelete (visibili al hover se passati).
 */

import { Link } from 'react-router-dom'
import type { LoreArticle } from '@/types'
import { truncate } from '@/utils/helpers'

interface LoreCardProps {
  article:   LoreArticle
  onEdit?:   (article: LoreArticle) => void
  onDelete?: (article: LoreArticle) => void
}

export function LoreCard({ article, onEdit, onDelete }: LoreCardProps) {
  const preview = truncate(article.content.replace(/\n+/g, ' ').trim(), 140)

  return (
    <div className="group/card relative">
      <Link
        to={`/lore/${article.sectionId}/${article.id}`}
        className="group block card p-5 hover:border-gold/30
                   transition-all duration-200
                   hover:shadow-[0_4px_24px_rgba(201,168,76,0.06)]"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="font-display text-base tracking-wide text-parchment
                           group-hover:text-gold transition-colors duration-150 leading-snug">
              {article.title}
            </h2>
            {preview && (
              <p className="mt-2 font-body text-sm text-muted/60 leading-relaxed line-clamp-2">
                {preview}
              </p>
            )}
          </div>
          <span className="flex-shrink-0 text-muted/30 group-hover:text-gold/60
                           transition-colors duration-150 text-lg mt-0.5">›</span>
        </div>
      </Link>

      {/* Bottoni edit/delete: visibili al hover se i callback sono passati */}
      {(onEdit || onDelete) && (
        <div className="absolute top-2 right-8 flex gap-1
                        opacity-0 group-hover/card:opacity-100 transition-opacity">
          {onEdit && (
            <button
              onClick={() => onEdit(article)}
              title="Modifica"
              className="px-2 py-1 rounded-sm bg-bg-deep/90 border border-gold/20
                         hover:border-gold/50 text-gold/50 hover:text-gold
                         text-[11px] transition-colors"
            >
              ✏️
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(article)}
              title="Elimina"
              className="px-2 py-1 rounded-sm bg-bg-deep/90 border border-crimson/20
                         hover:border-crimson/50 text-crimson/50 hover:text-crimson
                         text-[11px] transition-colors"
            >
              🗑️
            </button>
          )}
        </div>
      )}
    </div>
  )
}
