/**
 * Modale per creare o modificare una città / altro luogo.
 */

import { useState, useRef, useEffect } from 'react'
import { Modal }             from '@/components/ui/Modal'
import { RichTextEditor }    from '@/components/ui/RichTextEditor'
import { useWorldStore }     from '@/stores/world-store'
import { uploadImage }       from '@/utils/uploadImage'
import type { City }         from '@/types'

interface Props {
  isOpen:   boolean
  onClose:  () => void
  /** Presente in modalità modifica */
  city?:    City
  /** Tipo preselezionato alla creazione */
  defaultLocationType?: 'city' | 'place'
}

const INPUT = 'w-full bg-bg-deep border border-gold/20 rounded-sm px-3 py-2 text-parchment text-sm focus:outline-none focus:border-gold/50'

export function CityFormModal({ isOpen, onClose, city, defaultLocationType = 'city' }: Props) {
  const { addCity, updateCity, addExtraContent } = useWorldStore()

  const [name, setName]                 = useState('')
  const [locationType, setLocationType] = useState<'city' | 'place'>(defaultLocationType)
  const [description, setDescription]  = useState('')
  const [mapUrl, setMapUrl]             = useState('')
  const [imageFile, setImageFile]       = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState('')
  const [pinX, setPinX]                 = useState('0.5')
  const [pinY, setPinY]                 = useState('0.5')
  const [isSaving, setIsSaving]         = useState(false)
  const [formError, setFormError]       = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const isEdit = !!city

  useEffect(() => {
    if (!isOpen) return
    if (city) {
      setName(city.name); setLocationType(city.locationType)
      setDescription(city.description); setMapUrl(city.mapImageUrl ?? '')
      setImagePreview(city.mapImageUrl ?? '')
      setPinX(String(city.pinX)); setPinY(String(city.pinY))
    } else {
      setName(''); setLocationType(defaultLocationType); setDescription('')
      setMapUrl(''); setImagePreview(''); setPinX('0.5'); setPinY('0.5')
    }
    setImageFile(null); setFormError('')
  }, [isOpen, city, defaultLocationType])

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (!name.trim()) { setFormError('Il nome è obbligatorio'); return }

    setIsSaving(true)
    try {
      const targetId = city?.id ?? crypto.randomUUID()
      let finalMap   = mapUrl

      if (imageFile) {
        const ext  = imageFile.name.split('.').pop() ?? 'jpg'
        finalMap   = await uploadImage(imageFile, `maps/${targetId}.${ext}`)
      }

      const data: City = {
        id:           targetId,
        name:         name.trim(),
        locationType,
        description:  description.trim(),
        mapImageUrl:  finalMap || undefined,
        pinX:         parseFloat(pinX) || 0.5,
        pinY:         parseFloat(pinY) || 0.5,
      }

      if (isEdit && city) {
        await updateCity(city.id, data)
      } else {
        await addCity(data)
        // Per i nuovi luoghi con foto: aggiunge l'immagine anche alla tab Extra
        if (locationType === 'place' && finalMap) {
          await addExtraContent({
            id:       crypto.randomUUID(),
            title:    name.trim(),
            type:     'image',
            imageUrl: finalMap,
            cityId:   targetId,
          })
        }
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
      title={isEdit ? `Modifica ${city?.name}` : 'Nuova Città / Luogo'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Nome */}
        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Nome *</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)}
            className={INPUT} placeholder="Nome della città o del luogo" />
        </div>

        {/* Tipo */}
        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Tipo</label>
          <div className="flex gap-6">
            {(['city', 'place'] as const).map(t => (
              <label key={t} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="locationType" value={t}
                  checked={locationType === t} onChange={() => setLocationType(t)}
                  className="accent-gold" />
                <span className="text-sm text-parchment/70">
                  {t === 'city' ? '🏰 Città' : '🏕️ Luogo'}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Descrizione */}
        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Descrizione</label>
          <RichTextEditor
            content={description}
            onChange={setDescription}
            placeholder="Descrizione della città…"
            minHeight={140}
          />
        </div>

        {/* Mappa */}
        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Mappa</label>
          <div className="flex items-start gap-4">
            {imagePreview && (
              <img src={imagePreview} alt="mappa"
                className="w-24 h-16 object-cover rounded-sm border border-gold/20 flex-shrink-0" />
            )}
            <div className="flex flex-col gap-2">
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
              <button type="button" onClick={() => fileRef.current?.click()}
                className="px-3 py-1.5 border border-gold/25 rounded-sm text-xs text-gold/60 hover:text-gold hover:border-gold/50 transition-colors">
                {imagePreview ? 'Cambia mappa' : 'Carica mappa'}
              </button>
              {imagePreview && (
                <button type="button"
                  onClick={() => { setImagePreview(''); setImageFile(null); setMapUrl('') }}
                  className="px-3 py-1.5 border border-crimson/25 rounded-sm text-xs text-crimson/60 hover:text-crimson hover:border-crimson/50 transition-colors">
                  Rimuovi
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Pin X/Y */}
        <div className="grid grid-cols-2 gap-3">
          {([['pinX', 'Pin X', pinX, setPinX], ['pinY', 'Pin Y', pinY, setPinY]] as const).map(
            ([, label, val, setter]) => (
              <div key={label}>
                <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">
                  {label} sulla mappa (0–1)
                </label>
                <input type="number" min="0" max="1" step="0.01"
                  value={val} onChange={e => setter(e.target.value)}
                  className={INPUT} />
              </div>
            )
          )}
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
