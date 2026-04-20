/**
 * Modale per creare o modificare una sezione Lore.
 * Campi: nome + emoji (con picker).
 */

import { useState, useEffect, useRef } from 'react'
import EmojiPicker, { type EmojiClickData } from 'emoji-picker-react'
import { Modal }         from '@/components/ui/Modal'
import { useWorldStore } from '@/stores/world-store'
import type { LoreSection } from '@/types'

interface Props {
  isOpen:   boolean
  onClose:  () => void
  section?: LoreSection
}

const INPUT = 'w-full bg-bg-deep border border-gold/20 rounded-sm px-3 py-2 text-parchment text-sm focus:outline-none focus:border-gold/50'

export function LoreSectionFormModal({ isOpen, onClose, section }: Props) {
  const { addLoreSection, updateLoreSection, loreSections } = useWorldStore()

  const [name,        setName]        = useState('')
  const [emoji,       setEmoji]       = useState('📄')
  const [pickerOpen,  setPickerOpen]  = useState(false)
  const [isSaving,    setIsSaving]    = useState(false)
  const [formError,   setFormError]   = useState('')
  const pickerRef = useRef<HTMLDivElement>(null)

  const isEdit = !!section

  useEffect(() => {
    if (!isOpen) return
    if (section) { setName(section.name); setEmoji(section.emoji) }
    else         { setName(''); setEmoji('📄') }
    setFormError(''); setPickerOpen(false)
  }, [isOpen, section])

  // Chiude il picker cliccando fuori
  useEffect(() => {
    if (!pickerOpen) return
    const handler = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [pickerOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (!name.trim()) { setFormError('Il nome è obbligatorio'); return }

    setIsSaving(true)
    try {
      if (isEdit && section) {
        await updateLoreSection(section.id, { name: name.trim(), emoji })
      } else {
        const maxOrder = loreSections.reduce((m, s) => Math.max(m, s.sortOrder), 0)
        await addLoreSection({
          id:        crypto.randomUUID(),
          name:      name.trim(),
          emoji,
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
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Modifica sezione' : 'Nuova sezione Lore'}>
      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Emoji picker */}
        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Emoji</label>
          <div className="relative" ref={pickerRef}>
            <button
              type="button"
              onClick={() => setPickerOpen(p => !p)}
              className="w-14 h-10 text-2xl border border-gold/20 rounded-sm bg-bg-deep
                         hover:border-gold/40 transition-colors flex items-center justify-center"
            >
              {emoji}
            </button>
            {pickerOpen && (
              <div className="absolute left-0 top-12 z-50">
                <EmojiPicker
                  onEmojiClick={(data: EmojiClickData) => {
                    setEmoji(data.emoji)
                    setPickerOpen(false)
                  }}
                  skinTonesDisabled
                  searchDisabled={false}
                  height={380}
                  width={320}
                />
              </div>
            )}
          </div>
        </div>

        {/* Nome */}
        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Nome *</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)}
            className={INPUT} placeholder="es. Religione, Economia…" autoFocus />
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
