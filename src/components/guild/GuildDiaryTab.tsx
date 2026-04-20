/**
 * Tab Diario della Gilda con editing per utenti autenticati.
 * - "+ Nuova Pagina" in cima
 * - 🗑️ su ogni card con conferma
 * - Click su card → dettaglio voce
 */

import { useState }              from 'react'
import { Link }                  from 'react-router-dom'
import { ConfirmModal }          from '@/components/ui/ConfirmModal'
import { GuildDiaryFormModal }   from '@/components/forms/GuildDiaryFormModal'
import { useWorldStore }         from '@/stores/world-store'
import type { GuildDiaryEntry }  from '@/types'

interface Props {
  entries:         GuildDiaryEntry[]
  isAuthenticated: boolean
}

export function GuildDiaryTab({ entries, isAuthenticated }: Props) {
  const { deleteGuildDiaryEntry } = useWorldStore()

  const [formOpen,     setFormOpen]     = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<GuildDiaryEntry | null>(null)
  const [isDeleting,   setIsDeleting]   = useState(false)

  const handleDelete = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await deleteGuildDiaryEntry(deleteTarget.id)
      setDeleteTarget(null)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-3">

      <GuildDiaryFormModal isOpen={formOpen} onClose={() => setFormOpen(false)} />

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Elimina voce del diario"
        message={`Sei sicuro di voler eliminare la pagina "${deleteTarget?.title}"?`}
        confirmLabel="Sì, elimina"
        isLoading={isDeleting}
      />

      {/* Bottone nuova pagina */}
      {isAuthenticated && (
        <button
          onClick={() => setFormOpen(true)}
          className="text-gold/40 hover:text-gold/80 text-xs font-body
                     border border-gold/20 hover:border-gold/40 px-3 py-1.5
                     rounded-sm transition-all duration-150 mb-2"
        >
          + Nuova Pagina
        </button>
      )}

      {entries.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
          <span className="text-4xl opacity-30">📓</span>
          <p className="font-body text-muted/50 text-sm max-w-xs">Nessuna voce nel diario ancora registrata.</p>
        </div>
      )}

      {entries.map(entry => (
        <div key={entry.id} className="group/row flex items-center gap-2">
          <Link
            to={`/gilda-dei-frammenti/diario/${entry.id}`}
            className="card p-4 flex items-center gap-4 flex-1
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

          {isAuthenticated && (
            <button
              onClick={() => setDeleteTarget(entry)}
              title="Elimina"
              className="opacity-0 group-hover/row:opacity-100 transition-opacity
                         w-7 h-7 flex items-center justify-center rounded-sm flex-shrink-0
                         border border-crimson/20 hover:border-crimson/50
                         text-crimson/40 hover:text-crimson text-xs"
            >
              🗑️
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
