/**
 * Pagina dettaglio voce del Diario della Gilda.
 * Mostra titolo + contenuto markdown con navigazione prev/next.
 */

import { Link, useParams } from 'react-router-dom'
import { Breadcrumb }       from '@/components/layout/Breadcrumb'
import { MarkdownContent }  from '@/components/ui/MarkdownContent'
import { FullPageLoader }   from '@/components/ui/LoadingSpinner'
import { useGuildDiary, useGuildDiaryEntry } from '@/hooks/useWorldData'
import { useDocumentTitle }  from '@/hooks/useDocumentTitle'

export function GuildDiaryEntryPage() {
  const { entryId }                         = useParams<{ entryId: string }>()
  const { entry, isLoading, error }         = useGuildDiaryEntry(entryId)
  const { entries }                         = useGuildDiary()
  useDocumentTitle(entry?.title)

  if (isLoading) return <FullPageLoader label="Caricamento diario…" />
  if (error)     return <p className="p-8 font-body text-crimson-light">{error}</p>
  if (!entry)    return <p className="p-8 font-body text-muted">Voce del diario non trovata.</p>

  // Navigazione prev / next
  const idx  = entries.findIndex(e => e.id === entryId)
  const prev = idx > 0 ? entries[idx - 1] : null
  const next = idx < entries.length - 1 ? entries[idx + 1] : null

  return (
    <div className="min-h-full animate-page">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="px-6 pt-6 pb-4">
        <Breadcrumb items={[
          { label: 'Mondo',               to: '/'                        },
          { label: 'Gilda dei Frammenti', to: '/gilda-dei-frammenti'     },
          { label: entry.title                                            },
        ]} />

        <h1 className="mt-3 font-display text-3xl text-gold tracking-wide leading-tight">
          {entry.title}
        </h1>

        {/* Divisore decorativo */}
        <div className="flex items-center gap-3 mt-4">
          <div className="h-px flex-1 bg-gradient-to-r from-gold/30 to-transparent" />
          <span className="text-gold/30 text-xs">✦</span>
        </div>
      </div>

      {/* ── Contenuto ───────────────────────────────────────────────────── */}
      <div className="px-6 pb-6 max-w-2xl">
        <MarkdownContent content={entry.content} />
      </div>

      {/* ── Navigazione prev / next ─────────────────────────────────────── */}
      <div className="px-6 py-6 border-t border-border-dark flex justify-between gap-4">
        {prev ? (
          <Link
            to={`/gilda-dei-frammenti/diario/${prev.id}`}
            className="flex items-center gap-2 font-body text-sm
                       text-muted hover:text-gold transition-colors duration-150"
          >
            <span className="text-xs">←</span>
            <span className="truncate max-w-[180px]">{prev.title}</span>
          </Link>
        ) : <div />}

        {next && (
          <Link
            to={`/gilda-dei-frammenti/diario/${next.id}`}
            className="flex items-center gap-2 font-body text-sm
                       text-muted hover:text-gold transition-colors duration-150"
          >
            <span className="truncate max-w-[180px]">{next.title}</span>
            <span className="text-xs">→</span>
          </Link>
        )}
      </div>

      {/* ── Footer: torna al diario ─────────────────────────────────────── */}
      <div className="px-6 pb-8">
        <Link
          to="/gilda-dei-frammenti"
          className="inline-flex items-center gap-2 font-body text-sm
                     text-muted/60 hover:text-gold transition-colors duration-150"
        >
          <span className="text-xs">←</span>
          <span>Torna alla Gilda dei Frammenti</span>
        </Link>
      </div>
    </div>
  )
}
