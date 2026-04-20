/**
 * Utility per caricare file immagine su Supabase Storage.
 * Usata dai form di creazione/modifica NPC e Città.
 */

import { supabase } from '@/lib/supabase'

/**
 * Carica un file nel bucket "assets" e restituisce l'URL pubblico.
 * @param file - Il file da caricare
 * @param path - Percorso nel bucket (es. "npcs/uuid.jpg", "maps/uuid.jpg")
 */
export async function uploadImage(file: File, path: string): Promise<string> {
  const { error } = await supabase.storage
    .from('assets')
    .upload(path, file, { upsert: true })

  if (error) throw new Error(`Errore upload immagine: ${error.message}`)

  const { data } = supabase.storage.from('assets').getPublicUrl(path)
  return data.publicUrl
}

/**
 * Elimina una lista di file dal bucket "assets".
 * Non lancia eccezioni — i fallback di Storage non bloccano l'UI.
 * @param paths - Percorsi nel bucket (es. ["npcs/uuid.jpg", "maps/uuid.jpg"])
 */
export async function deleteStorageFiles(paths: string[]): Promise<void> {
  if (paths.length === 0) return
  const { error } = await supabase.storage.from('assets').remove(paths)
  if (error) console.warn('[Storage] Errore eliminazione file:', error.message)
}
