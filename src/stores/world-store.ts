/**
 * Zustand store per i dati del mondo Aeryndor.
 * Carica da Supabase e mantiene tutto in memoria.
 */

import { create } from 'zustand'
import type { World, City, NPC, LoreSection, LoreArticle, ExtraContent, GuildDiaryEntry } from '@/types'
import {
  worldRepo, cityRepo, npcRepo, loreSectionRepo, loreRepo, extraContentRepo, guildDiaryRepo,
} from '@/data/repositories/supabase-repository'
import { deleteStorageFiles } from '@/utils/uploadImage'

interface WorldState {
  world:             World | null
  cities:            City[]
  npcs:              NPC[]
  loreSections:      LoreSection[]
  loreArticles:      LoreArticle[]
  extraContent:      ExtraContent[]
  guildDiaryEntries: GuildDiaryEntry[]
  isLoading:         boolean
  error:             string | null

  loadAll: () => Promise<void>

  // Mutazioni NPC
  addNpc:            (npc: NPC) => Promise<void>
  updateNpc:         (id: string, partial: Partial<NPC>) => Promise<void>
  deleteNpc:         (id: string) => Promise<void>

  // Mutazioni Città
  addCity:           (city: City) => Promise<void>
  updateCity:        (id: string, partial: Partial<City>) => Promise<void>
  deleteCity:        (id: string) => Promise<void>
  deletePlace:       (id: string) => Promise<void>

  // Mutazioni LoreSection
  addLoreSection:    (section: LoreSection) => Promise<void>
  updateLoreSection: (id: string, partial: Partial<LoreSection>) => Promise<void>
  deleteLoreSection: (id: string) => Promise<void>

  // Mutazioni Lore Articoli
  addLoreArticle:    (article: LoreArticle) => Promise<void>
  updateLoreArticle: (id: string, partial: Partial<LoreArticle>) => Promise<void>
  deleteLoreArticle: (id: string) => Promise<void>

  // Mutazioni ExtraContent
  addExtraContent:    (extra: ExtraContent) => Promise<void>
  deleteExtraContent: (id: string, cityId: string) => Promise<void>

  // Mutazioni GuildDiary
  addGuildDiaryEntry:    (entry: GuildDiaryEntry) => Promise<void>
  updateGuildDiaryEntry: (id: string, partial: Partial<GuildDiaryEntry>) => Promise<void>
  deleteGuildDiaryEntry: (id: string) => Promise<void>
}

