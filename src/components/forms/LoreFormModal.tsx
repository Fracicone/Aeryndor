/**
 * Modale per creare o modificare un articolo lore.
 * Il sectionId viene passato dal contesto (LoreArticlesTab o LoreArticlePage).
 */

import { useState, useEffect } from 'react'
import { Modal }             from '@/components/ui/Modal'
import { RichTextEditor }    from '@/components/ui/RichTextEditor'
import { useWorldStore }     from '@/stores/world-store'
import type { LoreArticle }  from '@/types'

interface Props {
  isOpen:            boolean
  onClose:           () => void
  /** Presente in modalità modifica */
  article?:          LoreArticle
  /** Sezione di destinazione (modalità creazione) */
  defaultSectionId?: string
}

const INPUT = 'w-full bg-bg-deep border border-gold/20 rounded-sm px-3 py-2 text-parchment text-sm focus:outline-none focus:border-gold/50'

export function LoreFormModal({ isOpen, onClose, article, defaultSectionId }: Props) {
  const { addLoreArticle, updateLoreArticle } = useWorldStore()

  const [title,     setTitle]     = useState('')
  const [content,   setContent]   = useState('')
  const [isSaving,  setIsSaving]  = useState(false)
  const [formError, setError]     = useState('')

  const isEdit = !!article

  useEffect(() => {
    if (!isOpen) return
    if (article) { setTitle(article.title); setContent(article.content) }
    else         { setTitle(''); setContent('') }
    setError('')
  }, [isOpen, article])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!title.trim()) { setError('Il titolo è obbligatorio'); return }

    setIsSaving(true)
    try {
      if (isEdit && article) {
        await updateLoreArticle(article.id, { title: title.trim(), content: content.trim() })
      } else {
        const sectionId = defaultSectionId ?? ''
        await addLoreArticle({ id: crypto.randomUUID(), title: title.trim(), content: content.trim(), sectionId })
      }
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore durante il salvataggio')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Modifica articolo' : 'Nuovo articolo'}>
      <form onSubmit={handleSubmit} className="space-y-4">

        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Titolo *</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)}
            className={INPUT} placeholder="Titolo dell'articolo" autoFocus />
        </div>

        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Contenuto</label>
          <RichTextEditor
            content={content}
            onChange={setContent}
            placeholder="Testo dell'articolo…"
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
