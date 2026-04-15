/**
 * Tipi TypeScript per Aeryndor World Explorer.
 * Usati sia per i dati mock (JSON) che per i futuri endpoint Supabase.
 */

// ── Entità principali ──────────────────────────────────────────────────────────

/** Il mondo di Aeryndor (record singolo) */
export interface World {
  id:          string
  name:        string
  description: string
  mapImageUrl: string
}

/** Una città o località del continente */
export interface City {
  id:           string
  name:         string
  description:  string
  mapImageUrl?: string
  /** Coordinata X normalizzata (0–1) sulla mappa del continente */
  pinX:         number
  /** Coordinata Y normalizzata (0–1) sulla mappa del continente */
  pinY:         number
  /** Distingue città vere ('city') da altri luoghi ('place') */
  locationType: 'city' | 'place'
  extraContent?: ExtraContent[]
}

/** Un personaggio / NPC legato a una città */
export interface NPC {
  id:               string
  name:             string
  description?:     string
  portraitImageUrl?: string
  cityId:           string
  /** Sottogruppo di appartenenza (es. "Custodi del velo", "Legioni del gelo") */
  group?:           string
  /** Membro della Gilda dei Frammenti */
  isGuildMember?:   boolean
}

/** Voce del Diario della Gilda dei Frammenti */
export interface GuildDiaryEntry {
  id:        string
  title:     string
  content:   string
  sortOrder: number
}

/** Articolo di lore (testo importato da un .docx) */
export interface LoreArticle {
  id:       string
  title:    string
  /** Testo grezzo estratto dal .docx con mammoth */
  content:  string
  category: LoreCategory
}

/** Contenuto aggiuntivo legato a una città (immagine o testo extra) */
export interface ExtraContent {
  id:         string
  title:      string
  type:       'text' | 'image'
  content?:   string
  imageUrl?:  string
  cityId?:    string
  /** Nome del gruppo (es. "Foto Drift") — usato per raggruppare nella UI */
  groupName?: string
}

// ── Categoria lore ─────────────────────────────────────────────────────────────

export type LoreCategory =
  | 'calendario'
  | 'cosmologia'
  | 'geografia'
  | 'storia'
  | 'religione'

/** Metadati di una categoria lore per la navigazione sidebar */
export interface LoreCategoryMeta {
  id:    LoreCategory
  label: string
  icon:  string
  /** Descrizione breve mostrata nella sidebar */
  description?: string
}

/** Mappa completa delle categorie lore */
export const LORE_CATEGORIES: LoreCategoryMeta[] = [
  { id: 'calendario', label: 'Calendario',  icon: '📅' },
  { id: 'cosmologia', label: 'Cosmologia',  icon: '🌌' },
  { id: 'geografia',  label: 'Geografia',   icon: '🗺️' },
  { id: 'storia',     label: 'La Storia',   icon: '📖' },
  { id: 'religione',  label: 'Religione',   icon: '🕯️' },
]

// ── Tipi per la ricerca globale ────────────────────────────────────────────────

export type SearchResultType = 'city' | 'npc' | 'lore' | 'extra'

export interface SearchResult {
  id:       string
  type:     SearchResultType
  title:    string
  subtitle?: string
  /** Percorso di navigazione (per React Router) */
  url:      string
}

// ── Struttura completa del world-data.json ────────────────────────────────────

/** Struttura root del file world-data.json generato dallo script */
export interface WorldData {
  world:             World
  cities:            City[]
  npcs:              NPC[]
  loreArticles:      LoreArticle[]
  extraContent:      ExtraContent[]
  guildDiaryEntries: GuildDiaryEntry[]
}
