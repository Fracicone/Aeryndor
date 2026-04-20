/**
 * Zustand store per la ricerca globale full-text.
 */

import { create } from 'zustand'
import type { SearchResult } from '@/types'
import { useWorldStore } from './world-store'

interface SearchState {
  query:         string
  results:       SearchResult[]
  isOpen:        boolean
  selectedIndex: number

  setQuery:      (query: string) => void
  clearSearch:   () => void
  openSearch:    () => void
  closeSearch:   () => void
  selectNext:    () => void
  selectPrev:    () => void
  resetSelected: () => void
}

function normalize(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function matches(text: string | undefined, query: string): boolean {
  if (!text) return false
  return normalize(text).includes(normalize(query))
}

export const useSearchStore = create<SearchState>((set, get) => ({
  query:         '',
  results:       [],
  isOpen:        false,
  selectedIndex: -1,

  setQuery: (query: string) => {
    const { cities, npcs, loreArticles, loreSections, extraContent } = useWorldStore.getState()
    const q = query.trim()

    if (!q) { set({ query, results: [], selectedIndex: -1 }); return }

    const results: SearchResult[] = []

    for (const city of cities) {
      if (matches(city.name, q) || matches(city.description, q)) {
        results.push({ id: city.id, type: 'city', title: city.name, subtitle: 'Città', url: `/city/${city.id}` })
      }
    }

    for (const npc of npcs) {
      if (matches(npc.name, q) || matches(npc.description, q)) {
        const city = cities.find(c => c.id === npc.cityId)
        results.push({
          id: npc.id, type: 'npc', title: npc.name,
          subtitle: city ? `Personaggio — ${city.name}` : 'Personaggio',
          url: `/city/${npc.cityId}/npc/${npc.id}`,
        })
      }
    }

    for (const article of loreArticles) {
      if (matches(article.title, q) || matches(article.content, q)) {
        const section = loreSections.find(s => s.id === article.sectionId)
        results.push({
          id: article.id, type: 'lore', title: article.title,
          subtitle: `Lore — ${section?.name ?? 'Lore'}`,
          url: `/lore/${article.sectionId}/${article.id}`,
        })
      }
    }

    for (const ec of extraContent) {
      if (matches(ec.title, q) || matches(ec.content, q)) {
        const city = cities.find(c => c.id === ec.cityId)
        results.push({
          id: ec.id, type: 'extra', title: ec.title,
          subtitle: city ? `Extra — ${city.name}` : 'Contenuto extra',
          url: ec.cityId ? `/city/${ec.cityId}` : '/',
        })
      }
    }

    set({ query, results, selectedIndex: -1 })
  },

  clearSearch:   () => set({ query: '', results: [], selectedIndex: -1 }),
  openSearch:    () => set({ isOpen: true, selectedIndex: -1 }),
  closeSearch:   () => set({ isOpen: false, query: '', results: [], selectedIndex: -1 }),
  resetSelected: () => set({ selectedIndex: -1 }),

  selectNext: () => {
    const { results, selectedIndex } = get()
    if (results.length === 0) return
    set({ selectedIndex: (selectedIndex + 1) % results.length })
  },
  selectPrev: () => {
    const { results, selectedIndex } = get()
    if (results.length === 0) return
    set({ selectedIndex: selectedIndex <= 0 ? results.length - 1 : selectedIndex - 1 })
  },
}))
