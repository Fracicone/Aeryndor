/**
 * Client Supabase configurato per Aeryndor World Explorer.
 * Usa la anon key — accesso pubblico in lettura, scrittura solo per autenticati.
 */

import { createClient } from '@supabase/supabase-js'

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL  as string
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY as string

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    '[Supabase] Mancano VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY nel file .env'
  )
}

export const supabase = createClient(supabaseUrl, supabaseKey)
