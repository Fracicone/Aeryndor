/**
 * Pagina singolo articolo lore.
 * Header con categoria + titolo, testo completo formattato,
 * navigazione prev/next all'interno della categoria.
 */

import { useParams, Link } from 'react-router-dom'
import { Breadcrumb }     from '@/components/layout/Breadcrumb'
import { Badge }          from '@/components/ui/Badge'
import { FullPageLoader } from '@/components/ui/LoadingSpinner'
import { useLoreArticle, useLore } from '@/hooks/useWorldData'
import { loreCategoryLabel, loreCategoryIcon } from '@/utils/helpers'
import { useAuth }        from '@/hooks/useAuth'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { LORE_META }      from '@/types/lore-meta'
import type { LoreCategory } from '@/types'

export function LoreArticlePage() {
  const { category, articleId }        = useParams<{ category: string; articleId: string }>()
  const cat                            = category as LoreCategory
  const { article, isLoading, error }  = useLoreArticle(articleId)
  const { articles: siblingArticles }  = useLore(cat)
  const { isAuthenticated }            = useAuth()

  if (isLoading) return <FullPageLoader label="Caricamento articolo…" />
  if (error)     return <p className="p-8 font-body text-crimson-light">{error}</p>
  if (!article)  return <p className="p-8 font-body text-muted">Articolo non trovato.</p>

  const meta      = LORE_META[cat]
  const catLabel  = loreCategoryLabel(cat)
  const catIcon   = loreCategoryIcon(cat)

  // Calcola articolo precedente e successivo nella categoria
  const currentIdx = siblingArticles.findIndex(a => a.id === article.id)
  const prevArticle = currentIdx > 0 ? siblingArticles[currentIdx - 1] : null
  const nextArticle = currentIdx < siblingArticles.length - 1
    ? siblingArticles[currentIdx + 1]
    : null

  return (
    <div className="min-h-full animate-page">

      {/* ── Striscia categoria ───────────────────────────────────────────── */}
      <div className="relative px-6 pt-6 pb-5 border-b border-border-dark overflow-hidden">
        {/* Icona di sfondo */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 text-[60px]
                        leading-none select-none pointer-events-none opacity-[0.05]">
          {catIcon}
        </div>

        <Breadcrumb items={[
          { label: 'Mondo',    to: '/'              },
          // Vai alla lista solo se ci sono più articoli, altrimenti torna alla lista vuota
          ...(siblingArticles.length > 1
            ? [{ label: catLabel, to: `/lore/${cat}` }]
            : [{ label: catLabel }]
          ),
          { label: article.title },
        ]} />

        <div className="flex items-start gap-3 mt-3">
          <span className="text-2xl mt-0.5">{catIcon}</span>
          <div>
            <Badge variant="gold" className="mb-2">
              {catLabel}
            </Badge>
            <div className="flex items-start gap-3">
              <h1 className="font-display text-2xl lg:text-3xl text-parchment
                             leading-tight tracking-wide">
                {article.title}
              </h1>
              {isAuthenticated && (
                <button
                  onClick={() => alert('Funzionalità in arrivo!')}
                  className="text-gold/40 hover:text-gold/80 text-xs font-body
                             border border-gold/20 hover:border-gold/40 px-2 py-1
                             rounded-sm transition-all duration-150 flex-shrink-0 mt-1"
                >
                  ✏️ Modifica
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Descrizione categoria come sottotitolo */}
        {meta && (
          <p className="mt-2 ml-9 font-body text-sm text-muted/50 max-w-xl">
            {meta.description}
          </p>
        )}
      </div>

      {/* ── Contenuto articolo ───────────────────────────────────────────── */}
      <div className="px-6 py-8 max-w-3xl">
        <MarkdownContent content={article.content} />
      </div>

      {/* ── Navigazione prev/next ────────────────────────────────────────── */}
      {(prevArticle || nextArticle) && (
        <div className="px-6 pb-10 max-w-3xl">
          <div className="border-t border-border-dark pt-6 flex justify-between gap-4">
            {prevArticle ? (
              <Link
                to={`/lore/${cat}/${prevArticle.id}`}
                className="group flex items-center gap-2 text-sm font-body
                           text-muted hover:text-gold transition-colors duration-150
                           max-w-[45%]"
              >
                <span className="flex-shrink-0 text-xs group-hover:-translate-x-0.5
                                 transition-transform">←</span>
                <span className="truncate">{prevArticle.title}</span>
              </Link>
            ) : <div />}

            {nextArticle ? (
              <Link
                to={`/lore/${cat}/${nextArticle.id}`}
                className="group flex items-center gap-2 text-sm font-body
                           text-muted hover:text-gold transition-colors duration-150
                           max-w-[45%] ml-auto"
              >
                <span className="truncate text-right">{nextArticle.title}</span>
                <span className="flex-shrink-0 text-xs group-hover:translate-x-0.5
                                 transition-transform">→</span>
              </Link>
            ) : <div />}
          </div>
        </div>
      )}

      {/* ── Link torna alla categoria ────────────────────────────────────── */}
      <div className="px-6 pb-10">
        <Link
          to={`/lore/${cat}`}
          className="inline-flex items-center gap-2 font-body text-sm
                     text-muted/60 hover:text-gold transition-colors duration-150"
        >
          <span className="text-xs">←</span>
          <span>Torna a {catLabel}</span>
        </Link>
      </div>
    </div>
  )
}

