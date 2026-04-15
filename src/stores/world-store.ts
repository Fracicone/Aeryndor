/**
 * Zustand store per i dati del mondo Aeryndor.
 * Carica da JsonRepository e mantiene tutto in memoria.
 */

import { create } from 'zustand'
import type { World, City, NPC, LoreArticle, ExtraContent, GuildDiaryEntry } from '@/types'
import {
  worldRepo, cityRepo, npcRepo, loreRepo, extraContentRepo, guildDiaryRepo,
} from '@/data/repositories/supabase-repository'

interface WorldState {
  // Dati
  world:             World | null
  cities:            City[]
  npcs:              NPC[]
  loreArticles:      LoreArticle[]
  extraContent:      ExtraContent[]
  guildDiaryEntries: GuildDiaryEntry[]

  // Stato caricamento
  isLoading: boolean
  error:     string | null

  // Azioni
  loadAll: () => Promise<void>
}

export const useWorldStore = create<WorldState>((set, get) => ({
  world:             null,
  cities:            [],
  npcs:              [],
  loreArticles:      [],
  extraContent:      [],
  guildDiaryEntries: [],
  isLoading:         false,
  error:             null,

  loadAll: async () => {
    // Evita doppie chiamate se già in caricamento o già caricato
    if (get().isLoading || get().world) return

    set({ isLoading: true, error: null })

    try {
      const [world, cities, npcs, loreArticles, extraContent, guildDiaryEntries] =
        await Promise.all([
          worldRepo.get(),
          cityRepo.getAll(),
          npcRepo.getAll(),
          loreRepo.getAll(),
          extraContentRepo.getAll(),
          guildDiaryRepo.getAll(),
        ])

      set({ world, cities, npcs, loreArticles, extraContent, guildDiaryEntries, isLoading: false })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Errore caricamento dati'
      set({ isLoading: false, error: message })
      console.error('[WorldStore] Errore loadAll:', err)
    }
  },
}))