export const useWorldStore = create<WorldState>((set, get) => ({
  world:             null,
  cities:            [],
  npcs:              [],
  loreSections:      [],
  loreArticles:      [],
  extraContent:      [],
  guildDiaryEntries: [],
  isLoading:         false,
  error:             null,

  // ── Caricamento iniziale ─────────────────────────────────────────────────────

  loadAll: async () => {
    if (get().isLoading || get().world) return
    set({ isLoading: true, error: null })
    try {
      const [world, cities, npcs, loreSections, loreArticles, extraContent, guildDiaryEntries] =
        await Promise.all([
          worldRepo.get(),
          cityRepo.getAll(),
          npcRepo.getAll(),
          loreSectionRepo.getAll(),
          loreRepo.getAll(),
          extraContentRepo.getAll(),
          guildDiaryRepo.getAll(),
        ])
      set({ world, cities, npcs, loreSections, loreArticles, extraContent, guildDiaryEntries, isLoading: false })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Errore caricamento dati'
      set({ isLoading: false, error: message })
      console.error('[WorldStore] Errore loadAll:', err)
    }
  },

  // ── Mutazioni NPC ────────────────────────────────────────────────────────────

  addNpc: async (npc) => {
    const created = await npcRepo.create(npc)
    set(s => ({ npcs: [...s.npcs, created].sort((a, b) => a.name.localeCompare(b.name)) }))
  },
  updateNpc: async (id, partial) => {
    const updated = await npcRepo.update(id, partial)
    set(s => ({ npcs: s.npcs.map(n => n.id === id ? updated : n) }))
  },
  deleteNpc: async (id) => {
    await npcRepo.delete(id)
    set(s => ({ npcs: s.npcs.filter(n => n.id !== id) }))
  },

  // ── Mutazioni Città ──────────────────────────────────────────────────────────

  addCity: async (city) => {
    const created = await cityRepo.create(city)
    set(s => ({ cities: [...s.cities, created].sort((a, b) => a.name.localeCompare(b.name)) }))
  },
  updateCity: async (id, partial) => {
    const updated = await cityRepo.update(id, partial)
    set(s => ({ cities: s.cities.map(c => c.id === id ? updated : c) }))
  },
  deleteCity: async (id) => {
    await cityRepo.delete(id)
    set(s => ({ cities: s.cities.filter(c => c.id !== id) }))
  },
  deletePlace: async (id) => {
    const state = get()
    const bucketBase = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/assets/`
    const toDelete: string[] = []
    const place = state.cities.find(c => c.id === id)
    if (place?.mapImageUrl?.startsWith(bucketBase)) toDelete.push(place.mapImageUrl.slice(bucketBase.length))
    for (const npc of state.npcs.filter(n => n.cityId === id)) {
      if (npc.portraitImageUrl?.startsWith(bucketBase)) toDelete.push(npc.portraitImageUrl.slice(bucketBase.length))
    }
    for (const ec of state.extraContent.filter(e => e.cityId === id)) {
      if (ec.imageUrl?.startsWith(bucketBase)) toDelete.push(ec.imageUrl.slice(bucketBase.length))
    }
    await cityRepo.delete(id)
    await deleteStorageFiles(toDelete)
    set(s => ({
      cities:       s.cities.filter(c => c.id !== id),
      npcs:         s.npcs.filter(n => n.cityId !== id),
      extraContent: s.extraContent.filter(e => e.cityId !== id),
    }))
  },

  // ── Mutazioni LoreSection ────────────────────────────────────────────────────

  addLoreSection: async (section) => {
    const created = await loreSectionRepo.create(section)
    set(s => ({
      loreSections: [...s.loreSections, created].sort((a, b) => a.sortOrder - b.sortOrder),
    }))
  },
  updateLoreSection: async (id, partial) => {
    const updated = await loreSectionRepo.update(id, partial)
    set(s => ({ loreSections: s.loreSections.map(sec => sec.id === id ? updated : sec) }))
  },
  deleteLoreSection: async (id) => {
    const state = get()
    const bucketBase = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/assets/`
    const toDelete: string[] = []
    for (const ec of state.extraContent.filter(e => e.sectionId === id)) {
      if (ec.imageUrl?.startsWith(bucketBase)) toDelete.push(ec.imageUrl.slice(bucketBase.length))
    }
    await loreSectionRepo.delete(id)
    await deleteStorageFiles(toDelete)
    set(s => ({
      loreSections: s.loreSections.filter(sec => sec.id !== id),
      loreArticles: s.loreArticles.filter(a => a.sectionId !== id),
      extraContent: s.extraContent.filter(e => e.sectionId !== id),
    }))
  },

  // ── Mutazioni Lore Articoli ──────────────────────────────────────────────────

  addLoreArticle: async (article) => {
    const created = await loreRepo.create(article)
    set(s => ({
      loreArticles: [...s.loreArticles, created].sort((a, b) => a.title.localeCompare(b.title)),
    }))
  },
  updateLoreArticle: async (id, partial) => {
    const updated = await loreRepo.update(id, partial)
    set(s => ({ loreArticles: s.loreArticles.map(a => a.id === id ? updated : a) }))
  },
  deleteLoreArticle: async (id) => {
    await loreRepo.delete(id)
    set(s => ({ loreArticles: s.loreArticles.filter(a => a.id !== id) }))
  },

  // ── Mutazioni ExtraContent ───────────────────────────────────────────────────

  addExtraContent: async (extra) => {
    const created = await extraContentRepo.create(extra)
    set(s => ({
      extraContent: [...s.extraContent, created],
      cities: s.cities.map(c =>
        c.id === extra.cityId
          ? { ...c, extraContent: [...(c.extraContent ?? []), created] }
          : c
      ),
    }))
  },
  deleteExtraContent: async (id, cityId) => {
    await extraContentRepo.delete(id)
    set(s => ({
      extraContent: s.extraContent.filter(e => e.id !== id),
      cities: s.cities.map(c =>
        c.id === cityId
          ? { ...c, extraContent: (c.extraContent ?? []).filter(e => e.id !== id) }
          : c
      ),
    }))
  },

  // ── Mutazioni GuildDiary ─────────────────────────────────────────────────────

  addGuildDiaryEntry: async (entry) => {
    const created = await guildDiaryRepo.create(entry)
    set(s => ({
      guildDiaryEntries: [...s.guildDiaryEntries, created].sort((a, b) => a.sortOrder - b.sortOrder),
    }))
  },
  updateGuildDiaryEntry: async (id, partial) => {
    const updated = await guildDiaryRepo.update(id, partial)
    set(s => ({ guildDiaryEntries: s.guildDiaryEntries.map(e => e.id === id ? updated : e) }))
  },
  deleteGuildDiaryEntry: async (id) => {
    await guildDiaryRepo.delete(id)
    set(s => ({ guildDiaryEntries: s.guildDiaryEntries.filter(e => e.id !== id) }))
  },
}))
