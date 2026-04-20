/**
 * Tab "Articoli" di una sezione Lore.
 * Mostra griglia di LoreCard con CRUD completo (solo autenticati).
 */

import { useState }        from 'react'
import { LoreCard }        from '@/components/entities/LoreCard'
import { LoreFormModal }   from '@/components/forms/LoreFormModal'
import { ConfirmModal }    from '@/components/ui/ConfirmModal'
import { useWorldStore }   from '@/stores/world-store'
import type { LoreArticle } from '@/types'

interface Props {
  sectionId:       string
  articles:        LoreArticle[]
  isAuthenticated: boolean
}

export function LoreArticlesTab({ sectionId, articles, isAuthenticated }: Props) {
  const { deleteLoreArticle } = useWorldStore()

  const [formOpen,     setFormOpen]     = useState(false)
  const [editTarget,   setEditTarget]   = useState<LoreArticle | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<LoreArticle | null>(null)
  const [isDeleting,   setIsDeleting]   = useState(false)

  const openCreate = () => { setEditTarget(null); setFormOpen(true) }
  const openEdit   = (a: LoreArticle) => { setEditTarget(a); setFormOpen(true) }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await deleteLoreArticle(deleteTarget.id)
      setDeleteTarget(null)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-3 max-w-3xl">

      <LoreFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        article={editTarget ?? undefined}
        defaultSectionId={sectionId}
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Elimina articolo"
        message={`Sei sicuro di voler eliminare l'articolo "${deleteTarget?.title}"?`}
        confirmLabel="Sì, elimina"
        isLoading={isDeleting}
      />

      {isAuthenticated && (
        <button
          onClick={openCreate}
          className="text-gold/40 hover:text-gold/80 text-xs font-body
                     border border-gold/20 hover:border-gold/40 px-3 py-1.5
                     rounded-sm transition-all duration-150"
        >
          + Nuovo Articolo
        </button>
      )}

      {articles.length === 0 ? (
        <div className="card p-8 text-center space-y-3">
          <span className="text-4xl opacity-40 block">📄</span>
          <p className="font-body text-muted/60 text-sm">
            Nessun articolo in questa sezione.
          </p>
        </div>
      ) : (
        articles.map(article => (
          <LoreCard
            key={article.id}
            article={article}
            onEdit={isAuthenticated ? openEdit : undefined}
            onDelete={isAuthenticated ? setDeleteTarget : undefined}
          />
        ))
      )}
    </div>
  )
}
