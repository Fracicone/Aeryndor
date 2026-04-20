/**
 * Pagina sezione Lore. 2 tabs: Articoli | Extra.
 * Header con gestione sezione (modifica/elimina) per utenti autenticati.
 */

import { useState }              from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Breadcrumb }            from '@/components/layout/Breadcrumb'
import { Tabs }                  from '@/components/ui/Tabs'
import { FullPageLoader }        from '@/components/ui/LoadingSpinner'
import { Modal }                 from '@/components/ui/Modal'
import { LoreArticlesTab }       from '@/components/lore/LoreArticlesTab'
import { LoreExtraTab }          from '@/components/lore/LoreExtraTab'
import { LoreSectionFormModal }  from '@/components/forms/LoreSectionFormModal'
import { useLoreSection }        from '@/hooks/useWorldData'
import { useDocumentTitle }      from '@/hooks/useDocumentTitle'
import { useAuth }               from '@/hooks/useAuth'
import { useWorldStore }         from '@/stores/world-store'

type TabId = 'articles' | 'extra'

export function LorePage() {
  const { sectionId }                          = useParams<{ sectionId: string }>()
  const { section, articles, extras, isLoading, error } = useLoreSection(sectionId)
  const { isAuthenticated }                    = useAuth()
  const { deleteLoreSection }                  = useWorldStore()
  const navigate                               = useNavigate()
  const [activeTab, setActiveTab]              = useState<TabId>('articles')
  const [editSectionOpen, setEditSectionOpen]  = useState(false)
  const [deleteStep, setDeleteStep]            = useState<0 | 1 | 2>(0)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [isDeleting, setIsDeleting]            = useState(false)
  const [deleteError, setDeleteError]          = useState('')
  useDocumentTitle(section?.name)

  const tabs: Array<{ id: TabId; label: string; icon: string }> = [
    { id: 'articles', label: `Articoli${articles.length > 0 ? ` (${articles.length})` : ''}`, icon: '📄' },
    { id: 'extra',    label: 'Extra',   icon: '🗃️' },
  ]

  if (isLoading) return <FullPageLoader label="Caricamento sezione…" />
  if (error)     return <p className="p-8 font-body text-crimson-light">{error}</p>
  if (!section)  return <p className="p-8 font-body text-muted">Sezione non trovata.</p>

  const handleDeleteConfirm = async () => {
    if (deleteConfirmText !== section.name) {
      setDeleteError('Il nome non corrisponde.')
      return
    }
    setIsDeleting(true)
    try {
      await deleteLoreSection(section.id)
      navigate('/', { replace: true })
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Errore durante l\'eliminazione')
      setIsDeleting(false)
    }
  }

  return (
    <div className="min-h-full animate-page">

      <LoreSectionFormModal
        isOpen={editSectionOpen}
        onClose={() => setEditSectionOpen(false)}
        section={section}
      />

      {/* Modale eliminazione a doppio step */}
      <Modal
        isOpen={deleteStep > 0}
        onClose={() => { setDeleteStep(0); setDeleteConfirmText(''); setDeleteError('') }}
        title="Elimina sezione"
      >
        {deleteStep === 1 ? (
          <div className="space-y-4">
            <p className="font-body text-parchment/70 text-sm">
              Stai per eliminare l'intera sezione <strong className="text-parchment">{section.name}</strong>{' '}
              con tutti i suoi articoli e contenuti extra. Questa azione è irreversibile.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteStep(0)}
                className="px-4 py-2 text-sm text-parchment/50 hover:text-parchment transition-colors">
                Annulla
              </button>
              <button onClick={() => setDeleteStep(2)}
                className="px-4 py-2 bg-crimson/80 hover:bg-crimson text-white text-sm rounded-sm transition-colors">
                Continua →
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="font-body text-parchment/70 text-sm">
              Scrivi il nome della sezione per confermare:
            </p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={e => { setDeleteConfirmText(e.target.value); setDeleteError('') }}
              placeholder={section.name}
              className="w-full bg-bg-deep border border-crimson/30 rounded-sm px-3 py-2
                         text-parchment text-sm focus:outline-none focus:border-crimson/60"
              autoFocus
            />
            {deleteError && <p className="text-crimson text-xs">{deleteError}</p>}
            <div className="flex justify-end gap-3">
              <button onClick={() => { setDeleteStep(0); setDeleteConfirmText(''); setDeleteError('') }}
                className="px-4 py-2 text-sm text-parchment/50 hover:text-parchment transition-colors">
                Annulla
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={isDeleting || deleteConfirmText !== section.name}
                className="px-4 py-2 bg-crimson/80 hover:bg-crimson text-white text-sm rounded-sm transition-colors disabled:opacity-50"
              >
                {isDeleting ? 'Eliminando…' : 'Elimina definitivamente'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Hero intestazione sezione ────────────────────────────────────── */}
      <div className="relative px-6 pt-8 pb-6 mb-4 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border-dark to-transparent" />
        </div>
        <div className="absolute right-8 top-1/2 -translate-y-1/2 text-[80px] leading-none select-none pointer-events-none opacity-[0.04]">
          {section.emoji}
        </div>
        <div className="relative max-w-3xl">
          <Breadcrumb items={[{ label: 'Mondo', to: '/' }, { label: section.name }]} />
          <div className="flex items-center gap-3 mt-3 flex-wrap">
            <span className="text-3xl">{section.emoji}</span>
            <h1 className="font-display text-3xl text-gold tracking-wide">{section.name}</h1>
            {isAuthenticated && (
              <div className="flex gap-2 ml-2">
                <button
                  onClick={() => setEditSectionOpen(true)}
                  className="text-gold/40 hover:text-gold/80 text-xs font-body
                             border border-gold/20 hover:border-gold/40 px-2 py-1
                             rounded-sm transition-all duration-150"
                >
                  ⚙️ Modifica sezione
                </button>
                <button
                  onClick={() => setDeleteStep(1)}
                  className="text-crimson/40 hover:text-crimson/80 text-xs font-body
                             border border-crimson/20 hover:border-crimson/40 px-2 py-1
                             rounded-sm transition-all duration-150"
                >
                  🗑️ Elimina sezione
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Tabs ────────────────────────────────────────────────────────── */}
      <div className="px-6 mb-5">
        <Tabs tabs={tabs} active={activeTab} onChange={id => setActiveTab(id as TabId)} />
      </div>

      {/* ── Contenuto tab ───────────────────────────────────────────────── */}
      <div className="px-6 pb-10">
        {activeTab === 'articles' && (
          <LoreArticlesTab
            sectionId={section.id}
            articles={articles}
            isAuthenticated={isAuthenticated}
          />
        )}
        {activeTab === 'extra' && (
          <LoreExtraTab
            sectionId={section.id}
            extraContent={extras}
            isAuthenticated={isAuthenticated}
          />
        )}
      </div>
    </div>
  )
}
