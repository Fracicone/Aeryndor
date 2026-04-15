/**
 * Card per un articolo lore nella lista LorePage.
 */

import { Link } from 'react-router-dom'
import type { LoreArticle } from '@/types'
import { truncate } from '@/utils/helpers'

interface LoreCardProps {
  article: LoreArticle
}

export function LoreCard({ article }: LoreCardProps) {
  const preview = truncate(article.content.replace(/\n+/g, ' ').trim(), 140)

  return (
    <Link
      to={`/lore/${article.category}/${article.id}`}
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
        {/* Freccia */}
        <span className="flex-shrink-0 text-muted/30 group-hover:text-gold/60
                         transition-colors duration-150 text-lg mt-0.5">
          ›
        </span>
      </div>
    </Link>
  )
}
