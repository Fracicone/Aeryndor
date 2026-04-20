/**
 * Wrapper modale riutilizzabile.
 * Chiude con click sull'overlay o tasto Escape.
 */

import { useEffect, type ReactNode } from 'react'

interface ModalProps {
  isOpen:   boolean
  onClose:  () => void
  title:    string
  children: ReactNode
}

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
  // Chiude premendo Escape
  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      {/* Overlay scuro */}
      <div className="absolute inset-0 bg-black/70" aria-hidden="true" />

      {/* Finestra modale */}
      <div className="relative z-10 w-full max-w-2xl max-h-[80vh] overflow-y-auto
                      bg-bg-card border border-gold/30 rounded-sm shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gold/15
                        sticky top-0 bg-bg-card z-10">
          <h2 className="font-display text-xl text-gold tracking-wide">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Chiudi"
            className="text-parchment/40 hover:text-parchment transition-colors
                       text-2xl leading-none w-8 h-8 flex items-center justify-center
                       hover:bg-white/5 rounded-sm"
          >
            ×
          </button>
        </div>

        {/* Contenuto */}
        <div className="px-6 py-5">
          {children}
        </div>
      </div>
    </div>
  )
}
