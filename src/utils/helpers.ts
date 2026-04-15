/**
 * Funzioni di utilità generali per Aeryndor World Explorer.
 */

import type { LoreCategory } from '@/types'

/** Genera un ID slug da un nome (lowercase, trattini, no accenti) */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

/** Tronca un testo a N caratteri aggiungendo "…" se necessario */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trimEnd() + '…'
}

/** Formatta il testo grezzo di un docx per la visualizzazione (rimuove righe vuote eccessive) */
export function formatDocxText(raw: string): string {
  return raw
    .split('\n')
    .map(line => line.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Etichetta leggibile per una categoria lore */
export function loreCategoryLabel(category: LoreCategory): string {
  const labels: Record<LoreCategory, string> = {
    'calendario':          'Calendario',
    'cosmologia':          'Cosmologia',
    'geografia':           'Geografia',
    'gilda-dei-frammenti': 'Gilda dei Frammenti',
    'storia':              'La Storia',
    'religione':           'Religione',
  }
  return labels[category] ?? category
}

/** Icona emoji per una categoria lore */
export function loreCategoryIcon(category: LoreCategory): string {
  const icons: Record<LoreCategory, string> = {
    'calendario':          '📅',
    'cosmologia':          '🌌',
    'geografia':           '🗺️',
    'gilda-dei-frammenti': '⚔️',
    'storia':              '📖',
    'religione':           '🕯️',
  }
  return icons[category] ?? '📄'
}

/** Restituisce le iniziali di un nome (es. "Azza (regina drift)" → "AR") */
export function initials(name: string): string {
  return name
    .replace(/\(.*?\)/g, '') // rimuove parentesi
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() ?? '')
    .join('')
}
