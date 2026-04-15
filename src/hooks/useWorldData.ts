/**
 * Custom hooks per accedere ai dati del mondo via repository.
 * Usano lo Zustand world-store come cache in memoria.
 */

import { useEffect } from 'react'
import { useWorldStore } from '@/stores/world-store'
import type { LoreCategory } from '@/types'

// Helper interno per triggerare il caricamento
function useLoad() {
  const { world, isLoading, error, loadAll } = useWorldStore()
  useEffect(() => {
    if (!world && !isLoading && !error) loadAll()
  }, [world, isLoading, error, loadAll])
  return { isLoading, error }
}

/** Carica e restituisce tutti i dati del mondo (world, cities, npcs, lore) */
export function useWorldData() {
  const { world, cities, npcs, loreArticles, extraContent, isLoading, error, loadAll } =
    useWorldStore()

  useEffect(() => {
    // Carica solo se non già caricato
    if (!world && !isLoading && !error) {
      loadAll()
    }
  }, [world, isLoading, error, loadAll])

  return { world, cities, npcs, loreArticles, extraContent, isLoading, error }
}

/** Restituisce una singola città per ID (con extraContent embedded) */
export function useCity(cityId: string | undefined) {
  const { cities, extraContent, isLoading, error, loadAll, world } = useWorldStore()

  useEffect(() => {
    if (!world && !isLoading && !error) loadAll()
  }, [world, isLoading, error, loadAll])

  if (!cityId) return { city: null, isLoading, error }

  const city = cities.find(c => c.id === cityId) ?? null
  const cityExtra = extraContent.filter(ec => ec.cityId === cityId)
  return {
    city: city ? { ...city, extraContent: cityExtra } : null,
    isLoading,
    error,
  }
}

/** Restituisce tutti gli NPC di una città */
export function useCityNPCs(cityId: string | undefined) {
  const { npcs, isLoading, error, loadAll, world } = useWorldStore()

  useEffect(() => {
    if (!world && !isLoading && !error) loadAll()
  }, [world, isLoading, error, loadAll])

  if (!cityId) return { npcs: [], isLoading, error }

  return {
    npcs: npcs.filter(n => n.cityId === cityId),
    isLoading,
    error,
  }
}

/** Restituisce un singolo NPC per ID */
export function useNPC(npcId: string | undefined) {
  const { npcs, cities, isLoading, error, loadAll, world } = useWorldStore()

  useEffect(() => {
    if (!world && !isLoading && !error) loadAll()
  }, [world, isLoading, error, loadAll])

  if (!npcId) return { npc: null, city: null, isLoading, error }

  const npc  = npcs.find(n => n.id === npcId) ?? null
  const city = npc ? (cities.find(c => c.id === npc.cityId) ?? null) : null
  return { npc, city, isLoading, error }
}

/** Restituisce gli articoli lore di una categoria */
export function useLore(category: LoreCategory | undefined) {
  const { loreArticles, isLoading, error, loadAll, world } = useWorldStore()

  useEffect(() => {
    if (!world && !isLoading && !error) loadAll()
  }, [world, isLoading, error, loadAll])

  if (!category) return { articles: [], isLoading, error }

  return {
    articles: loreArticles.filter(a => a.category === category),
    isLoading,
    error,
  }
}

/** Restituisce tutti gli altri luoghi (locationType === 'place') */
export function usePlaces() {
  const { cities, isLoading, error, loadAll, world } = useWorldStore()

  useEffect(() => {
    if (!world && !isLoading && !error) loadAll()
  }, [world, isLoading, error, loadAll])

  const places = cities.filter(c => c.locationType === 'place')
  return { places, isLoading, error }
}

/** Restituisce un singolo luogo per ID (con extraContent embedded) */
export function usePlace(placeId: string | undefined) {
  const { cities, extraContent, isLoading, error, loadAll, world } = useWorldStore()

  useEffect(() => {
    if (!world && !isLoading && !error) loadAll()
  }, [world, isLoading, error, loadAll])

  if (!placeId) return { place: null, isLoading, error }

  const place = cities.find(c => c.id === placeId && c.locationType === 'place') ?? null
  const placeExtra = extraContent.filter(ec => ec.cityId === placeId)
  return {
    place: place ? { ...place, extraContent: placeExtra } : null,
    isLoading,
    error,
  }
}

/** Restituisce tutte le voci del Diario della Gilda */
export function useGuildDiary() {
  const { guildDiaryEntries } = useWorldStore()
  const { isLoading, error }  = useLoad()
  return { entries: guildDiaryEntries, isLoading, error }
}

/** Restituisce una singola voce del diario per ID */
export function useGuildDiaryEntry(entryId: string | undefined) {
  const { guildDiaryEntries } = useWorldStore()
  const { isLoading, error }  = useLoad()
  if (!entryId) return { entry: null, isLoading, error }
  return {
    entry: guildDiaryEntries.find(e => e.id === entryId) ?? null,
    isLoading,
    error,
  }
}

/** Restituisce gli NPC con isGuildMember === true */
export function useGuildMembers() {
  const { npcs }             = useWorldStore()
  const { isLoading, error } = useLoad()
  return {
    members: npcs.filter(n => n.isGuildMember),
    isLoading,
    error,
  }
}

/** Restituisce un singolo articolo lore per ID */
export function useLoreArticle(articleId: string | undefined) {
  const { loreArticles, isLoading, error, loadAll, world } = useWorldStore()

  useEffect(() => {
    if (!world && !isLoading && !error) loadAll()
  }, [world, isLoading, error, loadAll])

  if (!articleId) return { article: null, isLoading, error }

  return {
    article: loreArticles.find(a => a.id === articleId) ?? null,
    isLoading,
    error,
  }
}
