/**
 * Interfacce repository per Aeryndor World Explorer.
 * Definiscono il contratto tra il layer UI e il layer dati.
 * Le implementazioni concrete possono essere: JSON locale, Supabase, REST API, etc.
 */

import type { World, City, NPC, LoreArticle, ExtraContent, LoreCategory, GuildDiaryEntry } from '@/types'

// ── Interfaccia base generica ──────────────────────────────────────────────────

/** Operazioni CRUD base comuni a tutti i repository */
export interface IRepository<T> {
  getAll():              Promise<T[]>
  getById(id: string):  Promise<T | null>
  // TODO: implementare con Supabase
  create(item: T):      Promise<T>
  // TODO: implementare con Supabase
  update(id: string, partial: Partial<T>): Promise<T>
  // TODO: implementare con Supabase
  delete(id: string):   Promise<void>
}

// ── Repository specifici ───────────────────────────────────────────────────────

export interface IWorldRepository {
  /** Restituisce il record World (singolo) */
  get(): Promise<World>
  // TODO: implementare con Supabase
  update(partial: Partial<World>): Promise<World>
}

export interface ICityRepository extends IRepository<City> {
  /** Restituisce tutte le città con i loro ExtraContent già embedded */
  getAll():              Promise<City[]>
  getById(id: string):  Promise<City | null>
  // TODO: implementare con Supabase
  create(item: City):   Promise<City>
  // TODO: implementare con Supabase
  update(id: string, partial: Partial<City>): Promise<City>
  // TODO: implementare con Supabase
  delete(id: string):   Promise<void>
}

export interface INPCRepository extends IRepository<NPC> {
  /** Restituisce tutti gli NPC di una specifica città */
  getByCity(cityId: string): Promise<NPC[]>
  // TODO: implementare con Supabase
  create(item: NPC):         Promise<NPC>
  // TODO: implementare con Supabase
  update(id: string, partial: Partial<NPC>): Promise<NPC>
  // TODO: implementare con Supabase
  delete(id: string):        Promise<void>
}

export interface ILoreRepository extends IRepository<LoreArticle> {
  /** Restituisce tutti gli articoli di una categoria lore */
  getByCategory(category: LoreCategory): Promise<LoreArticle[]>
  // TODO: implementare con Supabase
  create(item: LoreArticle): Promise<LoreArticle>
  // TODO: implementare con Supabase
  update(id: string, partial: Partial<LoreArticle>): Promise<LoreArticle>
  // TODO: implementare con Supabase
  delete(id: string):        Promise<void>
}

export interface IExtraContentRepository extends IRepository<ExtraContent> {
  /** Restituisce tutti gli extra content di una città */
  getByCity(cityId: string): Promise<ExtraContent[]>
  // TODO: implementare con Supabase
  create(item: ExtraContent): Promise<ExtraContent>
  // TODO: implementare con Supabase
  update(id: string, partial: Partial<ExtraContent>): Promise<ExtraContent>
  // TODO: implementare con Supabase
  delete(id: string):         Promise<void>
}

export interface IGuildDiaryRepository extends IRepository<GuildDiaryEntry> {
  // TODO: implementare con Supabase
  create(item: GuildDiaryEntry): Promise<GuildDiaryEntry>
  // TODO: implementare con Supabase
  update(id: string, partial: Partial<GuildDiaryEntry>): Promise<GuildDiaryEntry>
  // TODO: implementare con Supabase
  delete(id: string): Promise<void>
}
