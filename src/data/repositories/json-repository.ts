/**
 * Implementazione repository che legge da world-data.json (generato da scripts/import-data.ts).
 * Tutte le operazioni di lettura sono sincrone in memoria dopo il caricamento iniziale.
 * I metodi di scrittura lanciano errore — da implementare con Supabase in futuro.
 */

import type {
  World, City, NPC, LoreArticle, ExtraContent, LoreCategory, WorldData,
} from '@/types'
import type {
  IWorldRepository, ICityRepository, INPCRepository,
  ILoreRepository, IExtraContentRepository,
} from './interfaces'

// Importazione statica del JSON — Vite lo bundla automaticamente
import rawData from '../world-data.json'

// Cast tipizzato dei dati raw
const data = rawData as WorldData

// ── Messaggio standard per metodi non implementati ────────────────────────────

function notImplemented(method: string): never {
  throw new Error(
    `[JsonRepository] ${method}: metodo di scrittura non implementato.\n` +
    `// TODO: implementare con Supabase`
  )
}

// ── WorldRepository ───────────────────────────────────────────────────────────

class WorldRepository implements IWorldRepository {
  async get(): Promise<World> {
    return data.world
  }

  // TODO: implementare con Supabase
  async update(_partial: Partial<World>): Promise<World> {
    return notImplemented('WorldRepository.update')
  }
}

// ── CityRepository ────────────────────────────────────────────────────────────

class CityRepository implements ICityRepository {
  async getAll(): Promise<City[]> {
    // Arricchisce ogni città con i suoi ExtraContent
    return data.cities.map(city => ({
      ...city,
      extraContent: data.extraContent.filter(ec => ec.cityId === city.id),
    }))
  }

  async getById(id: string): Promise<City | null> {
    const city = data.cities.find(c => c.id === id) ?? null
    if (!city) return null
    return {
      ...city,
      extraContent: data.extraContent.filter(ec => ec.cityId === city.id),
    }
  }

  // TODO: implementare con Supabase
  async create(_item: City): Promise<City> {
    return notImplemented('CityRepository.create')
  }

  // TODO: implementare con Supabase
  async update(_id: string, _partial: Partial<City>): Promise<City> {
    return notImplemented('CityRepository.update')
  }

  // TODO: implementare con Supabase
  async delete(_id: string): Promise<void> {
    return notImplemented('CityRepository.delete')
  }
}

// ── NPCRepository ─────────────────────────────────────────────────────────────

class NPCRepository implements INPCRepository {
  async getAll(): Promise<NPC[]> {
    return data.npcs
  }

  async getById(id: string): Promise<NPC | null> {
    return data.npcs.find(n => n.id === id) ?? null
  }

  async getByCity(cityId: string): Promise<NPC[]> {
    return data.npcs.filter(n => n.cityId === cityId)
  }

  // TODO: implementare con Supabase
  async create(_item: NPC): Promise<NPC> {
    return notImplemented('NPCRepository.create')
  }

  // TODO: implementare con Supabase
  async update(_id: string, _partial: Partial<NPC>): Promise<NPC> {
    return notImplemented('NPCRepository.update')
  }

  // TODO: implementare con Supabase
  async delete(_id: string): Promise<void> {
    return notImplemented('NPCRepository.delete')
  }
}

// ── LoreRepository ────────────────────────────────────────────────────────────

class LoreRepository implements ILoreRepository {
  async getAll(): Promise<LoreArticle[]> {
    return data.loreArticles
  }

  async getById(id: string): Promise<LoreArticle | null> {
    return data.loreArticles.find(a => a.id === id) ?? null
  }

  async getByCategory(category: LoreCategory): Promise<LoreArticle[]> {
    return data.loreArticles.filter(a => a.category === category)
  }

  // TODO: implementare con Supabase
  async create(_item: LoreArticle): Promise<LoreArticle> {
    return notImplemented('LoreRepository.create')
  }

  // TODO: implementare con Supabase
  async update(_id: string, _partial: Partial<LoreArticle>): Promise<LoreArticle> {
    return notImplemented('LoreRepository.update')
  }

  // TODO: implementare con Supabase
  async delete(_id: string): Promise<void> {
    return notImplemented('LoreRepository.delete')
  }
}

// ── ExtraContentRepository ────────────────────────────────────────────────────

class ExtraContentRepository implements IExtraContentRepository {
  async getAll(): Promise<ExtraContent[]> {
    return data.extraContent
  }

  async getById(id: string): Promise<ExtraContent | null> {
    return data.extraContent.find(ec => ec.id === id) ?? null
  }

  async getByCity(cityId: string): Promise<ExtraContent[]> {
    return data.extraContent.filter(ec => ec.cityId === cityId)
  }

  // TODO: implementare con Supabase
  async create(_item: ExtraContent): Promise<ExtraContent> {
    return notImplemented('ExtraContentRepository.create')
  }

  // TODO: implementare con Supabase
  async update(_id: string, _partial: Partial<ExtraContent>): Promise<ExtraContent> {
    return notImplemented('ExtraContentRepository.update')
  }

  // TODO: implementare con Supabase
  async delete(_id: string): Promise<void> {
    return notImplemented('ExtraContentRepository.delete')
  }
}

// ── Istanze singleton esportate ───────────────────────────────────────────────

export const worldRepo        = new WorldRepository()
export const cityRepo         = new CityRepository()
export const npcRepo          = new NPCRepository()
export const loreRepo         = new LoreRepository()
export const extraContentRepo = new ExtraContentRepository()
