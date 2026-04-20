/**
 * Modale per creare o modificare una voce del Diario della Gilda.
 */

import { useState, useEffect } from 'react'
import { Modal }             from '@/components/ui/Modal'
import { RichTextEditor }    from '@/components/ui/RichTextEditor'
import { useWorldStore }     from '@/stores/world-store'
import type { GuildDiaryEntry } from '@/types'

interface Props {
  isOpen:  boolean
  onClose: () => void
  /** Presente in modalità modifica */
  entry?:  GuildDiaryEntry
}

const INPUT = 'w-full bg-bg-deep border border-gold/20 rounded-sm px-3 py-2 text-parchment text-sm focus:outline-none focus:border-gold/50'

export function GuildDiaryFormModal({ isOpen, onClose, entry }: Props) {
  const { addGuildDiaryEntry, updateGuildDiaryEntry, guildDiaryEntries } = useWorldStore()

  const [title,     setTitle]     = useState('')
  const [content,   setContent]   = useState('')
  const [isSaving,  setIsSaving]  = useState(false)
  const [formError, setFormError] = useState('')

  const isEdit = !!entry

  useEffect(() => {
    if (!isOpen) return
    if (entry) {
      setTitle(entry.title)
      setContent(entry.content)
    } else {
      setTitle('')
      setContent('')
    }
    setFormError('')
  }, [isOpen, entry])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (!title.trim()) { setFormError('Il titolo è obbligatorio'); return }

    setIsSaving(true)
    try {
      if (isEdit && entry) {
        await updateGuildDiaryEntry(entry.id, { title: title.trim(), content: content.trim() })
      } else {
        const maxOrder = guildDiaryEntries.reduce((m, e) => Math.max(m, e.sortOrder), -1)
        await addGuildDiaryEntry({
          id:        crypto.randomUUID(),
          title:     title.trim(),
          content:   content.trim(),
          sortOrder: maxOrder + 1,
        })
      }
      onClose()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Errore durante il salvataggio')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Modifica voce del diario' : 'Nuova pagina del diario'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">

        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Titolo *</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)}
            className={INPUT} placeholder="Titolo della voce" autoFocus />
        </div>

        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Contenuto</label>
          <RichTextEditor
            content={content}
            onChange={setContent}
            placeholder="Testo del diario…"
            minHeight={280}
          />
        </div>

        {formError && (
          <p className="text-crimson text-xs border border-crimson/30 rounded-sm px-3 py-2">{formError}</p>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-gold/10">
          <button type="button" onClick={onClose}
            className="px-4 py-2 text-sm text-parchment/50 hover:text-parchment transition-colors">
            Annulla
          </button>
          <button type="submit" disabled={isSaving}
            className="px-4 py-2 bg-gold/15 hover:bg-gold/25 border border-gold/35 text-gold text-sm rounded-sm transition-colors disabled:opacity-50">
            {isSaving ? 'Salvataggio…' : 'Salva'}
          </button>
        </div>

      </form>
    </Modal>
  )
}
