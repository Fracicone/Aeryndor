/**
 * Modale di conferma riutilizzabile.
 * Mostra titolo, messaggio, bottone conferma (rosso) e annulla.
 */

import { Modal } from '@/components/ui/Modal'

interface ConfirmModalProps {
  isOpen:       boolean
  onClose:      () => void
  onConfirm:    () => void
  title:        string
  message:      string
  confirmLabel?: string
  isLoading?:   boolean
}

export function ConfirmModal({
  isOpen, onClose, onConfirm, title, message,
  confirmLabel = 'Conferma', isLoading = false,
}: ConfirmModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <p className="font-body text-parchment/70 text-sm mb-6">{message}</p>
      <div className="flex justify-end gap-3">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm text-parchment/50 hover:text-parchment transition-colors"
        >
          Annulla
        </button>
        <button
          onClick={onConfirm}
          disabled={isLoading}
          className="px-4 py-2 bg-crimson/80 hover:bg-crimson text-white text-sm
                     rounded-sm transition-colors disabled:opacity-50"
        >
          {isLoading ? 'Eliminando…' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
