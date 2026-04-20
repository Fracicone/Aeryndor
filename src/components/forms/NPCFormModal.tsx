/**
 * Modale per creare, modificare ed eliminare un NPC.
 * - Creazione: npc prop assente, defaultCityId opzionale
 * - Modifica:  npc prop presente (dati precompilati)
 */

import { useState, useRef, useEffect } from 'react'
import { Modal }             from '@/components/ui/Modal'
import { RichTextEditor }    from '@/components/ui/RichTextEditor'
import { useWorldStore }     from '@/stores/world-store'
import { uploadImage }       from '@/utils/uploadImage'
import type { NPC }          from '@/types'

interface Props {
  isOpen:         boolean
  onClose:        () => void
  /** Presente in modalità modifica */
  npc?:           NPC
  /** Città preselezionata (apertura da CityPage) */
  defaultCityId?: string
  /** Se true, il campo città è bloccato e non modificabile */
  lockCityId?:       boolean
  /** Se true, isGuildMember è preimpostato a true e non modificabile */
  forceGuildMember?: boolean
}

/** CSS riutilizzato per gli input del form */
const INPUT = 'w-full bg-bg-deep border border-gold/20 rounded-sm px-3 py-2 text-parchment text-sm focus:outline-none focus:border-gold/50'

export function NPCFormModal({ isOpen, onClose, npc, defaultCityId, lockCityId, forceGuildMember }: Props) {
  const { cities, npcs, addNpc, updateNpc, deleteNpc } = useWorldStore()

  const [name, setName]                 = useState('')
  const [cityId, setCityId]             = useState('')
  const [role, setRole]                 = useState('')
  const [group, setGroup]               = useState('')
  const [customGroup, setCustomGroup]   = useState('')
  const [groupMode, setGroupMode]       = useState<'pick' | 'new'>('pick')
  const [description, setDescription]  = useState('')
  const [portraitUrl, setPortraitUrl]   = useState('')
  const [imageFile, setImageFile]       = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState('')
  const [isGuildMember, setIsGuild]     = useState(false)
  const [isSaving, setIsSaving]         = useState(false)
  const [isDeleting, setIsDeleting]     = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [formError, setFormError]       = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const isEdit = !!npc

  // Popola il form all'apertura
  useEffect(() => {
    if (!isOpen) return
    if (npc) {
      setName(npc.name)
      setCityId(npc.cityId)
      setRole(npc.role ?? '')
      setGroup(npc.group ?? '')
      setDescription(npc.description ?? '')
      setPortraitUrl(npc.portraitImageUrl ?? '')
      setImagePreview(npc.portraitImageUrl ?? '')
      setIsGuild(npc.isGuildMember ?? false)
    } else {
      setName(''); setCityId(defaultCityId ?? ''); setRole('')
      setGroup(''); setDescription(''); setPortraitUrl('')
      setImagePreview(''); setIsGuild(forceGuildMember ?? false)
    }
    setCustomGroup(''); setGroupMode('pick')
    setImageFile(null); setFormError(''); setConfirmDelete(false)
  }, [isOpen, npc, defaultCityId])

  // Gruppi distinti già presenti nella città selezionata
  const existingGroups = [...new Set(
    npcs
      .filter(n => n.cityId === cityId && n.group && n.id !== npc?.id)
      .map(n => n.group!)
  )].sort()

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
    if (!cityId)      { setFormError('Seleziona una città'); return }

    setIsSaving(true)
    try {
      const targetId   = npc?.id ?? crypto.randomUUID()
      const finalGroup = groupMode === 'new' ? customGroup.trim() : group

      // Upload ritratto se è stato selezionato un file
      let finalPortrait = portraitUrl
      if (imageFile) {
        const ext      = imageFile.name.split('.').pop() ?? 'jpg'
        finalPortrait  = await uploadImage(imageFile, `npcs/${targetId}.${ext}`)
      }

      const data: NPC = {
        id:               targetId,
        name:             name.trim(),
        cityId,
        role:             role.trim()         || undefined,
        group:            finalGroup          || undefined,
        description:      description.trim()  || undefined,
        portraitImageUrl: finalPortrait       || undefined,
        isGuildMember,
      }

      if (isEdit && npc) {
        await updateNpc(npc.id, data)
      } else {
        await addNpc(data)
      }
      onClose()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Errore durante il salvataggio')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!npc) return
    setIsDeleting(true)
    try {
      await deleteNpc(npc.id)
      onClose()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Errore durante l\'eliminazione')
      setIsDeleting(false)
      setConfirmDelete(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Modifica ${npc?.name}` : 'Nuovo Personaggio'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Nome */}
        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Nome *</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)}
            className={INPUT} placeholder="Nome del personaggio" />
        </div>

        {/* Città */}
        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Città *</label>
          {lockCityId ? (
            <div className={`${INPUT} text-parchment/50 cursor-not-allowed`}>
              {cities.find(c => c.id === cityId)?.name ?? cityId}
            </div>
          ) : (
            <select value={cityId} onChange={e => { setCityId(e.target.value); setGroup('') }}
              className={INPUT}>
              <option value="">— Seleziona —</option>
              {cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          )}
        </div>

        {/* Ruolo */}
        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Ruolo / Titolo</label>
          <input type="text" value={role} onChange={e => setRole(e.target.value)}
            className={INPUT} placeholder="es. Comandante delle Legioni del Gelo" />
        </div>

        {/* Gruppo / Fazione */}
        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Gruppo / Fazione</label>
          {existingGroups.length > 0 && (
            <div className="flex gap-4 mb-2 text-xs">
              {(['pick', 'new'] as const).map(m => (
                <label key={m} className="flex items-center gap-1.5 cursor-pointer text-parchment/60 hover:text-parchment">
                  <input type="radio" checked={groupMode === m} onChange={() => setGroupMode(m)} className="accent-gold" />
                  {m === 'pick' ? 'Esistente' : 'Nuovo gruppo'}
                </label>
              ))}
            </div>
          )}
          {existingGroups.length === 0 || groupMode === 'new' ? (
            <input type="text" value={groupMode === 'new' ? customGroup : group}
              onChange={e => groupMode === 'new' ? setCustomGroup(e.target.value) : setGroup(e.target.value)}
              className={INPUT} placeholder="Nome del gruppo (opzionale)" />
          ) : (
            <select value={group} onChange={e => setGroup(e.target.value)} className={INPUT}>
              <option value="">— Nessun gruppo —</option>
              {existingGroups.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          )}
        </div>

        {/* Ritratto */}
        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Ritratto</label>
          <div className="flex items-start gap-4">
            {imagePreview && (
              <img src={imagePreview} alt="anteprima"
                className="w-16 h-20 object-cover rounded-sm border border-gold/20 flex-shrink-0" />
            )}
            <div className="flex flex-col gap-2">
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
              <button type="button" onClick={() => fileRef.current?.click()}
                className="px-3 py-1.5 border border-gold/25 rounded-sm text-xs text-gold/60 hover:text-gold hover:border-gold/50 transition-colors">
                {imagePreview ? 'Cambia immagine' : 'Carica immagine'}
              </button>
              {imagePreview && (
                <button type="button"
                  onClick={() => { setImagePreview(''); setImageFile(null); setPortraitUrl('') }}
                  className="px-3 py-1.5 border border-crimson/25 rounded-sm text-xs text-crimson/60 hover:text-crimson hover:border-crimson/50 transition-colors">
                  Rimuovi
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Descrizione */}
        <div>
          <label className="block text-xs text-parchment/60 mb-1.5 font-display tracking-wide uppercase">Descrizione</label>
          <RichTextEditor
            content={description}
            onChange={setDescription}
            placeholder="Descrizione, backstory, note…"
            minHeight={160}
          />
        </div>

        {/* Membro Gilda */}
        {forceGuildMember ? (
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 bg-gold/20 border border-gold/40 rounded-sm flex items-center justify-center text-gold text-[10px]">✓</span>
            <span className="text-sm text-parchment/60">Membro della Gilda dei Frammenti</span>
            <span className="text-xs text-gold/30">(fisso)</span>
          </div>
        ) : (
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={isGuildMember} onChange={e => setIsGuild(e.target.checked)}
              className="accent-gold w-4 h-4" />
            <span className="text-sm text-parchment/60">Membro della Gilda dei Frammenti</span>
          </label>
        )}

        {/* Errore */}
        {formError && (
          <p className="text-crimson text-xs border border-crimson/30 rounded-sm px-3 py-2">{formError}</p>
        )}

        {/* Azioni */}
        <div className="flex items-center pt-2 border-t border-gold/10">
          {/* Elimina (solo in modifica) */}
          {isEdit && (
            confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-crimson">Confermi l'eliminazione?</span>
                <button type="button" onClick={handleDelete} disabled={isDeleting}
                  className="px-3 py-1.5 bg-crimson/80 hover:bg-crimson text-white text-xs rounded-sm transition-colors disabled:opacity-50">
                  {isDeleting ? 'Eliminando…' : 'Sì, elimina'}
                </button>
                <button type="button" onClick={() => setConfirmDelete(false)}
                  className="text-xs text-parchment/50 hover:text-parchment transition-colors">
                  Annulla
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(true)}
                className="px-3 py-1.5 border border-crimson/20 rounded-sm text-xs text-crimson/60 hover:text-crimson hover:border-crimson/50 transition-colors">
                Elimina
              </button>
            )
          )}

          <div className="flex gap-2 ml-auto">
            <button type="button" onClick={onClose}
              className="px-4 py-2 text-sm text-parchment/50 hover:text-parchment transition-colors">
              Annulla
            </button>
            <button type="submit" disabled={isSaving}
              className="px-4 py-2 bg-gold/15 hover:bg-gold/25 border border-gold/35 text-gold text-sm rounded-sm transition-colors disabled:opacity-50">
              {isSaving ? 'Salvataggio…' : 'Salva'}
            </button>
          </div>
        </div>

      </form>
    </Modal>
  )
}
