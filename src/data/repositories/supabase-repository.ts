/**
 * Implementazione repository che legge da Supabase.
 */

import { supabase } from '@/lib/supabase'
import type {
  World, City, NPC, LoreSection, LoreArticle, ExtraContent, GuildDiaryEntry,
} from '@/types'
import type {
  IWorldRepository, ICityRepository, INPCRepository, ILoreSectionRepository,
  ILoreRepository, IExtraContentRepository, IGuildDiaryRepository,
} from './interfaces'

// ── Mappatori snake_case → camelCase ─────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapWorld(row: any): World {
  return {
    id: row.id, name: row.name,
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
    role:             row.role ?? undefined,
    group:            row.group ?? undefined,
    isGuildMember:    row.is_guild_member ?? false,
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapLoreSection(row: any): LoreSection {
  return {
    id:        row.id,
    name:      row.name,
    emoji:     row.emoji ?? '📄',
    sortOrder: row.sort_order ?? 0,
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapLoreArticle(row: any): LoreArticle {
  return {
    id:        row.id,
    title:     row.title,
    content:   row.content ?? '',
    sectionId: row.section_id ?? '',
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapExtraContent(row: any): ExtraContent {
  return {
    id:        row.id,
    title:     row.title,
    type:      row.type as 'text' | 'image',
    content:   row.content   ?? undefined,
    imageUrl:  row.image_url ?? undefined,
    cityId:    row.city_id   ?? undefined,
    sectionId: row.section_id ?? undefined,
    groupName: row.group_name ?? undefined,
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

function assertNoError(error: { message: string } | null, context: string): void {
  if (error) throw new Error(`[SupabaseRepository] ${context}: ${error.message}`)
}

// ── WorldRepository ───────────────────────────────────────────────────────────

class WorldRepository implements IWorldRepository {
  async get(): Promise<World> {
    const { data, error } = await supabase.from('worlds').select('*').single()
    assertNoError(error, 'WorldRepository.get')
    return mapWorld(data)
  }
  async update(_p: Partial<World>): Promise<World> {
    throw new Error('[SupabaseRepository] WorldRepository.update: non implementato')
  }
}

// ── CityRepository ────────────────────────────────────────────────────────────

class CityRepository implements ICityRepository {
  async getAll(): Promise<City[]> {
    const { data, error } = await supabase
      .from('cities').select('*, extra_contents(*)').order('name')
    assertNoError(error, 'CityRepository.getAll')
    return (data ?? []).map(mapCity)
  }
  async getById(id: string): Promise<City | null> {
    const { data, error } = await supabase
      .from('cities').select('*, extra_contents(*)').eq('id', id).single()
    if (error?.code === 'PGRST116') return null
    assertNoError(error, 'CityRepository.getById')
    return data ? mapCity(data) : null
  }
  async create(item: City): Promise<City> {
    const { data, error } = await supabase
      .from('cities')
      .insert({ id: item.id, name: item.name, description: item.description ?? null,
                map_image_url: item.mapImageUrl ?? null, pin_x: item.pinX ?? 0.5,
                pin_y: item.pinY ?? 0.5, location_type: item.locationType })
      .select().single()
    assertNoError(error, 'CityRepository.create')
    return mapCity(data)
  }
  async update(id: string, partial: Partial<City>): Promise<City> {
    const patch: Record<string, unknown> = {}
    if (partial.name         !== undefined) patch.name          = partial.name
    if (partial.description  !== undefined) patch.description   = partial.description ?? null
    if (partial.mapImageUrl  !== undefined) patch.map_image_url = partial.mapImageUrl ?? null
    if (partial.pinX         !== undefined) patch.pin_x         = partial.pinX
    if (partial.pinY         !== undefined) patch.pin_y         = partial.pinY
    if (partial.locationType !== undefined) patch.location_type = partial.locationType
    const { data, error } = await supabase
      .from('cities').update(patch).eq('id', id).select().single()
    assertNoError(error, 'CityRepository.update')
    return mapCity(data)
  }
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('cities').delete().eq('id', id)
    assertNoError(error, 'CityRepository.delete')
  }
}

// ── NPCRepository ─────────────────────────────────────────────────────────────

class NPCRepository implements INPCRepository {
  async getAll(): Promise<NPC[]> {
    const { data, error } = await supabase.from('npcs').select('*').order('name')
    assertNoError(error, 'NPCRepository.getAll')
    return (data ?? []).map(mapNPC)
  }
  async getById(id: string): Promise<NPC | null> {
    const { data, error } = await supabase.from('npcs').select('*').eq('id', id).single()
    if (error?.code === 'PGRST116') return null
    assertNoError(error, 'NPCRepository.getById')
    return data ? mapNPC(data) : null
  }
  async getByCity(cityId: string): Promise<NPC[]> {
    const { data, error } = await supabase
      .from('npcs').select('*').eq('city_id', cityId).order('name')
    assertNoError(error, 'NPCRepository.getByCity')
    return (data ?? []).map(mapNPC)
  }
  async create(item: NPC): Promise<NPC> {
    const { data, error } = await supabase
      .from('npcs')
      .insert({ id: item.id, name: item.name, description: item.description ?? null,
                portrait_image_url: item.portraitImageUrl ?? null, city_id: item.cityId,
                role: item.role ?? null, group: item.group ?? null,
                is_guild_member: item.isGuildMember ?? false })
      .select().single()
    assertNoError(error, 'NPCRepository.create')
    return mapNPC(data)
  }
  async update(id: string, partial: Partial<NPC>): Promise<NPC> {
    const patch: Record<string, unknown> = {}
    if (partial.name             !== undefined) patch.name               = partial.name
    if (partial.description      !== undefined) patch.description        = partial.description ?? null
    if (partial.portraitImageUrl !== undefined) patch.portrait_image_url = partial.portraitImageUrl ?? null
    if (partial.cityId           !== undefined) patch.city_id            = partial.cityId
    if (partial.role             !== undefined) patch.role               = partial.role ?? null
    if (partial.group            !== undefined) patch.group              = partial.group ?? null
    if (partial.isGuildMember    !== undefined) patch.is_guild_member    = partial.isGuildMember
    const { data, error } = await supabase
      .from('npcs').update(patch).eq('id', id).select().single()
    assertNoError(error, 'NPCRepository.update')
    return mapNPC(data)
  }
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('npcs').delete().eq('id', id)
    assertNoError(error, 'NPCRepository.delete')
  }
}

// ── LoreSectionRepository ─────────────────────────────────────────────────────

class LoreSectionRepository implements ILoreSectionRepository {
  async getAll(): Promise<LoreSection[]> {
    const { data, error } = await supabase
      .from('lore_sections').select('*').order('sort_order')
    assertNoError(error, 'LoreSectionRepository.getAll')
    return (data ?? []).map(mapLoreSection)
  }
  async create(item: LoreSection): Promise<LoreSection> {
    const { data, error } = await supabase
      .from('lore_sections')
      .insert({ id: item.id, name: item.name, emoji: item.emoji, sort_order: item.sortOrder })
      .select().single()
    assertNoError(error, 'LoreSectionRepository.create')
    return mapLoreSection(data)
  }
  async update(id: string, partial: Partial<LoreSection>): Promise<LoreSection> {
    const patch: Record<string, unknown> = {}
    if (partial.name      !== undefined) patch.name       = partial.name
    if (partial.emoji     !== undefined) patch.emoji      = partial.emoji
    if (partial.sortOrder !== undefined) patch.sort_order = partial.sortOrder
    const { data, error } = await supabase
      .from('lore_sections').update(patch).eq('id', id).select().single()
    assertNoError(error, 'LoreSectionRepository.update')
    return mapLoreSection(data)
  }
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('lore_sections').delete().eq('id', id)
    assertNoError(error, 'LoreSectionRepository.delete')
  }
}

// ── LoreRepository ────────────────────────────────────────────────────────────

class LoreRepository implements ILoreRepository {
  async getAll(): Promise<LoreArticle[]> {
    const { data, error } = await supabase
      .from('lore_articles').select('*').order('title')
    assertNoError(error, 'LoreRepository.getAll')
    return (data ?? []).map(mapLoreArticle)
  }
  async getById(id: string): Promise<LoreArticle | null> {
    const { data, error } = await supabase
      .from('lore_articles').select('*').eq('id', id).single()
    if (error?.code === 'PGRST116') return null
    assertNoError(error, 'LoreRepository.getById')
    return data ? mapLoreArticle(data) : null
  }
  async getBySection(sectionId: string): Promise<LoreArticle[]> {
    const { data, error } = await supabase
      .from('lore_articles').select('*').eq('section_id', sectionId).order('title')
    assertNoError(error, 'LoreRepository.getBySection')
    return (data ?? []).map(mapLoreArticle)
  }
  async create(item: LoreArticle): Promise<LoreArticle> {
    const { data, error } = await supabase
      .from('lore_articles')
      .insert({ id: item.id, title: item.title, content: item.content, section_id: item.sectionId })
      .select().single()
    assertNoError(error, 'LoreRepository.create')
    return mapLoreArticle(data)
  }
  async update(id: string, partial: Partial<LoreArticle>): Promise<LoreArticle> {
    const patch: Record<string, unknown> = {}
    if (partial.title     !== undefined) patch.title      = partial.title
    if (partial.content   !== undefined) patch.content    = partial.content
    if (partial.sectionId !== undefined) patch.section_id = partial.sectionId
    const { data, error } = await supabase
      .from('lore_articles').update(patch).eq('id', id).select().single()
    assertNoError(error, 'LoreRepository.update')
    return mapLoreArticle(data)
  }
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('lore_articles').delete().eq('id', id)
    assertNoError(error, 'LoreRepository.delete')
  }
}

// ── ExtraContentRepository ────────────────────────────────────────────────────

class ExtraContentRepository implements IExtraContentRepository {
  async getAll(): Promise<ExtraContent[]> {
    const { data, error } = await supabase.from('extra_contents').select('*')
    assertNoError(error, 'ExtraContentRepository.getAll')
    return (data ?? []).map(mapExtraContent)
  }
  async getById(id: string): Promise<ExtraContent | null> {
    const { data, error } = await supabase
      .from('extra_contents').select('*').eq('id', id).single()
    if (error?.code === 'PGRST116') return null
    assertNoError(error, 'ExtraContentRepository.getById')
    return data ? mapExtraContent(data) : null
  }
  async getByCity(cityId: string): Promise<ExtraContent[]> {
    const { data, error } = await supabase
      .from('extra_contents').select('*').eq('city_id', cityId)
    assertNoError(error, 'ExtraContentRepository.getByCity')
    return (data ?? []).map(mapExtraContent)
  }
  async create(item: ExtraContent): Promise<ExtraContent> {
    const { data, error } = await supabase
      .from('extra_contents')
      .insert({ id: item.id, title: item.title, type: item.type,
                content: item.content ?? null, image_url: item.imageUrl ?? null,
                city_id: item.cityId ?? null, section_id: item.sectionId ?? null,
                group_name: item.groupName ?? null })
      .select().single()
    assertNoError(error, 'ExtraContentRepository.create')
    return mapExtraContent(data)
  }
  async update(_id: string, _p: Partial<ExtraContent>): Promise<ExtraContent> {
    throw new Error('[SupabaseRepository] ExtraContentRepository.update: non implementato')
  }
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('extra_contents').delete().eq('id', id)
    assertNoError(error, 'ExtraContentRepository.delete')
  }
}

// ── GuildDiaryRepository ──────────────────────────────────────────────────────

class GuildDiaryRepository implements IGuildDiaryRepository {
  async getAll(): Promise<GuildDiaryEntry[]> {
    const { data, error } = await supabase
      .from('guild_diary_entries').select('*').order('sort_order')
    assertNoError(error, 'GuildDiaryRepository.getAll')
    return (data ?? []).map(mapGuildDiaryEntry)
  }
  async getById(id: string): Promise<GuildDiaryEntry | null> {
    const { data, error } = await supabase
      .from('guild_diary_entries').select('*').eq('id', id).single()
    if (error?.code === 'PGRST116') return null
    assertNoError(error, 'GuildDiaryRepository.getById')
    return data ? mapGuildDiaryEntry(data) : null
  }
  async create(item: GuildDiaryEntry): Promise<GuildDiaryEntry> {
    const { data, error } = await supabase
      .from('guild_diary_entries')
      .insert({ id: item.id, title: item.title, content: item.content, sort_order: item.sortOrder ?? 0 })
      .select().single()
    assertNoError(error, 'GuildDiaryRepository.create')
    return mapGuildDiaryEntry(data)
  }
  async update(id: string, partial: Partial<GuildDiaryEntry>): Promise<GuildDiaryEntry> {
    const patch: Record<string, unknown> = {}
    if (partial.title     !== undefined) patch.title      = partial.title
    if (partial.content   !== undefined) patch.content    = partial.content
    if (partial.sortOrder !== undefined) patch.sort_order = partial.sortOrder
    const { data, error } = await supabase
      .from('guild_diary_entries').update(patch).eq('id', id).select().single()
    assertNoError(error, 'GuildDiaryRepository.update')
    return mapGuildDiaryEntry(data)
  }
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('guild_diary_entries').delete().eq('id', id)
    assertNoError(error, 'GuildDiaryRepository.delete')
  }
}

// ── Istanze singleton esportate ───────────────────────────────────────────────

export const worldRepo        = new WorldRepository()
export const cityRepo         = new CityRepository()
export const npcRepo          = new NPCRepository()
export const loreSectionRepo  = new LoreSectionRepository()
export const loreRepo         = new LoreRepository()
export const extraContentRepo = new ExtraContentRepository()
export const guildDiaryRepo   = new GuildDiaryRepository()
