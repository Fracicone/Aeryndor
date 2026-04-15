/**
 * Implementazione repository che legge da Supabase.
 * Sostituisce json-repository.ts dopo la migrazione.
 * Le interfacce sono identiche — cambia solo l'implementazione interna.
 */

import { supabase } from '@/lib/supabase'
import type {
  World, City, NPC, LoreArticle, ExtraContent, LoreCategory, GuildDiaryEntry,
} from '@/types'
import type {
  IWorldRepository, ICityRepository, INPCRepository,
  ILoreRepository, IExtraContentRepository, IGuildDiaryRepository,
} from './interfaces'

// ── Mappatori snake_case (DB) → camelCase (TypeScript) ───────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapWorld(row: any): World {
  return {
    id:          row.id,
    name:        row.name,
    description: row.description ?? '',
    mapImageUrl: row.map_image_url ?? '',
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapCity(row: any): City {
  return {
    id:           row.id,
    name:         row.name,
    description:  row.description ?? '',
    mapImageUrl:  row.map_image_url ?? undefined,
    pinX:         row.pin_x ?? 0.5,
    pinY:         row.pin_y ?? 0.5,
    locationType: (row.location_type as 'city' | 'place') ?? 'city',
    extraContent: Array.isArray(row.extra_contents)
      ? row.extra_contents.map(mapExtraContent)
      : undefined,
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapNPC(row: any): NPC {
  return {
    id:               row.id,
    name:             row.name,
    description:      row.description ?? undefined,
    portraitImageUrl: row.portrait_image_url ?? undefined,
    cityId:           row.city_id,
    group:            row.group ?? undefined,
    isGuildMember:    row.is_guild_member ?? false,
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapGuildDiaryEntry(row: any): GuildDiaryEntry {
  return {
    id:        row.id,
    title:     row.title,
    content:   row.content ?? '',
    sortOrder: row.sort_order ?? 0,
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapLoreArticle(row: any): LoreArticle {
  return {
    id:       row.id,
    title:    row.title,
    content:  row.content ?? '',
    category: row.category as LoreCategory,
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapExtraContent(row: any): ExtraContent {
  return {
    id:        row.id,
    title:     row.title,
    type:      row.type as 'text' | 'image',
    content:   row.content ?? undefined,
    imageUrl:  row.image_url ?? undefined,
    cityId:    row.city_id ?? undefined,
    groupName: row.group_name ?? undefined,
  }
}

/** Lancia un'eccezione leggibile per errori Supabase */
function assertNoError(error: { message: string } | null, context: string): void {
  if (error) throw new Error(`[SupabaseRepository] ${context}: ${error.message}`)
}

function notImplemented(method: string): never {
  throw new Error(
    `[SupabaseRepository] ${method}: metodo di scrittura non ancora implementato.`
  )
}

// ── WorldRepository ───────────────────────────────────────────────────────────

class WorldRepository implements IWorldRepository {
  async get(): Promise<World> {
    const { data, error } = await supabase
      .from('worlds')
      .select('*')
      .single()
    assertNoError(error, 'WorldRepository.get')
    return mapWorld(data)
  }

  async update(_partial: Partial<World>): Promise<World> {
    return notImplemented('WorldRepository.update')
  }
}

// ── CityRepository ────────────────────────────────────────────────────────────

class CityRepository implements ICityRepository {
  async getAll(): Promise<City[]> {
    // Carica città + extra_contents in un'unica query (foreign table join)
    const { data, error } = await supabase
      .from('cities')
      .select('*, extra_contents(*)')
      .order('name')
    assertNoError(error, 'CityRepository.getAll')
    return (data ?? []).map(mapCity)
  }

  async getById(id: string): Promise<City | null> {
    const { data, error } = await supabase
      .from('cities')
      .select('*, extra_contents(*)')
      .eq('id', id)
      .single()
    if (error?.code === 'PGRST116') return null  // not found
    assertNoError(error, 'CityRepository.getById')
    return data ? mapCity(data) : null
  }

  async create(_item: City): Promise<City> { return notImplemented('CityRepository.create') }
  async update(_id: string, _p: Partial<City>): Promise<City> { return notImplemented('CityRepository.update') }
  async delete(_id: string): Promise<void>  { return notImplemented('CityRepository.delete') }
}

// ── NPCRepository ─────────────────────────────────────────────────────────────

class NPCRepository implements INPCRepository {
  async getAll(): Promise<NPC[]> {
    const { data, error } = await supabase
      .from('npcs')
      .select('*')
      .order('name')
    assertNoError(error, 'NPCRepository.getAll')
    return (data ?? []).map(mapNPC)
  }

  async getById(id: string): Promise<NPC | null> {
    const { data, error } = await supabase
      .from('npcs')
      .select('*')
      .eq('id', id)
      .single()
    if (error?.code === 'PGRST116') return null
    assertNoError(error, 'NPCRepository.getById')
    return data ? mapNPC(data) : null
  }

  async getByCity(cityId: string): Promise<NPC[]> {
    const { data, error } = await supabase
      .from('npcs')
      .select('*')
      .eq('city_id', cityId)
      .order('name')
    assertNoError(error, 'NPCRepository.getByCity')
    return (data ?? []).map(mapNPC)
  }

  async create(_item: NPC): Promise<NPC> { return notImplemented('NPCRepository.create') }
  async update(_id: string, _p: Partial<NPC>): Promise<NPC> { return notImplemented('NPCRepository.update') }
  async delete(_id: string): Promise<void> { return notImplemented('NPCRepository.delete') }
}

// ── LoreRepository ────────────────────────────────────────────────────────────

class LoreRepository implements ILoreRepository {
  async getAll(): Promise<LoreArticle[]> {
    const { data, error } = await supabase
      .from('lore_articles')
      .select('*')
      .order('title')
    assertNoError(error, 'LoreRepository.getAll')
    return (data ?? []).map(mapLoreArticle)
  }

  async getById(id: string): Promise<LoreArticle | null> {
    const { data, error } = await supabase
      .from('lore_articles')
      .select('*')
      .eq('id', id)
      .single()
    if (error?.code === 'PGRST116') return null
    assertNoError(error, 'LoreRepository.getById')
    return data ? mapLoreArticle(data) : null
  }

  async getByCategory(category: LoreCategory): Promise<LoreArticle[]> {
    const { data, error } = await supabase
      .from('lore_articles')
      .select('*')
      .eq('category', category)
      .order('title')
    assertNoError(error, 'LoreRepository.getByCategory')
    return (data ?? []).map(mapLoreArticle)
  }

  async create(_item: LoreArticle): Promise<LoreArticle> { return notImplemented('LoreRepository.create') }
  async update(_id: string, _p: Partial<LoreArticle>): Promise<LoreArticle> { return notImplemented('LoreRepository.update') }
  async delete(_id: string): Promise<void> { return notImplemented('LoreRepository.delete') }
}

// ── ExtraContentRepository ────────────────────────────────────────────────────

class ExtraContentRepository implements IExtraContentRepository {
  async getAll(): Promise<ExtraContent[]> {
    const { data, error } = await supabase
      .from('extra_contents')
      .select('*')
    assertNoError(error, 'ExtraContentRepository.getAll')
    return (data ?? []).map(mapExtraContent)
  }

  async getById(id: string): Promise<ExtraContent | null> {
    const { data, error } = await supabase
      .from('extra_contents')
      .select('*')
      .eq('id', id)
      .single()
    if (error?.code === 'PGRST116') return null
    assertNoError(error, 'ExtraContentRepository.getById')
    return data ? mapExtraContent(data) : null
  }

  async getByCity(cityId: string): Promise<ExtraContent[]> {
    const { data, error } = await supabase
      .from('extra_contents')
      .select('*')
      .eq('city_id', cityId)
    assertNoError(error, 'ExtraContentRepository.getByCity')
    return (data ?? []).map(mapExtraContent)
  }

  async create(_item: ExtraContent): Promise<ExtraContent> { return notImplemented('ExtraContentRepository.create') }
  async update(_id: string, _p: Partial<ExtraContent>): Promise<ExtraContent> { return notImplemented('ExtraContentRepository.update') }
  async delete(_id: string): Promise<void> { return notImplemented('ExtraContentRepository.delete') }
}

// ── GuildDiaryRepository ──────────────────────────────────────────────────────

class GuildDiaryRepository implements IGuildDiaryRepository {
  async getAll(): Promise<GuildDiaryEntry[]> {
    const { data, error } = await supabase
      .from('guild_diary_entries')
      .select('*')
      .order('sort_order')
    assertNoError(error, 'GuildDiaryRepository.getAll')
    return (data ?? []).map(mapGuildDiaryEntry)
  }

  async getById(id: string): Promise<GuildDiaryEntry | null> {
    const { data, error } = await supabase
      .from('guild_diary_entries')
      .select('*')
      .eq('id', id)
      .single()
    if (error?.code === 'PGRST116') return null
    assertNoError(error, 'GuildDiaryRepository.getById')
    return data ? mapGuildDiaryEntry(data) : null
  }

  async create(_item: GuildDiaryEntry): Promise<GuildDiaryEntry> { return notImplemented('GuildDiaryRepository.create') }
  async update(_id: string, _p: Partial<GuildDiaryEntry>): Promise<GuildDiaryEntry> { return notImplemented('GuildDiaryRepository.update') }
  async delete(_id: string): Promise<void> { return notImplemented('GuildDiaryRepository.delete') }
}

// ── Istanze singleton esportate ───────────────────────────────────────────────

export const worldRepo        = new WorldRepository()
export const cityRepo         = new CityRepository()
export const npcRepo          = new NPCRepository()
export const loreRepo         = new LoreRepository()
export const extraContentRepo = new ExtraContentRepository()
export const guildDiaryRepo   = new GuildDiaryRepository()
