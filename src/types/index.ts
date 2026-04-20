/**
 * Tipi TypeScript per Aeryndor World Explorer.
 */

// ── Entità principali ──────────────────────────────────────────────────────────

export interface World {
  id:          string
  name:        string
  description: string
  mapImageUrl: string
}

export interface City {
  id:           string
  name:         string
  description:  string
  mapImageUrl?: string
  pinX:         number
  pinY:         number
  locationType: 'city' | 'place'
  extraContent?: ExtraContent[]
}

export interface NPC {
  id:               string
  name:             string
  description?:     string
  portraitImageUrl?: string
  cityId:           string
  role?:            string
  group?:           string
  isGuildMember?:   boolean
}

/** Sezione Lore dinamica (es. "Religione", "La Storia") */
export interface LoreSection {
  id:        string
  name:      string
  emoji:     string
  sortOrder: number
}

/** Articolo di lore legato a una sezione */
export interface LoreArticle {
  id:        string
  title:     string
  content:   string
  sectionId: string
}

/** Voce del Diario della Gilda dei Frammenti */
export interface GuildDiaryEntry {
  id:        string
  title:     string
  content:   string
  sortOrder: number
}

/** Contenuto aggiuntivo (immagine o testo) legato a una città, sezione lore o gilda */
export interface ExtraContent {
  id:         string
  title:      string
  type:       'text' | 'image'
  content?:   string
  imageUrl?:  string
  cityId?:    string
  /** Presente per extra delle sezioni Lore */
  sectionId?: string
  groupName?: string
}

// ── Tipi per la ricerca globale ────────────────────────────────────────────────

export type SearchResultType = 'city' | 'npc' | 'lore' | 'extra'

export interface SearchResult {
  id:       string
  type:     SearchResultType
  title:    string
  subtitle?: string
  url:      string
}

// ── Struttura completa del world-data.json ────────────────────────────────────

export interface WorldData {
  world:             World
  cities:            City[]
  npcs:              NPC[]
  loreArticles:      LoreArticle[]
  extraContent:      ExtraContent[]
  guildDiaryEntries: GuildDiaryEntry[]
}
