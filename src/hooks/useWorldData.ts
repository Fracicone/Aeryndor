/**
 * Custom hooks per accedere ai dati del mondo via repository.
 */

import { useEffect } from 'react'
import { useWorldStore } from '@/stores/world-store'

function useLoad() {
  const { world, isLoading, error, loadAll } = useWorldStore()
  useEffect(() => {
    if (!world && !isLoading && !error) loadAll()
  }, [world, isLoading, error, loadAll])
  return { isLoading, error }
}

export function useWorldData() {
  const { world, cities, npcs, loreArticles, extraContent, isLoading, error, loadAll } =
    useWorldStore()
  useEffect(() => {
    if (!world && !isLoading && !error) loadAll()
  }, [world, isLoading, error, loadAll])
  return { world, cities, npcs, loreArticles, extraContent, isLoading, error }
}

export function useCity(cityId: string | undefined) {
  const { cities, extraContent, isLoading, error, loadAll, world } = useWorldStore()
  useEffect(() => { if (!world && !isLoading && !error) loadAll() }, [world, isLoading, error, loadAll])
  if (!cityId) return { city: null, isLoading, error }
  const city      = cities.find(c => c.id === cityId) ?? null
  const cityExtra = extraContent.filter(ec => ec.cityId === cityId)
  return { city: city ? { ...city, extraContent: cityExtra } : null, isLoading, error }
}

export function useCityNPCs(cityId: string | undefined) {
  const { npcs, isLoading, error, loadAll, world } = useWorldStore()
  useEffect(() => { if (!world && !isLoading && !error) loadAll() }, [world, isLoading, error, loadAll])
  if (!cityId) return { npcs: [], isLoading, error }
  return { npcs: npcs.filter(n => n.cityId === cityId), isLoading, error }
}

export function useNPC(npcId: string | undefined) {
  const { npcs, cities, isLoading, error, loadAll, world } = useWorldStore()
  useEffect(() => { if (!world && !isLoading && !error) loadAll() }, [world, isLoading, error, loadAll])
  if (!npcId) return { npc: null, city: null, isLoading, error }
  const npc  = npcs.find(n => n.id === npcId) ?? null
  const city = npc ? (cities.find(c => c.id === npc.cityId) ?? null) : null
  return { npc, city, isLoading, error }
}

export function usePlaces() {
  const { cities, isLoading, error, loadAll, world } = useWorldStore()
  useEffect(() => { if (!world && !isLoading && !error) loadAll() }, [world, isLoading, error, loadAll])
  return { places: cities.filter(c => c.locationType === 'place'), isLoading, error }
}

export function usePlace(placeId: string | undefined) {
  const { cities, extraContent, isLoading, error, loadAll, world } = useWorldStore()
  useEffect(() => { if (!world && !isLoading && !error) loadAll() }, [world, isLoading, error, loadAll])
  if (!placeId) return { place: null, isLoading, error }
  const place      = cities.find(c => c.id === placeId && c.locationType === 'place') ?? null
  const placeExtra = extraContent.filter(ec => ec.cityId === placeId)
  return { place: place ? { ...place, extraContent: placeExtra } : null, isLoading, error }
}

/** Restituisce una sezione lore per ID, con i suoi articoli e extra */
export function useLoreSection(sectionId: string | undefined) {
  const { loreSections, loreArticles, extraContent } = useWorldStore()
  const { isLoading, error } = useLoad()
  if (!sectionId) return { section: null, articles: [], extras: [], isLoading, error }
  const section  = loreSections.find(s => s.id === sectionId) ?? null
  const articles = loreArticles.filter(a => a.sectionId === sectionId)
  const extras   = extraContent.filter(e => e.sectionId === sectionId)
  return { section, articles, extras, isLoading, error }
}

/** Restituisce tutte le sezioni lore */
export function useLoreSections() {
  const { loreSections } = useWorldStore()
  const { isLoading, error } = useLoad()
  return { sections: loreSections, isLoading, error }
}

/** Restituisce un singolo articolo lore per ID, con la sezione di appartenenza */
export function useLoreArticle(articleId: string | undefined) {
  const { loreArticles, loreSections, isLoading, error, loadAll, world } = useWorldStore()
  useEffect(() => { if (!world && !isLoading && !error) loadAll() }, [world, isLoading, error, loadAll])
  if (!articleId) return { article: null, section: null, siblings: [], isLoading, error }
  const article  = loreArticles.find(a => a.id === articleId) ?? null
  const section  = article ? (loreSections.find(s => s.id === article.sectionId) ?? null) : null
  const siblings = article ? loreArticles.filter(a => a.sectionId === article.sectionId) : []
  return { article, section, siblings, isLoading, error }
}

export function useGuildDiary() {
  const { guildDiaryEntries } = useWorldStore()
  const { isLoading, error }  = useLoad()
  return { entries: guildDiaryEntries, isLoading, error }
}

export function useGuildDiaryEntry(entryId: string | undefined) {
  const { guildDiaryEntries } = useWorldStore()
  const { isLoading, error }  = useLoad()
  if (!entryId) return { entry: null, isLoading, error }
  return { entry: guildDiaryEntries.find(e => e.id === entryId) ?? null, isLoading, error }
}

export function useGuildMembers() {
  const { npcs }             = useWorldStore()
  const { isLoading, error } = useLoad()
  return { members: npcs.filter(n => n.isGuildMember), isLoading, error }
}
