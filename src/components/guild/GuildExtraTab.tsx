/**
 * Tab Extra della Gilda dei Frammenti.
 * Extra con city_id = null/undefined appartengono alla Gilda.
 * Riusa la stessa logica di CityExtraTab.
 */

import { useState, useRef }  from 'react'
import { ConfirmModal }      from '@/components/ui/ConfirmModal'
import { ContentDisplay }    from '@/components/ui/MarkdownContent'
import { useWorldStore }     from '@/stores/world-store'
import { uploadImage }       from '@/utils/uploadImage'
import type { ExtraContent } from '@/types'

interface Props {
  extraContent:    ExtraContent[]
  isAuthenticated: boolean
}

export function GuildExtraTab({ extraContent, isAuthenticated }: Props) {
  const { addExtraContent, deleteExtraContent } = useWorldStore()

  const [showUpload,   setShowUpload]   = useState(false)
  const [uploadTitle,  setUploadTitle]  = useState('')
  const [uploadFile,   setUploadFile]   = useState<File | null>(null)
  const [isUploading,  setIsUploading]  = useState(false)
  const [uploadError,  setUploadError]  = useState('')
  const [confirmExtra, setConfirmExtra] = useState<ExtraContent | null>(null)
  const [isDeleting,   setIsDeleting]   = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleUpload = async () => {
    if (!uploadFile) { setUploadError('Seleziona un file immagine'); return }
    setIsUploading(true); setUploadError('')
    try {
      const id  = crypto.randomUUID()
      const ext = uploadFile.name.split('.').pop() ?? 'jpg'
      const url = await uploadImage(uploadFile, `extra/guild/${id}.${ext}`)
      await addExtraContent({
        id,
        title:    uploadTitle.trim() || uploadFile.name.replace(/\.[^.]+$/, ''),
        type:     'image',
        imageUrl: url,
        cityId:   undefined,
      })
      setShowUpload(false); setUploadTitle(''); setUploadFile(null)
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Errore upload')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirmExtra) return
    setIsDeleting(true)
    try {
      await deleteExtraContent(confirmExtra.id, '')
      setConfirmExtra(null)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">

      <ConfirmModal
        isOpen={!!confirmExtra}
        onClose={() => setConfirmExtra(null)}
        onConfirm={handleDelete}
        title="Elimina contenuto"
        message={`Sei sicuro di voler eliminare "${confirmExtra?.title}"?`}
        confirmLabel="Sì, elimina"
        isLoading={isDeleting}
      />

      {/* Bottone e form upload */}
      {isAuthenticated && (
        <div>
          {!showUpload ? (
            <button
              onClick={() => setShowUpload(true)}
              className="text-gold/40 hover:text-gold/80 text-xs font-body
                         border border-gold/20 hover:border-gold/40 px-3 py-1.5
                         rounded-sm transition-all duration-150"
            >
              + Aggiungi Extra
            </button>
          ) : (
            <div className="border border-gold/20 rounded-sm p-4 space-y-3 bg-bg-card">
              <p className="font-display text-xs text-gold/60 tracking-wide uppercase">
                Aggiungi immagine extra
              </p>
              <input
                type="text"
                value={uploadTitle}
                onChange={e => setUploadTitle(e.target.value)}
                placeholder="Titolo / didascalia (opzionale)"
                className="w-full bg-bg-deep border border-gold/20 rounded-sm px-3 py-2
                           text-parchment text-sm focus:outline-none focus:border-gold/50"
              />
              <div className="flex items-center gap-3">
                <input ref={fileRef} type="file" accept="image/*"
                  onChange={e => setUploadFile(e.target.files?.[0] ?? null)} className="hidden" />
                <button onClick={() => fileRef.current?.click()}
                  className="px-3 py-1.5 border border-gold/25 rounded-sm text-xs text-gold/60 hover:text-gold hover:border-gold/50 transition-colors">
                  {uploadFile ? uploadFile.name : 'Scegli file…'}
                </button>
                {uploadError && <span className="text-xs text-crimson">{uploadError}</span>}
              </div>
              <div className="flex gap-2">
                <button onClick={handleUpload} disabled={isUploading}
                  className="px-4 py-2 bg-gold/15 hover:bg-gold/25 border border-gold/35 text-gold text-sm rounded-sm transition-colors disabled:opacity-50">
                  {isUploading ? 'Caricamento…' : 'Carica'}
                </button>
                <button onClick={() => { setShowUpload(false); setUploadTitle(''); setUploadFile(null); setUploadError('') }}
                  className="px-4 py-2 text-sm text-parchment/50 hover:text-parchment transition-colors">
                  Annulla
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {extraContent.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
          <span className="text-4xl opacity-30">🗃️</span>
          <p className="font-body text-muted/50 text-sm">Nessun contenuto extra disponibile.</p>
        </div>
      )}

      {/* Griglia immagini */}
      {extraContent.filter(e => e.type === 'image').length > 0 && (
        <div className={`grid gap-3 ${
          extraContent.length === 1 ? 'grid-cols-1' :
          extraContent.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'
        }`}>
          {extraContent.filter(e => e.type === 'image').map(ec => (
            <div key={ec.id}
              className="group/img relative overflow-hidden rounded-sm
                         border border-border-dark aspect-video bg-bg-elevated">
              <img src={ec.imageUrl} alt={ec.title} loading="lazy"
                className="w-full h-full object-cover opacity-80
                           group-hover/img:opacity-100 group-hover/img:scale-[1.03]
                           transition-all duration-300" />
              <div className="absolute inset-x-0 bottom-0 px-2 py-1.5
                              bg-gradient-to-t from-bg-deep/80 to-transparent
                              opacity-0 group-hover/img:opacity-100 transition-opacity">
                <p className="font-body text-[11px] text-parchment/80 truncate">{ec.title}</p>
              </div>
              {isAuthenticated && (
                <button
                  onClick={() => setConfirmExtra(ec)}
                  title="Elimina"
                  className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center
                             rounded-sm bg-bg-deep/80 hover:bg-crimson/30 text-parchment/50
                             hover:text-crimson text-[11px] transition-colors
                             opacity-0 group-hover/img:opacity-100"
                >
                  🗑️
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Testi */}
      {extraContent.filter(e => e.type === 'text').map(ec => (
        <div key={ec.id} className="card p-4 space-y-3 group/txt relative">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm text-gold/80 tracking-wide">{ec.title}</h3>
            {isAuthenticated && (
              <button onClick={() => setConfirmExtra(ec)} title="Elimina"
                className="text-parchment/30 hover:text-crimson text-xs transition-colors
                           opacity-0 group-hover/txt:opacity-100">
                🗑️
              </button>
            )}
          </div>
          {ec.content && <ContentDisplay content={ec.content} className="text-sm" />}
        </div>
      ))}
    </div>
  )
}
