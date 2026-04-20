/**
 * Tab Membri della Gilda con editing per utenti autenticati.
 * - "+ Nuovo Membro" in cima
 * - ✏️ e 🗑️ su ogni card
 * - Eliminazione: chiede se rimuovere dalla Gilda o eliminare completamente
 */

import { useState }        from 'react'
import { Modal }           from '@/components/ui/Modal'
import { NPCCard }         from '@/components/entities/NPCCard'
import { NPCFormModal }    from '@/components/forms/NPCFormModal'
import { useWorldStore }   from '@/stores/world-store'
import type { NPC }        from '@/types'

interface Props {
  members:         NPC[]
  isAuthenticated: boolean
}

export function GuildMembersTab({ members, isAuthenticated }: Props) {
  const { deleteNpc, updateNpc } = useWorldStore()

  const [editTarget,       setEditTarget]       = useState<NPC | null>(null)
  const [newMemberOpen,    setNewMemberOpen]     = useState(false)
  const [deleteTarget,     setDeleteTarget]      = useState<NPC | null>(null)
  const [isProcessing,     setIsProcessing]      = useState(false)
  const [actionError,      setActionError]       = useState('')

  const handleRemoveFromGuild = async () => {
    if (!deleteTarget) return
    setIsProcessing(true)
    setActionError('')
    try {
      await updateNpc(deleteTarget.id, { isGuildMember: false })
      setDeleteTarget(null)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Errore')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDeleteCompletely = async () => {
    if (!deleteTarget) return
    setIsProcessing(true)
    setActionError('')
    try {
      await deleteNpc(deleteTarget.id)
      setDeleteTarget(null)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Errore')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div>
      {/* Modale modifica membro */}
      <NPCFormModal
        isOpen={!!editTarget}
        onClose={() => setEditTarget(null)}
        npc={editTarget ?? undefined}
      />

      {/* Modale nuovo membro */}
      <NPCFormModal
        isOpen={newMemberOpen}
        onClose={() => setNewMemberOpen(false)}
        forceGuildMember
      />

      {/* Modale eliminazione speciale */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => { setDeleteTarget(null); setActionError('') }}
        title={`Gestisci ${deleteTarget?.name}`}
      >
        <p className="font-body text-parchment/70 text-sm mb-5">
          Cosa vuoi fare con <strong className="text-parchment">{deleteTarget?.name}</strong>?
        </p>
        {actionError && (
          <p className="text-crimson text-xs border border-crimson/30 rounded-sm px-3 py-2 mb-4">{actionError}</p>
        )}
        <div className="flex flex-col gap-2">
          <button
            onClick={handleRemoveFromGuild}
            disabled={isProcessing}
            className="w-full px-4 py-2.5 border border-gold/25 hover:border-gold/50
                       text-parchment/70 hover:text-parchment text-sm rounded-sm
                       transition-colors disabled:opacity-50 text-left"
          >
            Rimuovi dalla Gilda (il personaggio rimane nel mondo)
          </button>
          <button
            onClick={handleDeleteCompletely}
            disabled={isProcessing}
            className="w-full px-4 py-2.5 border border-crimson/25 hover:border-crimson/50
                       text-crimson/70 hover:text-crimson text-sm rounded-sm
                       transition-colors disabled:opacity-50 text-left"
          >
            Elimina completamente il personaggio
          </button>
          <button
            onClick={() => { setDeleteTarget(null); setActionError('') }}
            className="w-full px-4 py-2 text-sm text-parchment/40 hover:text-parchment
                       transition-colors"
          >
            Annulla
          </button>
        </div>
      </Modal>

      {/* Bottone nuovo membro */}
      {isAuthenticated && (
        <button
          onClick={() => setNewMemberOpen(true)}
          className="text-gold/40 hover:text-gold/80 text-xs font-body
                     border border-gold/20 hover:border-gold/40 px-3 py-1.5
                     rounded-sm transition-all duration-150 mb-4"
        >
          + Nuovo Membro
        </button>
      )}

      {members.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
          <span className="text-4xl opacity-30">👥</span>
          <p className="font-body text-muted/50 text-sm max-w-xs">Nessun membro registrato nella Gilda.</p>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 stagger-grid">
        {members.map(npc => (
          <NPCCard
            key={npc.id}
            npc={npc}
            cityId={npc.cityId}
            customTo={`/gilda-dei-frammenti/membri/${npc.id}`}
            onEdit={isAuthenticated ? setEditTarget : undefined}
            onDelete={isAuthenticated ? setDeleteTarget : undefined}
          />
        ))}
      </div>
    </div>
  )
}
