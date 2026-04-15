/**
 * Layout principale dell'applicazione.
 * Compone: Sidebar + Hamburger (mobile) + Area contenuto + SearchBar.
 */

import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { SearchBar } from './SearchBar'
import { useSearchStore } from '@/stores/search-store'
import { useWorldStore } from '@/stores/world-store'

interface MainLayoutProps {
  children: React.ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location   = useLocation()
  const openSearch = useSearchStore(s => s.openSearch)
  const loadAll    = useWorldStore(s => s.loadAll)

  // Precarica tutti i dati al primo render — così la ricerca funziona subito
  useEffect(() => { loadAll() }, [loadAll])

  // Chiudi sidebar su cambio route (mobile)
  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  // Shortcut ⌘K / Ctrl+K per aprire la ricerca
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        openSearch()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [openSearch])

  // Le pagine mappa hanno layout full-screen senza header né padding
  const isMapPage = location.pathname === '/' || location.pathname === '/world-map'

  return (
    <div className="flex h-full bg-bg-deep">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Area contenuto principale (offset dalla sidebar su desktop) */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-[260px]">

        {/* Top bar (solo su mobile / per ricerca) */}
        {!isMapPage && (
          <header className="flex-shrink-0 flex items-center gap-3 px-4 py-3
                             border-b border-border-dark bg-bg-card/80 backdrop-blur-sm
                             sticky top-0 z-20">
            {/* Hamburger (solo mobile) */}
            <button
              className="lg:hidden flex-shrink-0 p-1 text-muted hover:text-parchment
                         transition-colors"
              onClick={() => setSidebarOpen(true)}
              aria-label="Apri menu"
            >
              <HamburgerIcon />
            </button>

            {/* Search bar */}
            <div className="flex-1 max-w-md">
              <SearchBar />
            </div>
          </header>
        )}

        {/* Hamburger flottante su mobile per la mappa */}
        {isMapPage && (
          <button
            className="lg:hidden fixed top-4 right-4 z-50 p-2.5
                       bg-bg-card border border-border-dark rounded-sm
                       text-muted hover:text-gold hover:border-gold/40
                       transition-all duration-200 shadow-xl"
            onClick={() => setSidebarOpen(true)}
            aria-label="Apri menu"
          >
            <HamburgerIcon />
          </button>
        )}

        {/* Contenuto pagina */}
        <main
          className={[
            'flex-1',
            isMapPage ? 'overflow-hidden' : 'overflow-y-auto',
          ].join(' ')}
        >
          {children}
        </main>
      </div>
    </div>
  )
}

function HamburgerIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
      <rect x="0" y="2"  width="18" height="2" rx="1" />
      <rect x="0" y="8"  width="18" height="2" rx="1" />
      <rect x="0" y="14" width="18" height="2" rx="1" />
    </svg>
  )
}
