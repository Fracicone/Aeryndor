/**
 * Interfacce repository per Aeryndor World Explorer.
 */

import type { World, City, NPC, LoreSection, LoreArticle, ExtraContent, GuildDiaryEntry } from '@/types'

export interface IRepository<T> {
  getAll():             Promise<T[]>
  getById(id: string): Promise<T | null>
  create(item: T):     Promise<T>
  update(id: string, partial: Partial<T>): Promise<T>
  delete(id: string):  Promise<void>
}

export interface IWorldRepository {
  get(): Promise<World>
  update(partial: Partial<World>): Promise<World>
}

export interface ICityRepository extends IRepository<City> {
  getAll():             Promise<City[]>
  getById(id: string): Promise<City | null>
  create(item: City):  Promise<City>
  update(id: string, partial: Partial<City>): Promise<City>
  delete(id: string):  Promise<void>
}

export interface INPCRepository extends IRepository<NPC> {
  getByCity(cityId: string): Promise<NPC[]>
  create(item: NPC):         Promise<NPC>
  update(id: string, partial: Partial<NPC>): Promise<NPC>
  delete(id: string):        Promise<void>
}

export interface ILoreSectionRepository {
  getAll():                                            Promise<LoreSection[]>
  create(item: LoreSection):                           Promise<LoreSection>
  update(id: string, partial: Partial<LoreSection>):   Promise<LoreSection>
  delete(id: string):                                  Promise<void>
}

export interface ILoreRepository extends IRepository<LoreArticle> {
  getBySection(sectionId: string): Promise<LoreArticle[]>
  create(item: LoreArticle):       Promise<LoreArticle>
  update(id: string, partial: Partial<LoreArticle>): Promise<LoreArticle>
  delete(id: string):              Promise<void>
}

export interface IExtraContentRepository extends IRepository<ExtraContent> {
  getByCity(cityId: string):         Promise<ExtraContent[]>
  create(item: ExtraContent):        Promise<ExtraContent>
  update(id: string, partial: Partial<ExtraContent>): Promise<ExtraContent>
  delete(id: string):                Promise<void>
}

export interface IGuildDiaryRepository extends IRepository<GuildDiaryEntry> {
  create(item: GuildDiaryEntry):     Promise<GuildDiaryEntry>
  update(id: string, partial: Partial<GuildDiaryEntry>): Promise<GuildDiaryEntry>
  delete(id: string):                Promise<void>
}
