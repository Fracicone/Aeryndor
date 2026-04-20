/**
 * Funzioni di utilità generali per Aeryndor World Explorer.
 */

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

/** Formatta il testo grezzo di un docx per la visualizzazione */
export function formatDocxText(raw: string): string {
  return raw
    .split('\n')
    .map(line => line.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Restituisce le iniziali di un nome (es. "Azza (regina drift)" → "AR") */
export function initials(name: string): string {
  return name
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() ?? '')
    .join('')
}
