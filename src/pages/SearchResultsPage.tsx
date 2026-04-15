/**
 * Pagina risultati ricerca (usata quando la ricerca viene
 * effettuata da URL, es. /search?q=drift).
 * La ricerca principale avviene nell'overlay SearchBar.
 */

import { useSearchParams, Link } from 'react-router-dom'
import { useEffect } from 'react'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { useSearchStore } from '@/stores/search-store'
import type { SearchResultType } from '@/types'

const TYPE_LABELS: Record<SearchResultType, string> = {
  city:  'Città',
  npc:   'Personaggi',
  lore:  'Lore',
  extra: 'Contenuti extra',
}

export function SearchResultsPage() {
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  const { results, setQuery } = useSearchStore()

  useEffect(() => {
    if (q) setQuery(q)
  }, [q, setQuery])

  // Raggruppa risultati per tipo
  const grouped = results.reduce<Record<string, typeof results>>((acc, r) => {
    if (!acc[r.type]) acc[r.type] = []
    acc[r.type].push(r)
    return acc
  }, {})

  return (
    <div className="p-6 max-w-3xl animate-page">
      <Breadcrumb items={[{ label: 'Mondo', to: '/' }, { label: 'Ricerca' }]} />
      <h1 className="mt-4 font-display text-2xl text-gold tracking-wide">
        Risultati per "{q}"
      </h1>
      <p className="mt-1 font-body text-muted text-sm">{results.length} risultati</p>

      {results.length === 0 && q && (
        <p className="mt-8 font-body text-muted/60">
          Nessun risultato trovato. Prova con un termine diverso.
        </p>
      )}

      <div className="mt-6 space-y-8">
        {Object.entries(grouped).map(([type, items]) => (
          <div key={type}>
            <h2 className="font-display text-xs tracking-widest uppercase text-gold/60 mb-3">
              {TYPE_LABELS[type as SearchResultType]}
            </h2>
            <ul className="space-y-2">
              {items.map(item => (
                <li key={item.id}>
                  <Link
                    to={item.url}
                    className="card flex items-center gap-3 p-3
                               hover:border-gold/30 transition-colors group"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-body text-parchment group-hover:text-gold
                                   transition-colors truncate">
                        {item.title}
                      </p>
                      {item.subtitle && (
                        <p className="text-muted/60 text-xs truncate">{item.subtitle}</p>
                      )}
                    </div>
                    <span className="text-muted/30 text-sm">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
