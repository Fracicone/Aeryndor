/**
 * Metadati descrittivi per ogni categoria lore.
 * Usati nelle intestazioni delle pagine LorePage.
 */

import type { LoreCategory } from './index'

interface CategoryMeta {
  icon:        string
  label:       string
  description: string
  accentColor: string // classe Tailwind per il colore tema
}

export const LORE_META: Record<LoreCategory, CategoryMeta> = {
  calendario: {
    icon:        '📅',
    label:       'Calendario',
    description: 'Il sistema di misurazione del tempo nel mondo di Aeryndor: mesi, stagioni, festività e ricorrenze che scandiscono la vita del continente.',
    accentColor: 'text-amber-400',
  },
  cosmologia: {
    icon:        '🌌',
    label:       'Cosmologia',
    description: 'La struttura dell\'universo, i piani di esistenza e le forze cosmiche che plasmano la realtà di Aeryndor.',
    accentColor: 'text-indigo-300',
  },
  geografia: {
    icon:        '🗺️',
    label:       'Geografia',
    description: 'Informazioni sui viaggi, le rotte commerciali e le distanze tra le città del continente.',
    accentColor: 'text-emerald-400',
  },
  storia: {
    icon:        '📖',
    label:       'La Storia',
    description: 'Le ere, gli eventi cruciali e i personaggi leggendari che hanno forgiato il destino di Aeryndor.',
    accentColor: 'text-yellow-300',
  },
  religione: {
    icon:        '🕯️',
    label:       'Religione',
    description: 'Le divinità venerate nel continente, i loro domini, culti e l\'influenza che esercitano sulla vita quotidiana.',
    accentColor: 'text-purple-300',
  },
}
