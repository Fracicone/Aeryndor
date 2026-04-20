/**
 * Pagina singolo articolo lore.
 * Breadcrumb adattivo con sezione, navigazione prev/next.
 */

import { useState }            from 'react'
import { useParams, Link }     from 'react-router-dom'
import { Breadcrumb }          from '@/components/layout/Breadcrumb'
import { FullPageLoader }      from '@/components/ui/LoadingSpinner'
import { LoreFormModal }       from '@/components/forms/LoreFormModal'
import { ConfirmModal }        from '@/components/ui/ConfirmModal'
import { useLoreArticle }      from '@/hooks/useWorldData'
import { useAuth }             from '@/hooks/useAuth'
import { useWorldStore }       from '@/stores/world-store'
import { ContentDisplay }      from '@/components/ui/MarkdownContent'
import { useDocumentTitle }    from '@/hooks/useDocumentTitle'

export function LoreArticlePage() {
  const { articleId }                          = useParams<{ sectionId: string; articleId: string }>()
  const { article, section, siblings, isLoading, error } = useLoreArticle(articleId)
  const { isAuthenticated }                    = useAuth()
  const { deleteLoreArticle }                  = useWorldStore()
  const [editOpen, setEditOpen]                = useState(false)
  const [confirmDelete, setConfirmDelete]      = useState(false)
  const [isDeleting, setIsDeleting]            = useState(false)
  useDocumentTitle(article?.title)

  if (isLoading) return <FullPageLoader label="Caricamento articolo…" />
  if (error)     return <p className="p-8 font-body text-crimson-light">{error}</p>
  if (!article)  return <p className="p-8 font-body text-muted">Articolo non trovato.</p>

  const currentIdx  = siblings.findIndex(a => a.id === article.id)
  const prevArticle = currentIdx > 0 ? siblings[currentIdx - 1] : null
  const nextArticle = currentIdx < siblings.length - 1 ? siblings[currentIdx + 1] : null

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await deleteLoreArticle(article.id)
      // Naviga alla sezione dopo eliminazione
      window.history.back()
    } catch {
      setIsDeleting(false)
      setConfirmDelete(false)
    }
  }

  return (
    <div className="min-h-full animate-page">

      <LoreFormModal isOpen={editOpen} onClose={() => setEditOpen(false)} article={article} />

      <ConfirmModal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Elimina articolo"
        message={`Sei sicuro di voler eliminare "${article.title}"?`}
        confirmLabel="Sì, elimina"
        isLoading={isDeleting}
      />

      {/* ── Striscia sezione ─────────────────────────────────────────────── */}
      <div className="relative px-6 pt-6 pb-5 border-b border-border-dark overflow-hidden">
        <div className="absolute right-6 top-1/2 -translate-y-1/2 text-[60px] leading-none select-none pointer-events-none opacity-[0.05]">
          {section?.emoji ?? '📄'}
        </div>

        <Breadcrumb items={[
          { label: 'Mondo', to: '/' },
          ...(siblings.length > 1 && section
            ? [{ label: section.name, to: `/lore/${section.id}` }]
            : section ? [{ label: section.name }] : []
          ),
          { label: article.title },
        ]} />

        <div className="flex items-start gap-3 mt-3">
          <span className="text-2xl mt-0.5">{section?.emoji ?? '📄'}</span>
          <div className="flex-1">
            <div className="flex items-start gap-3 flex-wrap">
              <h1 className="font-display text-2xl lg:text-3xl text-parchment leading-tight tracking-wide">
                {article.title}
              </h1>
              {isAuthenticated && (
                <div className="flex gap-2 mt-1">
                  <button
                    onClick={() => setEditOpen(true)}
                    className="text-gold/40 hover:text-gold/80 text-xs font-body
                               border border-gold/20 hover:border-gold/40 px-2 py-1
                               rounded-sm transition-all duration-150 flex-shrink-0"
                  >
                    ✏️ Modifica
                  </button>
                  <button
                    onClick={() => setConfirmDelete(true)}
                    className="text-crimson/40 hover:text-crimson/80 text-xs font-body
                               border border-crimson/20 hover:border-crimson/40 px-2 py-1
                               rounded-sm transition-all duration-150 flex-shrink-0"
                  >
                    🗑️ Elimina
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Contenuto ───────────────────────────────────────────────────── */}
      <div className="px-6 py-8 max-w-3xl">
        <ContentDisplay content={article.content} />
      </div>

      {/* ── Navigazione prev/next ────────────────────────────────────────── */}
      {(prevArticle || nextArticle) && (
        <div className="px-6 pb-10 max-w-3xl">
          <div className="border-t border-border-dark pt-6 flex justify-between gap-4">
            {prevArticle ? (
              <Link to={`/lore/${article.sectionId}/${prevArticle.id}`}
                className="group flex items-center gap-2 text-sm font-body text-muted hover:text-gold transition-colors duration-150 max-w-[45%]">
                <span className="flex-shrink-0 text-xs group-hover:-translate-x-0.5 transition-transform">←</span>
                <span className="truncate">{prevArticle.title}</span>
              </Link>
            ) : <div />}
            {nextArticle ? (
              <Link to={`/lore/${article.sectionId}/${nextArticle.id}`}
                className="group flex items-center gap-2 text-sm font-body text-muted hover:text-gold transition-colors duration-150 max-w-[45%] ml-auto">
                <span className="truncate text-right">{nextArticle.title}</span>
                <span className="flex-shrink-0 text-xs group-hover:translate-x-0.5 transition-transform">→</span>
              </Link>
            ) : <div />}
          </div>
        </div>
      )}

      {/* ── Torna alla sezione ───────────────────────────────────────────── */}
      {section && (
        <div className="px-6 pb-10">
          <Link to={`/lore/${section.id}`}
            className="inline-flex items-center gap-2 font-body text-sm text-muted/60 hover:text-gold transition-colors duration-150">
            <span className="text-xs">←</span>
            <span>Torna a {section.name}</span>
          </Link>
        </div>
      )}
    </div>
  )
}
