/**
 * Lista articoli lore per categoria.
 * Se la categoria ha un solo articolo, mostra il contenuto direttamente
 * (evita un click inutile). Con più articoli mostra la lista.
 */

import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Breadcrumb }     from '@/components/layout/Breadcrumb'
import { FullPageLoader } from '@/components/ui/LoadingSpinner'
import { LoreCard }       from '@/components/entities/LoreCard'
import { useLore }        from '@/hooks/useWorldData'
import { useAuth }        from '@/hooks/useAuth'
import { LORE_META }      from '@/types/lore-meta'
import type { LoreCategory } from '@/types'

export function LorePage() {
  const { category }           = useParams<{ category: string }>()
  const cat                    = category as LoreCategory
  const { articles, isLoading, error } = useLore(cat)
  const navigate               = useNavigate()
  const meta                   = LORE_META[cat]
  const { isAuthenticated }    = useAuth()

  // Se c'è esattamente 1 articolo, vai direttamente alla pagina articolo
  useEffect(() => {
    if (!isLoading && articles.length === 1) {
      navigate(`/lore/${cat}/${articles[0].id}`, { replace: true })
    }
  }, [isLoading, articles, cat, navigate])

  if (isLoading || articles.length === 1) {
    return <FullPageLoader label="Caricamento lore…" />
  }

  if (error) {
    return <p className="p-8 font-body text-crimson-light">{error}</p>
  }

  if (!meta) {
    return <p className="p-8 font-body text-muted">Categoria non trovata.</p>
  }

  return (
    <div className="min-h-full animate-page">

      {/* ── Hero intestazione categoria ──────────────────────────────────── */}
      <CategoryHero meta={meta} />

      {/* ── Lista articoli ───────────────────────────────────────────────── */}
      <div className="px-6 pb-10 max-w-3xl">
        <Breadcrumb items={[
          { label: 'Mondo', to: '/' },
          { label: meta.label },
        ]} />

        <div className="mt-6 space-y-3">
          {/* Bottone nuovo articolo — solo per admin */}
          {isAuthenticated && (
            <button
              onClick={() => alert('Funzionalità in arrivo!')}
              className="text-gold/40 hover:text-gold/80 text-xs font-body
                         border border-gold/20 hover:border-gold/40 px-3 py-1.5
                         rounded-sm transition-all duration-150 mb-2"
            >
              + Nuovo Articolo
            </button>
          )}
          {articles.length === 0 ? (
            <EmptyCategory category={cat} />
          ) : (
            articles.map(article => (
              <LoreCard key={article.id} article={article} />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

// ── Hero intestazione ──────────────────────────────────────────────────────────

interface CategoryMeta { icon: string; label: string; description: string; accentColor: string }
function CategoryHero({ meta }: { meta: CategoryMeta }) {
  return (
    <div className="relative px-6 pt-8 pb-6 mb-6 overflow-hidden">
      {/* Sfondo decorativo */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-px
                        bg-gradient-to-r from-transparent via-gold/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px
                        bg-gradient-to-r from-transparent via-border-dark to-transparent" />
      </div>

      {/* Icona grande sfumata */}
      <div className="absolute right-8 top-1/2 -translate-y-1/2
                      text-[80px] leading-none select-none pointer-events-none
                      opacity-[0.04]">
        {meta.icon}
      </div>

      <div className="relative max-w-3xl">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">{meta.icon}</span>
          <h1 className="font-display text-3xl text-gold tracking-wide">
            {meta.label}
          </h1>
        </div>
        <p className="font-body text-muted text-base leading-relaxed max-w-xl">
          {meta.description}
        </p>
      </div>
    </div>
  )
}

// ── Stato vuoto per calendario (PDF non importabili) ──────────────────────────

function EmptyCategory({ category }: { category: LoreCategory }) {
  const isCalendar = category === 'calendario'

  return (
    <div className="card p-8 text-center space-y-3">
      <span className="text-4xl opacity-40 block">
        {isCalendar ? '📅' : '📄'}
      </span>
      {isCalendar ? (
        <>
          <p className="font-display text-parchment/70 text-sm tracking-wide">
            Calendario in formato PDF
          </p>
          <p className="font-body text-muted/60 text-sm max-w-sm mx-auto leading-relaxed">
            I file del calendario sono in formato PDF e non possono essere
            importati automaticamente. Aprili direttamente dalla cartella sorgente.
          </p>
          <div className="mt-2 flex flex-col gap-1 font-mono text-[11px] text-muted/40">
            <span>Calendario Aeryndor.pdf</span>
            <span>Calendario esteso.pdf</span>
          </div>
        </>
      ) : (
        <p className="font-body text-muted/60 text-sm">
          Nessun articolo disponibile per questa categoria.
        </p>
      )}
    </div>
  )
}
